import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  author: string;
  authorRole: string;
  authorImage: string;
  coverImage: string;
  featured: boolean;
  content: string;
};

const POSTS_DIR = path.join(process.cwd(), "content/blog");

export function getAllPosts(): BlogPost[] {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"));

  const posts = files.map((filename) => {
    const raw = fs.readFileSync(path.join(POSTS_DIR, filename), "utf8");
    const { data, content } = matter(raw);

    return {
      slug: filename.replace(/\.mdx$/, ""),
      title: data.title,
      excerpt: data.excerpt,
      category: data.category,
      readTime: data.readTime,
      author: data.author,
      authorRole: data.authorRole,
      authorImage: data.authorImage,
      coverImage: data.coverImage,
      featured: data.featured || false,
      content,
    };
  });

  return posts;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getFeaturedPost(): BlogPost | undefined {
  return getAllPosts().find((p) => p.featured);
}

export function getPostsByCategory(category: string): BlogPost[] {
  if (category === "All") return getAllPosts();
  return getAllPosts().filter((p) => p.category === category);
}

export function getCategories(): string[] {
  const categories = new Set(getAllPosts().map((p) => p.category));
  return ["All", ...Array.from(categories)];
}

export function getRelatedPosts(slug: string, category: string, limit = 3): BlogPost[] {
  const all = getAllPosts().filter((p) => p.slug !== slug);
  const sameCategory = all.filter((p) => p.category === category);
  const rest = all.filter((p) => p.category !== category);
  return [...sameCategory, ...rest].slice(0, limit);
}

/**
 * Splits raw markdown into two halves at the 3rd top-level paragraph,
 * so an inline CTA can be injected automatically between them.
 */
export function splitContentAtThirdParagraph(content: string): {
  before: string;
  after: string;
} {
  const blocks = content.split(/\n{2,}/);
  let paragraphCount = 0;
  let splitIndex = blocks.length;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i].trim();
    const isParagraph =
      block.length > 0 &&
      !block.startsWith("#") &&
      !block.startsWith(">") &&
      !block.startsWith("-") &&
      !block.startsWith("1.");

    if (isParagraph) {
      paragraphCount += 1;
      if (paragraphCount === 3) {
        splitIndex = i + 1;
        break;
      }
    }
  }

  return {
    before: blocks.slice(0, splitIndex).join("\n\n"),
    after: blocks.slice(splitIndex).join("\n\n"),
  };
}
