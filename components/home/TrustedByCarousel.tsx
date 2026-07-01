function WordmarkLogo({
  text,
  weight,
  letterSpacing,
  color,
}: {
  text: string;
  weight: number;
  letterSpacing?: string;
  color?: string;
}) {
  return (
    <span
      style={{
        fontWeight: weight,
        letterSpacing: letterSpacing ?? "-0.03em",
        fontSize: "20px",
        color: color ?? "#94A3B8",
        fontFamily: "var(--font-geist-sans), sans-serif",
      }}
    >
      {text}
    </span>
  );
}

const LOGOS: { key: string; node: React.ReactNode }[] = [
  {
    key: "Stripe",
    node: <WordmarkLogo text="Stripe" weight={700} color="#635BFF" />,
  },
  { key: "Shopify", node: <WordmarkLogo text="Shopify" weight={700} /> },
  {
    key: "Upwork",
    node: <WordmarkLogo text="Upwork" weight={800} letterSpacing="-0.04em" />,
  },
  { key: "Airbnb", node: <WordmarkLogo text="airbnb" weight={700} /> },
  { key: "Freelancer", node: <WordmarkLogo text="Freelancer" weight={600} /> },
  {
    key: "Wix",
    node: <WordmarkLogo text="Wix" weight={900} letterSpacing="-0.02em" />,
  },
  { key: "PayPal", node: <WordmarkLogo text="PayPal" weight={700} /> },
  { key: "Fiverr", node: <WordmarkLogo text="fiverr" weight={800} /> },
  { key: "Amazon", node: <WordmarkLogo text="amazon" weight={700} /> },
  { key: "Etsy", node: <WordmarkLogo text="etsy" weight={700} /> },
];

function LogoSlot({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-8 shrink-0 items-center px-8 grayscale opacity-50 transition duration-300 hover:grayscale-0 hover:opacity-100">
      {children}
    </div>
  );
}

export function TrustedByCarousel() {
  return (
    <section className="bg-surface-white py-12">
      <p className="mb-6 text-center text-xs font-bold uppercase tracking-wide text-[#94A3B8]">
        Trusted by Platform Partners Worldwide
      </p>
      <div className="w-full overflow-hidden">
        <div className="flex w-max shrink-0 animate-scroll-left">
          {[...LOGOS, ...LOGOS].map((logo, i) => (
            <LogoSlot key={`${logo.key}-${i}`}>{logo.node}</LogoSlot>
          ))}
        </div>
      </div>
    </section>
  );
}
