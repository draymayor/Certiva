import Link from "next/link";

import {
  CREDENTIAL_BADGE_CLASSES,
  CREDENTIAL_TYPE_NAMES,
  credentialStatusPill,
  formatMonthYear,
} from "@/lib/dashboard";

export type Credential = {
  id: string;
  type: string;
  credential_number: string;
  status: string;
  issued_at: string;
};

export function CredentialCard({ credential }: { credential: Credential }) {
  const type = credential.type.toUpperCase();
  const statusPill = credentialStatusPill(credential.status);

  return (
    <div
      className="flex flex-col gap-3 rounded-card border border-border bg-surface-white p-6"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      <div className="flex items-center justify-between">
        <span
          className={`rounded-badge px-3 py-1 text-[11px] font-bold ${
            CREDENTIAL_BADGE_CLASSES[credential.type.toLowerCase()] ?? "bg-[#F3F4F6] text-[#374151]"
          }`}
        >
          {type}
        </span>
        <span className={`rounded-badge px-2.5 py-1 text-xs font-semibold ${statusPill.classes}`}>
          ● {statusPill.label}
        </span>
      </div>

      <p
        className="font-mono text-base font-semibold text-heading"
        style={{ letterSpacing: "0.04em" }}
      >
        {credential.credential_number}
      </p>
      <p className="text-[13px] text-[#64748B]">{CREDENTIAL_TYPE_NAMES[type]}</p>
      <p className="text-xs text-[#94A3B8]">Issued {formatMonthYear(credential.issued_at)}</p>

      <div className="mt-1 flex items-center justify-between border-t border-warm-white pt-3">
        <Link
          href={`/dashboard/credentials/${credential.id}`}
          className="text-[13px] font-medium text-primary"
        >
          View Certificate →
        </Link>
        <Link
          href={`/verify?credential=${encodeURIComponent(credential.credential_number)}`}
          className="text-[13px] text-[#94A3B8]"
        >
          Verify →
        </Link>
      </div>
    </div>
  );
}
