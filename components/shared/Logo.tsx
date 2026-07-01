import Image from "next/image";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/Certiva-logo-dark.png"
        alt=""
        width={28}
        height={28}
        className="shrink-0"
        aria-hidden="true"
      />
      <span className="text-[19px] font-bold tracking-tight text-heading">
        CERTIVA
      </span>
    </div>
  );
}
