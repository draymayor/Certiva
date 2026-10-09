"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { formatShortDate } from "@/lib/dashboard";
import { CredentialActions } from "@/components/admin/credentials/CredentialActions";
import { NewReportModal } from "@/components/admin/disputes/NewReportModal";

type ActivityRow = {
  id: string;
  action: string;
  notes: string | null;
  createdAt: string;
  applicationId: string | null;
  credentialId: string | null;
  subjectUserId: string | null;
  subjectName: string | null;
  subjectEmail: string | null;
  flaggedByName: string | null;
};

type CredentialRow = {
  id: string;
  type: string;
  credentialNumber: string;
  status: string;
  suspendedAt: string | null;
  suspendedReason: string | null;
  fullName: string | null;
  email: string | null;
};

type ApplicationRow = {
  id: string;
  type: string;
  rejectionReason: string | null;
  reviewedAt: string | null;
  resubmissionCount: number;
  fullName: string | null;
  email: string | null;
};

type Counts = {
  flaggedAccounts: number;
  suspensions: number;
  revocations: number;
  rejections: number;
};

type Tab = "all" | "flagged" | "credentials" | "applications";

const TYPE_BADGE: Record<string, { bg: string; color: string }> = {
  irn: { bg: "#EEF2FF", color: "#3B5BDB" },
  brn: { bg: "#ECFDF5", color: "#10B981" },
  tmv: { bg: "#FEF3C7", color: "#F59E0B" },
};

const EVENT_META: Record<string, { bg: string; color: string; letter: string; label: string }> = {
  account_flagged: { bg: "#FEF3C7", color: "#D97706", letter: "F", label: "Account Flagged" },
  credential_suspended: { bg: "#FEF3C7", color: "#D97706", letter: "S", label: "Credential Suspended" },
  credential_revoked: { bg: "#FEF2F2", color: "#EF4444", letter: "R", label: "Credential Revoked" },
  application_rejected: { bg: "#F3F4F6", color: "#6B7280", letter: "✗", label: "Application Rejected" },
};

