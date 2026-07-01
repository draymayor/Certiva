import Link from "next/link";

const VERIFICATION_SIGNALS = [
  { color: "#10B981", label: "Data Cross-Reference" },
  { color: "#3B5BDB", label: "Document Analysis" },
  { color: "#F59E0B", label: "Registry Validation" },
];

function WorldMapDecoration() {
  return (
    <svg
      width="120"
      height="80"
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="absolute bottom-3 right-3 opacity-20"
    >
      <circle cx="20" cy="20" r="3" fill="white" />
      <circle cx="40" cy="35" r="3" fill="white" />
      <circle cx="65" cy="18" r="3" fill="white" />
      <circle cx="90" cy="30" r="3" fill="white" />
      <circle cx="105" cy="55" r="3" fill="white" />
      <circle cx="55" cy="60" r="3" fill="white" />
      <path
        d="M20 20L40 35L65 18L90 30L105 55M40 35L55 60"
        stroke="white"
        strokeWidth="1"
      />
    </svg>
  );
}

export function AboutSection() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto grid max-w-content grid-cols-1 gap-12 lg:grid-cols-[55%_1fr] lg:gap-16">
        <div>
          <span className="text-xs font-bold uppercase tracking-wide text-primary">
            About Certiva
          </span>
          <h2 className="mt-4 text-[40px] font-bold leading-tight tracking-tightest text-heading">
            We are building the trust layer the internet was missing
          </h2>
          <p className="mt-5 text-[17px] leading-[1.7] text-body">
            Certiva was created because trust online is broken. Fake
            identities, unverified businesses, and fraudulent merchants cost
            individuals and platforms billions every year. We built Certiva
            to fix that — one verified credential at a time.
          </p>
          <p className="mt-4 text-[17px] leading-[1.7] text-body">
            Our verification process is AI-assisted, privacy-first, and
            globally accepted. When you earn a Certiva credential, you carry
            proof of legitimacy that works everywhere.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Learn more about Certiva →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 self-center sm:grid-cols-2">
          {/* Card 1 — Countries */}
          <div className="relative overflow-hidden rounded-card bg-primary p-6 text-white">
            <p className="text-[40px] font-bold leading-none">200+</p>
            <p className="mt-2 text-sm text-white/80">
              Countries where Certiva credentials are accepted
            </p>
            <WorldMapDecoration />
          </div>

          {/* Card 2 — Verification accuracy */}
          <div className="rounded-card border border-border bg-surface-white p-6 shadow-subtle">
            <p className="text-sm text-body">Verification accuracy</p>
            <p className="mt-1 text-[40px] font-bold leading-none text-heading">
              99.8%
            </p>
            <div className="mt-3 h-2 w-full rounded-badge bg-primary-light">
              <div className="h-2 w-[99.8%] rounded-badge bg-primary" />
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Based on successful credential issuances
            </p>
          </div>

          {/* Card 3 — Review type */}
          <div className="rounded-card bg-status-verified-bg p-6">
            <p className="text-sm text-body">Review type</p>
            <p className="mt-1 text-[40px] font-bold leading-none text-status-verified">
              100%
            </p>
            <p className="mt-1 text-sm font-medium text-heading">
              AI-Assisted Review
            </p>
            <div className="mt-4 flex flex-col gap-1.5">
              {VERIFICATION_SIGNALS.map((signal) => (
                <div key={signal.label} className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 animate-pulse rounded-full"
                    style={{ backgroundColor: signal.color }}
                  />
                  <p className="text-xs text-body">{signal.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs font-medium text-heading">
              Certiva Verification Engine
            </p>
          </div>

          {/* Card 4 — Active credentials */}
          <div className="overflow-hidden rounded-card border border-border bg-surface-white shadow-subtle">
            <div
              className="relative h-[140px] rounded-t-2xl"
              style={{ backgroundColor: "#EEF2FF" }}
            >
              <span
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-[calc(50%+22px)] -translate-y-1/2 -rotate-6 items-center justify-center rounded-xl text-[16px] font-bold text-white shadow-elevated"
                style={{ backgroundColor: "#3B5BDB" }}
              >
                IRN
              </span>
              <span
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl text-[16px] font-bold text-white shadow-elevated"
                style={{ backgroundColor: "#10B981" }}
              >
                BRN
              </span>
              <span
                className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-y-1/2 translate-x-[calc(-50%+22px)] rotate-[8deg] items-center justify-center rounded-xl text-[16px] font-bold text-white shadow-elevated"
                style={{ backgroundColor: "#F59E0B" }}
              >
                TMV
              </span>
            </div>
            <div className="p-4">
              <p className="text-xs text-[#94A3B8]">Active credentials</p>
              <p className="mt-1 text-[48px] font-bold leading-none text-heading">
                3
              </p>
              <div className="mt-3 flex gap-2">
                <span className="rounded-badge bg-primary-light px-2 py-1 text-xs font-bold text-primary">
                  IRN
                </span>
                <span className="rounded-badge bg-status-verified-bg px-2 py-1 text-xs font-bold text-status-verified">
                  BRN
                </span>
                <span className="rounded-badge bg-status-pending-bg px-2 py-1 text-xs font-bold text-status-pending">
                  TMV
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
