import Link from "next/link";

export function DataSovereignty() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto grid max-w-content grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-card bg-cta-dark p-8 lg:p-10">
          <span className="text-xs font-bold uppercase tracking-wide text-primary">
            Data Sovereignty
          </span>
          <h2 className="mt-4 text-[36px] font-bold leading-tight text-white">
            Your data belongs to you.
          </h2>
          <p className="mt-5 text-[17px] leading-[1.7] text-[#94A3B8]">
            Every time you upload your passport to a platform, you lose
            control of it permanently. Platforms collect it, store it
            carelessly, and expose it to breaches. Some sell it.
          </p>
          <p className="mt-4 text-[17px] leading-[1.7] text-[#94A3B8]">
            Certiva works differently. Verify once. After that, share only
            your credential number — never your documents, never your
            personal data. Platforms get the proof they need. You keep
            everything else.
          </p>
          <Link
            href="/auth/register"
            className="mt-6 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Get your credential →
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-card border border-border bg-surface-white p-6 shadow-subtle">
            <p className="text-xs font-bold uppercase tracking-wide text-status-rejected">
              The Old Way
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium text-heading">
              <span>You</span>
              <span className="text-status-rejected">→</span>
              <span>Upload passport to App A</span>
              <span className="text-status-rejected">→</span>
              <span>Upload passport to App B</span>
              <span className="text-status-rejected">→</span>
              <span>Upload passport to App C</span>
            </div>
            <p className="mt-4 text-[13px] text-status-rejected">
              Your data now lives on 3 servers you don&apos;t control
            </p>
          </div>

          <div className="rounded-card border border-border bg-surface-white p-6 shadow-subtle">
            <p className="text-xs font-bold uppercase tracking-wide text-status-verified">
              The Certiva Way
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-medium text-heading">
              <span>You</span>
              <span className="text-status-verified">→</span>
              <span>Verify once with Certiva</span>
              <span className="text-status-verified">→</span>
              <span>Share credential number only</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-badge bg-status-verified-bg px-3 py-1 text-xs font-bold text-status-verified">
                App A ✓
              </span>
              <span className="rounded-badge bg-status-verified-bg px-3 py-1 text-xs font-bold text-status-verified">
                App B ✓
              </span>
              <span className="rounded-badge bg-status-verified-bg px-3 py-1 text-xs font-bold text-status-verified">
                App C ✓
              </span>
            </div>
            <p className="mt-4 text-[13px] font-bold text-status-verified">
              One verification. Infinite proof.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
