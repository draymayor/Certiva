import { cn } from "@/lib/utils";

export type CredentialType = "irn" | "brn" | "tmv";

const BADGE_CONFIG: Record<
  CredentialType,
  { label: string; bg: string; fg: string }
> = {
  irn: { label: "Verified Individual", bg: "bg-status-verified-bg", fg: "text-status-verified-fg" },
  brn: { label: "Verified Business", bg: "bg-primary-light", fg: "text-primary-dark" },
  tmv: { label: "Trusted Merchant", bg: "bg-[#E2E8F0]", fg: "text-heading" },
};

export function VerifiedBadge({ type }: { type: CredentialType }) {
  const config = BADGE_CONFIG[type];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-badge px-3 py-1 text-xs font-semibold uppercase tracking-wide",
        config.bg,
        config.fg
      )}
    >
      ✓ {config.label}
      <span className="font-bold">[{type.toUpperCase()}]</span>
    </span>
  );
}
