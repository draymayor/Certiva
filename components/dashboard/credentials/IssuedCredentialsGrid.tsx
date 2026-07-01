import Link from "next/link";

import { CREDENTIAL_BADGE_CLASSES, CREDENTIAL_TYPE_NAMES, formatMonthYear } from "@/lib/dashboard";

export type IssuedCredential = {
  id: string;
  type: string;
  credential_number: string;
  status: string;
  issued_at: string;
};

function StatusPill({ status }: { status: string }) {
  if (status === "suspended") {
    return (
      <span className="inline-flex w-fit rounded-badge bg-status-pending-bg px-2.5 py-1 text-xs font-bold text-[#D97706]">
        ● Suspended
      </span>
    );
  }
  return (
    <span className="inline-flex w-fit rounded-badge bg-status-verified-bg px-2.5 py-1 text-xs font-bold text-status-verified">
      ● Active
    </span>
  );
}

export function IssuedCredentialsGrid({
  credentials,
  hasInProgressSection,
}: {
  credentials: IssuedCredential[];
  hasInProgressSection: boolean;
}) {
  if (credentials.length === 0) return null;

  return (
    <section className={hasInProgressSection ? "mb-10" : ""}>
      <h2 className="mb-4 text-lg font-bold text-heading">Issued Credentials</h2>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {credentials.map((credential) => {
          const type = credential.type.toUpperCase();

          return (
            <div
              key={credential.id}
              className="relative rounded-[20px] border border-border bg-surface-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
              style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
            >
              <Link
                href={`/dashboard/credentials/${credential.id}`}
                aria-label={`View ${type} certificate`}
                className="absolute inset-0 z-10 rounded-[20px]"
              />

              <div className="relative z-0">
                <div className="mb-5 flex items-center justify-between">
                  <span
                    className={`rounded-[10px] px-3.5 py-1.5 text-[13px] font-bold ${
                      CREDENTIAL_BADGE_CLASSES[credential.type.toLowerCase()] ??
                      "bg-[#F3F4F6] text-[#374151]"
                    }`}
                  >
                    {type}
                  </span>
                  <StatusPill status={credential.status} />
                </div>

                <p
                  className="break-all font-mono text-lg font-bold text-heading"
                  style={{ letterSpacing: "0.04em" }}
                >
                  {credential.credential_number}
                </p>
                <p className="mt-1.5 text-[13px] text-[#94A3B8]">{CREDENTIAL_TYPE_NAMES[type]}</p>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  Issued {formatMonthYear(credential.issued_at)}
                </p>

                <div className="my-4 h-px bg-[#F1F5F9]" />

                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-primary">View Certificate →</span>
                  <a
                    href={`/verify?credential=${encodeURIComponent(credential.credential_number)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-20 text-[13px] font-medium text-[#94A3B8] hover:text-primary"
                  >
                    Verify →
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
