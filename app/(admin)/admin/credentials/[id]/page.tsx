import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CREDENTIAL_TYPE_NAMES, formatDateTime, formatLogTimestamp, formatMonthYear } from "@/lib/dashboard";
import { CredentialActions } from "@/components/admin/credentials/CredentialActions";

const TYPE_BADGE: Record<string, { bg: string; color: string }> = {
  irn: { bg: "#EEF2FF", color: "#3B5BDB" },
  brn: { bg: "#ECFDF5", color: "#10B981" },
  tmv: { bg: "#FEF3C7", color: "#F59E0B" },
};

const STATUS_PILL: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: "#ECFDF5", color: "#10B981", label: "● Active" },
  suspended: { bg: "#FEF3C7", color: "#D97706", label: "● Suspended" },
  revoked: { bg: "#FEF2F2", color: "#EF4444", label: "● Revoked" },
  expired: { bg: "#F3F4F6", color: "#6B7280", label: "● Expired" },
};

const ACTIVITY_LABELS: Record<string, string> = {
  credential_suspended: "Credential suspended",
  credential_reinstated: "Credential reinstated",
  credential_revoked: "Credential permanently revoked",
  credential_issued: "Credential issued",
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

export default async function CredentialDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let role: string | null = null;
  if (auth.user) {
    const { data: adminProfile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    role = adminProfile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  const { data: credentialRaw } = await adminSupabase
    .from("credentials")
    .select(
      "id, type, credential_number, status, issued_at, expires_at, suspended_at, suspended_reason, application_id, updated_at, user_id, profiles!credentials_user_id_fkey(id, full_name, country)"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (!credentialRaw) {
    redirect("/admin/credentials");
  }

  const profileRaw = credentialRaw.profiles as
    | { id: string; full_name: string | null; country: string | null }
    | { id: string; full_name: string | null; country: string | null }[]
    | null;
  const profile = Array.isArray(profileRaw) ? profileRaw[0] : profileRaw;

  const [{ data: userData }, { data: activityLogRaw }] = await Promise.all([
    adminSupabase.auth.admin.getUserById(credentialRaw.user_id),
    adminSupabase
      .from("activity_log")
      .select("action, notes, created_at, profiles!activity_log_performed_by_fkey(full_name)")
      .eq("credential_id", credentialRaw.id)
      .order("created_at", { ascending: false }),
  ]);

  const email = userData.user?.email ?? null;
  const userId = profile?.id ?? credentialRaw.user_id;

  type ActivityRow = {
    action: string;
    notes: string | null;
    created_at: string;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };
  const activityLog = (activityLogRaw ?? []) as unknown as ActivityRow[];

  const typeBadge = TYPE_BADGE[credentialRaw.type];
  const statusPill = STATUS_PILL[credentialRaw.status];
  const typeLabel = CREDENTIAL_TYPE_NAMES[credentialRaw.type.toUpperCase()] ?? credentialRaw.type.toUpperCase();

  return (
    <div>
      <Link href="/admin/credentials" className="mb-6 inline-block text-[14px] font-medium text-[#3B5BDB]">
        ← All Credentials
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="rounded-[10px] px-4 py-2 text-[14px] font-bold"
            style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
          >
            {credentialRaw.type.toUpperCase()}
          </span>
          <div>
            <h1
              className="font-mono text-[22px] font-bold text-[#1E293B]"
              style={{ letterSpacing: "0.04em" }}
            >
              {credentialRaw.credential_number}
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

        <div className="flex flex-wrap items-center gap-[10px]">
          <Link
            href={`/admin/users/${userId}`}
            className="rounded-[8px] border border-[#E2E8F0] px-4 py-2.5 text-[13px] font-medium text-[#475569]"
          >
            View Holder →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[65fr_35fr]">
        <div className="order-2 lg:order-1">
          {/* Credential Details */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Credential Details</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
              <InfoItem
                label="Credential Number"
                value={credentialRaw.credential_number}
                mono
                breakAll
                wide
              />
              <InfoItem label="Type" value={typeLabel} />
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                  Status
                </p>
                {statusPill && (
                  <span
                    className="inline-flex rounded-badge px-3 py-[5px] text-[12px] font-semibold"
                    style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                  >
                    {statusPill.label}
                  </span>
                )}
              </div>
              <InfoItem label="Issued" value={formatDateTime(credentialRaw.issued_at)} />
              <InfoItem
                label="Valid Until"
                value={credentialRaw.expires_at ? formatDateTime(credentialRaw.expires_at) : "Permanent"}
              />
              <InfoItem label="Last Updated" value={formatDateTime(credentialRaw.updated_at)} />
            </div>
          </div>

          {/* Credential Holder */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Credential Holder</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <InfoItem label="Full Name" value={profile?.full_name || "-"} />
                <InfoItem label="Email" value={email || "-"} mono />
                <InfoItem label="Country" value={profile?.country || "-"} />
                <InfoItem label="Holder ID" value={userId.slice(0, 8)} mono title={userId} />
              </div>
              <Link
                href={`/admin/users/${userId}`}
                className="mt-4 inline-block text-[14px] font-medium text-[#3B5BDB]"
              >
                View full user profile →
              </Link>
            </div>
          </div>

          {/* Public Registry Preview */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Public Registry Preview</h2>
              <p className="mt-0.5 text-[13px] text-[#94A3B8]">
                What the public sees when verifying this credential
              </p>
            </div>
            <div className="p-6">
              <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFF] p-5">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Credential Number</span>
                    <span className="font-mono text-[13px] font-semibold text-[#3B5BDB]">
                      {credentialRaw.credential_number}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Type</span>
                    <span className="text-[13px] font-semibold text-[#1E293B]">{typeLabel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Status</span>
                    {statusPill && (
                      <span
                        className="inline-flex rounded-badge px-2.5 py-[3px] text-[12px] font-bold"
                        style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                      >
                        {statusPill.label}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Holder</span>
                    <span className="text-[13px] font-semibold text-[#1E293B]">{profile?.full_name || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Issued</span>
                    <span className="text-[13px] font-semibold text-[#1E293B]">
                      {formatMonthYear(credentialRaw.issued_at)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[13px] text-[#94A3B8]">Valid Until</span>
                    <span className="text-[13px] font-semibold text-[#1E293B]">
                      {credentialRaw.expires_at ? formatMonthYear(credentialRaw.expires_at) : "Permanent"}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-[12px] italic text-[#94A3B8]">
                  Email, phone, documents and private details are never shown publicly.
                </p>
              </div>

              <a
                href={`/verify?credential=${credentialRaw.credential_number}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-[13px] font-medium text-[#3B5BDB]"
              >
                Open public listing →
              </a>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:sticky lg:top-6">
          {/* Actions */}
          <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Actions</h2>
              {statusPill && (
                <span
                  className="inline-flex rounded-badge px-2.5 py-[3px] text-[12px] font-bold"
                  style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                >
                  {statusPill.label}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-2.5 p-5">
              {credentialRaw.status === "revoked" ? (
                <div className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-4">
                  <p className="text-[13px] leading-[1.5] text-[#991B1B]">
                    This credential has been permanently revoked and cannot be reinstated.
                  </p>
                </div>
              ) : (
                <CredentialActions
                  credentialId={credentialRaw.id}
                  type={credentialRaw.type}
                  credentialNumber={credentialRaw.credential_number}
                  holderFullName={profile?.full_name || "Unknown holder"}
                  status={credentialRaw.status}
                  role={role}
                  suspendedReason={credentialRaw.suspended_reason}
                />
              )}
            </div>
          </div>

          {/* Activity Log */}
          <div className="mt-5 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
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
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-[#1E293B]">{activityLabel(entry.action)}</p>
                        <p className="text-[12px] text-[#94A3B8]">by {adminProfile?.full_name || "admin"}</p>
                        {truncatedNotes && (
                          <p className="mt-0.5 text-[12px] italic leading-[1.5] text-[#64748B]">{truncatedNotes}</p>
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
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono,
  breakAll,
  wide,
  title,
}: {
  label: string;
  value: string;
  mono?: boolean;
  breakAll?: boolean;
  wide?: boolean;
  title?: string;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">{label}</p>
      <p
        title={title}
        className={`text-[14px] font-medium text-[#1E293B] ${
          mono ? "font-mono text-[14px] font-semibold" : ""
        } ${breakAll ? "break-all" : ""}`}
        style={mono ? { letterSpacing: "0.04em" } : undefined}
      >
        {value}
      </p>
    </div>
  );
}
