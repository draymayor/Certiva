import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatShortDate, formatRelativeTime, getInitials, roleLabel } from "@/lib/dashboard";
import { UserSearchForm } from "@/components/admin/users/UserSearchForm";
import { QuickPromoteButton } from "@/components/admin/users/QuickPromoteButton";

type Role = "user" | "admin" | "super_admin";
type SearchParams = { role?: string; search?: string };

const VALID_ROLES: Role[] = ["user", "admin", "super_admin"];

type Counts = {
  user: number;
  admin: number;
  super_admin: number;
  total: number;
};

const ROLE_TABS: { key: Role | undefined; label: string; countKey: keyof Counts | null }[] = [
  { key: undefined, label: "All Roles", countKey: null },
  { key: "user", label: "Users", countKey: "user" },
  { key: "admin", label: "Admins", countKey: "admin" },
  { key: "super_admin", label: "Super Admins", countKey: "super_admin" },
];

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

type DisplayRow = {
  id: string;
  fullName: string | null;
  email: string | null;
  country: string | null;
  role: string;
  createdAt: string;
  applicationCount: number;
  credentialCount: number;
};

function buildHref(params: SearchParams, patch: Partial<SearchParams>): string {
  const next = { ...params, ...patch };
  const qs = new URLSearchParams();
  if (next.role) qs.set("role", next.role);
  if (next.search) qs.set("search", next.search);
  const query = qs.toString();
  return query ? `/admin/users?${query}` : "/admin/users";
}

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const roleFilter = VALID_ROLES.includes(searchParams.role as Role) ? (searchParams.role as Role) : undefined;
  const searchTerm = searchParams.search?.trim() || undefined;

  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let currentRole: string | null = null;
  if (auth.user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", auth.user.id).single();
    currentRole = profile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  const [{ data: allProfiles }, { data: allApplications }, { data: allCredentials }] = await Promise.all([
    adminSupabase.from("profiles").select("role"),
    adminSupabase.from("applications").select("user_id").not("submitted_at", "is", null),
    adminSupabase.from("credentials").select("user_id").eq("status", "active"),
  ]);

  const counts: Counts = (allProfiles ?? []).reduce<Counts>(
    (acc, p) => {
      if (p.role === "user") acc.user += 1;
      if (p.role === "admin") acc.admin += 1;
      if (p.role === "super_admin") acc.super_admin += 1;
      acc.total += 1;
      return acc;
    },
    { user: 0, admin: 0, super_admin: 0, total: 0 }
  );

  const applicationCountMap = new Map<string, number>();
  for (const a of allApplications ?? []) {
    applicationCountMap.set(a.user_id, (applicationCountMap.get(a.user_id) ?? 0) + 1);
  }

  const credentialCountMap = new Map<string, number>();
  for (const c of allCredentials ?? []) {
    credentialCountMap.set(c.user_id, (credentialCountMap.get(c.user_id) ?? 0) + 1);
  }

  let profilesQuery = adminSupabase
    .from("profiles")
    .select("id, full_name, phone, country, role, created_at")
    .order("created_at", { ascending: false });

  if (roleFilter) profilesQuery = profilesQuery.eq("role", roleFilter);

  const { data: scopedProfiles } = await profilesQuery;

  type RawProfile = {
    id: string;
    full_name: string | null;
    phone: string | null;
    country: string | null;
    role: string;
    created_at: string;
  };

  const rawProfiles = (scopedProfiles ?? []) as RawProfile[];

  const emailEntries = await Promise.all(
    rawProfiles.map(async (p) => {
      const { data } = await adminSupabase.auth.admin.getUserById(p.id);
      return [p.id, data.user?.email ?? null] as const;
    })
  );
  const emailMap = new Map(emailEntries);

  let rows: DisplayRow[] = rawProfiles.map((p) => ({
    id: p.id,
    fullName: p.full_name,
    email: emailMap.get(p.id) ?? null,
    country: p.country,
    role: p.role,
    createdAt: p.created_at,
    applicationCount: applicationCountMap.get(p.id) ?? 0,
    credentialCount: credentialCountMap.get(p.id) ?? 0,
  }));

  if (searchTerm) {
    const lower = searchTerm.toLowerCase();
    rows = rows.filter(
      (r) => r.fullName?.toLowerCase().includes(lower) || r.email?.toLowerCase().includes(lower)
    );
  }

  const isFiltered = !!roleFilter || !!searchTerm;
  const emptyHeading = searchTerm ? "No users found" : "No accounts yet";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">Users</h1>
          <p className="mt-1 text-[15px] text-[#64748B]">Manage all registered Certiva accounts.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[14px] font-semibold text-[#1E293B]">{counts.user} Users</span>
          {counts.admin > 0 && (
            <>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[14px] font-semibold text-[#3B5BDB]">{counts.admin} Admins</span>
            </>
          )}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "TOTAL ACCOUNTS", value: counts.total, color: "#1E293B" },
          { label: "USERS", value: counts.user, color: "#1E293B" },
          { label: "ADMINS", value: counts.admin, color: "#3B5BDB" },
          { label: "SUPER ADMINS", value: counts.super_admin, color: "#7C3AED" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">{stat.label}</p>
            <p className="mt-1 text-[28px] font-bold" style={{ color: stat.color }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white">
        <div className="flex items-center gap-3 border-b border-[#E2E8F0] px-5 py-4">
          <UserSearchForm role={roleFilter} search={searchTerm} />
        </div>

        <div className="flex gap-0 overflow-x-auto bg-white px-5" style={{ scrollbarWidth: "none" }}>
          {ROLE_TABS.map((tab) => {
            const active = roleFilter === tab.key;
            const count = tab.countKey ? counts[tab.countKey] : null;

            return (
              <Link
                key={tab.label}
                href={buildHref(searchParams, { role: tab.key })}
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
          Showing {rows.length} account{rows.length === 1 ? "" : "s"}
          {searchTerm ? ` · results for '${searchTerm}'` : ""}
        </p>
        <p className="text-[13px] text-[#94A3B8]">Sorted by: Newest first</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-card border border-dashed border-[#E2E8F0] px-8 py-16 text-center">
          <span className="block text-[64px] font-bold leading-none text-[#F1F5F9]">0</span>
          <h2 className="mt-2 text-[20px] font-bold text-[#1E293B]">{emptyHeading}</h2>
          {isFiltered && (
            <Link href="/admin/users" className="mt-4 inline-block text-[14px] text-[#3B5BDB]">
              Clear search →
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="md:hidden">
            {rows.map((row) => {
              const avatarStyle = AVATAR_STYLE[row.role];
              const rolePill = ROLE_PILL[row.role];
              const isElevated = row.role === "admin" || row.role === "super_admin";

              return (
                <div
                  key={row.id}
                  className={`relative mb-2.5 rounded-[14px] border px-5 py-[18px] ${
                    isElevated ? "border-[#E2E8F0] bg-[#F8FAFF]" : "border-[#E2E8F0] bg-white"
                  }`}
                >
                  <Link href={`/admin/users/${row.id}`} className="absolute inset-0 z-0" aria-label="View user" />
                  <div className="relative z-10 flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                      style={{ backgroundColor: avatarStyle?.bg, color: avatarStyle?.color, border: avatarStyle?.border }}
                    >
                      {getInitials(row.fullName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[#1E293B]">
                        {row.fullName || "Unknown"}
                      </p>
                      <p className="truncate text-[12px] text-[#94A3B8]">{row.email || "—"}</p>
                    </div>
                  </div>

                  <div className="relative z-10 mt-3 flex items-center gap-2">
                    {rolePill && (
                      <span
                        className="rounded-badge px-2.5 py-[3px] text-[11px] font-bold"
                        style={{ backgroundColor: rolePill.bg, color: rolePill.color }}
                      >
                        {roleLabel(row.role)}
                      </span>
                    )}
                    <span className="text-[12px] text-[#94A3B8]">
                      {row.credentialCount} credential{row.credentialCount === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="relative z-20 mt-3 flex items-center justify-between border-t border-[#F8FAFF] pt-3">
                    <span className="text-[13px] text-[#94A3B8]">{formatShortDate(row.createdAt)}</span>
                    <Link href={`/admin/users/${row.id}`} className="text-[13px] font-medium text-[#3B5BDB]">
                      View →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop / tablet table */}
          <div className="hidden overflow-hidden rounded-card border border-[#E2E8F0] bg-white md:block">
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-3">
              <span className="flex-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                User
              </span>
              <span className="w-[120px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Role
              </span>
              <span className="w-[110px] shrink-0 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Credentials
              </span>
              <span className="w-[110px] shrink-0 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Applications
              </span>
              <span className="w-[120px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Joined
              </span>
              <span className="w-[100px] shrink-0 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Actions
              </span>
            </div>

            {rows.map((row, index) => {
              const avatarStyle = AVATAR_STYLE[row.role];
              const rolePill = ROLE_PILL[row.role];
              const isElevated = row.role === "admin" || row.role === "super_admin";
              const relativeTime = formatRelativeTime(row.createdAt);
              const showPromote = currentRole === "super_admin" && row.role === "user";

              return (
                <div
                  key={row.id}
                  className={`relative flex items-center gap-4 py-4 pr-6 transition-colors duration-150 hover:bg-[#FAFAFA] ${
                    index === rows.length - 1 ? "" : "border-b border-[#F8FAFF]"
                  } ${isElevated ? "bg-[#F8FAFF] pl-6" : "pl-6"}`}
                >
                  <Link href={`/admin/users/${row.id}`} className="absolute inset-0 z-0" aria-label="View user" />

                  <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-bold"
                      style={{ backgroundColor: avatarStyle?.bg, color: avatarStyle?.color, border: avatarStyle?.border }}
                    >
                      {getInitials(row.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#1E293B]">
                        {row.fullName || "Unknown"}
                      </p>
                      <p className="truncate text-[12px] text-[#94A3B8]">{row.email || "—"}</p>
                      <p className="hidden truncate text-[12px] text-[#94A3B8] lg:block">{row.country || "—"}</p>
                    </div>
                  </div>

                  <span className="relative z-10 w-[120px] shrink-0">
                    {rolePill && (
                      <span
                        className="inline-flex rounded-badge px-2.5 py-1 text-[11px] font-bold"
                        style={{ backgroundColor: rolePill.bg, color: rolePill.color }}
                      >
                        {roleLabel(row.role)}
                      </span>
                    )}
                  </span>

                  <span className="relative z-10 w-[110px] shrink-0 text-center">
                    <p className="text-[15px] font-semibold text-[#1E293B]">{row.credentialCount}</p>
                    <p className="text-[12px] text-[#94A3B8]">of 3</p>
                  </span>

                  <span className="relative z-10 w-[110px] shrink-0 text-center">
                    <p className="text-[15px] font-semibold text-[#1E293B]">{row.applicationCount}</p>
                    <p className="text-[12px] text-[#94A3B8]">total</p>
                  </span>

                  <span className="relative z-10 w-[120px] shrink-0">
                    <p className="text-[13px] text-[#1E293B]">{formatShortDate(row.createdAt)}</p>
                    {relativeTime && <p className="mt-0.5 text-[12px] text-[#94A3B8]">{relativeTime}</p>}
                  </span>

                  <span className="relative z-20 flex w-[100px] shrink-0 items-center justify-end gap-1.5">
                    {showPromote && <QuickPromoteButton userId={row.id} />}
                    <Link href={`/admin/users/${row.id}`} className="text-[13px] font-medium text-[#3B5BDB]">
                      View →
                    </Link>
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
