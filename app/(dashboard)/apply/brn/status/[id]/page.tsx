import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { formatShortDate } from "@/lib/dashboard";
import { AutoRefresh } from "@/components/apply/AutoRefresh";
import { ResubmitSection } from "@/components/apply/ResubmitSection";

function MiniProgress({ filledCount }: { filledCount: number }) {
  const labels = ["Submitted", "Under Review", "Decision"];
  return (
    <div className="mt-6 flex items-center">
      {labels.map((label, index) => (
        <div key={label} className="flex flex-1 items-center">
          <div className="flex flex-1 flex-col items-center">
            <div
              className="mb-1.5 h-2 w-2 rounded-badge"
              style={{ backgroundColor: index < filledCount ? "#10B981" : "#E2E8F0" }}
            />
            <span className="text-center text-[11px] text-[#94A3B8]">
              {label}
              {index < filledCount ? " ✓" : ""}
            </span>
          </div>
          {index < labels.length - 1 && (
            <div
              className="mx-1 mb-4 h-0.5 flex-1"
              style={{ backgroundColor: index < filledCount - 1 ? "#10B981" : "#E2E8F0" }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default async function BrnStatusPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    redirect("/auth/login");
  }

  const { data: application } = await supabase
    .from("applications")
    .select(
      "id, type, status, payment_status, submitted_at, reviewed_at, more_info_message, rejection_reason, resubmission_count, user_id"
    )
    .eq("id", params.id)
    .eq("user_id", auth.user!.id)
    .single();

  if (!application || application.type !== "brn") {
    redirect("/dashboard");
  }

  const { data: credentials } = await supabase
    .from("credentials")
    .select("id, type, credential_number, status")
    .eq("application_id", application.id)
    .order("type", { ascending: true });

  const irnCredential = credentials?.find((c) => c.type === "irn");
  const brnCredential = credentials?.find((c) => c.type === "brn");
  const status = application.status;

  return (
    <div className="mx-auto w-full max-w-[640px]">
      <Link href="/dashboard" className="mb-8 inline-block text-sm font-medium text-primary">
        ← Back to Dashboard
      </Link>

      <h1 className="text-[28px] font-bold text-heading">Application Status</h1>
      <p className="mt-1 text-[15px] text-[#64748B]">BRN - Business Reference Number</p>

      <div className="mt-8">
        <AutoRefresh />

        <div className="mb-6 flex items-center justify-between gap-4 rounded-[12px] border border-border bg-white px-5 py-4">
          <span className="shrink-0 text-xs text-[#94A3B8]">Application ID</span>
          <span
            className="font-mono text-[13px] text-[#1E293B]"
            style={{ wordBreak: "break-all" }}
          >
            {application.id}
          </span>
        </div>

        {status === "pending" && (
          <div
            className="rounded-[16px] border border-[#E2E8F0] bg-white p-8"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
          >
            <span className="inline-flex w-fit rounded-badge bg-status-verified-bg px-3.5 py-1.5 text-[13px] font-bold text-status-verified">
              ● Pending
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">Application Submitted</h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#64748B]">
              Your BRN application has been submitted successfully and is now in the review
              queue. We typically review applications within 24 to 48 hours.
            </p>

            <MiniProgress filledCount={1} />

            {application.submitted_at && (
              <p className="mt-5 text-[13px] text-[#94A3B8]">
                Submitted: {formatShortDate(application.submitted_at)}
              </p>
            )}

            {application.payment_status === "unpaid" ? (
              <div className="mt-4 rounded-[10px] border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3.5">
                <p className="text-[13px] leading-[1.5]" style={{ color: "#92400E" }}>
                  Payment confirmation pending. Our team will confirm your payment before your
                  application enters review.
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-[10px] border border-[#A7F3D0] bg-status-verified-bg px-4 py-3.5">
                <p className="text-[13px] font-medium text-status-verified">
                  Payment confirmed ✓
                </p>
              </div>
            )}
          </div>
        )}

        {status === "in_review" && (
          <div
            className="rounded-[16px] border border-[#E2E8F0] bg-white p-8"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
          >
            <span className="inline-flex w-fit rounded-badge bg-[#DBEAFE] px-3.5 py-1.5 text-[13px] font-bold text-[#1D4ED8]">
              ● In Review
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">Application Under Review</h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#64748B]">
              Your application is currently being reviewed by the Certiva verification team. We
              are verifying your submitted documents and information.
            </p>

            <MiniProgress filledCount={2} />

            {application.submitted_at && (
              <p className="mt-5 text-[13px] text-[#94A3B8]">
                Submitted: {formatShortDate(application.submitted_at)}
              </p>
            )}
          </div>
        )}

        {status === "more_info_required" && (
          <div
            className="rounded-[16px] border border-[#E2E8F0] bg-white p-8"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
          >
            <span className="inline-flex w-fit rounded-badge bg-[#FEF3C7] px-3.5 py-1.5 text-[13px] font-bold text-[#D97706]">
              ● More Info Required
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">
              Additional Information Required
            </h2>

            <div className="mt-4 rounded-[12px] border border-[#FDE68A] bg-[#FEF3C7] p-5">
              <p className="mb-2 text-[13px] font-semibold" style={{ color: "#92400E" }}>
                What&apos;s needed:
              </p>
              <p className="text-sm leading-[1.6]" style={{ color: "#92400E" }}>
                {application.more_info_message ?? "Please review and resubmit your documents."}
              </p>
            </div>

            <ResubmitSection applicationId={application.id} userId={application.user_id} />
          </div>
        )}

        {status === "approved" && (
          <div
            className="rounded-[16px] border border-[#E2E8F0] bg-white p-8"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
          >
            <span className="inline-flex w-fit rounded-badge bg-status-verified-bg px-3.5 py-1.5 text-[13px] font-bold text-status-verified">
              ● Approved
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">
              {irnCredential ? "IRN & BRN Credentials Issued!" : "BRN Credential Issued!"}
            </h2>

            <div className="mt-4 flex flex-col gap-3">
              {irnCredential && (
                <div className="rounded-[12px] border border-border bg-section-alt p-4 text-center">
                  <p className="text-xs font-medium text-[#94A3B8]">IRN</p>
                  <p
                    className="mt-1 font-mono text-lg font-bold text-heading"
                    style={{ letterSpacing: "0.06em", wordBreak: "break-all" }}
                  >
                    {irnCredential.credential_number}
                  </p>
                </div>
              )}

              {brnCredential && (
                <div className="rounded-[12px] border border-border bg-section-alt p-5 text-center">
                  <p className="text-xs font-medium text-[#94A3B8]">BRN</p>
                  <p
                    className="mt-1 font-mono text-[28px] font-bold text-heading"
                    style={{ letterSpacing: "0.06em", wordBreak: "break-all" }}
                  >
                    {brnCredential.credential_number}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {irnCredential && (
                <Link
                  href={`/dashboard/credentials/${irnCredential.id}`}
                  className="rounded-input border-[1.5px] border-border px-6 py-3 text-center text-[15px] font-bold text-body transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  View IRN Certificate →
                </Link>
              )}
              {brnCredential && (
                <Link
                  href={`/dashboard/credentials/${brnCredential.id}`}
                  className="rounded-input bg-status-verified px-6 py-3 text-center text-[15px] font-bold text-white transition-colors duration-150 hover:bg-[#0D9D6E]"
                >
                  View BRN Certificate →
                </Link>
              )}
            </div>

            {brnCredential && (
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/verify?credential=${encodeURIComponent(brnCredential.credential_number)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-input border-[1.5px] border-border px-6 py-3 text-center text-[15px] text-body transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  Verify Public Listing →
                </Link>
              </div>
            )}
          </div>
        )}

        {status === "rejected" && (
          <div
            className="rounded-[16px] border border-[#E2E8F0] bg-white p-8"
            style={{ boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
          >
            <span className="inline-flex w-fit rounded-badge bg-[#FEF2F2] px-3.5 py-1.5 text-[13px] font-bold text-status-rejected">
              ● Rejected
            </span>
            <h2 className="mt-4 text-xl font-bold text-heading">Application Rejected</h2>
            <p className="mt-2 text-[15px] leading-[1.7] text-[#64748B]">
              Unfortunately your BRN application was not approved.
            </p>

            <div className="mt-4 rounded-[12px] border border-[#FEE2E2] bg-[#FEF2F2] p-5">
              <p className="mb-1.5 text-[13px] font-semibold text-status-rejected">Reason:</p>
              <p className="text-sm leading-[1.6] text-status-rejected">
                {application.rejection_reason ?? "No reason was provided."}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/contact"
                className="rounded-input border-[1.5px] border-border px-6 py-3 text-center text-[15px] text-body transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                Contact Support →
              </Link>
              <p className="text-center text-[13px] text-[#94A3B8]">
                If you believe this was an error or want to apply again with corrected
                documents, please contact support first.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
