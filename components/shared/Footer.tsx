import Image from "next/image";
import Link from "next/link";

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Verify a Credential", href: "/verify" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Contact", href: "/contact" },
];

const linkClass =
  "py-2 text-[14px] font-medium text-gray-500 transition-colors duration-150 hover:text-primary sm:py-0";

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-5 text-[11px] font-bold uppercase tracking-[0.1em] text-gray-400">
      {children}
    </h4>
  );
}

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-surface-white text-heading">
      {/* TOP SECTION */}
      <div className="border-b border-border px-8 pb-10 pt-12 sm:px-8 md:px-16 md:pb-12 md:pt-[72px]">
        <div className="mx-auto grid max-w-content grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12">
          {/* COLUMN 1 — BRAND */}
          <div className="border-b border-border pb-8 sm:col-span-2 sm:border-b-0 sm:pb-0 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <Image
                src="/Certiva-logo-dark.png"
                alt=""
                width={28}
                height={28}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="text-[19px] font-bold tracking-tight text-heading">
                CERTIVA
              </span>
            </div>
            <p className="mt-3 text-sm italic text-body">Verify Once. Prove Anywhere.</p>
            <p className="mt-4 max-w-[240px] text-sm leading-[1.7] text-gray-400">
              Global trust infrastructure for individuals, businesses, and merchants worldwide.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-badge bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                IRN
              </span>
              <span className="rounded-badge bg-status-verified-bg px-3 py-1 text-xs font-semibold text-status-verified">
                BRN
              </span>
              <span className="rounded-badge bg-status-pending-bg px-3 py-1 text-xs font-semibold text-status-pending">
                TMV
              </span>
            </div>
          </div>

          {/* COLUMN 2 — COMPANY */}
          <div className="border-b border-border pb-8 sm:border-b-0 sm:pb-0">
            <ColumnHeading>Company</ColumnHeading>
            <div className="flex flex-col gap-3">
              {COMPANY_LINKS.map((link) => (
                <Link key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* COLUMN 3 — LEGAL */}
          <div>
            <ColumnHeading>Legal &amp; Support</ColumnHeading>
            <div className="flex flex-col gap-3">
              {LEGAL_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center py-2 sm:py-0"
                >
                  <span className="text-[14px] font-medium text-gray-500 transition-colors duration-150 hover:text-primary">
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div
        className="px-16 py-5 text-center"
        style={{ background: "rgba(0,0,0,0.15)" }}
      >
        <span className="text-[13px]" style={{ color: "#64748B" }}>
          © 2026 Certiva. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
