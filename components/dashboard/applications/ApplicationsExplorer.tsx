"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { formatShortDate } from "@/lib/dashboard";

export type ApplicationRow = {
  id: string;
  type: "irn" | "brn" | "tmv";
  status: string;
  payment_status: string;
  payment_amount: number | null;
  submitted_at: string | null;
  created_at: string;
  more_info_message: string | null;
  rejection_reason: string | null;
  resubmission_count: number;
  credential_id: string | null;
  credential_number: string | null;
  credential_status: string | null;
};

type FilterKey = "all" | "irn" | "brn" | "tmv" | "completed";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "irn", label: "IRN" },
  { key: "brn", label: "BRN" },
  { key: "tmv", label: "TMV" },
  { key: "completed", label: "Completed" },
];

const TYPE_NAMES: Record<string, string> = {
  irn: "Identity Reference Number",
  brn: "Business Reference Number",
  tmv: "Trusted Merchant Verification",
};

const TYPE_BADGE_STYLES: Record<string, { bg: string; color: string }> = {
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

const CREDENTIAL_STATUS_PILL: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: "#ECFDF5", color: "#10B981", label: "Active" },
  suspended: { bg: "#FEF3C7", color: "#D97706", label: "Suspended" },
  revoked: { bg: "#FEF2F2", color: "#EF4444", label: "Revoked" },
};

const EMPTY_MESSAGES: Record<FilterKey, string> = {
  all: "",
  irn: "You haven't applied for an Identity Reference Number yet.",
  brn: "You haven't applied for a Business Reference Number yet.",
  tmv: "You haven't applied for a Trusted Merchant Verification yet.",
  completed:
    "No completed applications yet. Applications appear here once approved or rejected.",
};

function Pill({ bg, color, label }: { bg: string; color: string; label: string }) {
  return (
    <span
      className="inline-flex shrink-0 items-center rounded-badge px-2.5 py-1 text-xs font-semibold"
      style={{ backgroundColor: bg, color }}
    >
      {label}
    </span>
  );
}

function truncateCredentialNumber(value: string): string {
  return value.length > 16 ? `${value.slice(0, 16)}…` : value;
}

function formatAmount(amount: number | null): string {
  if (amount === null || amount === undefined) return "$0.00";
  return `$${Number(amount).toFixed(2)}`;
}

