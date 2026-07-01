import Link from "next/link";

import { Button } from "@/components/ui/button";

const PRODUCTS = [
  {
    code: "IRN",
    name: "Identity Reference Number",
    price: "$49",
    includes: [
      "Government ID",
      "Phone Verification",
      "Email Verification",
      "Selfie Verification",
    ],
    accent: "bg-primary-light text-primary",
  },
  {
    code: "BRN",
    name: "Business Reference Number",
    price: "$99",
    includes: [
      "Business Registration",
      "Ownership Verification",
      "Business Contact",
    ],
    accent: "bg-primary-light text-primary",
  },
  {
    code: "TMV",
    name: "Trusted Merchant Verification",
    price: "$119",
    includes: [
      "Business Address",
      "Bank Ownership",
      "Merchant Verification",
    ],
    accent: "bg-primary-light text-primary",
  },
];

const PERKS = [
  { title: "Global Coverage", desc: "Available in 200+ countries" },
  { title: "Secure & Private", desc: "Your data is encrypted and never shared" },
  { title: "Lifetime Verification", desc: "No recurring fees. Reverify only when needed." },
];

export function ProductCards() {
  return (
    <section id="products" className="bg-section-alt px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <p className="text-center text-xs font-bold uppercase tracking-wide text-primary">
          Three Credentials. One Trust Standard.
        </p>
        <h2 className="mt-2 text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Choose the verification that fits your needs
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {PRODUCTS.map((p) => (
              <div
                key={p.code}
                className="flex flex-col rounded-card border border-border bg-surface-white p-6 shadow-elevated"
              >
                <span
                  className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-xs font-bold ${p.accent}`}
                >
                  {p.code}
                </span>
                <h3 className="mt-3 text-base font-semibold text-heading">
                  {p.name}
                </h3>

                <ul className="mt-4 flex flex-1 flex-col gap-2">
                  {p.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-body"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                  <div>
                    <p className="text-xs text-gray-400">One-time payment</p>
                    <p className="text-xl font-bold text-heading">{p.price}</p>
                  </div>
                  <Link href={`/apply/${p.code.toLowerCase()}`}>
                    <Button
                      variant="primary"
                      size="sm"
                      className="rounded-full !p-0 !h-10 !w-10 text-base"
                      aria-label={`Get ${p.code}`}
                    >
                      →
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-6 rounded-card bg-transparent p-2 lg:p-6">
            {PERKS.map((perk) => (
              <div key={perk.title}>
                <p className="text-sm font-semibold text-heading">
                  {perk.title}
                </p>
                <p className="text-sm text-body">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
