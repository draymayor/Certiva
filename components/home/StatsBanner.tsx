const STATS = [
  { value: "200+", label: "Countries Supported" },
  { value: "3", label: "Trust Credentials" },
  { value: "100%", label: "AI-Assisted Verification" },
  { value: "1×", label: "Verify Once, Valid Forever" },
];

export function StatsBanner() {
  return (
    <section className="bg-section-alt px-6 py-16 lg:py-20">
      <div className="mx-auto grid max-w-content grid-cols-2 gap-y-10 lg:grid-cols-4 lg:gap-y-0">
        {STATS.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center text-center ${
              i > 0 ? "lg:border-l lg:border-border" : ""
            }`}
          >
            <p className="text-[64px] font-bold leading-none text-primary">
              {stat.value}
            </p>
            <p className="mt-3 text-base text-body">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
