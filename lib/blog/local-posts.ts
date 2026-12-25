import type { BlogPostDTO, BlogPostListItem } from "@/lib/blog/posts";
import { getCategoryLabel } from "@/lib/blog/constants";
import { getAuthorProfile } from "@/lib/content/author-profiles";
import forging from "@/lib/content/articles/forging-line-overheating-scrap.json";
import faridabad from "@/lib/content/articles/faridabad-precision-plant-floor-lessons.json";
import { richDocToPlainText, type JSONContent } from "@/lib/rich-content/document";

/**
 * The field notes kept with the code, newest first, with their own pictures (scripts/article-figures.mjs). They are
 * always served from here, ahead of any copy in the database, so edit them here and not in the admin.
 */
const author = getAuthorProfile("vinayak");
export const LOCAL_POSTS: readonly BlogPostDTO[] = [
  {
    id: "local-forging-line-overheating-scrap",
    title: "How a forging line cut overheating scrap by 54%",
    slug: "forging-line-overheating-scrap",
    excerpt:
      "One heater, one press, and the records both already kept. How hot billets were caught early, reheats came down, and each defect was traced back to its cause.",
    content: richDocToPlainText(forging as JSONContent),
    contentFormat: "RICH",
    bodyJson: JSON.stringify(forging),
    coverImage: "/blog/forging-note/cover.webp",
    category: "scrap-quality",
    categoryLabel: getCategoryLabel("scrap-quality"),
    tags: ["forging", "billet heater", "overheating scrap", "reheats", "model predictive control", "forging defects", "quality"],
    status: "PUBLISHED",
    featured: false,
    homepageFeatured: true,
    homepageOrder: 0,
    readTimeMin: 6,
    authorName: author.name,
    authorProfile: author.id,
    author,
    publishedAt: "2026-12-25T09:00:00.000Z",
    createdAt: "2026-12-25T09:00:00.000Z",
    updatedAt: "2026-12-25T09:00:00.000Z",
  },
  {
    id: "local-faridabad-precision-plant-floor-lessons",
    title: "The expensive hours look like a normal shift",
    slug: "faridabad-precision-plant-floor-lessons",
    excerpt:
      "Furnaces held hot for no batch. Everything starting at once before the first job. Here is where a plant pays for power it did not need, and five checks for this week.",
    content: richDocToPlainText(faridabad as JSONContent),
    contentFormat: "RICH",
    bodyJson: JSON.stringify(faridabad),
    coverImage: "/blog/floor-note/machine-hall.webp",
    category: "energy-strategy",
    categoryLabel: getCategoryLabel("energy-strategy"),
    tags: ["heat treatment", "furnace holding", "maximum demand", "precision manufacturing", "faridabad", "energy efficiency"],
    status: "PUBLISHED",
    featured: false,
    homepageFeatured: true,
    homepageOrder: 0,
    readTimeMin: 6,
    authorName: author.name,
    authorProfile: author.id,
    author,
    publishedAt: "2026-09-21T16:10:46.773Z",
    createdAt: "2026-09-21T16:10:46.773Z",
    updatedAt: "2026-12-25T09:00:00.000Z",
  },
];

/**
 * Older notes folded into the Faridabad one. They stay in the database but are no longer listed or opened, and
 * next.config.ts sends their addresses to it. Take a slug out of both places to bring a note back.
 */
export const RETIRED_SLUGS: readonly string[] = [
  "weekend-furnace-holding-heat-treatment-cost",
  "shift-start-die-casting-margins",
  "metering-to-prescriptions-intelligence-gap",
  "2025-energy-reality-check-indian-manufacturers",
];

/** What the database must not serve: retired notes, and any note kept with the code. */
export const NOT_FROM_DATABASE: string[] = [...RETIRED_SLUGS, ...LOCAL_POSTS.map((p) => p.slug)];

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
