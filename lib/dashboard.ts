export type CredentialType = "irn" | "brn" | "tmv";

export const CREDENTIAL_TYPE_NAMES: Record<string, string> = {
  IRN: "Identity Reference Number",
  BRN: "Business Reference Number",
  TMV: "Trusted Merchant Verification",
};

export const CREDENTIAL_BADGE_CLASSES: Record<string, string> = {
  irn: "bg-primary-light text-primary",
  brn: "bg-status-verified-bg text-status-verified",
  tmv: "bg-status-pending-bg text-status-pending",
};

export const CREDENTIAL_COLORS: Record<string, string> = {
  irn: "#3B5BDB",
  brn: "#10B981",
  tmv: "#F59E0B",
};

export const CREDENTIAL_PRICES: Record<string, string> = {
  irn: "$49",
  brn: "$99",
  tmv: "$119",
};

export const CREDENTIAL_SHORT_DESCRIPTIONS: Record<string, string> = {
  irn: "Verify your personal identity",
  brn: "Verify your business",
  tmv: "Verify your merchant status",
};

export const CREDENTIAL_ORDER = ["irn", "brn", "tmv"] as const;

export function credentialStatusPill(status: string): { classes: string; label: string } {
  switch (status) {
    case "active":
      return { classes: "bg-status-verified-bg text-status-verified", label: "Active" };
    case "suspended":
      return { classes: "bg-status-pending-bg text-[#D97706]", label: "Suspended" };
    case "revoked":
      return { classes: "bg-[#FEF2F2] text-status-rejected", label: "Revoked" };
    case "expired":
      return { classes: "bg-[#F3F4F6] text-status-suspended", label: "Expired" };
    default:
      return { classes: "bg-[#F3F4F6] text-status-suspended", label: status };
  }
}

export function applicationStatusPill(status: string): { classes: string; label: string } {
  switch (status) {
    case "pending":
      return { classes: "bg-primary-light text-primary", label: "Pending" };
    case "in_review":
      return { classes: "bg-[#DBEAFE] text-[#1D4ED8]", label: "In Review" };
    case "more_info_required":
      return { classes: "bg-status-pending-bg text-[#D97706]", label: "More Info Needed" };
    case "approved":
      return { classes: "bg-status-verified-bg text-status-verified", label: "Approved" };
    case "rejected":
      return { classes: "bg-[#FEF2F2] text-status-rejected", label: "Rejected" };
    case "suspended":
      return { classes: "bg-[#F3F4F6] text-status-suspended", label: "Suspended" };
    default:
      return { classes: "bg-[#F3F4F6] text-status-suspended", label: status };
  }
}

export function paymentStatusPill(status: string): { classes: string; label: string; symbol: string } {
  if (status === "paid") {
    return { classes: "bg-status-verified-bg text-status-verified", label: "Paid", symbol: "✓" };
  }
  if (status === "refunded") {
    return { classes: "bg-primary-light text-primary", label: "Refunded", symbol: "↩" };
  }
  return { classes: "bg-[#FEF2F2] text-status-rejected", label: "Unpaid", symbol: "✗" };
}

export function inProgressDescription(status: string): string {
  switch (status) {
    case "pending":
      return "Your application is in the queue and will be reviewed shortly.";
    case "in_review":
      return "Your application is currently being reviewed by the Certiva team.";
    case "more_info_required":
      return "Additional documents are required to complete your verification.";
    default:
      return "";
  }
}

export function applicationStatusShortLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Pending review";
    case "in_review":
      return "Under review";
    case "approved":
      return "Approved ✓";
    case "rejected":
      return "Rejected";
    case "more_info_required":
      return "More info needed";
    default:
      return status;
  }
}

export function formatUSD(amount: number): string {
  const isWhole = Number.isInteger(amount);
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: isWhole ? 0 : 2,
  })}`;
}

export function formatMonthYear(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function formatRelativeTime(dateString: string): string | null {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return null;
}

export function formatShortDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart} at ${timePart}`;
}

export function formatLogTimestamp(dateString: string): string {
  const date = new Date(dateString);
  const datePart = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const timePart = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${datePart}, ${timePart}`;
}

export function getInitials(fullName: string | null | undefined): string {
  if (!fullName) return "?";
  const parts = fullName.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "?";
}

export function roleLabel(role: string | null | undefined): string {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "Personal Account";
}
