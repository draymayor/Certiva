import Link from "next/link";

import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <section className="bg-cta-dark px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-[28px] font-semibold tracking-tightest text-white lg:text-[32px]">
          Join The Global Trust Infrastructure
        </h2>
        <p className="mt-4 text-base leading-7 text-white/70">
          Verify your identity, business, or merchant profile and establish
          credibility worldwide.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/auth/register" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              Get Verified
            </Button>
          </Link>
          <Link href="/verify" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="lg"
              className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 sm:w-auto"
            >
              Verify a Credential
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
