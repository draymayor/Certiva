import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  formatDateTime,
  formatLogTimestamp,
  formatMonthYear,
  formatShortDate,
  getInitials,
  roleLabel,
} from "@/lib/dashboard";
import { CredentialActions } from "@/components/admin/credentials/CredentialActions";
import { RoleManagementCard } from "@/components/admin/users/RoleManagementCard";
import { DangerZoneCard } from "@/components/admin/users/DangerZoneCard";

type Role = "user" | "admin" | "super_admin";

const AVATAR_STYLE: Record<string, { bg: string; color: string; border?: string }> = {
  user: { bg: "#EEF2FF", color: "#3B5BDB" },
  admin: { bg: "rgba(59,91,219,0.2)", color: "#3B5BDB", border: "1.5px solid #3B5BDB" },
  super_admin: { bg: "rgba(124,58,237,0.1)", color: "#7C3AED", border: "1.5px solid #7C3AED" },
};

const ROLE_PILL: Record<string, { bg: string; color: string }> = {
  user: { bg: "#F1F5F9", color: "#475569" },
  admin: { bg: "#EEF2FF", color: "#3B5BDB" },
  super_admin: { bg: "rgba(124,58,237,0.1)", color: "#7C3AED" },
};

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

const PAYMENT_PILL: Record<string, { bg: string; color: string; label: string }> = {
  paid: { bg: "#ECFDF5", color: "#10B981", label: "✓ Paid" },
  unpaid: { bg: "#FEF2F2", color: "#EF4444", label: "✗ Unpaid" },
  refunded: { bg: "#EEF2FF", color: "#3B5BDB", label: "↩ Refunded" },
};

const ACTIVITY_DOT_COLOR: Record<string, string> = {
  application_submitted: "#3B5BDB",
  credential_issued: "#10B981",
  payment_confirmed: "#10B981",
  more_info_requested: "#F59E0B",
  application_rejected: "#EF4444",
  credential_suspended: "#F59E0B",
  credential_revoked: "#EF4444",
  role_changed: "#7C3AED",
};

