import Link from "next/link";

import {
  CREDENTIAL_BADGE_CLASSES,
  applicationStatusPill,
  inProgressDescription,
} from "@/lib/dashboard";

export type InProgressApplication = {
  id: string;
  type: string;
  status: string;
  payment_status: string;
  created_at: string;
};

export function InProgressSection({ applications }: { applications: InProgressApplication[] }) {
  if (applications.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-4 text-lg font-bold text-heading">In Progress</h2>

      <div className="flex flex-col gap-3">
        {applications.map((app) => {
          const statusPill = applicationStatusPill(app.status);
          const isMoreInfo = app.status === "more_info_required";

          return (
            <div
              key={app.id}
              className="flex flex-col gap-4 rounded-[14px] border-[1.5px] border-border bg-surface-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-[11px] font-bold ${
                      CREDENTIAL_BADGE_CLASSES[app.type.toLowerCase()] ??
                      "bg-[#F3F4F6] text-[#374151]"
                    }`}
                  >
                    {app.type.toUpperCase()}
                  </span>
                  <span
                    className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-semibold ${statusPill.classes}`}
                  >
                    ● {statusPill.label}
                  </span>
                </div>
                <p className="text-[13px] text-[#64748B]">{inProgressDescription(app.status)}</p>
              </div>

              <Link
                href={`/apply/${app.type.toLowerCase()}/status/${app.id}`}
                className={`shrink-0 rounded-input px-4 py-2 text-[13px] font-medium transition-colors duration-150 ${
                  isMoreInfo
                    ? "bg-[#F59E0B] text-heading hover:bg-[#E08E0B]"
                    : "border-[1.5px] border-border bg-white text-body hover:border-primary hover:text-primary"
                }`}
              >
                {isMoreInfo ? "Resubmit Documents →" : "View Application →"}
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
