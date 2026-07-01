import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TRUST_SIGNALS_HERO = ["No Hidden Fees", "Valid Forever", "No Refunds Policy (clearly disclosed)"];

const FEATURE_ROWS = [
  {
    number: "01",
    title: "Unique Credential Number",
    desc: "A permanent reference number in the format IRN-XXXX-XXXX-XXXX that identifies your verified status.",
  },
  {
    number: "02",
    title: "Verifiable Certificate",
    desc: "A professional certificate showing your credential number, verification status, and issue date.",
  },
  {
    number: "03",
    title: "QR Code",
    desc: "Every certificate includes a QR code that links directly to your public credential in Certiva's registry.",
  },
  {
    number: "04",
    title: "Public Registry Listing",
    desc: "Anyone can verify your credential at certiva.co/verify using your credential number — without seeing your personal information.",
  },
  {
    number: "05",
    title: "Permanent Validity",
    desc: "Your credential is valid indefinitely. No annual renewals. No subscription fees. Verify once and you are done.",
  },
];

const BUNDLES = [
  {
    label: "Starting From Zero",
    scenario: "Applying for TMV with no existing credentials",
    desc: "Identity + Business + Merchant verification all completed in one application.",
    price: "$119",
    note: "all three included",
  },
  {
    label: "Already Have IRN",
    scenario: "Applying for BRN when you hold an active IRN",
    desc: "Only business verification is required. Identity step is skipped entirely.",
    price: "$99",
    note: "IRN step skipped",
  },
  {
    label: "Already Have IRN + BRN",
    scenario: "Applying for TMV when you hold both IRN and BRN",
    desc: "Only merchant-specific verification is required. Both previous steps are skipped.",
    price: "$119",
    note: "Previous steps skipped",
  },
];

const COMPARISON_ROWS: { feature: string; irn: boolean; brn: boolean; tmv: boolean }[] = [
  { feature: "Identity verification", irn: true, brn: true, tmv: true },
  { feature: "Selfie verification", irn: true, brn: true, tmv: true },
  { feature: "Business verification", irn: false, brn: true, tmv: true },
  { feature: "Business ownership check", irn: false, brn: true, tmv: true },
  { feature: "Merchant verification", irn: false, brn: false, tmv: true },
  { feature: "Business address verification", irn: false, brn: false, tmv: true },
  { feature: "Bank ownership verification", irn: false, brn: false, tmv: true },
  { feature: "Tax registration check", irn: false, brn: false, tmv: true },
  { feature: "Unique credential number", irn: true, brn: true, tmv: true },
  { feature: "Verifiable certificate", irn: true, brn: true, tmv: true },
  { feature: "QR code", irn: true, brn: true, tmv: true },
  { feature: "Public registry listing", irn: true, brn: true, tmv: true },
  { feature: "Valid permanently", irn: true, brn: true, tmv: true },
  { feature: "No renewal fees", irn: true, brn: true, tmv: true },
];

const FAQS = [
  {
    q: "Is this really a one-time payment?",
    a: "Yes — completely. You pay once for your verification and your credential is issued permanently. There are no annual renewal fees, no subscription charges, and no hidden costs. The price you see is the only price you pay.",
  },
  {
    q: "What is the no-refunds policy?",
    a: "Because verification involves real review work that begins immediately after submission, all payments are non-refundable once an application is submitted. We display this clearly before payment so there are no surprises.",
  },
  {
    q: "Do I pay again if I get a BRN after my IRN?",
    a: "No. If you already hold an active IRN when you apply for a BRN, the identity verification step is skipped entirely. You only pay the BRN fee of $99 and only business verification is completed.",
  },
  {
    q: "What if my documents expire after I am verified?",
    a: "Your credential remains valid. However, if Certiva detects that your underlying documents have expired, your credential status may be updated to reflect this. You may be asked to resubmit current documents to maintain active status.",
  },
  {
    q: "How long does verification take?",
    a: "Most applications are reviewed within 24 to 48 hours. You will receive an email confirmation when your application is submitted and another email when your credential is issued or if additional information is needed.",
  },
  {
    q: "What payment methods are accepted?",
    a: "Certiva accepts major credit and debit cards via our secure payment processor. All transactions are encrypted and your payment details are never stored on Certiva's servers.",
  },
];

const TRUST_SIGNALS = [
  { top: "256-bit", label: "Encrypted & Secure", sub: "Bank-grade encryption on all data" },
  { top: "0×", label: "Data Never Sold", sub: "Your information stays private" },
  { top: "200+", label: "Countries Supported", sub: "Global document acceptance" },
  { top: "∞", label: "Permanent Credential", sub: "No renewals ever required" },
];

