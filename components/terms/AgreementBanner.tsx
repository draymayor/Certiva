import Link from "next/link";

export function AgreementBanner() {
  return (
    <div className="mt-16 flex flex-col gap-6 rounded-2xl bg-cta-dark p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <div>
        <p className="text-lg font-semibold text-white">
          By using Certiva, you agree to these terms.
        </p>
        <p className="mt-1.5 text-sm text-[#94A3B8]">
          Last updated June 2026. We will notify you of any significant changes by email.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/privacy"
          className="inline-block rounded-button bg-white px-5 py-3 text-center text-sm font-semibold text-heading no-underline transition-colors hover:bg-[#F1F5F9]"
        >
          Read Privacy Policy →
        </Link>
        <Link
          href="/auth/register"
          className="inline-block rounded-button bg-primary px-5 py-3 text-center text-sm font-semibold text-white no-underline transition-colors hover:bg-primary-dark"
        >
          Get Verified →
        </Link>
      </div>
    </div>
  );
}
