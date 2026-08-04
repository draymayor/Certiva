import type { SupabaseClient } from "@supabase/supabase-js";

// Certiva has no live payment gateway (mirrors The Charta Fund's actual
// payment implementation: no Stripe/PayPal API integration exists there
// either). Payment is a manual PayPal transfer — the applicant sends money
// to this address off-platform, includes their reference code in the note,
// then self-reports here. Admin verifies the transfer landed in their own
// PayPal account and confirms manually. See markApplicationPaid in
// app/(admin)/admin/applications/[id]/actions.ts.
export type CredentialType = "irn" | "brn" | "tmv";

export const CREDENTIAL_PRICING: Record<CredentialType, number> = {
  irn: 49,
  brn: 99,
  tmv: 119,
};

function getPaypalEmailFromEnv(): string | null {
  return process.env.PAYPAL_PAYMENT_EMAIL || null;
}

// A missing/unset value reads as enabled, same null-safe default The Charta
// Fund uses for platform_settings.paypal_payment_enabled.
function isPaypalEnabledFromEnv(): boolean {
  return process.env.PAYPAL_PAYMENT_ENABLED !== "false";
}

// Reads the admin-editable PayPal address from platform_settings (key
// "paypal_email" — edited from the "Payment Settings" card on
// /admin/settings), falling back to the env vars if the table has no row
// for it. Always pass the admin (service-role) client — platform_settings
// SELECT is super_admin-only via RLS, and applicants on the payment gate
// pages are neither admins nor super admins.
export async function getPaypalSettings(
  admin: SupabaseClient
): Promise<{ email: string | null; enabled: boolean }> {
  try {
    const { data, error } = await admin
      .from("platform_settings")
      .select("value")
      .eq("key", "paypal_email")
      .maybeSingle();

    if (error || !data) {
      return { email: getPaypalEmailFromEnv(), enabled: isPaypalEnabledFromEnv() };
    }

    const email = data.value || null;
    // There's no separate "enabled" row in this schema — an empty/unset
    // address just reads as unavailable.
    return { email, enabled: !!email };
  } catch {
    // platform_settings row missing/unreadable — fall back to env vars
    // instead of breaking the payment gate.
    return { email: getPaypalEmailFromEnv(), enabled: isPaypalEnabledFromEnv() };
  }
}

export function generatePaymentReference(type: CredentialType, applicationId: string): string {
  return `${type.toUpperCase()}-${applicationId.slice(0, 8).toUpperCase()}`;
}

type DraftApplication = {
  id: string;
  paymentStatus: string;
  paymentAmount: number;
  paymentReference: string;
};

// Called from the payment gate page (RLS-bound client — the applicant can
// only ever see/create their own rows). Finds the applicant's existing
// unsubmitted application for this credential type (submitted_at IS NULL),
// or creates one so payment_status/payment_amount/payment_reference have
// somewhere to live before the verification wizard is shown, per
// product-rules.md: "Payment is collected before the verification form is
// shown."
export async function findOrCreateDraftApplication(
  supabase: SupabaseClient,
  userId: string,
  type: CredentialType
): Promise<DraftApplication> {
  const price = CREDENTIAL_PRICING[type];

  const { data: existing } = await supabase
    .from("applications")
    .select("id, payment_status, payment_amount, payment_reference")
    .eq("user_id", userId)
    .eq("type", type)
    .is("submitted_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const reference = existing.payment_reference ?? generatePaymentReference(type, existing.id);
    if (!existing.payment_reference) {
      await supabase.from("applications").update({ payment_reference: reference }).eq("id", existing.id);
    }
    return {
      id: existing.id,
      paymentStatus: existing.payment_status,
      paymentAmount: existing.payment_amount ?? price,
      paymentReference: reference,
    };
  }

  const { data: created, error } = await supabase
    .from("applications")
    .insert({
      user_id: userId,
      type,
      status: "pending",
      payment_status: "unpaid",
      payment_amount: price,
    })
    .select("id, payment_status, payment_amount")
    .single();

  if (error || !created) {
    throw new Error("Unable to start your application. Please try again.");
  }

  const reference = generatePaymentReference(type, created.id);
  await supabase.from("applications").update({ payment_reference: reference }).eq("id", created.id);

  return {
    id: created.id,
    paymentStatus: created.payment_status,
    paymentAmount: created.payment_amount ?? price,
    paymentReference: reference,
  };
}

// Uses the admin (service-role) client because activity_log has no
// client-facing SELECT policy for regular users — see
// docs/database-schema.md section 7. Callers MUST have already confirmed
// applicationId belongs to the requesting user before calling this.
export async function getPaymentClaimStatus(
  admin: SupabaseClient,
  applicationId: string
): Promise<{ claimed: boolean; claimedAt: string | null }> {
  const { data } = await admin
    .from("activity_log")
    .select("created_at")
    .eq("application_id", applicationId)
    .eq("action", "payment_claimed")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return { claimed: !!data, claimedAt: data?.created_at ?? null };
}

// Step A for the three application-submit server actions
// (lib/actions/irn.ts, brn.ts, tmv.ts). Finds the applicant's paid draft
// application (created by the payment gate) and marks it submitted, instead
// of inserting a fresh row — so the payment_status/payment_amount collected
// at the gate survive into the reviewable application. Returns null if no
// paid draft exists, which the caller treats as "payment not completed."
export async function finalizeSubmittedApplication(
  admin: SupabaseClient,
  userId: string,
  type: CredentialType
): Promise<{ id: string; paymentStatus: string; paymentAmount: number } | null> {
  const price = CREDENTIAL_PRICING[type];

  const { data: draft } = await admin
    .from("applications")
    .select("id, payment_status, payment_amount")
    .eq("user_id", userId)
    .eq("type", type)
    .is("submitted_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (draft) {
    if (draft.payment_status !== "paid") return null;

    const { error } = await admin
      .from("applications")
      .update({ status: "pending", submitted_at: new Date().toISOString() })
      .eq("id", draft.id);

    if (error) return null;

    return {
      id: draft.id,
      paymentStatus: draft.payment_status,
      paymentAmount: draft.payment_amount ?? price,
    };
  }

  // No draft found — shouldn't happen via the normal gate → wizard flow, but
  // fall back to the pre-payment-gate behavior rather than hard-failing
  // submission outright.
  const { data: created, error: insertError } = await admin
    .from("applications")
    .insert({
      user_id: userId,
      type,
      status: "pending",
      payment_status: "unpaid",
      payment_amount: price,
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertError || !created) return null;

  return { id: created.id, paymentStatus: "unpaid", paymentAmount: price };
}
