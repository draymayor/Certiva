import QRCode from "react-qr-code";

import { CREDENTIAL_COLORS, CREDENTIAL_TYPE_NAMES, formatMonthYear } from "@/lib/dashboard";

export type CertificateCredential = {
  id: string;
  type: string;
  credential_number: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  full_name: string | null;
};

export function CertificateCard({ credential }: { credential: CertificateCredential }) {
  const type = credential.type.toUpperCase();
  const color = CREDENTIAL_COLORS[credential.type.toLowerCase()] ?? "#3B5BDB";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://certiva.space";
  const verifyUrl = `${appUrl}/verify?credential=${encodeURIComponent(
    credential.credential_number
  )}`;

  return (
    <div
      className="certificate-card mx-auto overflow-hidden rounded-[20px] border border-border bg-white"
      style={{ maxWidth: 520, boxShadow: "0 8px 40px rgba(0,0,0,0.08)" }}
    >
      <div style={{ height: 6, backgroundColor: color }} />

      <div className="px-6 py-10 sm:px-10">
        <div className="flex items-start justify-between">
          <div>
            <p
              className="text-sm font-extrabold text-heading"
              style={{ letterSpacing: "0.15em" }}
            >
              CERTIVA
            </p>
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">Trust Infrastructure</p>
          </div>
          <div className="rounded-[8px] border border-border bg-white p-1">
            <QRCode value={verifyUrl} size={72} fgColor="#1E293B" bgColor="transparent" />
          </div>
        </div>

        <div className="my-6 h-px bg-border" />

        <div className="text-center">
          <p
            className="text-[11px] font-bold uppercase text-[#94A3B8]"
            style={{ letterSpacing: "0.15em" }}
          >
            Certificate of Verification
          </p>
          <p className="mt-1 text-sm text-body">{CREDENTIAL_TYPE_NAMES[type]}</p>
        </div>

        <div className="my-6 h-px bg-border" />

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Credential Number</span>
            <span
              className="font-mono text-sm font-bold text-heading"
              style={{ letterSpacing: "0.06em" }}
            >
              {credential.credential_number}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Holder</span>
            <span className="text-sm font-semibold text-heading">
              {credential.full_name ?? "-"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Status</span>
            {credential.status === "suspended" ? (
              <span className="text-sm font-semibold" style={{ color: "#F59E0B" }}>
                ⊘ Suspended
              </span>
            ) : (
              <span className="text-sm font-semibold" style={{ color: "#10B981" }}>
                ✓ Active &amp; Verified
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Issued</span>
            <span className="text-sm text-heading">{formatMonthYear(credential.issued_at)}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94A3B8]">Valid Until</span>
            <span className="text-sm text-heading">
              {credential.expires_at ? formatMonthYear(credential.expires_at) : "Permanent"}
            </span>
          </div>
        </div>

        <div className="my-6 h-px bg-border" />

        <div className="relative text-center">
          <span
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[48px] font-black uppercase text-section-alt"
            style={{ letterSpacing: "0.2em" }}
          >
            CERTIVA
          </span>
          <p className="relative z-10 text-xs font-medium text-[#94A3B8]">
            Certiva Trust Services
          </p>
        </div>
      </div>

      <div style={{ height: 4, backgroundColor: color }} />
    </div>
  );
}
