"use client";

// TESTIMONIALS - Hidden until real user reviews
// are collected. Uncomment to restore.
// import { TestimonialsColumn, testimonials } from "@/components/ui/testimonials-columns-1";
import { AuroraBackground } from "@/components/ui/aurora-background";

// const firstColumn = testimonials.slice(0, 5);
// const secondColumn = testimonials.slice(5, 9);

export function RegisterHero() {
  return (
    <div className="fixed right-0 top-0 hidden h-screen w-[55vw] overflow-hidden lg:block">
      <AuroraBackground className="h-full w-full" showRadialGradient={false}>
        <div className="flex h-full w-full justify-center gap-6 px-6 py-10 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]">
          {/* TESTIMONIALS - Hidden until real user reviews
              are collected. Uncomment to restore.
          <TestimonialsColumn testimonials={firstColumn} duration={15} />
          <TestimonialsColumn testimonials={secondColumn} duration={19} className="hidden xl:block" />
          */}
        </div>
      </AuroraBackground>
    </div>
  );
}
