import { getAllPosts } from "@/lib/blog";
import { BlogExplorer } from "@/components/blog/BlogExplorer";

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <>
      <section className="bg-section-alt px-6 py-20">
        <div className="mx-auto max-w-[540px] text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Certiva Journal
          </span>
          <h1 className="mt-4 text-[36px] font-bold leading-[1.1] tracking-tightest text-heading sm:text-[44px] lg:text-[56px]">
            The Certiva Journal
          </h1>
          <p className="mt-5 text-lg leading-[1.7] text-body">
            Guides, insights, and resources on digital trust, identity verification, and building
            credibility online.
          </p>
        </div>
      </section>

      <BlogExplorer posts={posts} />
    </>
  );
}
