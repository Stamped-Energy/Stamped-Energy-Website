import Link from "next/link";

import type { BlogPostListItem } from "@/lib/blog/posts";
import { formatBlogDate } from "@/lib/blog/utils";
import { ContentImage } from "@/components/ui/ContentImage";
import { cn } from "@/lib/utils";

type BlogPostCardProps = {
  post: BlogPostListItem;
  className?: string;
  dataAttr?: string;
};

export function BlogPostCard({ post, className, dataAttr }: BlogPostCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      {...(dataAttr ? { [dataAttr]: true } : {})}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-[0_12px_32px_rgba(11,14,17,0.06)]",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#F6F6F7]">
        {post.coverImage ? (
          <ContentImage
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]"
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary/[0.06] font-mono text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
            {post.categoryLabel}
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-[#0B0E11]/82 px-3 py-1 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
          {post.categoryLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.14em] text-on-surface-variant">
          {formatBlogDate(post.publishedAt)} · {post.readTimeMin} min read
        </p>
        <h3 className="mt-2.5 font-display text-[1.22rem] font-medium leading-snug tracking-[-0.015em] text-on-surface transition-colors group-hover:text-primary">
          {post.title}
        </h3>
        <p className="mt-2.5 flex-1 text-[0.9rem] leading-6 text-on-surface-variant line-clamp-3">
          {post.excerpt}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 font-display text-[0.86rem] font-medium text-primary">
          Read note <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
