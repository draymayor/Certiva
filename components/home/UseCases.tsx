import Image from "next/image";

const USE_CASES = [
  {
    title: "Individuals",
    body: "Build a verified digital identity that follows you across platforms, marketplaces, and opportunities.",
    image: "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=600",
    alt: "Smiling businesswoman working on her laptop",
  },
  {
    title: "Businesses",
    body: "Establish your company's legitimacy with a BRN that proves registration, ownership, and credibility.",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80",
    alt: "Modern office interior representing a registered business",
  },
  {
    title: "Merchants",
    body: "Get TMV certified and show customers your business is verified, trustworthy, and legitimate.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80",
    alt: "Merchant retail commerce environment",
  },
  {
    title: "Marketplaces",
    body: "Integrate Certiva credentials to build trust between buyers and sellers on your platform.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80",
    alt: "Analytics dashboard representing a marketplace platform",
  },
];

export function UseCases() {
  return (
    <section className="bg-section-alt px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Who Uses Certiva?
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {USE_CASES.map((u) => (
            <div
              key={u.title}
              className="overflow-hidden rounded-card border border-border bg-surface-white shadow-elevated"
            >
              <div className="relative h-[240px] w-full">
                <Image
                  src={u.image}
                  alt={u.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="rounded-t-2xl object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <h3 className="text-base font-semibold text-heading">
                  {u.title}
                </h3>
                <p className="mt-1 text-sm leading-6 text-body">{u.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
