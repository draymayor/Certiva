import Link from "next/link";

import { formatMonthYear } from "@/lib/dashboard";
import { CopyCredentialNumber } from "@/components/dashboard/credentials/CopyCredentialNumber";

export type DetailsCredential = {
  type: string;
  credential_number: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  suspended_reason: string | null;
  country: string | null;
};

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="shrink-0 text-xs font-medium text-[#94A3B8]">{label}</span>
      <span className="text-right text-[13px] font-medium text-heading">{value}</span>
    </div>
  );
}

export function CredentialDetailsPanel({ credential }: { credential: DetailsCredential }) {
  const appUrl = "certiva.space";
  const publicLink = `${appUrl}/verify?credential=${encodeURIComponent(
    credential.credential_number
  )}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-border bg-white p-6">
        <h3 className="mb-4 text-base font-bold text-heading">Credential Details</h3>
        <div className="flex flex-col gap-3">
          <DetailRow label="Type" value={credential.type.toUpperCase()} />
          <DetailRow
            label="Number"
            value={
              <span className="font-mono text-xs">{credential.credential_number}</span>
            }
          />
          <DetailRow
            label="Status"
            value={
              credential.status === "suspended" ? (
                <span style={{ color: "#F59E0B" }}>Suspended</span>
              ) : (
                <span style={{ color: "#10B981" }}>Active</span>
              )
            }
          />
          <DetailRow label="Issued" value={formatMonthYear(credential.issued_at)} />
          <DetailRow
            label="Valid Until"
            value={credential.expires_at ? formatMonthYear(credential.expires_at) : "Permanent"}
          />
          <DetailRow label="Country" value={credential.country ?? "-"} />
        </div>
      </div>

      <div className="rounded-card border border-border bg-white p-6">
        <h3 className="mb-2 text-base font-bold text-heading">Share &amp; Verify</h3>
        <p className="mb-4 text-[13px] leading-[1.6] text-[#64748B]">
          Share your credential number with anyone who needs to verify your status. They can
          check it instantly at certiva.space/verify.
        </p>

        <CopyCredentialNumber credentialNumber={credential.credential_number} />

        <p className="mt-3 text-xs text-[#94A3B8]">Or share this link:</p>
        <Link
          href={`/verify?credential=${encodeURIComponent(credential.credential_number)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block break-all text-xs text-primary"
        >
          {publicLink}
        </Link>
      </div>

      {credential.status === "suspended" && (
        <div
          className="rounded-card border p-6"
          style={{ backgroundColor: "#FEF3C7", borderColor: "#FDE68A" }}
        >
          <h3 className="text-base font-bold" style={{ color: "#92400E" }}>
            Credential Suspended
          </h3>
          <p className="mt-2 text-[13px] leading-[1.6]" style={{ color: "#92400E" }}>
            This credential has been suspended by Certiva.
            {credential.suspended_reason ? ` Reason: ${credential.suspended_reason}` : ""}
          </p>
          <p className="mt-3 text-[13px] leading-[1.6]" style={{ color: "#92400E" }}>
            If you believe this is an error, please{" "}
            <Link href="/contact" className="underline">
              contact support
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}
