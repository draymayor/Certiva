import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { AuroraBackground } from "@/components/ui/aurora-background";

export function Hero() {
  return (
    <section className="overflow-hidden">
      <AuroraBackground className="px-6 pb-20 pt-16 lg:pb-28 lg:pt-20">
        <div className="relative z-10 mx-auto grid max-w-content grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div>
            <h1 className="text-[40px] font-bold leading-[1.1] tracking-tightest text-heading sm:text-[48px] lg:text-[56px]">
              Verify Once.
              <br />
              Prove Anywhere.
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-body">
              Certiva issues trusted verification credentials for individuals,
              businesses, and merchants. Build trust, unlock opportunities, and
              grow globally.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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

            <div className="mt-10 text-sm text-gray-500">
              Privacy First
              <span className="mx-2.5 text-gray-300">·</span>
              Secure &amp; Encrypted
              <span className="mx-2.5 text-gray-300">·</span>
              Global Coverage
            </div>
          </div>

          <div className="relative h-[350px] w-full lg:h-auto lg:min-h-[500px]">
            <Image
              src="/Right-Hero-Image.webp"
              alt="Certiva verified credential dashboard"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain"
              style={{
                filter: "drop-shadow(0 20px 40px rgba(59,91,219,0.15))",
              }}
            />
          </div>
        </div>
      </AuroraBackground>
    </section>
  );
}
