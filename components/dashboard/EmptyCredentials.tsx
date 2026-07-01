export function EmptyCredentials() {
  return (
    <div className="rounded-card border border-dashed border-border bg-surface-white px-8 py-12 text-center">
      <span className="mb-2 block text-[64px] font-bold leading-none text-primary-light">0</span>
      <h3 className="text-lg font-bold text-heading">No credentials yet</h3>
      <p className="mx-auto mt-2 max-w-[320px] text-sm leading-[1.6] text-[#64748B]">
        Apply for your first Certiva credential to establish your verified identity online.
      </p>
    </div>
  );
}