function formatActivityTimestamp(dateString: string): string {
  const date = new Date(dateString);
  const datePart = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timePart = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} ${timePart}`;
}

function viewLinkFor(row: ActivityRow): { href: string; label: string } | null {
  if (row.applicationId) return { href: `/admin/applications/${row.applicationId}`, label: "View Application →" };
  if (row.credentialId) return { href: `/admin/credentials/${row.credentialId}`, label: "View Credential →" };
  if (row.subjectUserId) return { href: `/admin/users/${row.subjectUserId}`, label: "View User →" };
  return null;
}

function ActivityEntry({ row }: { row: ActivityRow }) {
  const meta = EVENT_META[row.action];
  const link = viewLinkFor(row);

  return (
    <div className="flex flex-col gap-3 border-b border-[#F8FAFF] px-6 py-5 last:border-b-0 sm:flex-row sm:items-start sm:gap-4">
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-badge text-[13px] font-bold"
        style={{ backgroundColor: meta?.bg, color: meta?.color }}
      >
        {meta?.letter ?? "?"}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold" style={{ color: meta?.color }}>
            {meta?.label ?? row.action}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-1">
          <span className="text-[12px] font-medium text-[#94A3B8]">Subject:</span>
          <span className="text-[13px] font-medium text-[#1E293B]">{row.subjectName || "-"}</span>
          {row.subjectEmail && <span className="ml-2 text-[12px] text-[#94A3B8]">{row.subjectEmail}</span>}
        </div>

        {row.notes && (
          <p className="mt-2 rounded-[8px] bg-[#F8FAFF] px-3.5 py-2.5 text-[13px] italic leading-[1.5] text-[#475569]">
            {row.notes}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-baseline gap-1">
          <span className="text-[12px] text-[#94A3B8]">Flagged by:</span>
          <span className="text-[12px] font-medium text-[#475569]">{row.flaggedByName || "system"}</span>
        </div>
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
        <span className="text-[12px] text-[#94A3B8]">{formatActivityTimestamp(row.createdAt)}</span>
        {link && (
          <Link href={link.href} className="text-[13px] font-medium text-[#3B5BDB]">
            {link.label}
          </Link>
        )}
      </div>
    </div>
  );
}

function EmptyTabState({ heading, body }: { heading: string; body?: string }) {
  return (
    <div className="px-8 py-16 text-center">
      <h3 className="text-[16px] font-bold text-[#1E293B]">{heading}</h3>
      {body && (
        <p className="mx-auto mt-2 max-w-[320px] text-[14px] leading-[1.6] text-[#64748B]">{body}</p>
      )}
    </div>
  );
}

export function DisputesPageClient({
  role,
  activityRows,
  credentialRows,
  applicationRows,
  counts,
}: {
  role: string | null;
  activityRows: ActivityRow[];
  credentialRows: CredentialRow[];
  applicationRows: ApplicationRow[];
  counts: Counts;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  function handleReportSuccess() {
    setModalOpen(false);
    setToast("Fraud report logged successfully");
    router.refresh();
  }

  const flaggedRows = activityRows.filter((r) => r.action === "account_flagged");

  const totalDisputes = activityRows.length + credentialRows.length + applicationRows.length;

  const tabs: { key: Tab; label: string; count: number | null }[] = [
    { key: "all", label: "All Activity", count: null },
    { key: "flagged", label: "Flagged Accounts", count: counts.flaggedAccounts },
    { key: "credentials", label: "Suspended Credentials", count: credentialRows.length },
    { key: "applications", label: "Rejected Applications", count: applicationRows.length },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] text-[#1E293B]">Disputes &amp; Fraud Reports</h1>
          <p className="mt-1 text-[15px] text-[#64748B]">
            Track flagged accounts, suspended credentials, and rejected applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded-[8px] bg-[#3B5BDB] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#2F4AC5]"
        >
          Log New Report
        </button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">Flagged Accounts</p>
          <p className="mt-1 text-[28px] font-bold text-[#F59E0B]">{counts.flaggedAccounts}</p>
        </div>
        <div className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">Suspensions</p>
          <p className="mt-1 text-[28px] font-bold text-[#D97706]">{counts.suspensions}</p>
        </div>
        <div className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">Revocations</p>
          <p className="mt-1 text-[28px] font-bold text-[#EF4444]">{counts.revocations}</p>
        </div>
        <div className="rounded-[12px] border border-[#E2E8F0] bg-white px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
            Rejected Applications
          </p>
          <p className="mt-1 text-[28px] font-bold text-[#6B7280]">{counts.rejections}</p>
        </div>
      </div>

      <div className="mb-6 overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white">
        <div className="flex gap-0 overflow-x-auto bg-[#F8FAFF] px-5" style={{ scrollbarWidth: "none" }}>
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 whitespace-nowrap border-b-2 px-5 py-[14px] text-[14px] transition-all duration-150 ${
                  active
                    ? "border-[#3B5BDB] font-semibold text-[#3B5BDB]"
                    : "border-transparent font-medium text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                {tab.label}
                {!!tab.count && (
                  <span className="ml-1.5 rounded-badge bg-[#EEF2FF] px-[7px] py-[2px] text-[11px] font-bold text-[#3B5BDB]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {totalDisputes === 0 ? (
        <div className="rounded-card border border-dashed border-[#E2E8F0] px-8 py-20 text-center">
          <span className="block text-[72px] font-bold leading-none text-[#F1F5F9]">0</span>
          <h2 className="mt-2 text-[22px] font-bold text-[#1E293B]">No disputes or reports</h2>
          <p className="mx-auto mt-3 max-w-[400px] text-[15px] leading-[1.6] text-[#64748B]">
            Flagged accounts, suspended credentials, and rejected applications will appear here
            automatically. Use the button above to manually log a fraud report.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-6 inline-block rounded-badge bg-[#3B5BDB] px-7 py-3 text-[14px] font-bold text-white transition-colors duration-150 hover:bg-[#2F4AC5]"
          >
            Log First Report →
          </button>
        </div>
      ) : (
        <>
          {activeTab === "all" && (
            <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Activity Feed</h2>
                <span className="text-[13px] text-[#94A3B8]">{activityRows.length} events</span>
              </div>
              {activityRows.length === 0 ? (
                <EmptyTabState heading="No activity yet" />
              ) : (
                <div>
                  {activityRows.map((row) => (
                    <ActivityEntry key={row.id} row={row} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "flagged" && (
            <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Flagged Accounts</h2>
                <span className="text-[13px] text-[#94A3B8]">{flaggedRows.length} accounts</span>
              </div>
              {flaggedRows.length === 0 ? (
                <EmptyTabState
                  heading="No flagged accounts"
                  body="Accounts are flagged from the Users page when suspicious activity is detected."
                />
              ) : (
                <div>
                  {flaggedRows.map((row) => (
                    <ActivityEntry key={row.id} row={row} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "credentials" && (
            <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Suspended &amp; Revoked Credentials</h2>
                <span className="text-[13px] text-[#94A3B8]">{credentialRows.length} credentials</span>
              </div>
              {credentialRows.length === 0 ? (
                <EmptyTabState heading="No suspended or revoked credentials." />
              ) : (
                <div>
                  {credentialRows.map((c, index) => {
                    const typeBadge = TYPE_BADGE[c.type];
                    const reason =
                      c.suspendedReason && c.suspendedReason.length > 100
                        ? `${c.suspendedReason.slice(0, 100)}...`
                        : c.suspendedReason;

                    return (
                      <div
                        key={c.id}
                        className={`flex flex-col gap-3 px-6 py-[18px] sm:flex-row sm:items-center sm:gap-4 ${
                          index === credentialRows.length - 1 ? "" : "border-b border-[#F8FAFF]"
                        }`}
                      >
                        <span
                          className="inline-flex w-fit shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                          style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                        >
                          {c.type.toUpperCase()}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p
                            className="break-all font-mono text-[13px] font-semibold text-[#1E293B]"
                            style={{ letterSpacing: "0.04em" }}
                          >
                            {c.credentialNumber}
                          </p>
                          <p className="mt-1 text-[13px] font-medium text-[#475569]">
                            {c.fullName || "Unknown holder"}
                            {c.email && <span className="ml-2 text-[12px] text-[#94A3B8]">{c.email}</span>}
                          </p>
                          {reason && (
                            <p className="mt-1.5 text-[12px] text-[#94A3B8]">
                              Reason: <span className="italic text-[#475569]">{reason}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          {c.suspendedAt && (
                            <span className="text-[12px] text-[#94A3B8]">Since {formatShortDate(c.suspendedAt)}</span>
                          )}
                          <CredentialActions
                            credentialId={c.id}
                            type={c.type}
                            credentialNumber={c.credentialNumber}
                            holderFullName={c.fullName || "Unknown holder"}
                            status={c.status}
                            role={role}
                            suspendedReason={c.suspendedReason}
                            compact
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "applications" && (
            <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFF] px-6 py-[18px]">
                <h2 className="text-[15px] font-bold text-[#1E293B]">Rejected Applications</h2>
                <span className="text-[13px] text-[#94A3B8]">{applicationRows.length} rejections</span>
              </div>
              {applicationRows.length === 0 ? (
                <EmptyTabState heading="No rejected applications." />
              ) : (
                <div>
                  {applicationRows.map((a, index) => {
                    const typeBadge = TYPE_BADGE[a.type];
                    return (
                      <div
                        key={a.id}
                        className={`flex flex-col gap-3 px-6 py-[18px] sm:flex-row sm:items-start sm:gap-4 ${
                          index === applicationRows.length - 1 ? "" : "border-b border-[#F8FAFF]"
                        }`}
                      >
                        <span
                          className="inline-flex w-fit shrink-0 rounded-[8px] px-2.5 py-[5px] text-[12px] font-bold"
                          style={{ backgroundColor: typeBadge?.bg, color: typeBadge?.color }}
                        >
                          {a.type.toUpperCase()}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-semibold text-[#1E293B]">{a.fullName || "Unknown applicant"}</p>
                          {a.email && <p className="mt-0.5 text-[12px] text-[#94A3B8]">{a.email}</p>}

                          {a.rejectionReason && (
                            <div className="mt-2 rounded-[8px] bg-[#FEF2F2] px-3.5 py-2.5">
                              <p className="mb-1 text-[12px] font-semibold text-[#991B1B]">Reason:</p>
                              <p className="text-[13px] leading-[1.5] text-[#EF4444]">{a.rejectionReason}</p>
                            </div>
                          )}

                          {a.resubmissionCount > 0 && (
                            <p className="mt-1.5 text-[12px] font-medium text-[#F59E0B]">
                              Resubmitted {a.resubmissionCount} time{a.resubmissionCount === 1 ? "" : "s"}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
                          <span className="inline-flex rounded-badge bg-[#FEF2F2] px-2.5 py-1 text-[12px] font-bold text-[#EF4444]">
                            Rejected
                          </span>
                          {a.reviewedAt && (
                            <span className="text-[12px] text-[#94A3B8]">{formatShortDate(a.reviewedAt)}</span>
                          )}
                          <Link
                            href={`/admin/applications/${a.id}`}
                            className="text-[12px] font-medium text-[#3B5BDB]"
                          >
                            View Application →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {modalOpen && (
        <NewReportModal onClose={() => setModalOpen(false)} onSuccess={handleReportSuccess} />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-[#1E293B] px-5 py-3 text-[14px] font-medium text-white shadow-[0_10px_40px_rgba(0,0,0,0.2)]">
          {toast}
        </div>
      )}
    </div>
  );
}
