import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentClaimStatus } from "@/lib/payment";
import {
  CREDENTIAL_TYPE_NAMES,
  formatDateTime,
  formatLogTimestamp,
  formatMonthYear,
  formatShortDate,
} from "@/lib/dashboard";
import { DocumentPreview } from "@/components/admin/application-detail/DocumentPreview";
import { ActionsPanel } from "@/components/admin/application-detail/ActionsPanel";

const TYPE_BADGE: Record<string, { bg: string; color: string }> = {
  irn: { bg: "#EEF2FF", color: "#3B5BDB" },
  brn: { bg: "#ECFDF5", color: "#10B981" },
  tmv: { bg: "#FEF3C7", color: "#F59E0B" },
};

const STATUS_PILL: Record<string, { bg: string; color: string; label: string }> = {
  pending: { bg: "#EEF2FF", color: "#3B5BDB", label: "● Pending" },
  in_review: { bg: "#DBEAFE", color: "#1D4ED8", label: "● In Review" },
  more_info_required: { bg: "#FEF3C7", color: "#D97706", label: "● More Info Needed" },
  approved: { bg: "#ECFDF5", color: "#10B981", label: "● Approved" },
  rejected: { bg: "#FEF2F2", color: "#EF4444", label: "● Rejected" },
};

const ID_DOCUMENT_TYPE_LABELS: Record<string, string> = {
  passport: "Passport",
  drivers_license: "Driver's License",
  national_id: "National ID Card",
  residence_permit: "Residence Permit",
};

const ACTIVITY_DOT_COLOR: Record<string, string> = {
  application_submitted: "#3B5BDB",
  payment_claimed: "#F59E0B",
  payment_confirmed: "#10B981",
  more_info_requested: "#F59E0B",
  application_rejected: "#EF4444",
  credential_issued: "#10B981",
};

const ACTIVITY_LABELS: Record<string, string> = {
  application_submitted: "Application submitted",
  payment_claimed: "Applicant reported payment",
  payment_confirmed: "Payment confirmed",
  more_info_requested: "More information requested",
  application_rejected: "Application rejected",
  credential_issued: "Credential issued",
  status_changed: "Status changed",
};

function activityLabel(action: string): string {
  return (
    ACTIVITY_LABELS[action] ??
    action
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
  );
}

