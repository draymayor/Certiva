import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatShortDate, getInitials } from "@/lib/dashboard";
import { CredentialActions } from "@/components/admin/credentials/CredentialActions";

type CredentialType = "irn" | "brn" | "tmv";
type CredentialStatus = "active" | "suspended" | "revoked" | "expired";
type SearchParams = { type?: string; status?: string };

const VALID_TYPES: CredentialType[] = ["irn", "brn", "tmv"];
const VALID_STATUSES: CredentialStatus[] = ["active", "suspended", "revoked", "expired"];

type Counts = {
  active: number;
  suspended: number;
  revoked: number;
  irn: number;
  brn: number;
  tmv: number;
  total: number;
};

const STATUS_TABS: { key: CredentialStatus | undefined; label: string; countKey: keyof Counts | null; badgeColor: string }[] = [
  { key: undefined, label: "All", countKey: null, badgeColor: "#3B5BDB" },
  { key: "active", label: "Active", countKey: "active", badgeColor: "#10B981" },
  { key: "suspended", label: "Suspended", countKey: "suspended", badgeColor: "#D97706" },
  { key: "revoked", label: "Revoked", countKey: "revoked", badgeColor: "#EF4444" },
];

const TYPE_TABS: { key: CredentialType | undefined; label: string; countKey: keyof Counts | null }[] = [
  { key: undefined, label: "All Types", countKey: null },
  { key: "irn", label: "IRN", countKey: "irn" },
  { key: "brn", label: "BRN", countKey: "brn" },
  { key: "tmv", label: "TMV", countKey: "tmv" },
];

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

type DisplayRow = {
  id: string;
  type: string;
  credentialNumber: string;
  status: string;
  issuedAt: string;
  expiresAt: string | null;
  suspendedReason: string | null;
  fullName: string | null;
  country: string | null;
  email: string | null;
};

function buildHref(params: SearchParams, patch: Partial<SearchParams>): string {
  const next = { ...params, ...patch };
  const qs = new URLSearchParams();
  if (next.type) qs.set("type", next.type);
  if (next.status) qs.set("status", next.status);
  const query = qs.toString();
  return query ? `/admin/credentials?${query}` : "/admin/credentials";
}

function rowAccentClasses(status: string): string {
  if (status === "suspended") return "bg-[#FFFBEB] hover:bg-[#FEF3C7]";
  if (status === "revoked") return "bg-[#FFF8F8] hover:bg-[#FEF2F2]";
  return "hover:bg-[#FAFAFA]";
}

