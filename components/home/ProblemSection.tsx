const PROBLEMS = [
  {
    stat: "1 in 4",
    title: "Fake Identities",
    description:
      "Online platforms struggle to confirm whether the person behind an account is who they claim to be.",
  },
  {
    stat: "$48B+",
    title: "Scam Businesses",
    description:
      "Lost annually to fraudulent businesses that never prove their legal registration or ownership.",
  },
  {
    stat: "60%",
    title: "Unverified Sellers",
    description:
      "Of marketplace disputes trace back to sellers with no independently verified trust credential.",
  },
];

export function ProblemSection() {
  return (
    <section className="bg-section-alt px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Trust Is Broken Online
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {PROBLEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-card border border-border bg-surface-white p-6 shadow-subtle"
            >
              <p className="text-2xl font-bold text-heading">{item.stat}</p>
              <h3 className="mt-1 text-lg font-semibold text-heading">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-body">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
