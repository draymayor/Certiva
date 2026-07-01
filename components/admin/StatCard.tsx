export function StatCard({
  label,
  labelColor,
  value,
  valueColor,
  sub,
}: {
  label: string;
  labelColor: string;
  value: number;
  valueColor: string;
  sub: string;
}) {
  return (
    <div className="rounded-card border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.08em]"
        style={{ color: labelColor }}
      >
        {label}
      </p>
      <p className="mt-1 text-[36px] font-bold" style={{ color: valueColor }}>
        {value}
      </p>
      <p className="mt-1 text-[13px] text-[#94A3B8]">{sub}</p>
    </div>
  );
}
