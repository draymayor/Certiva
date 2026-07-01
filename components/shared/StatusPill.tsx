import { cn } from "@/lib/utils";

export type ApplicationStatus =
  | "pending"
  | "in_review"
  | "more_info_required"
  | "approved"
  | "rejected"
  | "suspended"
  | "expired_documentation";

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; bg: string; fg: string }
> = {
  pending: { label: "Pending", bg: "bg-status-pending-bg", fg: "text-status-pending-fg" },
  in_review: { label: "In Review", bg: "bg-status-review-bg", fg: "text-status-review-fg" },
  more_info_required: {
    label: "More Info Needed",
    bg: "bg-status-more-info-bg",
    fg: "text-status-more-info-fg",
  },
  approved: { label: "Approved", bg: "bg-status-verified-bg", fg: "text-status-verified-fg" },
  rejected: { label: "Rejected", bg: "bg-status-rejected-bg", fg: "text-status-rejected-fg" },
  suspended: { label: "Suspended", bg: "bg-status-suspended-bg", fg: "text-status-suspended-fg" },
  expired_documentation: {
    label: "Expired Documentation",
    bg: "bg-status-suspended-bg",
    fg: "text-status-suspended-fg",
  },
};

export function StatusPill({ status }: { status: ApplicationStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-badge px-3 py-1 text-xs font-medium",
        config.bg,
        config.fg
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  );
}
