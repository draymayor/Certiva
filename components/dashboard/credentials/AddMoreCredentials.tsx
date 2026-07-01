import Link from "next/link";

import {
  CREDENTIAL_BADGE_CLASSES,
  CREDENTIAL_ORDER,
  CREDENTIAL_PRICES,
  CREDENTIAL_SHORT_DESCRIPTIONS,
  CREDENTIAL_TYPE_NAMES,
} from "@/lib/dashboard";

export function AddMoreCredentials({ heldTypes }: { heldTypes: string[] }) {
  const available = CREDENTIAL_ORDER.filter((type) => !heldTypes.includes(type));

  if (available.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-bold text-heading">Add More Credentials</h2>

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        {available.map((type) => {
          const upper = type.toUpperCase();

          return (
            <div
              key={type}
              className="min-w-[200px] flex-1 rounded-card border-[1.5px] border-dashed border-border bg-white p-6 transition-colors duration-150 hover:border-primary hover:bg-section-alt"
            >
              <span
                className={`inline-flex w-fit rounded-badge px-2.5 py-1 text-[11px] font-bold ${
                  CREDENTIAL_BADGE_CLASSES[type] ?? "bg-[#F3F4F6] text-[#374151]"
                }`}
              >
                {upper}
              </span>
              <p className="mt-3 text-[15px] font-bold text-heading">
                {CREDENTIAL_TYPE_NAMES[upper]}
              </p>
              <p className="mt-1 text-sm font-semibold text-primary">
                {CREDENTIAL_PRICES[type]}
              </p>
              <p className="mt-1 text-[13px] text-[#94A3B8]">
                {CREDENTIAL_SHORT_DESCRIPTIONS[type]}
              </p>

              <Link
                href={`/apply/${type}`}
                className="mt-4 block w-full rounded-input bg-primary px-4 py-2.5 text-center text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-primary-dark"
              >
                Apply →
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
