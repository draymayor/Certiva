import Link from "next/link";

import { createAdminClient } from "@/lib/supabase/admin";
import { formatRelativeTime, formatShortDate, formatUSD, getInitials } from "@/lib/dashboard";

type CredentialType = "irn" | "brn" | "tmv";
type SearchParams = { type?: string; status?: string };

const STATUS_PRIORITY: Record<string, number> = {
  more_info_required: 1,
  pending: 2,
  in_review: 3,
  approved: 4,
  rejected: 5,
};

const STATUS_TABS: { key: string | undefined; label: string; countKey: keyof Counts | null }[] = [
  { key: undefined, label: "All", countKey: null },
  { key: "pending", label: "Pending", countKey: "pending" },
  { key: "in_review", label: "In Review", countKey: "inReview" },
  { key: "more_info_required", label: "More Info Required", countKey: "moreInfo" },
  { key: "approved", label: "Approved", countKey: "approved" },
  { key: "rejected", label: "Rejected", countKey: "rejected" },
];

const TYPE_TABS: { key: CredentialType | undefined; label: string; countKey: keyof Counts | null }[] = [
  { key: undefined, label: "All Types", countKey: null },
  { key: "irn", label: "IRN", countKey: "irnCount" },
  { key: "brn", label: "BRN", countKey: "brnCount" },
  { key: "tmv", label: "TMV", countKey: "tmvCount" },
];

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

const EMPTY_COPY: Record<string, { heading: string; body: string }> = {
  pending: { heading: "No pending applications", body: "No applications match the current filter." },
  in_review: { heading: "No applications in review", body: "No applications match the current filter." },
  more_info_required: {
    heading: "No applications awaiting info",
    body: "No applications match the current filter.",
  },
  approved: { heading: "No approved applications", body: "No applications match the current filter." },
  rejected: { heading: "No rejected applications", body: "No applications match the current filter." },
  irn: { heading: "No IRN applications", body: "No applications match the current filter." },
  brn: { heading: "No BRN applications", body: "No applications match the current filter." },
  tmv: { heading: "No TMV applications", body: "No applications match the current filter." },
};

type Counts = {
  pending: number;
  inReview: number;
  moreInfo: number;
  approved: number;
  rejected: number;
  irnCount: number;
  brnCount: number;
  tmvCount: number;
  total: number;
};

type DisplayRow = {
  id: string;
  type: string;
  status: string;
  paymentStatus: string;
  paymentAmount: number | null;
  submittedAt: string | null;
  createdAt: string;
  moreInfoSince: string | null;
  resubmissionCount: number;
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
  return query ? `/admin/applications?${query}` : "/admin/applications";
}