function Check({ color }: { color: string }) {
  return <span className={`mt-[1px] shrink-0 text-[15px] font-bold ${color}`}>✓</span>;
}

export default function PricingPage() {
  return (
    <>
      {/* SECTION 1 — HERO */}
      <section className="bg-section-alt px-6 py-16 lg:py-24">
        <div className="mx-auto max-w-[680px] text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Pricing
          </span>
          <h1 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-tightest text-heading sm:text-[44px] lg:text-[52px]">
            Simple, Transparent Pricing
          </h1>
          <p className="mx-auto mt-5 max-w-[520px] text-lg leading-[1.7] text-body">
            One-time payment. No subscriptions. No renewals. Verify once and your credential is
            valid permanently.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
            {TRUST_SIGNALS_HERO.map((signal) => (
              <div key={signal} className="flex items-center gap-2">
                <span className="text-sm font-bold text-status-verified">✓</span>
                <span className="text-sm text-body">{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2 — PRICING CARDS */}
      <section className="bg-warm-white px-6 py-20">
        <div className="mx-auto grid max-w-content grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {/* IRN CARD */}
          <div className="flex flex-col rounded-[20px] border-[1.5px] border-border bg-surface-white p-10 shadow-subtle">
            <p className="text-[13px] font-medium text-[#94A3B8]">For Individuals</p>
            <p className="mt-2 text-[28px] font-bold text-primary">IRN</p>
            <p className="mt-1 text-[15px] text-heading">Identity Reference Number</p>

            <div className="mt-8">
              <span className="text-[56px] font-bold leading-none tracking-tightest text-heading">
                $49
              </span>
              <span className="mt-1 block text-[13px] text-[#94A3B8]">one-time payment</span>
            </div>

            <div className="my-7 border-t border-border" />

            <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-heading">
              What&apos;s included
            </p>
            <div className="flex flex-1 flex-col gap-3">
              {[
                "Government ID verification",
                "Selfie capture verification",
                "Email verification",
                "Phone verification",
                "Unique IRN credential number",
                "Verifiable digital certificate",
                "Public registry listing",
                "QR code on certificate",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <Check color="text-status-verified" />
                  <span className="text-sm leading-[1.5] text-body">{item}</span>
                </div>
              ))}
            </div>

            <Link href="/apply/irn" className="mt-8 w-full">
              <button className="w-full rounded-button border-[1.5px] border-primary bg-white px-6 py-3.5 text-[15px] font-medium text-primary transition-colors duration-200 hover:bg-primary hover:text-white">
                Get Your IRN →
              </button>
            </Link>
            <p className="mt-3 text-center text-xs text-[#94A3B8]">
              Valid permanently unless suspended
            </p>
          </div>

          {/* BRN CARD — FEATURED */}
          <div
            className="relative z-10 flex flex-col rounded-[20px] bg-primary p-10 lg:scale-[1.04]"
            style={{ boxShadow: "0 20px 60px rgba(59,91,219,0.25)" }}
          >
            <span className="mb-5 inline-block w-fit rounded-badge bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-primary">
              Most Popular
            </span>

            <p className="text-[13px] font-medium text-white/70">For Businesses</p>
            <p className="mt-2 text-[28px] font-bold text-white">BRN</p>
            <p className="mt-1 text-[15px] text-white/80">Business Reference Number</p>

            <div className="mt-8">
              <span className="text-[56px] font-bold leading-none tracking-tightest text-white">
                $99
              </span>
              <span className="mt-1 block text-[13px] text-white/60">one-time payment</span>
            </div>

            <div className="my-7 border-t border-white/20" />

            <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/70">
              What&apos;s included
            </p>
            <div className="flex flex-1 flex-col gap-3">
              {[
                "Everything included in IRN",
                "IRN included at no extra cost if not held",
                "Business registration verification",
                "Business ownership verification",
                "Business contact verification",
                "Unique BRN credential number",
                "Verifiable digital certificate",
                "Public registry listing",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <Check color="text-white" />
                  <span className="text-sm leading-[1.5] text-white/80">{item}</span>
                </div>
              ))}
            </div>

            <Link href="/apply/brn" className="mt-8 w-full">
              <button className="w-full rounded-button bg-white px-6 py-3.5 text-[15px] font-semibold text-primary transition-colors duration-200 hover:bg-white/90">
                Get Your BRN →
              </button>
            </Link>
            <p className="mt-3 text-center text-xs text-white/50">
              IRN included at no extra cost if not already held
            </p>
          </div>

          {/* TMV CARD */}
          <div className="flex flex-col rounded-[20px] border-[1.5px] border-border bg-surface-white p-10 shadow-subtle">
            <p className="text-[13px] font-medium text-[#94A3B8]">For Merchants</p>
            <p className="mt-2 text-[28px] font-bold text-status-pending">TMV</p>
            <p className="mt-1 text-[15px] text-heading">Trusted Merchant Verification</p>

            <div className="mt-8">
              <span className="text-[56px] font-bold leading-none tracking-tightest text-heading">
                $119
              </span>
              <span className="mt-1 block text-[13px] text-[#94A3B8]">one-time payment</span>
            </div>

            <div className="my-7 border-t border-border" />

            <p className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-heading">
              What&apos;s included
            </p>
            <div className="flex flex-1 flex-col gap-3">
              {[
                "Everything included in IRN + BRN",
                "IRN + BRN included at no extra cost if not held",
                "Business address verification",
                "Bank ownership verification",
                "Tax registration verification where applicable",
                "Unique TMV credential number",
                "Verifiable digital certificate",
                "Public registry listing",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <Check color="text-status-pending" />
                  <span className="text-sm leading-[1.5] text-body">{item}</span>
                </div>
              ))}
            </div>

            <Link href="/apply/tmv" className="mt-8 w-full">
              <button className="w-full rounded-button bg-status-pending px-6 py-3.5 text-[15px] font-semibold text-heading transition-colors duration-200 hover:bg-amber-600">
                Get Your TMV →
              </button>
            </Link>
            <p className="mt-3 text-center text-xs text-[#94A3B8]">
              IRN + BRN included at no extra cost if not already held
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3 — WHAT YOUR CREDENTIAL INCLUDES */}
      <section className="bg-section-alt px-6 py-20 lg:py-28">
        <div className="mx-auto grid max-w-content grid-cols-1 gap-12 lg:grid-cols-[55%_45%] lg:gap-16">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Your Credential
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[36px]">
              More Than Just A Number
            </h2>
            <p className="mt-5 text-base leading-[1.8] text-body">
              Every Certiva credential comes with everything you need to prove legitimacy — a
              unique reference number, a verifiable certificate, and a permanent listing in
              Certiva&apos;s public registry.
            </p>

            <div className="mt-8 flex flex-col gap-5">
              {FEATURE_ROWS.map((row) => (
                <div key={row.number} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-badge bg-primary-light text-sm font-bold text-primary">
                    {row.number}
                  </span>
                  <div>
                    <p className="text-[15px] font-bold text-heading">{row.title}</p>
                    <p className="mt-0.5 text-sm text-body">{row.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <div
              className="w-full rounded-[20px] border border-border bg-surface-white p-8"
              style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.1em] text-heading">CERTIVA</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-[6px] bg-[#F1F5F9] text-[10px] text-[#94A3B8]">
                  QR
                </span>
              </div>

              <div className="my-5 border-t border-border" />

              <p className="text-center text-[11px] tracking-[0.12em] text-[#94A3B8]">
                CERTIFICATE OF VERIFICATION
              </p>
              <p className="mt-1 text-center text-sm text-body">Identity Reference Number</p>

              <div className="my-5 border-t border-border" />

              <div className="flex flex-col gap-3">
                <div className="flex justify-between">
                  <span className="text-xs text-[#94A3B8]">Credential Number</span>
                  <span className="font-mono text-xs font-bold text-primary">
                    IRN-X7K4-M9P2-Q8L1
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-[#94A3B8]">Status</span>
                  <span className="text-xs font-bold text-status-verified">✓ Active &amp; Verified</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-[#94A3B8]">Issued</span>
                  <span className="text-xs font-bold text-heading">June 2026</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-[#94A3B8]">Valid Until</span>
                  <span className="text-xs font-bold text-heading">Permanent</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-2xl font-bold tracking-[0.2em] text-[#F1F5F9]">
                  CERTIVA
                </span>
                <span className="text-[11px] text-[#94A3B8]">Certiva Trust Services</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — BUNDLING EXPLAINER */}
      <section className="bg-surface-white px-6 py-20">
        <div className="mx-auto max-w-[600px] text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            How Bundling Works
          </span>
          <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[36px]">
            Never Pay Twice For The Same Verification
          </h2>
          <p className="mt-4 text-base text-body">
            If you already hold a credential, your next application only covers what you do not
            already have.
          </p>
        </div>

        <div className="mx-auto mt-14 flex max-w-[720px] flex-col gap-5">
          {BUNDLES.map((bundle) => (
            <div
              key={bundle.label}
              className="grid grid-cols-1 gap-4 rounded-card border-[1.5px] border-border bg-surface-white p-7 sm:grid-cols-[60%_40%] sm:gap-0"
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
                  {bundle.label}
                </p>
                <p className="mt-2 text-base font-bold text-heading">{bundle.scenario}</p>
                <p className="mt-2 text-sm leading-[1.6] text-body">{bundle.desc}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#94A3B8]">Total cost</p>
                <p className="text-[36px] font-bold text-heading">{bundle.price}</p>
                <p className="mt-1 text-[13px] text-status-verified">{bundle.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5 — COMPARISON TABLE */}
      <section className="bg-section-alt px-6 py-20">
        <div className="mx-auto max-w-content text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Compare Plans
          </span>
          <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[36px]">
            See What Each Credential Includes
          </h2>
        </div>

        <div
          className="mx-auto mt-12 max-w-[860px] bg-surface-white"
          style={{
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
            borderRadius: 20,
            border: "1px solid #E2E8F0",
          }}
        >
          <div>
            <table className="border-collapse" style={{ minWidth: 600, width: "100%" }}>
              <thead>
                <tr className="border-b border-border bg-section-alt">
                  <th className="px-6 py-5 text-left text-[13px] font-semibold text-heading">
                    Feature
                  </th>
                  <th className="px-6 py-5 text-center text-[13px] font-semibold text-primary">
                    IRN $49
                  </th>
                  <th className="bg-primary-light px-6 py-5 text-center text-[13px] font-semibold text-primary">
                    BRN $99
                  </th>
                  <th className="px-6 py-5 text-center text-[13px] font-semibold text-status-pending">
                    TMV $119
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-border ${i % 2 === 0 ? "bg-surface-white" : "bg-warm-white"}`}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-body">{row.feature}</td>
                    <td className="px-6 py-4 text-center">
                      {row.irn ? (
                        <span className="text-base font-bold text-status-verified">✓</span>
                      ) : (
                        <span className="text-lg text-gray-300">—</span>
                      )}
                    </td>
                    <td className="bg-primary-light/40 px-6 py-4 text-center">
                      {row.brn ? (
                        <span className="text-base font-bold text-status-verified">✓</span>
                      ) : (
                        <span className="text-lg text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {row.tmv ? (
                        <span className="text-base font-bold text-status-verified">✓</span>
                      ) : (
                        <span className="text-lg text-gray-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border bg-section-alt">
                  <td className="px-6 py-6 text-sm font-semibold text-heading">Get started</td>
                  <td className="px-6 py-6 text-center">
                    <Link href="/apply/irn">
                      <button className="rounded-button border-[1.5px] border-primary px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-white">
                        Get IRN →
                      </button>
                    </Link>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <Link href="/apply/brn">
                      <button className="rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark">
                        Get BRN →
                      </button>
                    </Link>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <Link href="/apply/tmv">
                      <button className="rounded-button bg-status-pending px-5 py-2.5 text-sm font-semibold text-heading transition-colors hover:bg-amber-600">
                        Get TMV →
                      </button>
                    </Link>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
        <span
          className="mt-2 block text-center text-xs md:hidden"
          style={{ color: "#94A3B8" }}
        >
          ← Scroll to see all plans →
        </span>
      </section>

      {/* SECTION 6 — FAQ */}
      <section className="bg-surface-white px-6 py-20">
        <div className="mx-auto max-w-[720px]">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              FAQ
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[36px]">
              Common Questions About Pricing
            </h2>
          </div>

          <Accordion type="single" collapsible className="mt-12">
            {FAQS.map((faq) => (
              <AccordionItem key={faq.q} value={faq.q}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent>{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* SECTION 7 — TRUST SIGNALS BAR */}
      <section className="border-y border-border bg-section-alt px-6 py-12">
        <div className="mx-auto flex max-w-content flex-wrap items-start justify-center gap-x-12 gap-y-8">
          {TRUST_SIGNALS.map((signal) => (
            <div key={signal.label} className="flex w-[200px] flex-col items-center gap-2 text-center">
              <span className="text-2xl font-bold text-primary">{signal.top}</span>
              <span className="text-[15px] font-medium text-heading">{signal.label}</span>
              <span className="text-[13px] text-[#94A3B8]">{signal.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 8 — FINAL CTA */}
      <section className="bg-cta-dark px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[32px] font-bold tracking-tightest text-white lg:text-[48px]">
            Ready to Get Verified?
          </h2>
          <p className="mx-auto mt-4 max-w-[480px] text-lg text-white/70">
            Join a growing network of verified individuals, businesses, and merchants worldwide.
            One payment. Valid forever.
          </p>

          <p className="mt-5 text-[13px] text-white/60">
            All payments are one-time. No subscriptions. No renewals.
          </p>
        </div>
      </section>
    </>
  );
}
