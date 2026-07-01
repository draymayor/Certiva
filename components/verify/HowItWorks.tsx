const STEPS = [
  {
    number: "1",
    title: "Enter the credential number",
    desc: "Type or paste the IRN, BRN, or TMV number exactly as it appears on the Certiva certificate.",
  },
  {
    number: "2",
    title: "Press Verify",
    desc: "Results appear instantly. No account or login required.",
  },
  {
    number: "3",
    title: "Confirm the holder's identity",
    desc: "The result shows the credential holder's full name so you can confirm it belongs to the person presenting it.",
  },
];

export function HowItWorks() {
  return (
    <div
      className="mx-auto mt-8 max-w-[640px] overflow-hidden rounded-[20px] border border-border bg-surface-white"
      style={{ boxShadow: "0 8px 32px rgba(59,91,219,0.08)" }}
    >
      <div className="bg-primary px-5 py-3.5 sm:px-8 sm:py-4">
        <p className="text-sm font-semibold tracking-[0.02em] text-white">
          How to verify a credential
        </p>
      </div>

      <div>
        {STEPS.map((step, i) => (
          <div
            key={step.number}
            className={`flex items-start gap-5 px-5 py-5 sm:px-8 sm:py-6 ${
              i !== STEPS.length - 1 ? "border-b border-[#F1F5F9]" : ""
            }`}
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-badge bg-primary-light text-[15px] font-bold text-primary">
              {step.number}
            </span>
            <div className="flex-1 text-left">
              <p className="mb-1 text-base font-semibold text-heading">{step.title}</p>
              <p className="text-sm leading-[1.6] text-[#94A3B8]">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-6 border-t border-border bg-section-alt px-5 py-4 sm:px-8">
        <span className="text-[13px] text-[#94A3B8]">Accepts IRN · BRN · TMV formats</span>
        <span className="text-[13px] text-[#94A3B8]">
          Name shown · Documents never disclosed
        </span>
      </div>
    </div>
  );
}
