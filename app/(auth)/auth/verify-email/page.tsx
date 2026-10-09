import Link from "next/link";

import { OtpVerifyCard } from "@/components/auth/OtpVerifyCard";
import { RegisterHero } from "@/components/auth/RegisterHero";

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  const email = searchParams.email?.trim();

  return (
    <div className="min-h-screen bg-surface-white">
      <div className="hidden h-2 w-full bg-primary sm:block lg:hidden" />

      <div className="flex min-h-screen flex-col lg:w-[45vw] lg:flex-row">
        <div className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-12">
          {email ? (
            <OtpVerifyCard email={email} />
          ) : (
            <div className="w-full max-w-[460px]">
              <h1 className="text-[22px] font-bold text-heading">Verification link incomplete</h1>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#64748B]">
                We could not tell which email to verify. Sign in again and we will send you a new
                code.
              </p>
              <Link
                href="/auth/login"
                className="mt-6 inline-flex h-12 items-center rounded-[10px] bg-primary px-6 text-[15px] font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                Go to sign in
              </Link>
            </div>
          )}
        </div>
      </div>

      <RegisterHero />
    </div>
  );
}
