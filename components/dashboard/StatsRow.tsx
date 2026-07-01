import { formatMonthYear } from "@/lib/dashboard";

function StatCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-card border border-border bg-surface-white p-6"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      {children}
    </div>
  );
}

function StatLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[13px] font-medium uppercase tracking-[0.06em] text-[#94A3B8]">
      {children}
    </p>
  );
}

export function StatsRow({
  activeCredentialsCount,
  applicationCounts,
  verificationPercent,
  createdAt,
}: {
  activeCredentialsCount: number;
  applicationCounts: { total: number; pending: number; approved: number; rejected: number };
  verificationPercent: number;
  createdAt: string | null;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard>
        <StatLabel>Total Credentials</StatLabel>
        <p className="mt-2 text-[36px] font-bold text-heading">
          {activeCredentialsCount === null || activeCredentialsCount === undefined
            ? "—"
            : activeCredentialsCount}
        </p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">Active credentials</p>
      </StatCard>

      <StatCard>
        <StatLabel>Applications</StatLabel>
        <p className="mt-2 text-[36px] font-bold text-heading">
          {applicationCounts.total === null || applicationCounts.total === undefined
            ? "—"
            : applicationCounts.total}
        </p>
        <p className="mt-1 text-xs text-[#94A3B8]">
          {applicationCounts.pending} pending · {applicationCounts.approved} approved ·{" "}
          {applicationCounts.rejected} rejected
        </p>
      </StatCard>

      <StatCard>
        <StatLabel>Verification Progress</StatLabel>
        <p className="mt-2 text-[36px] font-bold text-heading">{verificationPercent}%</p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">
          {activeCredentialsCount} of 3 credentials verified
        </p>
        <div className="mt-3 h-1.5 w-full rounded-badge bg-[#F1F5F9]">
          <div
            className="h-1.5 rounded-badge bg-primary transition-[width] duration-[800ms] ease-out"
            style={{ width: `${verificationPercent}%` }}
          />
        </div>
      </StatCard>

      <StatCard>
        <StatLabel>Member Since</StatLabel>
        <p className="mt-2 text-2xl font-bold text-heading">
          {createdAt ? formatMonthYear(createdAt) : "—"}
        </p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">Certiva account</p>
      </StatCard>
    </div>
  );
}
