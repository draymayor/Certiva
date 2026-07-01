import Link from "next/link";
import Image from "next/image";

import type { BlogPost } from "@/lib/blog";

export function ArticleCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group overflow-hidden rounded-card border border-border bg-surface-white shadow-subtle transition-all duration-200 hover:-translate-y-1 hover:shadow-elevated"
    >
      <div className="relative h-[220px] w-full">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          loading="lazy"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="rounded-t-2xl object-cover"
        />
      </div>
      <div className="p-6">
        <span className="inline-flex rounded-badge bg-primary-light px-2.5 py-1 text-[11px] font-semibold text-primary">
          {post.category}
        </span>
        <h3
          className="mt-3 text-lg font-bold leading-[1.3] text-heading"
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 2,
            overflow: "hidden",
          }}
        >
          {post.title}
        </h3>
        <p
          className="mt-2 text-sm leading-6 text-body"
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: 3,
            overflow: "hidden",
          }}
        >
          {post.excerpt}
        </p>
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="relative h-7 w-7 overflow-hidden rounded-full">
                <Image src={post.authorImage} alt={post.author} fill className="object-cover" />
              </div>
              <span className="text-[13px] text-body">{post.author}</span>
            </div>
            <span className="text-[13px] text-[#94A3B8]">{post.readTime}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
