import type { BlogPostDTO, BlogPostListItem } from "@/lib/blog/posts";
import { getCategoryLabel } from "@/lib/blog/constants";
import { getAuthorProfile } from "@/lib/content/author-profiles";
import faridabad from "@/lib/content/articles/faridabad-precision-plant-floor-lessons.json";
import { richDocToPlainText, type JSONContent } from "@/lib/rich-content/document";

/**
 * A copy of the latest published note, kept with the code. It is served only when the database cannot be
 * reached, so a preview without one still shows a real article. The database copy is the one to edit.
 */
const author = getAuthorProfile("vinayak");
export const LOCAL_POSTS: readonly BlogPostDTO[] = [
  {
    id: "local-faridabad-precision-plant-floor-lessons",
    title: "Where Energy Efficiency Breaks Down on a Precision Manufacturing Floor",
    slug: "faridabad-precision-plant-floor-lessons",
    excerpt:
      "Energy performance in precision manufacturing is shaped by operating decisions as much as equipment efficiency. This is where load timing, furnace utilisation, process constraints, handoffs, machine states, and production priorities come together.",
    content: richDocToPlainText(faridabad as JSONContent),
    contentFormat: "RICH",
    bodyJson: JSON.stringify(faridabad),
    coverImage: "/images/stock/kw-volt-amp-meters.jpg",
    category: "plant-intelligence",
    categoryLabel: getCategoryLabel("plant-intelligence"),
    tags: ["heat treatment", "plant intelligence", "precision manufacturing", "faridabad", "energy efficiency"],
    status: "PUBLISHED",
    featured: false,
    homepageFeatured: true,
    homepageOrder: 0,
    readTimeMin: 9,
    authorName: author.name,
    authorProfile: author.id,
    author,
    publishedAt: "2026-09-21T16:10:46.773Z",
    createdAt: "2026-09-21T16:10:46.773Z",
    updatedAt: "2026-10-08T14:19:53.647Z",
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
