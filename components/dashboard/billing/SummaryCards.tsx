import { formatUSD } from "@/lib/dashboard";

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-card border border-border bg-surface-white p-6"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      {children}
    </div>
  );
}

function CardLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#94A3B8]">
      {children}
    </p>
  );
}

export function SummaryCards({
  totalSpent,
  paymentsCount,
  activeCredentialsCount,
}: {
  totalSpent: number;
  paymentsCount: number;
  activeCredentialsCount: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Card>
        <CardLabel>Total Spent</CardLabel>
        <p className="mt-2 text-[36px] font-bold text-heading">{formatUSD(totalSpent)}</p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">
          {paymentsCount} payment{paymentsCount === 1 ? "" : "s"} made
        </p>
      </Card>

      <Card>
        <CardLabel>Credentials Active</CardLabel>
        <p className="mt-2 text-[36px] font-bold text-heading">{activeCredentialsCount}</p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">of 3 possible credentials</p>
        <div className="mt-3 flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2 w-6 rounded-[4px]"
              style={{ backgroundColor: i < activeCredentialsCount ? "#3B5BDB" : "#F1F5F9" }}
            />
          ))}
        </div>
      </Card>

      <Card>
        <CardLabel>Next Payment</CardLabel>
        <p className="mt-2 text-2xl font-bold" style={{ color: "#10B981" }}>
          None due
        </p>
        <p className="mt-1 text-[13px] leading-[1.5] text-[#94A3B8]">
          Certiva uses one-time payments only. No subscriptions or recurring charges.
        </p>
      </Card>
    </div>
  );
}