export default async function AdminCredentialsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const typeFilter = VALID_TYPES.includes(searchParams.type as CredentialType)
    ? (searchParams.type as CredentialType)
    : undefined;
  const statusFilter = VALID_STATUSES.includes(searchParams.status as CredentialStatus)
    ? (searchParams.status as CredentialStatus)
    : undefined;

  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let role: string | null = null;
  if (auth.user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    role = profile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  let scopedQuery = adminSupabase
    .from("credentials")
    .select(
      "id, type, credential_number, status, issued_at, expires_at, suspended_reason, application_id, user_id, profiles!credentials_user_id_fkey(full_name, country)"
    )
    .order("issued_at", { ascending: false });

  if (typeFilter) scopedQuery = scopedQuery.eq("type", typeFilter);
  if (statusFilter) scopedQuery = scopedQuery.eq("status", statusFilter);

  const [{ data: scopedCredentials }, { data: allCredentials }] = await Promise.all([
    scopedQuery,
    adminSupabase.from("credentials").select("status, type"),
  ]);

  const counts: Counts = (allCredentials ?? []).reduce<Counts>(
    (acc, c) => {
      if (c.status === "active") acc.active += 1;
      if (c.status === "suspended") acc.suspended += 1;
      if (c.status === "revoked") acc.revoked += 1;
      if (c.type === "irn") acc.irn += 1;
      if (c.type === "brn") acc.brn += 1;
      if (c.type === "tmv") acc.tmv += 1;
      acc.total += 1;
      return acc;
    },
    { active: 0, suspended: 0, revoked: 0, irn: 0, brn: 0, tmv: 0, total: 0 }
  );

  type RawCredential = {
    id: string;
    type: string;
    credential_number: string;
    status: string;
    issued_at: string;
    expires_at: string | null;
    suspended_reason: string | null;
    application_id: string;
    user_id: string;
    profiles: { full_name: string | null; country: string | null } | { full_name: string | null; country: string | null }[] | null;
  };

  const rawCredentials = (scopedCredentials ?? []) as unknown as RawCredential[];

  const uniqueUserIds = Array.from(new Set(rawCredentials.map((c) => c.user_id)));
  const emailEntries = await Promise.all(
    uniqueUserIds.map(async (userId) => {
      const { data } = await adminSupabase.auth.admin.getUserById(userId);
      return [userId, data.user?.email ?? null] as const;
    })
  );
  const emailMap = new Map(emailEntries);

  const rows: DisplayRow[] = rawCredentials.map((c) => {
    const profile = Array.isArray(c.profiles) ? c.profiles[0] : c.profiles;
    return {
      id: c.id,
      type: c.type,
      credentialNumber: c.credential_number,
      status: c.status,
      issuedAt: c.issued_at,
      expiresAt: c.expires_at,
      suspendedReason: c.suspended_reason,
      fullName: profile?.full_name ?? null,
      country: profile?.country ?? null,
      email: emailMap.get(c.user_id) ?? null,
    };
  });

  const isFiltered = !!typeFilter || !!statusFilter;
  const emptyHeading = statusFilter
    ? `No ${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} credentials`
    : typeFilter
      ? `No ${typeFilter.toUpperCase()} credentials`
      : "No credentials issued yet";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">Credentials</h1>
          <p className="mt-1 text-[15px] text-[#64748B]">Manage all issued Certiva credentials.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[14px] font-semibold text-[#10B981]">{counts.active} Active</span>
          {(counts.suspended > 0 || counts.revoked > 0) && <span className="text-[#CBD5E1]">·</span>}
          {counts.suspended > 0 && (
            <span className="text-[14px] font-semibold text-[#D97706]">{counts.suspended} Suspended</span>
          )}
          {counts.suspended > 0 && counts.revoked > 0 && <span className="text-[#CBD5E1]">·</span>}
          {counts.revoked > 0 && (
            <span className="text-[14px] font-semibold text-[#EF4444]">{counts.revoked} Revoked</span>
          )}
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "TOTAL ISSUED", value: counts.total, color: "#1E293B" },
          { label: "ACTIVE", value: counts.active, color: "#10B981" },
          { label: "SUSPENDED", value: counts.suspended, color: "#D97706" },
          { label: "IRN", value: counts.irn, color: "#3B5BDB" },
          { label: "BRN", value: counts.brn, color: "#10B981" },
          { label: "TMV", value: counts.tmv, color: "#F59E0B" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">{stat.label}</p>
            <p className="mt-1 text-[28px] font-bold" style={{ color: stat.color }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 overflow-hidden rounded-[12px] border border-[#E2E8F0]">
        <div
          className="flex gap-0 overflow-x-auto border-b border-[#E2E8F0] bg-[#F8FAFF] px-5"
          style={{ scrollbarWidth: "none" }}
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count = tab.countKey ? counts[tab.countKey] : null;

            return (
              <Link
                key={tab.label}
                href={buildHref(searchParams, { status: tab.key })}
                className={`shrink-0 whitespace-nowrap border-b-2 px-5 py-[14px] text-[14px] transition-all duration-150 ${
                  active
                    ? "border-[#3B5BDB] font-semibold text-[#3B5BDB]"
                    : "border-transparent font-medium text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                {tab.label}
                {!!count && (
                  <span
                    className="ml-1.5 rounded-badge px-[7px] py-[2px] text-[11px] font-bold text-white"
                    style={{ backgroundColor: tab.badgeColor }}
                  >
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex gap-0 overflow-x-auto bg-white px-5" style={{ scrollbarWidth: "none" }}>
          {TYPE_TABS.map((tab) => {
            const active = typeFilter === tab.key;
            const count = tab.countKey ? counts[tab.countKey] : null;

            return (
              <Link
                key={tab.label}
                href={buildHref(searchParams, { type: tab.key })}
                className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-[10px] text-[13px] transition-all duration-150 ${
                  active
                    ? "border-[#3B5BDB] font-semibold text-[#3B5BDB]"
                    : "border-transparent font-medium text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                {tab.label}
                {!!count && (
                  <span className="ml-1.5 rounded-badge bg-[#EEF2FF] px-[7px] py-[2px] text-[11px] font-bold text-[#3B5BDB]">
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-[14px] text-[#64748B]">
          Showing {rows.length} credential{rows.length === 1 ? "" : "s"}
        </p>
        <p className="text-[13px] text-[#94A3B8]">Sorted by: Issue Date (newest first)</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-[#E2E8F0] px-8 py-16 text-center">
          <span className="block text-[64px] font-bold leading-none text-[#F1F5F9]">0</span>
          <h2 className="mt-2 text-[20px] font-bold text-[#1E293B]">{emptyHeading}</h2>
          <p className="mx-auto mt-2 max-w-[320px] text-[14px] leading-[1.6] text-[#64748B]">
            {isFiltered
              ? "No credentials match the current filter."
              : "Credentials will appear here once applications are approved."}
          </p>
          {isFiltered && (
            <Link href="/admin/credentials" className="mt-4 inline-block text-[14px] text-[#3B5BDB]">
              Clear filters →
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="md:hidden">
            {rows.map((row) => {
              const typeBadge = TYPE_BADGE[row.type];
              const statusPill = STATUS_PILL[row.status];
              const tinted =
                row.status === "suspended"
                  ? "border-[#FDE68A] bg-[#FFFBEB]"
                  : row.status === "revoked"
                    ? "border-[#FECACA] bg-[#FFF8F8]"
                    : "border-[#E2E8F0] bg-white";

              return (
                <div key={row.id} className={`mb-2.5 rounded-[14px] border px-5 py-[18px] ${tinted}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[14px] font-bold text-[#1E293B]">
                      {row.fullName || "Unknown holder"}
                    </span>
                    {statusPill && (
                      <span
                        className="shrink-0 rounded-badge px-2.5 py-[4px] text-[11px] font-bold"
                        style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                      >
                        {statusPill.label}
                      </span>
                    )}
                  </div>

                  <div className="mt-2">
                    <p className="break-all font-mono text-[13px] font-semibold text-[#475569]">
                      {row.credentialNumber}
                    </p>
                    {typeBadge && (
                      <span
                        className="mt-1.5 inline-flex rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                        style={{ backgroundColor: typeBadge.bg, color: typeBadge.color }}
                      >
                        {row.type.toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F8FAFF] pt-3">
                    <span className="text-[13px] text-[#94A3B8]">{formatShortDate(row.issuedAt)}</span>
                    <CredentialActions
                      credentialId={row.id}
                      type={row.type}
                      credentialNumber={row.credentialNumber}
                      holderFullName={row.fullName || "Unknown holder"}
                      status={row.status}
                      role={role}
                      suspendedReason={row.suspendedReason}
                      compact
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop / tablet table */}
          <div className="hidden overflow-hidden rounded-card border border-[#E2E8F0] bg-white md:block">
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-3">
              <span className="flex-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Holder
              </span>
              <span className="w-[200px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Credential
              </span>
              <span className="w-[80px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Type
              </span>
              <span className="w-[130px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Status
              </span>
              <span className="w-[120px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Issued
              </span>
              <span className="w-[160px] shrink-0 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Actions
              </span>
            </div>

            {rows.map((row, index) => {
              const typeBadge = TYPE_BADGE[row.type];
              const statusPill = STATUS_PILL[row.status];

              return (
                <div
                  key={row.id}
                  className={`flex items-center gap-4 px-6 py-4 transition-colors duration-150 ${rowAccentClasses(row.status)} ${
                    index === rows.length - 1 ? "" : "border-b border-[#F8FAFF]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[12px] font-bold text-[#3B5BDB]">
                      {getInitials(row.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-[#1E293B]">
                        {row.fullName || "Unknown holder"}
                      </p>
                      <p className="truncate text-[12px] text-[#94A3B8]">{row.email || "—"}</p>
                      <p className="hidden truncate text-[12px] text-[#94A3B8] lg:block">
                        {row.country || "—"}
                      </p>
                    </div>
                  </div>

                  <span className="w-[200px] shrink-0 break-all font-mono text-[13px] font-semibold text-[#1E293B]" style={{ letterSpacing: "0.04em" }}>
                    {row.credentialNumber}
                  </span>

                  <span className="w-[80px] shrink-0">
                    {typeBadge && (
                      <span
                        className="inline-flex rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                        style={{ backgroundColor: typeBadge.bg, color: typeBadge.color }}
                      >
                        {row.type.toUpperCase()}
                      </span>
                    )}
                  </span>

                  <span className="w-[130px] shrink-0">
                    {statusPill && (
                      <span
                        className="inline-flex rounded-badge px-2.5 py-1 text-[12px] font-bold"
                        style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                      >
                        {statusPill.label}
                      </span>
                    )}
                  </span>

                  <span className="w-[120px] shrink-0">
                    <p className="text-[13px] text-[#1E293B]">{formatShortDate(row.issuedAt)}</p>
                    <p className="mt-0.5 text-[12px] text-[#94A3B8]">
                      {row.expiresAt ? formatShortDate(row.expiresAt) : "Permanent"}
                    </p>
                  </span>

                  <span className="w-[160px] shrink-0">
                    <CredentialActions
                      credentialId={row.id}
                      type={row.type}
                      credentialNumber={row.credentialNumber}
                      holderFullName={row.fullName || "Unknown holder"}
                      status={row.status}
                      role={role}
                      suspendedReason={row.suspendedReason}
                    />
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
