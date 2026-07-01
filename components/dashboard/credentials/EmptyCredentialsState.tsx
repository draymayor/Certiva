export function EmptyCredentialsState() {
  return (
    <div className="rounded-[20px] border border-dashed border-border bg-surface-white px-8 py-16 text-center">
      <span className="block text-[72px] font-bold leading-none text-[#F1F5F9]">0</span>
      <h2 className="mt-2 text-[22px] font-bold text-heading">No credentials yet</h2>
      <p className="mx-auto mt-3 max-w-[360px] text-[15px] leading-[1.6] text-[#64748B]">
        Your verified credentials will appear here once your application is approved.
      </p>
    </div>
  );
}
