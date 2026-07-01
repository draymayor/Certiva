import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";

export function LandscapeSplit() {
  return (
    <section className="flex h-auto w-full flex-col lg:h-[420px] lg:flex-row">
      <div className="relative h-[250px] w-full lg:h-full lg:w-[55%]">
        <Image
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80"
          alt="Aerial view of city buildings representing global commerce"
          fill
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
          loading="lazy"
        />
      </div>
      <div className="flex w-full flex-col items-start justify-center bg-section-alt px-6 py-16 lg:w-[45%] lg:px-16">
        <span className="text-xs font-bold uppercase tracking-wide text-primary">
          Global Infrastructure
        </span>
        <h2 className="mt-4 text-[28px] font-bold tracking-tightest text-heading lg:text-[32px]">
          Trusted Across Borders
        </h2>
        <p className="mt-4 max-w-md text-base leading-7 text-body">
          Whether you&apos;re an individual in Lagos, a business in London,
          or a merchant in Singapore — Certiva issues credentials that are
          recognized and trusted worldwide.
        </p>
        <Link href="/auth/register" className="mt-6">
          <Button variant="primary" size="lg">
            Get Verified
          </Button>
        </Link>
      </div>
    </section>
  );
}
