function StatCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-border bg-surface-white p-6 ${className}`}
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
  verificationPercent,
}: {
  activeCredentialsCount: number;
  verificationPercent: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4">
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
    </div>
  );
}
