type StepIllustration = "person" | "document" | "search" | "badge" | "share";

const STEPS: { number: string; title: string; desc: string; illustration: StepIllustration }[] = [
  {
    number: "01",
    title: "Create Account",
    desc: "Register with your email and set up your Certiva profile in minutes.",
    illustration: "person",
  },
  {
    number: "02",
    title: "Upload Documents",
    desc: "Submit your government ID, business registration, or merchant documents.",
    illustration: "document",
  },
  {
    number: "03",
    title: "Verification Review",
    desc: "Certiva's verification engine cross-references your submission against trusted data sources for authenticity.",
    illustration: "search",
  },
  {
    number: "04",
    title: "Credential Issued",
    desc: "Once approved, your unique credential number and certificate are generated.",
    illustration: "badge",
  },
  {
    number: "05",
    title: "Share Anywhere",
    desc: "Use your credential link to prove legitimacy on any platform worldwide.",
    illustration: "share",
  },
];

function StepSvg({ type }: { type: StepIllustration }) {
  const common = {
    width: 64,
    height: 64,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "#3B5BDB",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (type === "person") {
    return (
      <svg {...common}>
        <circle cx="32" cy="22" r="10" />
        <path d="M14 52c0-10 8-16 18-16s18 6 18 16" />
      </svg>
    );
  }
  if (type === "document") {
    return (
      <svg {...common}>
        <path d="M20 8h16l8 8v40H20V8z" />
        <path d="M36 8v8h8" />
        <path d="M26 30h12M26 38h12M26 46h8" />
      </svg>
    );
  }
  if (type === "search") {
    return (
      <svg {...common}>
        <circle cx="28" cy="28" r="14" />
        <path d="M38 38l12 12" />
      </svg>
    );
  }
  if (type === "badge") {
    return (
      <svg {...common}>
        <circle cx="32" cy="24" r="14" />
        <path d="M24 36L20 56l12-6 12 6-4-20" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="32" cy="32" r="18" />
      <path d="M14 32h36M32 14c5 5 8 11 8 18s-3 13-8 18M32 14c-5 5-8 11-8 18s3 13 8 18" />
    </svg>
  );
}

function StepCard({ step }: { step: (typeof STEPS)[number] }) {
  return (
    <div className="relative flex flex-col rounded-card border border-border bg-surface-white p-8 shadow-subtle">
      <p className="text-[40px] font-bold leading-none text-primary">
        {step.number}
      </p>
      <h3 className="mt-4 text-xl font-bold text-heading">{step.title}</h3>
      <p className="mt-2 max-w-[80%] text-sm leading-6 text-body">
        {step.desc}
      </p>
      <div className="absolute bottom-6 right-6">
        <StepSvg type={step.illustration} />
      </div>
    </div>
  );
}

export function VerificationTimeline() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <p className="text-center text-xs font-bold uppercase tracking-wide text-primary">
          Verification Process
        </p>
        <h2 className="mt-2 text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          From Application To Credential
        </h2>
        <p className="mx-auto mt-3 max-w-md text-center text-base text-body">
          Five simple steps to your verified credential
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {STEPS.slice(0, 4).map((step) => (
            <StepCard key={step.number} step={step} />
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <div className="w-full sm:max-w-[calc(50%-12px)]">
            <StepCard step={STEPS[4]} />
          </div>
        </div>
      </div>
    </section>
  );
}
