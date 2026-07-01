import Link from "next/link";

import {
  CREDENTIAL_BADGE_CLASSES,
  applicationStatusPill,
  formatShortDate,
  paymentStatusPill,
} from "@/lib/dashboard";

export type Application = {
  id: string;
  type: string;
  status: string;
  payment_status: string;
  submitted_at: string | null;
};

const COLUMNS = ["TYPE", "STATUS", "PAYMENT", "SUBMITTED"];

export function ApplicationsTable({ applications }: { applications: Application[] }) {
  if (applications.length === 0) {
    return (
      <div className="rounded-card border border-border bg-surface-white px-8 py-12 text-center">
        <p className="text-sm text-[#94A3B8]">No applications yet.</p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">
          Start by applying for your first credential.
        </p>
      </div>
    );
  }

  const rows = applications.slice(0, 5);

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface-white md:block">
        <div className="grid grid-cols-4 border-b border-border bg-section-alt px-6 py-3">
          {COLUMNS.map((col) => (
            <span
              key={col}
              className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#94A3B8]"
            >
              {col}
            </span>
          ))}
        </div>
        {rows.map((app, i) => {
          const statusPill = applicationStatusPill(app.status);
          const payment = paymentStatusPill(app.payment_status);

          return (
            <Link
              key={app.id}
              href={`/dashboard/applications/${app.id}`}
              className={`grid grid-cols-4 items-center px-6 py-4 transition-colors hover:bg-warm-white ${
                i !== rows.length - 1 ? "border-b border-warm-white" : ""
              }`}
            >
              <span
                className={`inline-flex w-fit rounded-badge px-3 py-1 text-[11px] font-bold ${
                  CREDENTIAL_BADGE_CLASSES[app.type.toLowerCase()] ?? "bg-[#F3F4F6] text-[#374151]"
                }`}
              >
                {app.type.toUpperCase()}
              </span>
              <span
                className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-semibold ${statusPill.classes}`}
              >
                ● {statusPill.label}
              </span>
              <span
                className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-[11px] font-semibold ${payment.classes}`}
              >
                {payment.symbol} {payment.label}
              </span>
              <span className="text-[13px] text-[#64748B]">
                {app.submitted_at ? (
                  formatShortDate(app.submitted_at)
                ) : (
                  <span className="text-[#94A3B8]">Not submitted</span>
                )}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Mobile stacked cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {rows.map((app) => {
          const statusPill = applicationStatusPill(app.status);
          const payment = paymentStatusPill(app.payment_status);

          return (
            <Link
              key={app.id}
              href={`/dashboard/applications/${app.id}`}
              className="rounded-card border border-border bg-surface-white p-5"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex rounded-badge px-3 py-1 text-[11px] font-bold ${
                    CREDENTIAL_BADGE_CLASSES[app.type.toLowerCase()] ?? "bg-[#F3F4F6] text-[#374151]"
                  }`}
                >
                  {app.type.toUpperCase()}
                </span>
                <span
                  className={`inline-flex rounded-badge px-2.5 py-1 text-xs font-semibold ${statusPill.classes}`}
                >
                  ● {statusPill.label}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`inline-flex rounded-badge px-2.5 py-1 text-[11px] font-semibold ${payment.classes}`}
                >
                  {payment.symbol} {payment.label}
                </span>
                <span className="text-[13px] text-[#64748B]">
                  {app.submitted_at ? (
                    formatShortDate(app.submitted_at)
                  ) : (
                    <span className="text-[#94A3B8]">Not submitted</span>
                  )}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
