import { Logo } from "@/components/shared/Logo";

const CERTIFICATES = [
  { code: "IRN", title: "Identity Reference Number", number: "IRN-X7K4-M9P2-Q8L1", date: "15 January 2025" },
  { code: "BRN", title: "Business Reference Number", number: "BRN-K4L7-P9X2-M8Q1", date: "2 March 2025" },
  { code: "TMV", title: "Trusted Merchant Verification", number: "TMV-T8Q2-L9X7-M4K1", date: "20 May 2026" },
];

export function CertificatePreview() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Official Verification Certificates
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CERTIFICATES.map((c) => (
            <div
              key={c.code}
              className="relative overflow-hidden rounded-card border border-border bg-section-alt p-6 shadow-elevated"
            >
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-7xl font-black text-heading/[0.03]">
                CERTIVA
              </span>

              <div className="relative flex items-start justify-between">
                <Logo className="scale-75" />
                <div className="flex h-12 w-12 items-center justify-center rounded-input border border-border bg-surface-white text-[9px] font-bold uppercase tracking-wide text-heading/40">
                  QR
                </div>
              </div>

              <p className="relative mt-6 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                Certificate of Verification
              </p>
              <p className="relative text-sm font-semibold text-heading">
                {c.title}
              </p>

              <div className="relative mt-5 space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Credential Number</span>
                  <span className="font-medium text-heading">{c.number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Status</span>
                  <span className="font-medium text-status-verified-fg">
                    ✓ Active &amp; Verified
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Issued</span>
                  <span className="font-medium text-heading">{c.date}</span>
                </div>
              </div>

              <p className="relative mt-6 border-t border-border pt-3 text-[11px] text-gray-400">
                Certiva Trust Services
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
