import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";

const STATS = [
  { value: "200+", label: "Countries supported" },
  { value: "3", label: "Trust credentials" },
  { value: "1×", label: "Verify once, valid forever" },
];

const PROBLEMS = [
  {
    title: "Fake Identities",
    desc: "Anyone can claim to be anyone online without consequence.",
  },
  {
    title: "Unverified Businesses",
    desc: "Businesses launch without any proof of legitimacy, exposing customers to risk.",
  },
  {
    title: "Fraudulent Merchants",
    desc: "Sellers disappear after taking payment with no accountability.",
  },
];

const PRODUCTS = [
  {
    code: "IRN",
    accentText: "text-primary",
    accentBg: "bg-primary-light",
    name: "Identity Reference Number",
    body: "Verify your personal identity once. Your IRN becomes your universal proof of legitimacy — accepted across platforms, marketplaces, and opportunities worldwide.",
    price: "$49",
    cta: "Get Your IRN →",
    buttonClass: "bg-primary text-white hover:bg-primary-dark",
    includes: [
      "Government ID verification",
      "Selfie verification",
      "Email verification",
      "Phone verification",
    ],
    gradient: "linear-gradient(135deg, #3B5BDB, #2F4AC5)",
    mockTextClass: "text-white",
    number: "IRN-X7K4-M9P2-Q8L1",
    issued: "Issued May 2026",
  },
  {
    code: "BRN",
    accentText: "text-status-verified",
    accentBg: "bg-status-verified-bg",
    name: "Business Reference Number",
    body: "Establish your business legitimacy with a BRN. Give clients, partners, and platforms verified proof that your business is real, registered, and trustworthy.",
    price: "$99",
    cta: "Get Your BRN →",
    buttonClass: "bg-status-verified text-white hover:bg-emerald-700",
    includes: [
      "Business registration",
      "Ownership verification",
      "Business contact verification",
      "IRN included if not held",
    ],
    gradient: "linear-gradient(135deg, #10B981, #059669)",
    mockTextClass: "text-white",
    number: "BRN-K4L7-P9X2-M8Q1",
    issued: "Issued May 2026",
  },
  {
    code: "TMV",
    accentText: "text-status-pending",
    accentBg: "bg-status-pending-bg",
    name: "Trusted Merchant Verification",
    body: "The highest tier of Certiva trust. TMV tells the world your business is verified, your merchant identity is confirmed, and your customers can transact with confidence.",
    price: "$119",
    cta: "Get Your TMV →",
    buttonClass: "bg-status-pending text-heading hover:bg-amber-500",
    includes: [
      "Business address verification",
      "Bank ownership verification",
      "Tax registration verification",
      "IRN + BRN included if not held",
    ],
    gradient: "linear-gradient(135deg, #F59E0B, #D97706)",
    mockTextClass: "text-heading",
    number: "TMV-T8Q2-L9X7-M4K1",
    issued: "Issued May 2026",
  },
];

const ROADMAP_LIVE = [
  { code: "IRN", name: "Identity Reference Number", price: "$49" },
  { code: "BRN", name: "Business Reference Number", price: "$99" },
  { code: "TMV", name: "Trusted Merchant Verification", price: "$119" },
];

const ROADMAP_NEXT = [
  {
    title: "OVC",
    desc: "Organization Verification Credential",
  },
  {
    title: "Verification APIs",
    desc: "For platform integrations",
  },
  {
    title: "Marketplace Trust Solutions",
    desc: "Verified seller programs",
  },
  {
    title: "Enterprise Verification",
    desc: "Custom credential solutions",
  },
];

