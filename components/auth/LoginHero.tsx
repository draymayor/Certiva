import Image from "next/image";

import { AuroraBackground } from "@/components/ui/aurora-background";

export function LoginHero() {
  return (
    <div className="fixed right-0 top-0 hidden h-screen w-[55vw] overflow-hidden lg:block">
      <AuroraBackground className="h-full w-full" showRadialGradient={false}>
        <div className="relative h-[350px] w-full max-w-[480px] overflow-hidden rounded-[15px] lg:h-auto lg:min-h-[500px]">
          <Image
            src="/Right-Hero-Image-blue.webp"
            alt="Certiva verified credential dashboard"
            fill
            priority
            sizes="480px"
            className="rounded-[15px] object-contain"
            style={{
              filter: "drop-shadow(0 20px 40px rgba(59,91,219,0.15))",
            }}
          />
        </div>
      </AuroraBackground>
    </div>
  );
}