const ACTIVITY_LABELS: Record<string, string> = {
  application_submitted: "Application submitted",
  payment_confirmed: "Payment confirmed",
  more_info_requested: "More information requested",
  application_rejected: "Application rejected",
  credential_issued: "Credential issued",
  credential_suspended: "Credential suspended",
  credential_reinstated: "Credential reinstated",
  credential_revoked: "Credential revoked",
  role_changed: "Role changed",
  account_flagged: "Account flagged",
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

function verificationLevel(credentialTypes: Set<string>): { label: string; color: string } {
  const level = credentialTypes.size;
  if (level >= 3) return { label: "Fully Verified ✓", color: "#10B981" };
  if (level === 2) return { label: "Mostly Verified", color: "#3B5BDB" };
  if (level === 1) return { label: "Partially Verified", color: "#F59E0B" };
  return { label: "Unverified", color: "#94A3B8" };
}

export default async function UserDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let currentAdminId: string | null = null;
  let currentAdminRole: string | null = null;
  if (auth.user) {
    currentAdminId = auth.user.id;
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    currentAdminRole = profile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  const { data: profile } = await adminSupabase.from("profiles").select("*").eq("id", params.id).maybeSingle();

  if (!profile) {
    redirect("/admin/users");
  }

  const [{ data: userData }, { data: applications }, { data: credentials }, { data: activityLogRaw }] =
    await Promise.all([
      adminSupabase.auth.admin.getUserById(params.id),
      adminSupabase
        .from("applications")
        .select("id, type, status, payment_status, payment_amount, submitted_at, created_at")
        .eq("user_id", params.id)
        .not("submitted_at", "is", null)
        .order("created_at", { ascending: false }),
      adminSupabase
        .from("credentials")
        .select("id, type, credential_number, status, issued_at, suspended_reason")
        .eq("user_id", params.id)
        .order("issued_at", { ascending: false }),
      adminSupabase
        .from("activity_log")
        .select("action, notes, created_at, performed_by, profiles!activity_log_performed_by_fkey(full_name)")
        .eq("user_id", params.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  const email = userData.user?.email ?? null;
  const lastSignInAt = userData.user?.last_sign_in_at ?? null;

  type ActivityRow = {
    action: string;
    notes: string | null;
    created_at: string;
    performed_by: string | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };
  const activityLog = (activityLogRaw ?? []) as unknown as ActivityRow[];

  const role = profile.role as Role;
  const isOwnProfile = currentAdminId === profile.id;
  const isSuperAdmin = currentAdminRole === "super_admin";

  const credentialTypeSet = new Set(
    (credentials ?? []).filter((c) => c.status === "active").map((c) => c.type)
  );
  const verification = verificationLevel(credentialTypeSet);

  const avatarStyle = AVATAR_STYLE[role];
  const rolePill = ROLE_PILL[role];

  return (
    <div>
      <Link href="/admin/users" className="mb-6 inline-block text-[14px] font-medium text-[#3B5BDB]">
        ← All Users
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[20px] font-bold"
            style={{ backgroundColor: avatarStyle?.bg, color: avatarStyle?.color, border: avatarStyle?.border }}
          >
            {getInitials(profile.full_name)}
          </span>
          <div>
            <h1 className="text-[24px] font-bold tracking-[-0.01em] text-[#1E293B]">
              {profile.full_name || "Unknown User"}
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">{email || "-"}</p>
            {rolePill && (
              <span
                className="mt-1.5 inline-flex rounded-badge px-2.5 py-1 text-[11px] font-bold"
                style={{ backgroundColor: rolePill.bg, color: rolePill.color }}
              >
                {roleLabel(role)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="#applications"
            className="rounded-[8px] border-[1.5px] border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#475569] transition-colors duration-150 hover:border-[#3B5BDB] hover:text-[#3B5BDB]"
          >
            View Applications →
          </a>
          {isSuperAdmin && !isOwnProfile && (
            <a
              href="#role-management"
              className="rounded-[8px] border-[1.5px] border-[#3B5BDB] bg-white px-4 py-2.5 text-[13px] font-medium text-[#3B5BDB] transition-colors duration-150 hover:bg-[#EEF2FF]"
            >
              Manage Role →
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[65fr_35fr]">
        <div className="order-2 lg:order-1">
          {/* Account Information */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Account Information</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
              <InfoItem label="Full Name" value={profile.full_name || "-"} />
              <InfoItem label="Email" value={email || "-"} mono />
              <InfoItem label="Phone" value={profile.phone || "Not provided"} />
              <InfoItem label="Country" value={profile.country || "Not provided"} />
              <InfoItem
                label="Date of Birth"
                value={profile.date_of_birth ? formatShortDate(profile.date_of_birth) : "Not provided"}
              />
              <InfoItem label="Account Role" value={roleLabel(role)} />
              <InfoItem label="Member Since" value={formatMonthYear(profile.created_at)} />
              <InfoItem label="Last Sign In" value={lastSignInAt ? formatDateTime(lastSignInAt) : "Never"} />
              <InfoItem label="Account ID" value={profile.id.slice(0, 8)} mono title={profile.id} />
            </div>
          </div>

          {/* Credentials */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Credentials</h2>
              <span className="text-[13px] text-[#94A3B8]">{(credentials ?? []).length} issued</span>
            </div>

            {(credentials ?? []).length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-[14px] text-[#94A3B8]">No credentials issued yet.</p>
                <p className="mt-1 text-[13px] text-[#94A3B8]">
                  Applications must be approved before credentials are issued.
                </p>
              </div>
            ) : (
              <div>
                {(credentials ?? []).map((c, index) => {
                  const typeBadge = TYPE_BADGE[c.type];
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center gap-3 px-6 py-4 ${
                        index === (credentials ?? []).length - 1 ? "" : "border-b border-[#F8FAFF]"
                      }`}
                    >
                      <span
                        className="shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                        style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                      >
                        {c.type.toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="break-all font-mono text-[13px] font-semibold text-[#1E293B]" style={{ letterSpacing: "0.04em" }}>
                          {c.credential_number}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#94A3B8]">{formatShortDate(c.issued_at)}</p>
                      </div>
                      <CredentialActions
                        credentialId={c.id}
                        type={c.type}
                        credentialNumber={c.credential_number}
                        holderFullName={profile.full_name || "Unknown holder"}
                        status={c.status}
                        role={currentAdminRole}
                        suspendedReason={c.suspended_reason}
                        compact
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-[#E2E8F0] bg-[#F8FAFF] px-6 py-3.5">
              <p className="text-[12px] text-[#94A3B8]">3 credential types available: IRN · BRN · TMV</p>
            </div>
          </div>

          {/* Applications */}
          <div id="applications" className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Applications</h2>
              <span className="text-[13px] text-[#94A3B8]">{(applications ?? []).length} total</span>
            </div>

            {(applications ?? []).length === 0 ? (
              <div className="px-6 py-8 text-center">
                <p className="text-[14px] text-[#94A3B8]">No applications submitted yet.</p>
              </div>
            ) : (
              <div>
                {(applications ?? []).map((a, index) => {
                  const typeBadge = TYPE_BADGE[a.type];
                  const statusPill = STATUS_PILL[a.status];
                  const paymentPill = PAYMENT_PILL[a.payment_status];

                  return (
                    <Link
                      key={a.id}
                      href={`/admin/applications/${a.id}`}
                      className={`flex items-center gap-3 px-6 py-4 transition-colors duration-150 hover:bg-[#FAFAFA] ${
                        index === (applications ?? []).length - 1 ? "" : "border-b border-[#F8FAFF]"
                      }`}
                    >
                      <span
                        className="shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                        style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                      >
                        {a.type.toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        {statusPill && (
                          <span
                            className="inline-flex rounded-badge px-2.5 py-[3px] text-[12px] font-semibold"
                            style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                          >
                            {statusPill.label}
                          </span>
                        )}
                        <p className="mt-1 text-[12px] text-[#94A3B8]">
                          {a.submitted_at ? formatShortDate(a.submitted_at) : "Not submitted"}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {paymentPill && (
                          <span
                            className="inline-flex w-fit rounded-badge px-2.5 py-[3px] text-[11px] font-bold"
                            style={{ backgroundColor: paymentPill.bg, color: paymentPill.color }}
                          >
                            {paymentPill.label}
                          </span>
                        )}
                        <span className="text-[12px] font-medium text-[#3B5BDB]">Review →</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="order-1 lg:order-2">
          {/* Account Summary */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Account Summary</h2>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <SummaryRow label="Credentials Issued" value={String((credentials ?? []).length)} />
              <SummaryRow label="Applications Total" value={String((applications ?? []).length)} />
              <SummaryRow label="Account Status" value="Active ✓" valueColor="#10B981" />
              <SummaryRow label="Verification Level" value={verification.label} valueColor={verification.color} />
            </div>
          </div>

          {/* Role Management (super_admin only) */}
          {isSuperAdmin && (
            <RoleManagementCard
              userId={profile.id}
              fullName={profile.full_name || "this user"}
              currentRole={role}
              isOwnProfile={isOwnProfile}
            />
          )}

          {/* Activity Log */}
          <div className="mb-6 overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFF] px-5 py-[18px]">
              <h2 className="text-[15px] font-bold text-[#1E293B]">Recent Activity</h2>
            </div>
            {activityLog.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <p className="text-[13px] text-[#94A3B8]">No activity recorded yet.</p>
              </div>
            ) : (
              <div>
                {activityLog.slice(0, 10).map((entry, index) => {
                  const performedByProfile = Array.isArray(entry.profiles) ? entry.profiles[0] : entry.profiles;
                  const notes = entry.notes;
                  const truncatedNotes = notes && notes.length > 80 ? `${notes.slice(0, 80)}…` : notes;

                  return (
                    <div
                      key={`${entry.action}-${entry.created_at}-${index}`}
                      className={`flex items-start gap-2.5 px-5 py-3.5 ${
                        index === Math.min(activityLog.length, 10) - 1 ? "" : "border-b border-[#F8FAFF]"
                      }`}
                    >
                      <span
                        className="mt-[5px] h-2 w-2 shrink-0 rounded-badge"
                        style={{ backgroundColor: ACTIVITY_DOT_COLOR[entry.action] ?? "#94A3B8" }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-medium text-[#1E293B]">{activityLabel(entry.action)}</p>
                        <p className="mt-0.5 text-[12px] text-[#94A3B8]">
                          by {entry.performed_by ? performedByProfile?.full_name || "admin" : "user"}
                        </p>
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

          {/* Danger Zone (super_admin only) */}
          {isSuperAdmin && <DangerZoneCard userId={profile.id} isOwnProfile={isOwnProfile} />}
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  mono,
  title,
}: {
  label: string;
  value: string;
  mono?: boolean;
  title?: string;
}) {
  return (
    <div>
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">{label}</p>
      <p
        title={title}
        className={`text-[14px] font-medium text-[#1E293B] ${mono ? "font-mono text-[13px]" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[14px] text-[#64748B]">{label}</span>
      <span className="text-[14px] font-semibold" style={{ color: valueColor ?? "#1E293B" }}>
        {value}
      </span>
    </div>
  );
}
