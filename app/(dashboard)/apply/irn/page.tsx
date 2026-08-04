import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { findOrCreateDraftApplication, getPaymentClaimStatus, getPaypalSettings } from "@/lib/payment";
import { PaymentGatePanel } from "@/components/payment/PaymentGatePanel";

const INCLUDED = [
  "Government ID verification",
  "Selfie capture verification",
  "Email verification",
  "Phone verification",
  "Unique IRN credential number",
  "Verifiable digital certificate",
  "Public registry listing",
  "QR code on certificate",
];

const STEPS = [
  { number: "01", label: "Personal Info" },
  { number: "02", label: "Upload ID" },
  { number: "03", label: "Selfie" },
  { number: "04", label: "Review" },
];

export default async function IrnPaymentGatePage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/auth/login");
  }

  const { data: activeCredential } = await supabase
    .from("credentials")
    .select("id")
    .eq("user_id", auth.user!.id)
    .eq("type", "irn")
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (activeCredential) {
    redirect("/dashboard/credentials?message=already-verified-irn");
  }

  const { data: inProgressApplication } = await supabase
    .from("applications")
    .select("id")
    .eq("user_id", auth.user!.id)
    .eq("type", "irn")
    .in("status", ["pending", "in_review", "more_info_required"])
    .not("submitted_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (inProgressApplication) {
    redirect(`/apply/irn/status/${inProgressApplication.id}`);
  }

  const draft = await findOrCreateDraftApplication(supabase, auth.user!.id, "irn");

  if (draft.paymentStatus === "paid") {
    redirect("/apply/irn/apply");
  }

  const adminSupabase = createAdminClient();
  const [claimStatus, paypalSettings] = await Promise.all([
    getPaymentClaimStatus(adminSupabase, draft.id),
    getPaypalSettings(adminSupabase),
  ]);

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <Link href="/dashboard" className="mb-8 inline-block text-sm font-medium text-primary">
        ← Back to Dashboard
      </Link>

      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
        Identity Verification
      </p>
      <h1
        className="mt-3 text-[32px] font-bold text-heading"
        style={{ letterSpacing: "-0.02em" }}
      >
        Apply for Your IRN
      </h1>
      <p className="mt-2 text-base leading-[1.6] text-[#64748B]">
        Your Identity Reference Number is your universal proof of identity online. Verify
        once — use it everywhere.
      </p>

      <div className="mt-8 overflow-hidden rounded-[20px] border border-border bg-white">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#F1F5F9] p-8">
          <div>
            <span className="inline-flex w-fit rounded-[10px] bg-primary-light px-3.5 py-1.5 text-[13px] font-bold text-primary">
              IRN
            </span>
            <p className="mt-3 text-xl font-bold text-heading">Identity Reference Number</p>
            <p className="mt-1 text-[13px] text-[#94A3B8]">
              One-time payment · Valid permanently
            </p>
          </div>
          <div className="text-right">
            <p className="text-[40px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
              $49
            </p>
            <span className="mt-0.5 block text-[13px] text-[#94A3B8]">one-time payment</span>
          </div>
        </div>

        <div className="border-b border-[#F1F5F9] p-8">
          <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-heading">
            What&apos;s included
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {INCLUDED.map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span className="shrink-0 text-sm font-bold text-status-verified">✓</span>
                <span className="text-sm text-body">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-b border-[#F1F5F9] bg-section-alt p-8">
          <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-heading">
            How it works
          </h2>
          <div className="relative flex">
            <div className="absolute left-0 right-0 top-4 z-0 h-px bg-border" />
            {STEPS.map((step) => (
              <div key={step.number} className="relative z-10 flex flex-1 flex-col items-center">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-badge border-[1.5px] border-border bg-white">
                  <span className="text-[13px] font-semibold text-primary">{step.number}</span>
                </div>
                <span className="max-w-[80px] text-center text-xs text-[#64748B]">
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <PaymentGatePanel
          applicationId={draft.id}
          amount={49}
          ctaLabel="Pay $49 & Start Verification →"
          colorHex="#3B5BDB"
          colorBg="#EEF2FF"
          paypalEmail={paypalSettings.email}
          paypalEnabled={paypalSettings.enabled}
          referenceCode={draft.paymentReference}
          initiallyClaimed={claimStatus.claimed}
        />
      </div>
    </div>
  );
}
