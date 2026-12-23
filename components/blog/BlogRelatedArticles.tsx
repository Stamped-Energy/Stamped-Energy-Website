import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import type { BlogPostListItem } from "@/lib/blog/posts";
import { formatBlogDate } from "@/lib/blog/utils";

/** What to read next, as a plain list of titles. */
export function BlogRelatedArticles({ posts }: { posts: BlogPostListItem[] }) {
  if (posts.length === 0) return null;
  return (
    <section data-nav-theme="light" className="bg-[#F6F6F7] py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="font-display text-[clamp(2rem,4.2vw,3.8rem)] font-medium leading-[1.02] tracking-[-0.038em] text-on-surface">Read next</RevealHeading>
        <ul className="mt-10 border-b border-black/[0.12] md:mt-14">
          {posts.map((post) => (
            <li key={post.id} className="border-t border-black/[0.12]">
              <Link href={`/blog/${post.slug}`} className="group grid gap-2 py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline md:gap-10 md:py-8">
                <span className="max-w-[34ch] font-display text-[1.35rem] font-medium leading-[1.15] tracking-[-0.026em] text-on-surface transition-colors group-hover:text-primary md:text-[1.9rem]">
                  {post.title}
                </span>
                <span className="text-[1rem] text-on-surface-variant">{formatBlogDate(post.publishedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
