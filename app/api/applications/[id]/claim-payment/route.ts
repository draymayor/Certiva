import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmails } from "@/lib/supabase/admin";
import { sendPaymentClaimedEmail } from "@/lib/resend/emails";

// Applicant self-reports having sent PayPal payment from the payment gate
// page. This is not a confirmation of anything — it only notifies admins to
// go verify the transfer in their own PayPal account. Only admin's own
// "Mark as Paid" action (app/(admin)/admin/applications/[id]/actions.ts)
// actually flips payment_status. Mirrors The Charta Fund's
// claim-payment route.
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const supabase = createClient();

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data: application } = await supabase
    .from("applications")
    .select("id, user_id, type, payment_status, payment_amount, payment_reference, submitted_at")
    .eq("id", id)
    .maybeSingle();

  if (!application || application.user_id !== auth.user.id) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (application.submitted_at !== null || application.payment_status !== "unpaid") {
    return NextResponse.json(
      { error: "There's no pending payment to report on this application." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { error: logError } = await admin.from("activity_log").insert({
    application_id: application.id,
    user_id: auth.user.id,
    action: "payment_claimed",
    notes: `Applicant reported PayPal payment sent (ref: ${application.payment_reference ?? "-"})`,
  });

  if (logError) {
    return NextResponse.json({ error: "That didn't go through. Try again in a moment." }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", auth.user.id)
    .maybeSingle();

  try {
    const adminEmails = await getAdminEmails();
    await Promise.all(
      adminEmails.map((to) =>
        sendPaymentClaimedEmail(
          to,
          profile?.full_name ?? "An applicant",
          application.type,
          application.id,
          application.payment_reference ?? "-",
          application.payment_amount ?? 0
        )
      )
    );
  } catch {
    // Email delivery is best-effort and should never block the claim.
  }

  return NextResponse.json({ ok: true });
}