function rowAccentClasses(row: DisplayRow): string {
  if (row.status === "more_info_required") {
    return "bg-[#FFFBEB] pl-6";
  }
  return "pl-6";
}

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const typeFilter: CredentialType | undefined =
    searchParams.type === "irn" || searchParams.type === "brn" || searchParams.type === "tmv"
      ? searchParams.type
      : undefined;
  const statusFilter =
    searchParams.status && STATUS_PRIORITY[searchParams.status] ? searchParams.status : undefined;

  const adminSupabase = createAdminClient();

  let scopedQuery = adminSupabase
    .from("applications")
    .select(
      "id, user_id, type, status, payment_status, payment_amount, submitted_at, created_at, reviewed_at, updated_at, resubmission_count, profiles!applications_user_id_fkey(full_name, country)"
    )
    .not("submitted_at", "is", null);

  if (typeFilter) {
    scopedQuery = scopedQuery.eq("type", typeFilter);
  }

  const [{ data: scopedApplications }, { data: allApplications }] = await Promise.all([
    scopedQuery,
    adminSupabase.from("applications").select("status, type").not("submitted_at", "is", null),
  ]);

  const counts: Counts = (allApplications ?? []).reduce<Counts>(
    (acc, a) => {
      if (a.status === "pending") acc.pending += 1;
      if (a.status === "in_review") acc.inReview += 1;
      if (a.status === "more_info_required") acc.moreInfo += 1;
      if (a.status === "approved") acc.approved += 1;
      if (a.status === "rejected") acc.rejected += 1;
      if (a.type === "irn") acc.irnCount += 1;
      if (a.type === "brn") acc.brnCount += 1;
      if (a.type === "tmv") acc.tmvCount += 1;
      acc.total += 1;
      return acc;
    },
    {
      pending: 0,
      inReview: 0,
      moreInfo: 0,
      approved: 0,
      rejected: 0,
      irnCount: 0,
      brnCount: 0,
      tmvCount: 0,
      total: 0,
    }
  );

  type RawApplication = {
    id: string;
    user_id: string;
    type: string;
    status: string;
    payment_status: string;
    payment_amount: number | null;
    submitted_at: string | null;
    created_at: string;
    reviewed_at: string | null;
    updated_at: string | null;
    resubmission_count: number;
    profiles: { full_name: string | null; country: string | null } | { full_name: string | null; country: string | null }[] | null;
  };

  const rawApplications = (scopedApplications ?? []) as unknown as RawApplication[];

  const uniqueUserIds = Array.from(new Set(rawApplications.map((a) => a.user_id)));
  const emailEntries = await Promise.all(
    uniqueUserIds.map(async (userId) => {
      const { data } = await adminSupabase.auth.admin.getUserById(userId);
      return [userId, data.user?.email ?? null] as const;
    })
  );
  const emailMap = new Map(emailEntries);

  const displayRows: DisplayRow[] = rawApplications.map((a) => {
    const profile = Array.isArray(a.profiles) ? a.profiles[0] : a.profiles;
    return {
      id: a.id,
      type: a.type,
      status: a.status,
      paymentStatus: a.payment_status,
      paymentAmount: a.payment_amount,
      submittedAt: a.submitted_at,
      createdAt: a.created_at,
      moreInfoSince: a.reviewed_at ?? a.updated_at ?? a.created_at,
      resubmissionCount: a.resubmission_count,
      fullName: profile?.full_name ?? null,
      country: profile?.country ?? null,
      email: emailMap.get(a.user_id) ?? null,
    };
  });

  const moreInfoRows = displayRows
    .filter((r) => r.status === "more_info_required")
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));

  const mainRows = displayRows
    .filter((r) => (statusFilter ? r.status === statusFilter : true))
    .sort((a, b) => {
      const priorityDiff = (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99);
      if (priorityDiff !== 0) return priorityDiff;
      if (!a.submittedAt && !b.submittedAt) return 0;
      if (!a.submittedAt) return 1;
      if (!b.submittedAt) return -1;
      return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
    });

  const showMoreInfoSection = moreInfoRows.length > 0 && (!statusFilter || statusFilter === "more_info_required");

  const isFiltered = !!typeFilter || !!statusFilter;
  const emptyKey = statusFilter ?? typeFilter ?? null;
  const emptyCopy = emptyKey ? EMPTY_COPY[emptyKey] : null;

  const filterDescription = [
    typeFilter ? typeFilter.toUpperCase() : null,
    statusFilter ? STATUS_TABS.find((t) => t.key === statusFilter)?.label : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">Applications</h1>
          <p className="mt-1 text-[15px] text-[#64748B]">
            Review and manage all verification applications.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {counts.pending > 0 && (
            <span className="text-[14px] font-semibold text-[#3B5BDB]">{counts.pending} Pending</span>
          )}
          {counts.pending > 0 && (counts.inReview > 0 || counts.moreInfo > 0) && (
            <span className="text-[#CBD5E1]">·</span>
          )}
          {counts.inReview > 0 && (
            <span className="text-[14px] font-semibold text-[#2563EB]">{counts.inReview} In Review</span>
          )}
          {counts.inReview > 0 && counts.moreInfo > 0 && <span className="text-[#CBD5E1]">·</span>}
          {counts.moreInfo > 0 && (
            <span className="text-[14px] font-semibold text-[#D97706]">{counts.moreInfo} More Info</span>
          )}
        </div>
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
                  <span className="ml-1.5 rounded-badge bg-[#EEF2FF] px-[7px] py-[2px] text-[11px] font-bold text-[#3B5BDB]">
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

      <div className="mb-4 hidden items-center justify-between md:flex">
        <p className="text-[14px] text-[#64748B]">
          Showing {mainRows.length} application{mainRows.length === 1 ? "" : "s"}
          {filterDescription ? ` for ${filterDescription}` : ""}
        </p>
        <p className="text-[13px] text-[#94A3B8]">Sorted by: Priority</p>
      </div>

      {showMoreInfoSection && (
        <div className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#D97706]">Requires Attention</h2>
            <p className="text-[13px] text-[#94A3B8]">
              {moreInfoRows.length} application{moreInfoRows.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {moreInfoRows.map((row) => {
              const typeBadge = TYPE_BADGE[row.type];
              return (
                <Link
                  key={row.id}
                  href={`/admin/applications/${row.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border-[1.5px] border-[#FDE68A] bg-[#FFFBEB] px-6 py-[18px]"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                      style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                    >
                      {row.type.toUpperCase()}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[#1E293B]">
                        {row.fullName || "Unknown applicant"}
                      </p>
                      <p className="text-[12px] text-[#94A3B8]">
                        Submitted{" "}
                        {row.submittedAt ? formatShortDate(row.submittedAt) : "-"}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#D97706]">
                        Awaiting resubmission since{" "}
                        {row.moreInfoSince ? formatShortDate(row.moreInfoSince) : "-"}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-input bg-[#F59E0B] px-4 py-2 text-[13px] font-semibold text-[#1E293B]">
                    Review →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {mainRows.length === 0 ? (
        <div className="rounded-card border border-dashed border-[#E2E8F0] px-8 py-16 text-center">
          <span className="block text-[64px] font-bold leading-none text-[#F1F5F9]">0</span>
          <h2 className="mt-2 text-[20px] font-bold text-[#1E293B]">
            {emptyCopy?.heading ?? "No applications yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-[320px] text-[14px] leading-[1.6] text-[#64748B]">
            {emptyCopy?.body ??
              "Applications will appear here once users submit verification requests."}
          </p>
          {isFiltered && (
            <Link href="/admin/applications" className="mt-4 inline-block text-[14px] text-[#3B5BDB]">
              Clear filters →
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="md:hidden">
            {mainRows.map((row) => {
              const typeBadge = TYPE_BADGE[row.type];
              const statusPill = STATUS_PILL[row.status];
              const paymentPill = PAYMENT_PILL[row.paymentStatus];
              const moreInfo = row.status === "more_info_required";

              return (
                <Link
                  key={row.id}
                  href={`/admin/applications/${row.id}`}
                  className={`mb-2.5 block rounded-[14px] border px-5 py-[18px] ${
                    moreInfo ? "border-[#FDE68A] bg-[#FFFBEB]" : "border-[#E2E8F0] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-[15px] font-bold text-[#1E293B]">
                      {row.fullName || "Unknown applicant"}
                    </span>
                    <span
                      className="shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                      style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                    >
                      {row.type.toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {statusPill && (
                      <span
                        className="rounded-badge px-3 py-[5px] text-[12px] font-semibold"
                        style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                      >
                        {statusPill.label}
                      </span>
                    )}
                    {paymentPill && (
                      <span
                        className="rounded-badge px-2.5 py-[3px] text-[11px] font-bold"
                        style={{ backgroundColor: paymentPill.bg, color: paymentPill.color }}
                      >
                        {paymentPill.label}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F8FAFF] pt-3">
                    <span className="text-[13px] text-[#94A3B8]">
                      {row.submittedAt ? formatShortDate(row.submittedAt) : "Not submitted"}
                    </span>
                    <span className="text-[13px] font-bold text-[#3B5BDB]">Review →</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Desktop / tablet table */}
          <div className="hidden overflow-hidden rounded-card border border-[#E2E8F0] bg-white md:block">
            <div className="flex items-center gap-4 border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-3">
              <span className="flex-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Applicant
              </span>
              <span className="w-[80px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Type
              </span>
              <span className="w-[160px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Status
              </span>
              <span className="w-[110px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Payment
              </span>
              <span className="w-[130px] shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Submitted
              </span>
              <span className="hidden w-[110px] shrink-0 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8] lg:block">
                Resubmissions
              </span>
              <span className="w-[80px] shrink-0 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                Action
              </span>
            </div>

            {mainRows.map((row, index) => {
              const typeBadge = TYPE_BADGE[row.type];
              const statusPill = STATUS_PILL[row.status];
              const paymentPill = PAYMENT_PILL[row.paymentStatus];
              const relativeTime = row.submittedAt ? formatRelativeTime(row.submittedAt) : null;

              return (
                <Link
                  key={row.id}
                  href={`/admin/applications/${row.id}`}
                  className={`group flex items-center gap-4 py-[18px] pr-6 transition-colors duration-150 hover:bg-[#FAFAFA] ${
                    index === mainRows.length - 1 ? "" : "border-b border-[#F8FAFF]"
                  } ${rowAccentClasses(row)}`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[13px] font-bold text-[#3B5BDB]">
                      {getInitials(row.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#1E293B]">
                        {row.fullName || "Unknown applicant"}
                      </p>
                      <p className="truncate text-[12px] text-[#94A3B8]">{row.email || "-"}</p>
                      <p className="hidden truncate text-[12px] text-[#94A3B8] lg:block">
                        {row.country || "-"}
                      </p>
                    </div>
                  </div>

                  <span className="w-[80px] shrink-0">
                    <span
                      className="inline-flex rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                      style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                    >
                      {row.type.toUpperCase()}
                    </span>
                  </span>

                  <span className="w-[160px] shrink-0">
                    {statusPill && (
                      <span
                        className="inline-flex rounded-badge px-3 py-[5px] text-[12px] font-semibold"
                        style={{ backgroundColor: statusPill.bg, color: statusPill.color }}
                      >
                        {statusPill.label}
                      </span>
                    )}
                  </span>

                  <span className="flex w-[110px] shrink-0 flex-col gap-1">
                    {paymentPill && (
                      <span
                        className="inline-flex w-fit rounded-badge px-2.5 py-[3px] text-[11px] font-bold"
                        style={{ backgroundColor: paymentPill.bg, color: paymentPill.color }}
                      >
                        {paymentPill.label}
                      </span>
                    )}
                    <span className="text-[12px] text-[#64748B]">
                      {row.paymentAmount !== null ? formatUSD(Number(row.paymentAmount)) : "$0"}
                    </span>
                  </span>

                  <span className="w-[130px] shrink-0">
                    {row.submittedAt ? (
                      <>
                        <p className="text-[13px] text-[#1E293B]">{formatShortDate(row.submittedAt)}</p>
                        {relativeTime && (
                          <p className="mt-0.5 text-[12px] text-[#94A3B8]">{relativeTime}</p>
                        )}
                      </>
                    ) : (
                      <p className="text-[13px] italic text-[#94A3B8]">Not submitted</p>
                    )}
                  </span>

                  <span className="hidden w-[110px] shrink-0 text-center lg:block">
                    {row.resubmissionCount > 0 ? (
                      <span className="inline-flex rounded-badge bg-[#FEF3C7] px-2.5 py-[3px] text-[11px] font-bold text-[#D97706]">
                        {row.resubmissionCount} time{row.resubmissionCount === 1 ? "" : "s"}
                      </span>
                    ) : (
                      <span className="text-[14px] text-[#CBD5E1]">-</span>
                    )}
                  </span>

                  <span className="w-[80px] shrink-0 text-right text-[13px] font-medium text-[#3B5BDB] transition-colors duration-150 group-hover:text-[#2F4AC5]">
                    Review →
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