async function signedUrlFor(
  adminSupabase: ReturnType<typeof createAdminClient>,
  bucket: string,
  path: string | null
): Promise<string | null> {
  if (!path) return null;
  // Signed URLs expire after 3600s (1hr). If an admin keeps this page open
  // longer and tries to view a document, the link will 403 — URL refresh
  // (re-fetch on click, or a shorter polling refresh) is a V2 improvement.
  const { data } = await adminSupabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

export default async function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const adminSupabase = createAdminClient();

  const supabase = createClient();
  const { data: viewerAuth } = await supabase.auth.getUser();
  const { data: viewerProfile } = viewerAuth.user
    ? await supabase.from("profiles").select("role").eq("id", viewerAuth.user.id).maybeSingle()
    : { data: null };
  const isSuperAdmin = viewerProfile?.role === "super_admin";

  const { data: application } = await adminSupabase
    .from("applications")
    .select(
      "id, type, status, payment_status, payment_amount, submitted_at, reviewed_at, reviewed_by, admin_notes, rejection_reason, more_info_message, resubmission_count, created_at, user_id, profiles!applications_user_id_fkey(full_name, phone, country, role, created_at)"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (!application) {
    redirect("/admin/applications");
  }

  const profileRaw = application.profiles as
    | { full_name: string | null; phone: string | null; country: string | null; role: string; created_at: string }
    | { full_name: string | null; phone: string | null; country: string | null; role: string; created_at: string }[]
    | null;
  const profile = Array.isArray(profileRaw) ? profileRaw[0] : profileRaw;

  const [
    { data: irnData },
    { data: brnData },
    { data: tmvData },
    { data: userCredentials },
    { data: activityLogRaw },
    { data: userApplications },
    { data: userData },
  ] = await Promise.all([
    adminSupabase.from("irn_applications").select("*").eq("application_id", application.id).maybeSingle(),
    adminSupabase.from("brn_applications").select("*").eq("application_id", application.id).maybeSingle(),
    adminSupabase.from("tmv_applications").select("*").eq("application_id", application.id).maybeSingle(),
    adminSupabase
      .from("credentials")
      .select("id, type, credential_number, status, application_id")
      .eq("user_id", application.user_id),
    adminSupabase
      .from("activity_log")
      .select("action, notes, performed_by, created_at, profiles!activity_log_performed_by_fkey(full_name)")
      .eq("application_id", application.id)
      .order("created_at", { ascending: true }),
    adminSupabase
      .from("applications")
      .select("id, type, status, submitted_at")
      .eq("user_id", application.user_id)
      .not("submitted_at", "is", null)
      .order("created_at", { ascending: false }),
    adminSupabase.auth.admin.getUserById(application.user_id),
  ]);

  const email = userData.user?.email ?? null;
  const credentials = userCredentials ?? [];
  const hasActiveIrn = credentials.some((c) => c.type === "irn" && c.status === "active");
  const hasActiveBrn = credentials.some((c) => c.type === "brn" && c.status === "active");
  const issuedForThisApplication = credentials.filter((c) => c.application_id === application.id);

  const otherApplications = (userApplications ?? []).filter((a) => a.id !== application.id);
  const totalApplications = (userApplications ?? []).length;

  const paymentClaimStatus = await getPaymentClaimStatus(adminSupabase, application.id);

  type ActivityRow = {
    action: string;
    notes: string | null;
    performed_by: string | null;
    created_at: string;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };
  const activityLog = (activityLogRaw ?? []) as unknown as ActivityRow[];

  const [idDocumentUrl, selfieUrl, registrationDocUrl, ownershipDocUrl, addressProofUrl, bankStatementUrl, taxDocumentUrl] =
    await Promise.all([
      signedUrlFor(adminSupabase, "id-documents", irnData?.id_document_path ?? null),
      signedUrlFor(adminSupabase, "selfies", irnData?.selfie_path ?? null),
      signedUrlFor(adminSupabase, "business-docs", brnData?.registration_document_path ?? null),
      signedUrlFor(adminSupabase, "business-docs", brnData?.ownership_document_path ?? null),
      signedUrlFor(adminSupabase, "business-docs", tmvData?.address_proof_path ?? null),
      signedUrlFor(adminSupabase, "business-docs", tmvData?.bank_statement_path ?? null),
      signedUrlFor(adminSupabase, "business-docs", tmvData?.tax_document_path ?? null),
    ]);

  const typeBadge = TYPE_BADGE[application.type];
  const statusPill = STATUS_PILL[application.status];
  const typeLabel = CREDENTIAL_TYPE_NAMES[application.type.toUpperCase()] ?? application.type.toUpperCase();

  const credentialsToIssue: Array<{ type: "irn" | "brn" | "tmv"; label: string }> = [];
  if (application.type === "irn") {
    credentialsToIssue.push({ type: "irn", label: CREDENTIAL_TYPE_NAMES.IRN });
  } else if (application.type === "brn") {
    if (irnData && !hasActiveIrn) credentialsToIssue.push({ type: "irn", label: CREDENTIAL_TYPE_NAMES.IRN });
    credentialsToIssue.push({ type: "brn", label: CREDENTIAL_TYPE_NAMES.BRN });
  } else if (application.type === "tmv") {
    if (irnData && !hasActiveIrn) credentialsToIssue.push({ type: "irn", label: CREDENTIAL_TYPE_NAMES.IRN });
    if (brnData && !hasActiveBrn) credentialsToIssue.push({ type: "brn", label: CREDENTIAL_TYPE_NAMES.BRN });
    credentialsToIssue.push({ type: "tmv", label: CREDENTIAL_TYPE_NAMES.TMV });
  }

  return (
    <div>
      <Link href="/admin/applications" className="mb-6 inline-block text-[14px] font-medium text-[#3B5BDB]">
        ← All Applications
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="rounded-[10px] px-4 py-2 text-[14px] font-bold"
            style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
          >
            {application.type.toUpperCase()}
          </span>
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.01em] text-[#1E293B]">
              {typeLabel} Application
            </h1>
            {statusPill && (
              <span
                className="mt-1.5 inline-flex rounded-badge px-3 py-[5px] text-[12px] font-semibold"
                style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
              >
                {statusPill.label}
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <p className="font-mono text-[13px] text-[#94A3B8]">ID: {application.id}</p>
          {application.submitted_at && (
            <p className="mt-1 text-[13px] text-[#64748B]">
              Submitted {formatDateTime(application.submitted_at)}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[65fr_35fr]">
        <div className="order-2 lg:order-1">
          {/* Applicant Information */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Applicant Information</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
              <InfoItem label="Full Name" value={profile?.full_name || "-"} />
              <InfoItem label="Email" value={email || "-"} mono />
              <InfoItem label="Phone" value={profile?.phone || "Not provided"} />
              <InfoItem label="Country" value={profile?.country || "-"} />
              <InfoItem
                label="Member Since"
                value={profile?.created_at ? formatMonthYear(profile.created_at) : "-"}
              />
              <InfoItem label="Total Applications" value={String(totalApplications)} />
            </div>
            <div className="border-t border-[#F1F5F9] px-6 pb-6 pt-1">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Existing Credentials
              </p>
              {credentials.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {credentials.map((c) => (
                    <span
                      key={c.credential_number}
                      className="rounded-badge px-2.5 py-1 text-[12px] font-medium"
                      style={{
                        backgroundColor: TYPE_BADGE[c.type]?.bg,
                        color: TYPE_BADGE[c.type]?.color,
                      }}
                    >
                      {c.type.toUpperCase()} {c.credential_number.slice(0, 8)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-[#94A3B8]">No existing credentials</p>
              )}
            </div>
          </div>

          {irnData && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Identity Information</h2>
              </div>
              <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                <InfoItem label="Full Legal Name" value={irnData.full_name} />
                <InfoItem label="Date of Birth" value={formatShortDate(irnData.date_of_birth)} />
                <InfoItem label="Country" value={irnData.country} />
                <InfoItem label="Phone" value={irnData.phone} />
                <InfoItem label="Email" value={irnData.email} mono />
                <InfoItem
                  label="ID Document Type"
                  value={ID_DOCUMENT_TYPE_LABELS[irnData.id_document_type] ?? irnData.id_document_type}
                />
              </div>
            </div>
          )}

          {irnData?.id_document_path && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Government ID Document</h2>
                <span className="rounded-badge bg-[#EEF2FF] px-2.5 py-[3px] text-[11px] font-medium text-[#3B5BDB]">
                  {ID_DOCUMENT_TYPE_LABELS[irnData.id_document_type] ?? irnData.id_document_type}
                </span>
              </div>
              <div className="p-6">
                <DocumentPreview
                  signedUrl={idDocumentUrl}
                  path={irnData.id_document_path}
                  alt="Government ID"
                />
              </div>
            </div>
          )}

          {irnData?.selfie_path && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Selfie / Face Capture</h2>
              </div>
              <div className="flex flex-wrap items-start gap-6 p-6">
                <div className="shrink-0">
                  {selfieUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- signed Supabase Storage URL
                    <img
                      src={selfieUrl}
                      alt="Applicant selfie"
                      style={{
                        width: 180,
                        height: 220,
                        objectFit: "cover",
                        borderRadius: 12,
                        border: "1px solid #E2E8F0",
                      }}
                    />
                  ) : (
                    <div className="flex h-[220px] w-[180px] items-center justify-center rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFF] text-center text-[12px] text-[#94A3B8]">
                      Unable to load
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#1E293B]">Face Verification</p>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[#64748B]">
                    Compare this selfie with the government ID document above. Verify that:
                  </p>
                  <div className="mt-3 flex flex-col gap-1.5">
                    {[
                      "Face matches the photo on the ID",
                      "Document appears valid and unaltered",
                      "Name matches the application form",
                      "Date of birth appears consistent",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-2">
                        <span className="font-bold text-[#3B5BDB]">-</span>
                        <span className="text-[13px] text-[#475569]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {brnData && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Business Information</h2>
              </div>
              <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                <InfoItem label="Business Name" value={brnData.business_name} />
                <InfoItem label="Business Type" value={brnData.business_type} />
                <InfoItem label="Registration Country" value={brnData.registration_country} />
                <InfoItem label="Registration Number" value={brnData.registration_number} mono />
                <InfoItem label="Business Email" value={brnData.business_email} mono />
                <InfoItem label="Business Phone" value={brnData.business_phone} />
                <InfoItem label="Website" value={brnData.business_website || "-"} />
                <InfoItem label="Owner Name" value={brnData.owner_full_name} />
              </div>
            </div>
          )}

          {brnData && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Business Documents</h2>
              </div>
              <div className="flex flex-col gap-5 p-6">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                    Registration Certificate
                  </p>
                  <DocumentPreview
                    signedUrl={registrationDocUrl}
                    path={brnData.registration_document_path}
                    alt="Registration certificate"
                  />
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                    Ownership Document
                  </p>
                  {brnData.ownership_document_path ? (
                    <DocumentPreview
                      signedUrl={ownershipDocUrl}
                      path={brnData.ownership_document_path}
                      alt="Ownership document"
                    />
                  ) : (
                    <p className="text-[13px] italic text-[#94A3B8]">Not provided</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {tmvData && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Merchant Information</h2>
              </div>
              <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                <InfoItem label="Trading Name" value={tmvData.trading_name || "-"} />
                <InfoItem label="Products/Services" value={tmvData.product_type} />
                <InfoItem label="Sales Channel" value={tmvData.sales_channel} />
                <div className="sm:col-span-2">
                  <InfoItem label="Business Address" value={tmvData.business_address} preWrap />
                </div>
              </div>
            </div>
          )}

          {tmvData && (
            <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Merchant Documents</h2>
              </div>
              <div className="flex flex-col gap-5 p-6">
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                    Proof of Business Address
                  </p>
                  <DocumentPreview
                    signedUrl={addressProofUrl}
                    path={tmvData.address_proof_path}
                    alt="Proof of business address"
                  />
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                    Bank Statement / Letter
                  </p>
                  <DocumentPreview
                    signedUrl={bankStatementUrl}
                    path={tmvData.bank_statement_path}
                    alt="Bank statement"
                  />
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                    Tax Registration Document
                  </p>
                  {tmvData.tax_document_path ? (
                    <DocumentPreview
                      signedUrl={taxDocumentUrl}
                      path={tmvData.tax_document_path}
                      alt="Tax registration document"
                    />
                  ) : (
                    <p className="text-[13px] italic text-[#94A3B8]">Not provided</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="order-1 lg:order-2 lg:sticky lg:top-6">
          <ActionsPanel
            applicationId={application.id}
            status={application.status}
            paymentStatus={application.payment_status}
            paymentAmount={application.payment_amount}
            paymentClaimedAt={paymentClaimStatus.claimed ? paymentClaimStatus.claimedAt : null}
            isSuperAdmin={isSuperAdmin}
            adminNotes={application.admin_notes}
            credentialsToIssue={credentialsToIssue}
            issuedCredentials={issuedForThisApplication}
          />

          <div className="mt-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Activity Log</h2>
            </div>
            {activityLog.length === 0 ? (
              <div className="px-6 py-6 text-center">
                <p className="text-[13px] text-[#94A3B8]">No activity recorded yet.</p>
              </div>
            ) : (
              <div>
                {activityLog.map((entry, index) => {
                  const adminProfile = Array.isArray(entry.profiles) ? entry.profiles[0] : entry.profiles;
                  const notes = entry.notes ?? null;
                  const truncatedNotes = notes && notes.length > 100 ? `${notes.slice(0, 100)}…` : notes;

                  return (
                    <div
                      key={`${entry.action}-${entry.created_at}-${index}`}
                      className={`flex items-start gap-2.5 px-5 py-3.5 ${
                        index === activityLog.length - 1 ? "" : "border-b border-[#F8FAFF]"
                      }`}
                    >
                      <span
                        className="mt-[5px] h-2 w-2 shrink-0 rounded-badge"
                        style={{ backgroundColor: ACTIVITY_DOT_COLOR[entry.action] ?? "#94A3B8" }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-[#1E293B]">
                          {activityLabel(entry.action)}
                        </p>
                        <p className="text-[12px] text-[#94A3B8]">
                          by {entry.performed_by ? adminProfile?.full_name || "admin" : "applicant"}
                        </p>
                        {truncatedNotes && (
                          <p className="mt-0.5 text-[12px] italic leading-[1.5] text-[#64748B]">
                            {truncatedNotes}
                          </p>
                        )}
                      </div>
                      <span className="mt-[1px] shrink-0 text-[12px] text-[#CBD5E1]">
                        {formatLogTimestamp(entry.created_at)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Other Applications by This User</h2>
            </div>
            {otherApplications.length === 0 ? (
              <div className="px-5 py-5 text-center">
                <p className="text-[13px] text-[#94A3B8]">No other applications.</p>
              </div>
            ) : (
              <div>
                {otherApplications.map((other, index) => {
                  const otherTypeBadge = TYPE_BADGE[other.type];
                  const otherStatusPill = STATUS_PILL[other.status];

                  return (
                    <Link
                      key={other.id}
                      href={`/admin/applications/${other.id}`}
                      className={`flex items-center gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-[#FAFAFA] ${
                        index === otherApplications.length - 1 ? "" : "border-b border-[#F8FAFF]"
                      }`}
                    >
                      <span
                        className="rounded-[6px] px-2 py-[2px] text-[11px] font-bold"
                        style={{ backgroundColor: otherTypeBadge?.bg, color: otherTypeBadge?.color }}
                      >
                        {other.type.toUpperCase()}
                      </span>
                      {otherStatusPill && (
                        <span
                          className="rounded-badge px-2 py-[2px] text-[11px] font-semibold"
                          style={{ backgroundColor: otherStatusPill.bg, color: otherStatusPill.color }}
                        >
                          {otherStatusPill.label}
                        </span>
                      )}
                      <span className="ml-auto shrink-0 text-[12px] text-[#94A3B8]">
                        {other.submitted_at ? formatShortDate(other.submitted_at) : "-"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono,
  preWrap,
}: {
  label: string;
  value: string;
  mono?: boolean;
  preWrap?: boolean;
}) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
        {label}
      </p>
      <p
        className={`text-[14px] font-medium text-[#1E293B] ${mono ? "font-mono text-[13px]" : ""} ${
          preWrap ? "whitespace-pre-wrap" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