function ApplyDropdown() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full sm:w-auto">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-center gap-1.5 rounded-input bg-primary px-4 py-[9px] text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-dark sm:w-auto"
      >
        Apply for Credential <span className="text-xs">∨</span>
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-20 mt-2 min-w-[180px] rounded-card border border-border bg-white p-2"
          style={{ boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
        >
          {[
            { label: "Apply for IRN", href: "/apply/irn" },
            { label: "Apply for BRN", href: "/apply/brn" },
            { label: "Apply for TMV", href: "/apply/tmv" },
          ].map((option) => (
            <Link
              key={option.href}
              href={option.href}
              className="block rounded-input px-4 py-2.5 text-sm text-[#475569] transition-colors duration-150 hover:bg-section-alt hover:text-heading"
              onClick={() => setOpen(false)}
            >
              {option.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function ApplicationRowItem({ application }: { application: ApplicationRow }) {
  const typeBadge = TYPE_BADGE_STYLES[application.type];
  const statusPill = STATUS_PILL[application.status];
  const paymentPill = PAYMENT_PILL[application.payment_status];
  const href = `/apply/${application.type}/status/${application.id}`;

  return (
    <Link
      href={href}
      className="group block md:hidden"
    >
      <div className="mb-2.5 rounded-[14px] border border-border bg-white p-[18px] transition-colors duration-150 hover:bg-[#FAFAFA]">
        <div className="flex items-center justify-between">
          <span
            className="inline-flex shrink-0 items-center rounded-[10px] px-3.5 py-2 text-sm font-bold"
            style={{ backgroundColor: typeBadge.bg, color: typeBadge.color }}
          >
            {application.type.toUpperCase()}
          </span>
          {statusPill && <Pill {...statusPill} />}
        </div>

        <div className="mt-3">
          <p className="text-[15px] font-semibold text-heading">{TYPE_NAMES[application.type]}</p>
          <p className="mt-1 text-[13px] text-[#94A3B8]">
            {application.submitted_at ? (
              `Submitted ${formatShortDate(application.submitted_at)}`
            ) : (
              <span className="italic">Not yet submitted</span>
            )}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#F8FAFF] pt-3">
          {paymentPill && <Pill {...paymentPill} />}
          {application.credential_number ? (
            <span
              className="text-xs font-medium text-[#475569]"
              style={{ fontFamily: "monospace", letterSpacing: "0.03em" }}
            >
              {truncateCredentialNumber(application.credential_number)}
            </span>
          ) : (
            <span className="text-base text-[#CBD5E1]">→</span>
          )}
        </div>
      </div>
    </Link>
  );
}

function ApplicationDesktopRow({
  application,
  isLast,
}: {
  application: ApplicationRow;
  isLast: boolean;
}) {
  const typeBadge = TYPE_BADGE_STYLES[application.type];
  const statusPill = STATUS_PILL[application.status];
  const paymentPill = PAYMENT_PILL[application.payment_status];
  const credentialPill = application.credential_status
    ? CREDENTIAL_STATUS_PILL[application.credential_status]
    : null;
  const href = `/apply/${application.type}/status/${application.id}`;

  return (
    <Link
      href={href}
      className={`hidden items-center gap-4 px-6 py-5 transition-colors duration-150 hover:bg-[#FAFAFA] md:flex ${
        isLast ? "" : "border-b border-section-alt"
      }`}
    >
      <span
        className="inline-flex shrink-0 items-center rounded-[10px] px-3.5 py-2 text-sm font-bold"
        style={{ backgroundColor: typeBadge.bg, color: typeBadge.color }}
      >
        {application.type.toUpperCase()}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-semibold text-heading">
            {TYPE_NAMES[application.type]}
          </span>
          {statusPill && <Pill {...statusPill} />}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-4">
          {application.submitted_at ? (
            <span className="text-[13px] text-[#94A3B8]">
              Submitted {formatShortDate(application.submitted_at)}
            </span>
          ) : (
            <span className="text-[13px] italic text-[#94A3B8]">Not yet submitted</span>
          )}
          {application.resubmission_count > 0 && (
            <span className="text-[13px] font-medium text-[#F59E0B]">
              {application.resubmission_count} resubmission
              {application.resubmission_count > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1">
        {paymentPill && <Pill {...paymentPill} />}
        <span className="mt-1 text-center text-xs text-[#64748B]">
          {formatAmount(application.payment_amount)}
        </span>
      </div>

      <div className="hidden shrink-0 flex-col items-center gap-1 lg:flex" style={{ minWidth: 110 }}>
        {application.credential_number && (
          <>
            <span
              className="text-xs font-medium text-[#475569]"
              style={{ fontFamily: "monospace", letterSpacing: "0.03em" }}
            >
              {truncateCredentialNumber(application.credential_number)}
            </span>
            {credentialPill && <Pill {...credentialPill} />}
          </>
        )}
      </div>

      <span className="shrink-0 text-base text-[#CBD5E1] transition-colors duration-150 group-hover:text-primary">
        →
      </span>
    </Link>
  );
}

export function ApplicationsExplorer({ applications }: { applications: ApplicationRow[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const moreInfoApplications = applications.filter((a) => a.status === "more_info_required");

  const filteredApplications = applications.filter((a) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "completed") return a.status === "approved" || a.status === "rejected";
    return a.type === activeFilter;
  });

  const isFullyEmpty = applications.length === 0;
  const isFilteredEmpty = filteredApplications.length === 0;

  const applyHref = activeFilter !== "all" && activeFilter !== "completed" ? `/apply/${activeFilter}` : null;

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          className="flex gap-1 overflow-x-auto"
          style={{ scrollbarWidth: "none", whiteSpace: "nowrap" }}
        >
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActiveFilter(filter.key)}
              className={`shrink-0 rounded-input px-4 py-2 text-sm font-medium transition-all duration-150 ${
                activeFilter === filter.key
                  ? "bg-primary-light font-semibold text-primary"
                  : "text-[#64748B] hover:bg-section-alt hover:text-heading"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <ApplyDropdown />
      </div>

      {activeFilter === "all" && moreInfoApplications.length > 0 && (
        <div
          className="mb-4 flex flex-col items-start justify-between gap-3 rounded-[12px] border px-5 py-4 sm:flex-row sm:items-center"
          style={{ backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }}
        >
          <div>
            <p className="text-sm font-semibold" style={{ color: "#D97706" }}>
              Action Required
            </p>
            <p className="mt-0.5 text-[13px]" style={{ color: "#92400E" }}>
              {moreInfoApplications.length} application{moreInfoApplications.length > 1 ? "s" : ""}{" "}
              require additional documents.
            </p>
          </div>
          <Link
            href={`/apply/${moreInfoApplications[0].type}/status/${moreInfoApplications[0].id}`}
            className="w-full shrink-0 rounded-input bg-[#F59E0B] px-4 py-2 text-center text-[13px] font-semibold text-[#1E293B] transition-colors duration-150 hover:bg-[#E08E0B] sm:w-auto"
          >
            Review Now →
          </Link>
        </div>
      )}

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {isFullyEmpty ? (
          <div className="rounded-card border border-dashed border-border px-8 py-16 text-center">
            <span className="mb-2 block text-[72px] font-bold leading-none text-[#F1F5F9]">0</span>
            <h2 className="text-[22px] font-bold text-heading">No applications yet</h2>
            <p className="mx-auto mt-3 max-w-[360px] text-[15px] leading-[1.6] text-[#64748B]">
              Start your verification journey by applying for your first Certiva credential.
            </p>
          </div>
        ) : isFilteredEmpty ? (
          <div className="px-8 py-12 text-center" style={{ padding: "48px 32px" }}>
            <h2 className="text-lg font-bold text-heading">
              No {activeFilter === "all" ? "" : FILTERS.find((f) => f.key === activeFilter)?.label}{" "}
              applications
            </h2>
            <p className="mx-auto mt-2 max-w-[360px] text-sm leading-[1.6] text-[#64748B]">
              {EMPTY_MESSAGES[activeFilter]}
            </p>
            {applyHref && (
              <Link
                href={applyHref}
                className="mt-5 inline-block rounded-badge bg-primary px-6 py-2.5 text-[13px] font-bold text-white transition-colors duration-150 hover:bg-primary-dark"
              >
                Apply for {activeFilter.toUpperCase()} →
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="md:hidden px-3 pt-3">
              {filteredApplications.map((application) => (
                <ApplicationRowItem key={application.id} application={application} />
              ))}
            </div>
            <div>
              {filteredApplications.map((application, index) => (
                <ApplicationDesktopRow
                  key={application.id}
                  application={application}
                  isLast={index === filteredApplications.length - 1}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
