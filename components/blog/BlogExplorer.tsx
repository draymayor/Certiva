"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import type { BlogPost } from "@/lib/blog";
import { ArticleCard } from "@/components/blog/ArticleCard";

const CATEGORIES = ["All", "Identity", "Business", "Merchants", "Privacy", "Guides"];

export function BlogExplorer({ posts }: { posts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const featured = useMemo(
    () => (activeCategory === "All" ? posts.find((p) => p.featured) : undefined),
    [posts, activeCategory]
  );

  const gridPosts = useMemo(() => {
    const filtered =
      activeCategory === "All" ? posts : posts.filter((p) => p.category === activeCategory);
    return filtered.filter((p) => p.slug !== featured?.slug);
  }, [posts, activeCategory, featured]);

  return (
    <>
      <div className="sticky top-[72px] z-10 border-b border-border bg-surface-white">
        <div className="mx-auto flex max-w-content justify-start gap-1 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-6 lg:justify-center [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-4 text-sm transition-colors sm:px-6 ${
                  isActive
                    ? "border-primary font-semibold text-heading"
                    : "border-transparent text-body hover:text-heading"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-warm-white px-6 py-16 lg:py-20">
        <div className="mx-auto max-w-content">
          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="grid grid-cols-1 overflow-hidden rounded-card border border-border bg-surface-white shadow-elevated lg:grid-cols-2"
            >
              <div className="relative h-[280px] w-full lg:h-auto lg:min-h-[400px]">
                <Image
                  src={featured.coverImage}
                  alt={featured.title}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 lg:p-12">
                <div className="flex items-center gap-2">
                  <span className="inline-flex rounded-badge bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                    {featured.category}
                  </span>
                  <span className="inline-flex rounded-badge bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Featured
                  </span>
                </div>
                <h2 className="mt-4 text-[28px] font-bold leading-[1.2] text-heading lg:text-[32px]">
                  {featured.title}
                </h2>
                <p className="mt-4 text-base leading-[1.7] text-body">{featured.excerpt}</p>
                <p className="mt-3 text-sm text-[#94A3B8]">{featured.readTime}</p>

                <div className="mt-8 flex items-center gap-3">
                  <div className="relative h-10 w-10 overflow-hidden rounded-full">
                    <Image
                      src={featured.authorImage}
                      alt={featured.author}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-heading">{featured.author}</p>
                    <p className="text-[13px] text-[#94A3B8]">{featured.authorRole}</p>
                  </div>
                </div>

                <span className="mt-6 text-sm font-bold text-primary">Read Article →</span>
              </div>
            </Link>
          )}

          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gridPosts.map((post) => (
              <ArticleCard key={post.slug} post={post} />
            ))}
          </div>

          {gridPosts.length === 0 && !featured && (
            <p className="mt-16 text-center text-body">No articles in this category yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
