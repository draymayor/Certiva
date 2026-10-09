import { formatMonthYear, roleLabel } from "@/lib/dashboard";

export function ProfileHeroCard({
  fullName,
  role,
  createdAt,
}: {
  fullName: string;
  role: string | null;
  createdAt: string | null;
}) {
  return (
    <div className="mb-8 overflow-hidden rounded-card border border-border bg-white">
      <div
        style={{
          height: 80,
          background: "linear-gradient(135deg, #3B5BDB, #4F6FE8)",
        }}
      />

      <div className="px-6 pb-6 sm:px-8">
        <h2 className="pt-6 text-2xl font-bold text-heading">{fullName || "Certiva User"}</h2>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="inline-flex w-fit rounded-badge bg-primary-light px-2.5 py-1 text-xs font-semibold text-primary">
            {roleLabel(role)}
          </span>
          <span className="text-[13px] text-[#94A3B8]">
            Member since {createdAt ? formatMonthYear(createdAt) : "-"}
          </span>
        </div>
      </div>
    </div>
  );
}
