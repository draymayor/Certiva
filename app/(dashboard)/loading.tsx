export default function DashboardLoading() {
  return (
    <div>
      <div className="mb-8">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-[#F1F5F9]" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded-lg bg-[#F1F5F9]" />
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[78px] animate-pulse rounded-[12px] border border-border bg-[#F8FAFF]" />
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-6 py-5 ${i !== 3 ? "border-b border-[#F8FAFF]" : ""}`}
          >
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-[#F1F5F9]" />
            <div className="flex-1">
              <div className="h-3.5 w-1/3 animate-pulse rounded bg-[#F1F5F9]" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-[#F1F5F9]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