const PRINCIPLES = [
  {
    number: "01",
    title: "Trust",
    desc: "Every decision we make is filtered through one question: does this build trust?",
  },
  {
    number: "02",
    title: "Privacy",
    desc: "We collect only what verification requires. Nothing more. Ever.",
  },
  {
    number: "03",
    title: "Security",
    desc: "Your documents are encrypted and handled with the strictest security standards.",
  },
  {
    number: "04",
    title: "Transparency",
    desc: "Our verification process is clear. You always know what we use your data for.",
  },
  {
    number: "05",
    title: "Accessibility",
    desc: "Certiva is built for everyone — not just those in developed markets with perfect documentation.",
  },
  {
    number: "06",
    title: "Simplicity",
    desc: "Verification should not be complicated. We handle the complexity so you do not have to.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* SECTION 1 — HERO */}
      <section
        className="relative overflow-hidden px-6 pb-20 pt-24 lg:pb-24 lg:pt-28"
        style={{
          background:
            "radial-gradient(circle at top right, #EEF2FF, transparent 60%), #F8FAFF",
        }}
      >
        <div className="mx-auto grid max-w-content grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              About Certiva
            </span>
            <h1 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-tightest text-heading sm:text-[44px] lg:text-[56px]">
              Building The Trust Layer The Internet Was Missing
            </h1>
            <p className="mt-6 max-w-[480px] text-lg leading-[1.7] text-body">
              The internet makes it possible to connect with anyone, anywhere.
              But trust has always been its biggest unsolved problem. Fake
              identities, unverified businesses, and fraudulent merchants cost
              individuals and platforms billions every year.
            </p>
            <p className="mt-4 max-w-[480px] text-lg leading-[1.7] text-body">
              Certiva exists to fix that. We issue verified credentials that
              let people and businesses prove legitimacy once — and use that
              proof everywhere.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/auth/register" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Get Verified →
                </Button>
              </Link>
              <Link href="/verify" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Verify a Credential
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative h-[300px] w-full overflow-hidden rounded-card shadow-strong lg:h-[480px]">
            <Image
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=900&q=80"
              alt="A modern team collaborating in a professional setting"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2 — MISSION STATEMENT */}
      <section className="bg-warm-white px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-[760px] text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Our Mission
          </span>
          <h2 className="mt-4 text-[32px] font-bold tracking-tightest text-heading lg:text-[48px]">
            Verify Once. Prove Anywhere.
          </h2>
          <p className="mt-6 text-lg leading-[1.8] text-body">
            Our mission is to create a global trust layer that allows
            individuals, businesses, and merchants to verify legitimacy once —
            and use that proof across every platform, marketplace, and
            opportunity in the world. Certiva credentials serve as
            platform-issued indicators of verified information and are
            independent of government-issued identity documents or regulated
            verification frameworks.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-content grid-cols-1 gap-6 sm:grid-cols-3">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={
                i === 1
                  ? "rounded-card bg-primary p-8 text-center"
                  : "rounded-card border border-border bg-surface-white p-8 text-center"
              }
            >
              <p
                className={
                  i === 1
                    ? "text-[48px] font-bold text-white"
                    : "text-[48px] font-bold text-primary"
                }
              >
                {stat.value}
              </p>
              <p
                className={
                  i === 1 ? "mt-2 text-sm text-white/80" : "mt-2 text-sm text-body"
                }
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3 — THE TRUST PROBLEM */}
      <section className="bg-section-alt px-6 py-20 lg:py-28">
        <div className="mx-auto grid max-w-content grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="relative h-[280px] w-full overflow-hidden rounded-card shadow-subtle lg:h-full lg:min-h-[480px]">
            <Image
              src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=900&q=80"
              alt="A digital security and fraud concept"
              fill
              loading="lazy"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-status-rejected">
              The Problem
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[40px]">
              Trust Is Broken Online
            </h2>
            <div className="mt-5 flex flex-col gap-4 text-base leading-[1.8] text-body">
              <p>
                The internet allows anyone to create an account, launch a
                business, or start selling products. That openness is
                powerful — but it creates serious uncertainty.
              </p>
              <p>
                People do not know who is real. Businesses cannot prove
                legitimacy to strangers. Merchants get dismissed because
                buyers have no way to verify them. Platforms spend millions
                building their own verification systems that still fail.
              </p>
              <p>Certiva was built to solve this — permanently.</p>
            </div>

            <div className="mt-6 flex flex-col gap-4">
              {PROBLEMS.map((problem) => (
                <div
                  key={problem.title}
                  className="rounded-card bg-surface-white p-5"
                >
                  <p className="text-[15px] font-bold text-heading">
                    {problem.title}
                  </p>
                  <p className="mt-1 text-sm text-body">{problem.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — OUR PRODUCTS */}
      <section className="bg-warm-white px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-content">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Our Products
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[40px]">
              The Building Blocks Of Trust
            </h2>
            <p className="mt-4 text-lg text-body">
              Three credentials. One standard. Recognized everywhere.
            </p>
          </div>

          <div className="mt-16 flex flex-col gap-8">
            {PRODUCTS.map((product) => (
              <div
                key={product.code}
                className="grid grid-cols-1 gap-8 rounded-card border border-border bg-surface-white p-6 shadow-elevated lg:grid-cols-[3fr_2fr] lg:p-10"
              >
                <div>
                  <span
                    className={`inline-flex w-fit rounded-badge px-3 py-1 text-xs font-bold uppercase tracking-wide ${product.accentBg} ${product.accentText}`}
                  >
                    {product.code}
                  </span>
                  <h3 className="mt-3 text-[24px] font-bold text-heading lg:text-[28px]">
                    {product.name}
                  </h3>
                  <p className="mt-3 text-base leading-[1.7] text-body">
                    {product.body}
                  </p>
                  <div className="mt-5 flex items-baseline gap-2">
                    <span className={`text-[36px] font-bold ${product.accentText}`}>
                      {product.price}
                    </span>
                    <span className="text-base text-gray-400">one-time</span>
                  </div>
                  <Link href={`/apply/${product.code.toLowerCase()}`} className="mt-6 inline-block">
                    <Button className={`${product.buttonClass} hover:!bg-none`} size="lg">
                      {product.cta}
                    </Button>
                  </Link>

                  <ul className="mt-6 flex flex-col gap-2.5">
                    {product.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-body"
                      >
                        <span className={`font-bold ${product.accentText}`}>→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center">
                  <div
                    className="w-full rounded-card p-6"
                    style={{ background: product.gradient }}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold tracking-wide ${product.mockTextClass}`}>
                        CERTIVA
                      </span>
                      <span className={`text-xs font-bold tracking-wide ${product.mockTextClass}`}>
                        {product.code}
                      </span>
                    </div>
                    <p
                      className={`mt-8 font-mono text-[15px] tracking-[0.1em] ${product.mockTextClass}`}
                    >
                      {product.number}
                    </p>
                    <span className="mt-5 inline-flex items-center rounded-badge bg-status-verified-bg px-3 py-1 text-xs font-bold text-status-verified">
                      ✓ Verified
                    </span>
                    <div className="mt-8 flex items-center justify-between">
                      <span className={`text-xs ${product.mockTextClass} opacity-80`}>
                        {product.name}
                      </span>
                      <span className={`text-xs ${product.mockTextClass} opacity-80`}>
                        {product.issued}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — DATA SOVEREIGNTY */}
      <section className="bg-cta-dark px-6 py-20 lg:py-28">
        <div className="mx-auto grid max-w-content grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Privacy First
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-white lg:text-[40px]">
              Your Data Belongs To You.
            </h2>
            <div className="mt-5 flex flex-col gap-4 text-[17px] leading-[1.8] text-[#94A3B8]">
              <p>
                Every time you upload your ID to a platform, you lose control
                of it permanently. Platforms collect it, store it carelessly,
                and sometimes sell it. Data breaches expose millions of people
                every year.
              </p>
              <p>
                Certiva works differently. You verify once. After that, you
                share only a credential number — never your documents, never
                your personal details. Platforms get the proof they need. You
                keep everything else.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4">
              <div className="rounded-card bg-white/5 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-status-rejected">
                  The Old Way
                </p>
                <p className="mt-3 text-sm font-medium text-white">
                  You → Upload passport to App A → Upload passport to App B →
                  Upload passport to App C
                </p>
                <p className="mt-3 text-[13px] text-status-rejected">
                  Your data now lives on servers you do not control
                </p>
              </div>

              <div className="rounded-card bg-white/5 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-status-verified">
                  The Certiva Way
                </p>
                <p className="mt-3 text-sm font-medium text-white">
                  You → Verify once with Certiva → Share credential number
                  only
                </p>
                <p className="mt-3 text-[13px] font-bold text-status-verified">
                  One verification. Infinite proof.
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-[300px] w-full overflow-hidden rounded-card lg:h-[500px]">
            <Image
              src="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=900&q=80"
              alt="An abstract data security visual"
              fill
              loading="lazy"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0" style={{ background: "rgba(30,41,59,0.3)" }} />
          </div>
        </div>
      </section>

      {/* SECTION 6 — GLOBAL COVERAGE */}
      <section className="bg-section-alt px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-content">
          <div className="mx-auto max-w-[600px] text-center">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Global Reach
            </span>
            <h2 className="mt-4 text-[32px] font-bold tracking-tightest text-heading lg:text-[48px]">
              Built For A Global World
            </h2>
            <p className="mt-4 text-lg text-body">
              Certiva accepts identity and business documents from over 200
              countries. Whether you are in Lagos, London, Singapore, or São
              Paulo — your credential is recognized everywhere Certiva is
              trusted.
            </p>
          </div>

          <div className="relative mt-16 h-[250px] w-full overflow-hidden rounded-card shadow-elevated lg:h-[400px]">
            <Image
              src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&q=80"
              alt="An aerial earth and global network visual"
              fill
              loading="lazy"
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-6 flex flex-wrap items-center justify-center gap-4 px-4">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-2 rounded-badge bg-surface-white px-6 py-3 shadow-elevated"
                >
                  <span className="text-base font-bold text-heading">{stat.value}</span>
                  <span className="text-sm text-body">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — FUTURE ROADMAP */}
      <section className="bg-warm-white px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-content">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Looking Ahead
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[40px]">
              The Future Of Trust Infrastructure
            </h2>
            <p className="mt-4 text-lg text-body">We are just getting started.</p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-card border border-status-verified/30 bg-status-verified-bg p-8 lg:p-10">
              <span className="inline-flex rounded-badge bg-status-verified px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                Live Now
              </span>
              <h3 className="mt-4 text-[24px] font-bold text-heading">
                Current Credentials
              </h3>
              <div className="mt-6 flex flex-col gap-5">
                {ROADMAP_LIVE.map((item) => (
                  <div key={item.code} className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-status-verified" />
                    <div>
                      <p className="text-sm font-bold text-heading">
                        {item.code} — {item.name}{" "}
                        <span className="text-primary">{item.price}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-card border border-primary/30 bg-primary-light p-8 lg:p-10">
              <span className="inline-flex rounded-badge bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                Roadmap
              </span>
              <h3 className="mt-4 text-[24px] font-bold text-heading">
                What&apos;s Coming
              </h3>
              <div className="mt-6 flex flex-col gap-5">
                {ROADMAP_NEXT.map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border-2 border-primary" />
                    <div>
                      <p className="text-sm font-bold text-heading">{item.title}</p>
                      <p className="text-sm text-body">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — PRINCIPLES GRID */}
      <section className="bg-section-alt px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-content">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              Our Principles
            </span>
            <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[40px]">
              What Guides Every Decision
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div
                key={principle.number}
                className="relative overflow-hidden rounded-card border border-border bg-surface-white p-8 shadow-subtle"
              >
                <span
                  className="pointer-events-none absolute right-4 top-0 select-none text-[72px] font-bold leading-none"
                  style={{ color: "#F8FAFF", zIndex: 0 }}
                >
                  {principle.number}
                </span>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-heading">{principle.title}</h3>
                  <p className="mt-3 text-sm leading-[1.6] text-body">
                    {principle.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9 — FINAL CTA */}
      <section className="bg-cta-dark px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[28px] font-bold tracking-tightest text-white lg:text-[48px]">
            Join The Global Trust Infrastructure
          </h2>
          <p className="mt-4 max-w-[500px] text-lg text-white/70 mx-auto">
            Become part of a growing network of verified individuals,
            businesses, and merchants.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Get Verified →
              </Button>
            </Link>
            <Link href="/verify" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full bg-white text-heading hover:bg-gray-100 sm:w-auto"
              >
                Verify a Credential
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
