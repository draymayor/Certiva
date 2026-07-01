import Image from "next/image";

const FEATURES = [
  {
    step: "Feature 01",
    title: "AI-Assisted Verification",
    body: "Certiva's verification engine cross-references your documents against trusted data issuers and registries — fast, accurate, and privacy-preserving.",
    tint: "#EEF2FF",
    titleColor: "#3B5BDB",
    image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&q=80",
    alt: "Abstract AI and data visualization",
  },
  {
    step: "Feature 02",
    title: "Privacy First",
    body: "Credential numbers are the only public identifier — never personal data.",
    tint: "#ECFDF5",
    titleColor: "#10B981",
    image: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
    alt: "Abstract security and data visualization",
  },
  {
    step: "Feature 03",
    title: "Global Coverage",
    body: "Accepted documents and verification flows that work across 200+ countries.",
    tint: "#FEF3C7",
    titleColor: "#F59E0B",
    image: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=600&q=80",
    alt: "Aerial view of the world representing global coverage",
  },
  {
    step: "Feature 04",
    title: "Secure Storage",
    body: "Documents are encrypted at rest and accessible only to you and authorized reviewers.",
    tint: "#FEE2E2",
    titleColor: "#EF4444",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80",
    alt: "Server room representing secure data storage",
  },
  {
    step: "Feature 05",
    title: "Credential Certificates",
    body: "Every approved credential comes with a shareable, downloadable certificate.",
    tint: "#F3E8FF",
    titleColor: "#9333EA",
    image: "https://images.unsplash.com/photo-1568667256549-094345857637?w=600&q=80",
    alt: "Certificate document close-up",
  },
  {
    step: "Feature 06",
    title: "Public Verification Registry",
    body: "Anyone can confirm a credential is real — without ever seeing your private data.",
    tint: "#E0F2FE",
    titleColor: "#0284C7",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80",
    alt: "Global network representing the public verification registry",
  },
];

export function WhyCertiva() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <h2 className="text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Built For Trust
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="overflow-hidden rounded-card bg-surface-white shadow-elevated"
            >
              <div
                className="relative h-[160px] rounded-t-2xl"
                style={{ backgroundColor: f.tint }}
              >
                <span className="absolute left-5 top-4 text-xs font-semibold text-[#94A3B8]">
                  {f.step}
                </span>
                <div className="absolute bottom-0 right-6 h-[120px] w-[150px] translate-y-1/3 rotate-[4deg] overflow-hidden rounded-xl shadow-elevated">
                  <Image
                    src={f.image}
                    alt={f.alt}
                    fill
                    sizes="150px"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
              <div className="px-6 pb-6 pt-10">
                <h3
                  className="text-xl font-bold"
                  style={{ color: f.titleColor }}
                >
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-body">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
