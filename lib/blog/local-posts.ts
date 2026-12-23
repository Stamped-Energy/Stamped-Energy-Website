import type { BlogPostDTO, BlogPostListItem } from "@/lib/blog/posts";
import { getCategoryLabel } from "@/lib/blog/constants";
import { getAuthorProfile } from "@/lib/content/author-profiles";
import faridabad from "@/lib/content/articles/faridabad-precision-plant-floor-lessons.json";
import { richDocToPlainText, type JSONContent } from "@/lib/rich-content/document";

/**
 * The latest note, kept with the code: a shorter edit than the one published in the database, with its own
 * pictures (scripts/article-figures.mjs). It is served only when the database cannot be reached.
 */
const author = getAuthorProfile("vinayak");
export const LOCAL_POSTS: readonly BlogPostDTO[] = [
  {
    id: "local-faridabad-precision-plant-floor-lessons",
    title: "Where Energy Efficiency Breaks Down on a Precision Manufacturing Floor",
    slug: "faridabad-precision-plant-floor-lessons",
    excerpt:
      "Expensive energy decisions on a plant floor look like a normal shift. Here is where to look, and what to check this week.",
    content: richDocToPlainText(faridabad as JSONContent),
    contentFormat: "RICH",
    bodyJson: JSON.stringify(faridabad),
    coverImage: "/blog/floor-note/machine-hall.webp",
    category: "plant-intelligence",
    categoryLabel: getCategoryLabel("plant-intelligence"),
    tags: ["heat treatment", "plant intelligence", "precision manufacturing", "faridabad", "energy efficiency"],
    status: "PUBLISHED",
    featured: false,
    homepageFeatured: true,
    homepageOrder: 0,
    readTimeMin: 4,
    authorName: author.name,
    authorProfile: author.id,
    author,
    publishedAt: "2026-09-21T16:10:46.773Z",
    createdAt: "2026-09-21T16:10:46.773Z",
    updatedAt: "2026-12-24T09:00:00.000Z",
  },
];

export const localPost = (slug: string) => LOCAL_POSTS.find((p) => p.slug === slug) ?? null;

export function listLocalPosts(o: { category?: string; featured?: boolean; search?: string } = {}): BlogPostListItem[] {
  const words = o.search?.trim().toLowerCase();
  return LOCAL_POSTS.filter(
    (p) =>
      (!o.category || o.category === "all" || p.category === o.category) &&
      (!o.featured || p.featured) &&
      (!words || `${p.title} ${p.excerpt} ${p.content}`.toLowerCase().includes(words)),
  ).map(({ content: _content, ...rest }) => {
    void _content;
    return rest;
  });
}
