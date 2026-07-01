import Link from "next/link";
import Image from "next/image";

const ARTICLES = [
  {
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80",
    alt: "Person reviewing identity verification paperwork",
    tag: "IDENTITY",
    tagBg: "bg-primary-light",
    tagFg: "text-primary",
    title: "How to Get Your IRN: A Step-by-Step Guide",
    excerpt:
      "Everything you need to know about applying for your Identity Reference Number and what documents to prepare.",
    readTime: "5 min read",
  },
  {
    image: "https://images.unsplash.com/photo-1664575602554-2087b04935a5?w=600&q=80",
    alt: "Professionals in a business meeting",
    tag: "BUSINESS",
    tagBg: "bg-status-verified-bg",
    tagFg: "text-status-verified",
    title: "Why Your Business Needs a BRN in 2026",
    excerpt:
      "A verified business credential builds customer trust, unlocks platform access, and protects you from fraud claims.",
    readTime: "7 min read",
  },
  {
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80",
    alt: "Merchant commerce environment",
    tag: "MERCHANTS",
    tagBg: "bg-status-pending-bg",
    tagFg: "text-status-pending",
    title: "How Verified Merchants Close More Sales",
    excerpt:
      "Customers trust verified sellers. Here's how TMV certification increases conversion rates and reduces disputes.",
    readTime: "6 min read",
  },
];

export function BlogSection() {
  return (
    <section className="bg-warm-white px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-content">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-primary">
              Blog &amp; Articles
            </span>
            <h2 className="mt-2 text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
              Latest from Certiva
            </h2>
            <p className="mt-2 max-w-md text-base text-body">
              Guides, tips, and insights to help you verify, grow, and build
              trust online.
            </p>
          </div>
          <Link
            href="/blog"
            className="shrink-0 text-sm font-semibold text-primary hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLES.map((article) => (
            <Link
              key={article.title}
              href="/blog"
              className="group overflow-hidden rounded-card bg-surface-white shadow-elevated transition-all duration-200 hover:-translate-y-1 hover:shadow-strong"
            >
              <div className="relative h-[240px] w-full">
                <Image
                  src={article.image}
                  alt={article.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="rounded-t-2xl object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <span
                  className={`inline-flex rounded-badge px-2.5 py-1 text-[11px] font-bold tracking-wide ${article.tagBg} ${article.tagFg}`}
                >
                  {article.tag}
                </span>
                <h3 className="mt-3 text-lg font-bold text-heading">
                  {article.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-body">
                  {article.excerpt}
                </p>
                <p className="mt-3 text-xs text-[#94A3B8]">{article.readTime}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
