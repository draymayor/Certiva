import { INFO_PANELS, type ReasonId } from "@/components/contact/contact-data";

export function InfoPanel({ reason }: { reason: ReasonId }) {
  const panel = INFO_PANELS[reason];

  return (
    <div className="rounded-[20px] bg-primary-light p-10 lg:sticky lg:top-[100px]">
      <h2 className="text-2xl font-bold text-heading">{panel.heading}</h2>
      <p className="mt-4 text-[15px] leading-[1.7] text-body">{panel.body}</p>

      {panel.blocks.map((block, i) => (
        <div key={i}>
          <div className="my-7 border-t border-[#D1D5DB]" />
          {block.type === "simple" ? (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#94A3B8]">
                {block.label}
              </p>
              <p
                className={
                  block.value.includes("@")
                    ? "mt-1.5 text-[15px] font-medium text-primary"
                    : "mt-1.5 text-lg font-bold text-heading"
                }
              >
                {block.value}
              </p>
              {block.sub && <p className="text-[13px] text-[#94A3B8]">{block.sub}</p>}
            </div>
          ) : (
            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#94A3B8]">
                {block.label}
              </p>
              <div className="flex flex-col gap-4">
                {block.items.map((item) => (
                  <div key={item.title}>
                    <p className="text-sm font-bold text-heading">{item.title}</p>
                    <p className="mt-0.5 text-[13px] text-body">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
