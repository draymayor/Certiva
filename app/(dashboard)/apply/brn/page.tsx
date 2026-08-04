import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkBRNStatus, checkIRNStatus } from "@/lib/utils/prerequisites";
import { findOrCreateDraftApplication, getPaymentClaimStatus, getPaypalSettings } from "@/lib/payment";
import { PaymentGatePanel } from "@/components/payment/PaymentGatePanel";

const BASE_INCLUDED = [
  "Business registration verification",
  "Business ownership verification",
  "Business contact verification",
  "Unique BRN credential number",
  "Verifiable digital certificate",
  "Public registry listing",
  "QR code on certificate",
];

const IRN_INCLUDED = ["Identity verification (IRN)", "Selfie verification", "Government ID review"];

const STEPS_WITH_IRN = [
  { number: "01", label: "Personal Info" },
  { number: "02", label: "Upload ID" },
  { number: "03", label: "Selfie" },
  { number: "04", label: "Business Info" },
  { number: "05", label: "Business Docs" },
  { number: "06", label: "Review" },
  { number: "07", label: "Submit" },
];

const STEPS_WITHOUT_IRN = [
  { number: "01", label: "Business Info" },
  { number: "02", label: "Business Docs" },
  { number: "03", label: "Review" },
  { number: "04", label: "Submit" },
];

export default async function BrnPaymentGatePage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/auth/login");
  }

  const brnStatus = await checkBRNStatus(supabase, auth.user!.id);

  if (brnStatus.status === "active") {
    redirect("/dashboard/credentials?message=already-verified-brn");
  }

  if (brnStatus.status === "pending" && brnStatus.applicationId) {
    redirect(`/apply/brn/status/${brnStatus.applicationId}`);
  }

  const irnStatus = await checkIRNStatus(supabase, auth.user!.id);
  const steps = irnStatus.status === "active" ? STEPS_WITHOUT_IRN : STEPS_WITH_IRN;
  const included = irnStatus.status === "active" ? BASE_INCLUDED : [...BASE_INCLUDED, ...IRN_INCLUDED];

  const draft = await findOrCreateDraftApplication(supabase, auth.user!.id, "brn");

  if (draft.paymentStatus === "paid") {
    redirect(`/apply/brn/apply?irnStatus=${irnStatus.status}`);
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
        Business Verification
      </p>
      <h1
        className="mt-3 text-[32px] font-bold text-heading"
        style={{ letterSpacing: "-0.02em" }}
      >
        Apply for Your BRN
      </h1>
      <p className="mt-2 text-base leading-[1.6] text-[#64748B]">
        Your Business Reference Number proves your business is registered, legitimate, and
        trustworthy.
      </p>

      <div className="mt-8 overflow-hidden rounded-[20px] border border-border bg-white">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#F1F5F9] p-8">
          <div>
            <span className="inline-flex w-fit rounded-[10px] bg-status-verified-bg px-3.5 py-1.5 text-[13px] font-bold text-status-verified">
              BRN
            </span>
            <p className="mt-3 text-xl font-bold text-heading">Business Reference Number</p>
            <p className="mt-1 text-[13px] text-[#94A3B8]">
              One-time payment · Valid permanently
            </p>
          </div>
          <div className="text-right">
            <p className="text-[40px] font-bold text-heading" style={{ letterSpacing: "-0.02em" }}>
              $99
            </p>
            <span className="mt-0.5 block text-[13px] text-[#94A3B8]">one-time payment</span>
          </div>
        </div>

        {irnStatus.status === "none" && (
          <div className="mx-8 mt-6 rounded-[12px] border px-5 py-4" style={{ backgroundColor: "#EEF2FF", borderColor: "rgba(59,91,219,0.2)" }}>
            <p className="text-sm font-semibold text-primary">IRN included at no extra cost</p>
            <p className="mt-1 text-[13px] leading-[1.5] text-[#475569]">
              Since you don&apos;t yet hold an Identity Reference Number, your IRN verification
              will be completed as part of this application — no additional charge.
            </p>
          </div>
        )}

        {irnStatus.status === "pending" && (
          <div className="mx-8 mt-6 rounded-[12px] border px-5 py-4" style={{ backgroundColor: "#FEF3C7", borderColor: "rgba(245,158,11,0.3)" }}>
            <p className="text-sm font-semibold" style={{ color: "#D97706" }}>
              Your IRN application is in progress
            </p>
            <p className="mt-1 text-[13px] leading-[1.5] text-[#475569]">
              Your pending IRN application will be processed alongside your BRN. Both
              credentials will be issued together upon approval.
            </p>
          </div>
        )}

        <div className="border-b border-[#F1F5F9] p-8">
          <h2 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-heading">
            What&apos;s included
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {included.map((item) => (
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
          <div className="relative grid grid-cols-2 gap-y-6 sm:flex">
            <div className="absolute left-0 right-0 top-4 z-0 hidden h-px bg-border sm:block" />
            {steps.map((step) => (
              <div key={step.number} className="relative z-10 flex flex-1 flex-col items-center">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-badge border-[1.5px] border-border bg-white">
                  <span className="text-[13px] font-semibold text-status-verified">
                    {step.number}
                  </span>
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
          amount={99}
          ctaLabel="Pay $99 & Start Verification →"
          colorHex="#10B981"
          colorBg="#ECFDF5"
          paypalEmail={paypalSettings.email}
          paypalEnabled={paypalSettings.enabled}
          referenceCode={draft.paymentReference}
          initiallyClaimed={claimStatus.claimed}
        />
      </div>
    </div>
  );
}
