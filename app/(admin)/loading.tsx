export default function AdminLoading() {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="h-7 w-44 animate-pulse rounded-lg bg-[#EEF2FF]" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded-lg bg-[#EEF2FF]" />
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[78px] animate-pulse rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFF]" />
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-6 py-4 ${i !== 4 ? "border-b border-[#F8FAFF]" : ""}`}
          >
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-[#EEF2FF]" />
            <div className="flex-1">
              <div className="h-3.5 w-1/4 animate-pulse rounded bg-[#EEF2FF]" />
              <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[#EEF2FF]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
