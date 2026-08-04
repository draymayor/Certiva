import Link from "next/link";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { StatCard } from "@/components/admin/StatCard";
import { formatShortDate } from "@/lib/dashboard";
import { StatusPill, type ApplicationStatus } from "@/components/shared/StatusPill";

const CREDENTIAL_BADGE: Record<string, string> = {
  irn: "bg-[#3B5BDB]/20 text-[#93A8F4]",
  brn: "bg-[#10B981]/20 text-[#6EE7B7]",
  tmv: "bg-[#F59E0B]/20 text-[#FCD34D]",
};

export default async function AdminOverviewPage() {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  let role: string | null = null;
  if (auth.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", auth.user.id)
      .single();
    role = profile?.role ?? null;
  }

  const adminSupabase = createAdminClient();

  const [
    { data: applications },
    { data: credentials },
    { count: totalUsers },
    { data: recentApplications },
  ] = await Promise.all([
    adminSupabase.from("applications").select("status").not("submitted_at", "is", null),
    adminSupabase.from("credentials").select("type, status"),
    adminSupabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "user"),
    adminSupabase
      .from("applications")
      .select(
        "id, type, status, payment_status, submitted_at, created_at, profiles!applications_user_id_fkey(full_name)"
      )
      .not("submitted_at", "is", null)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const apps = applications ?? [];
  const pendingCount = apps.filter((a) => a.status === "pending").length;
  const inReviewCount = apps.filter((a) => a.status === "in_review").length;
  const moreInfoCount = apps.filter((a) => a.status === "more_info_required").length;
  const approvedCount = apps.filter((a) => a.status === "approved").length;
  const rejectedCount = apps.filter((a) => a.status === "rejected").length;
  const totalApplications = apps.length;

  const activeCredentials = (credentials ?? []).filter((c) => c.status === "active");
  const irnCount = activeCredentials.filter((c) => c.type === "irn").length;
  const brnCount = activeCredentials.filter((c) => c.type === "brn").length;
  const tmvCount = activeCredentials.filter((c) => c.type === "tmv").length;
  const totalCredentials = activeCredentials.length;

  const userCount = totalUsers ?? 0;

  const needsAttention = pendingCount + moreInfoCount;
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const recent = (recentApplications ?? []) as unknown as Array<{
    id: string;
    type: string;
    status: string;
    payment_status: string;
    submitted_at: string | null;
    created_at: string;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  }>;

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">
            Admin Overview
          </h1>
          <p className="mt-1 text-[15px] text-[#64748B]">
            Certiva verification platform management.
          </p>
        </div>
        <p className="text-[14px] text-[#94A3B8]">{todayLabel}</p>
      </div>

      {needsAttention > 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-card border border-[#3B5BDB]/20 bg-[#EEF2FF] px-6 py-5">
          <div>
            <p className="text-[16px] font-semibold text-[#1E293B]">
              {needsAttention} application{needsAttention === 1 ? "" : "s"} require your
              attention
            </p>
            <p className="mt-1 text-[13px] text-[#64748B]">
              {pendingCount} pending · {moreInfoCount} awaiting resubmission
            </p>
          </div>
          <Link
            href="/admin/applications"
            className="rounded-button bg-[#3B5BDB] px-5 py-2.5 text-[14px] font-semibold text-white"
          >
            Review Now →
          </Link>
        </div>
      )}

      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="TOTAL APPLICATIONS"
          labelColor="#64748B"
          value={totalApplications}
          valueColor="#1E293B"
          sub="All time"
        />
        <StatCard
          label="PENDING REVIEW"
          labelColor="#3B5BDB"
          value={pendingCount}
          valueColor="#3B5BDB"
          sub="Awaiting review"
        />
        <StatCard
          label="IN REVIEW"
          labelColor="#2563EB"
          value={inReviewCount}
          valueColor="#2563EB"
          sub="Currently reviewing"
        />
        <StatCard
          label="MORE INFO NEEDED"
          labelColor="#D97706"
          value={moreInfoCount}
          valueColor="#D97706"
          sub="Awaiting resubmission"
        />
        <StatCard
          label="APPROVED"
          labelColor="#059669"
          value={approvedCount}
          valueColor="#059669"
          sub="Credentials issued"
        />
        <StatCard
          label="REJECTED"
          labelColor="#DC2626"
          value={rejectedCount}
          valueColor="#DC2626"
          sub="Applications rejected"
        />
        <StatCard
          label="CREDENTIALS ISSUED"
          labelColor="#7C3AED"
          value={totalCredentials}
          valueColor="#7C3AED"
          sub={`${irnCount} IRN · ${brnCount} BRN · ${tmvCount} TMV`}
        />
        <StatCard
          label="REGISTERED USERS"
          labelColor="#EA580C"
          value={userCount}
          valueColor="#EA580C"
          sub="Certiva accounts"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="rounded-card border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-5">
            <h2 className="text-[16px] font-bold text-[#1E293B]">Recent Applications</h2>
            <Link href="/admin/applications" className="text-[13px] font-medium text-[#3B5BDB]">
              View all →
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="px-6 py-10 text-center text-[14px] text-[#94A3B8]">
              No applications yet.
            </div>
          ) : (
            <div>
              {recent.map((application, index) => {
                const typeKey = application.type.toLowerCase();
                const applicantProfile = Array.isArray(application.profiles)
                  ? application.profiles[0]
                  : application.profiles;

                return (
                  <Link
                    key={application.id}
                    href={`/admin/applications/${application.id}`}
                    className={`flex items-center gap-3 px-6 py-4 transition-colors hover:bg-[#F8FAFF] ${
                      index === recent.length - 1 ? "" : "border-b border-[#E2E8F0]"
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded-[8px] px-2.5 py-[5px] text-[11px] font-bold uppercase ${
                        CREDENTIAL_BADGE[typeKey] ?? "bg-[#F1F5F9] text-[#1E293B]"
                      }`}
                    >
                      {application.type}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[#1E293B]">
                        {applicantProfile?.full_name || "Unknown applicant"}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#94A3B8]">
                        {formatShortDate(application.submitted_at ?? application.created_at)}
                      </p>
                    </div>

                    <StatusPill status={application.status as ApplicationStatus} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-card border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] px-6 py-5">
            <h2 className="text-[16px] font-bold text-[#1E293B]">Quick Actions</h2>
          </div>

          <div>
            <QuickActionRow
              href="/admin/applications?status=pending"
              label="Review pending applications"
              count={pendingCount}
            />
            <QuickActionRow
              href="/admin/applications?status=more_info_required"
              label="Applications needing more info"
              count={moreInfoCount}
            />
            <QuickActionRow href="/admin/credentials" label="Manage all credentials" />
            <QuickActionRow href="/admin/users" label="View all users" />
            {role === "super_admin" && (
              <QuickActionRow href="/admin/settings" label="Platform settings" last />
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-card border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-6 py-5">
          <h2 className="text-[16px] font-bold text-[#1E293B]">Credential Breakdown</h2>
        </div>

        <div className="grid gap-5 p-6 lg:grid-cols-3">
          <CredentialBreakdownBlock
            label="IRN"
            labelColor="#3B5BDB"
            fillColor="#3B5BDB"
            description="Identity Reference Number"
            count={irnCount}
            totalUsers={userCount}
          />
          <CredentialBreakdownBlock
            label="BRN"
            labelColor="#059669"
            fillColor="#10B981"
            description="Business Reference Number"
            count={brnCount}
            totalUsers={userCount}
          />
          <CredentialBreakdownBlock
            label="TMV"
            labelColor="#D97706"
            fillColor="#F59E0B"
            description="Trusted Merchant Verification"
            count={tmvCount}
            totalUsers={userCount}
          />
        </div>
      </div>
    </div>
  );
}

function QuickActionRow({
  href,
  label,
  count,
  last,
}: {
  href: string;
  label: string;
  count?: number;
  last?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center justify-between px-6 py-4 transition-colors hover:bg-[#F8FAFF] ${
        last ? "" : "border-b border-[#E2E8F0]"
      }`}
    >
      <span className="text-[14px] font-medium text-[#475569] transition-colors group-hover:text-[#1E293B]">
        {label}
      </span>
      <span className="flex items-center gap-2">
        {!!count && (
          <span className="rounded-badge bg-[#3B5BDB] px-2 py-[2px] text-[11px] font-bold text-white">
            {count}
          </span>
        )}
        <span className="text-[14px] text-[#CBD5E1] transition-colors group-hover:text-[#3B5BDB]">
          →
        </span>
      </span>
    </Link>
  );
}

function CredentialBreakdownBlock({
  label,
  labelColor,
  fillColor,
  description,
  count,
  totalUsers,
}: {
  label: string;
  labelColor: string;
  fillColor: string;
  description: string;
  count: number;
  totalUsers: number;
}) {
  const percent = totalUsers > 0 ? Math.min(100, (count / totalUsers) * 100) : 0;

  return (
    <div>
      <p
        className="text-[13px] font-bold tracking-[0.06em]"
        style={{ color: labelColor }}
      >
        {label}
      </p>
      <p className="mt-0.5 text-[12px] text-[#94A3B8]">{description}</p>
      <p className="mt-3 text-[32px] font-bold text-[#1E293B]">{count}</p>
      <div className="mt-2 h-1 rounded-badge bg-[#F1F5F9]">
        <div
          className="h-1 rounded-badge"
          style={{ width: `${percent}%`, backgroundColor: fillColor }}
        />
      </div>
      <p className="mt-1.5 text-[12px] text-[#94A3B8]">of {totalUsers} users verified</p>
    </div>
  );
}
