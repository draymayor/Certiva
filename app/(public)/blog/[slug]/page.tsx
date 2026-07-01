import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import { getAllPosts, getPostBySlug, getRelatedPosts, splitContentAtThirdParagraph } from "@/lib/blog";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { InlineCTA } from "@/components/blog/InlineCTA";
import { Button } from "@/components/ui/button";

const CREDENTIALS = [
  { code: "IRN", price: "$49", href: "/apply/irn" },
  { code: "BRN", price: "$99", href: "/apply/brn" },
  { code: "TMV", price: "$119", href: "/apply/tmv" },
];

const mdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeHighlight],
  },
};

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default function BlogArticlePage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const related = getRelatedPosts(post.slug, post.category, 3);
  const { before, after } = splitContentAtThirdParagraph(post.content);

  return (
    <>
      {/* ARTICLE HERO */}
      <section className="relative h-[280px] w-full lg:h-[480px]">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)" }}
        />
        <div className="absolute inset-x-0 bottom-0 max-w-[760px] p-6 lg:p-12">
          <span className="inline-flex rounded-badge bg-primary px-3 py-1 text-xs font-bold text-white">
            {post.category}
          </span>
          <h1 className="mt-4 text-[28px] font-bold leading-[1.15] tracking-tightest text-white sm:text-[32px] lg:text-[48px]">
            {post.title}
          </h1>
        </div>
      </section>

      {/* ARTICLE BODY */}
      <section className="bg-warm-white px-6 py-12 lg:py-16">
        <div className="mx-auto grid max-w-content grid-cols-1 gap-12 lg:grid-cols-[65%_35%]">
          <div className="mx-auto w-full max-w-[720px] lg:mx-0">
            <div className="flex items-center gap-4 border-b border-border pb-8">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                <Image src={post.authorImage} alt={post.author} fill className="object-cover" />
              </div>
              <div>
                <p className="text-[15px] font-bold text-heading">{post.author}</p>
                <p className="text-sm text-[#94A3B8]">{post.authorRole}</p>
              </div>
              <span className="ml-auto text-sm text-[#94A3B8]">{post.readTime}</span>
            </div>

            <div className="article-content mt-10">
              <MDXRemote source={before} options={mdxOptions} />
              <InlineCTA />
              <MDXRemote source={after} options={mdxOptions} />
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-8">
              <div className="rounded-card border border-border bg-surface-white p-7 shadow-elevated">
                <h3 className="text-lg font-bold text-heading">Start Verifying Today</h3>
                <p className="mt-2 text-sm text-body">
                  Join thousands of individuals and businesses who have already verified with
                  Certiva.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {CREDENTIALS.map((c) => (
                    <Link
                      key={c.code}
                      href={c.href}
                      className="flex items-center justify-between rounded-input border border-border px-4 py-3 text-sm font-semibold text-heading transition-colors hover:bg-gray-50"
                    >
                      <span>
                        {c.code} — {c.price}
                      </span>
                      <span className="text-primary">→</span>
                    </Link>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-heading">Popular Articles</h3>
                  <div className="mt-3 flex flex-col">
                    {related.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/blog/${p.slug}`}
                        className="flex gap-3 border-b border-border py-3 last:border-b-0"
                      >
                        <div className="relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-input">
                          <Image src={p.coverImage} alt={p.title} fill className="object-cover" />
                        </div>
                        <div>
                          <p
                            className="text-[13px] font-bold leading-[1.3] text-heading"
                            style={{
                              display: "-webkit-box",
                              WebkitBoxOrient: "vertical",
                              WebkitLineClamp: 2,
                              overflow: "hidden",
                            }}
                          >
                            {p.title}
                          </p>
                          <p className="mt-1 text-xs text-[#94A3B8]">{p.readTime}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="mx-auto mt-20 max-w-content">
            <h2 className="text-[28px] font-bold text-heading">More From Certiva</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ArticleCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="bg-cta-dark px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[28px] font-bold tracking-tightest text-white lg:text-[40px]">
            Join The Global Trust Infrastructure
          </h2>
          <p className="mt-4 text-lg text-white/70">
            Verify your identity, business, or merchant profile.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Get Verified →
              </Button>
            </Link>
            <Link href="/verify" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                className="w-full border-white/20 bg-transparent text-white hover:bg-white/10 sm:w-auto"
              >
                Verify a Credential
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
