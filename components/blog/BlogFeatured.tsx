import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import type { BlogPostListItem } from "@/lib/blog/posts";

type BlogFeaturedProps = {
  posts: BlogPostListItem[];
  databaseError?: boolean;
};

export function BlogFeatured({ posts }: BlogFeaturedProps) {
  if (posts.length === 0) {
    return null;
  }

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.3vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.028em] text-on-surface">
            Featured notes
          </RevealHeading>
          <p className="mt-3 text-[0.98rem] leading-7 text-on-surface-variant">
            Practical notes for plant heads and the engineers who run the lines.
          </p>
        </div>

        <ScrollRuleDraw className="mt-10" />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
