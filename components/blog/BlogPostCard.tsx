import Link from "next/link";

import type { BlogPostListItem } from "@/lib/blog/posts";
import { formatBlogDate } from "@/lib/blog/utils";
import { ContentImage } from "@/components/ui/ContentImage";
import { cn } from "@/lib/utils";

type BlogPostCardProps = {
  post: BlogPostListItem;
  className?: string;
  dataAttr?: string;
  /** Photo and words side by side, for a page with only a few notes. */
  large?: boolean;
};

export function BlogPostCard({ post, className, dataAttr, large = false }: BlogPostCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      {...(dataAttr ? { [dataAttr]: true } : {})}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-[0_12px_32px_rgba(11,14,17,0.06)]",
        large && "lg:grid lg:grid-cols-[1.4fr_1fr]",
        className,
      )}
    >
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-[#F6F6F7]", large && "lg:aspect-auto lg:min-h-[30rem]")}>
        {post.coverImage ? (
          <ContentImage
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.04]"
            sizes={large ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary/[0.06] font-display text-[0.8rem] font-medium text-on-surface-variant">
            {post.categoryLabel}
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-[#0B0E11]/82 px-3 py-1 font-display text-[0.8rem] font-medium text-white backdrop-blur-md">
          {post.categoryLabel}
        </span>
      </div>
      <div className={cn("flex flex-1 flex-col p-6", large && "lg:justify-end lg:p-10")}>
        <p className="font-display text-[0.8rem] font-medium text-on-surface-variant">
          {formatBlogDate(post.publishedAt)} · {post.readTimeMin} min read
        </p>
        <h3
          className={cn(
            "mt-2.5 text-balance font-display text-[1.22rem] font-medium leading-snug tracking-[-0.015em] text-on-surface transition-colors group-hover:text-primary",
            large && "sm:text-[1.7rem] lg:mt-4 lg:text-[2.4rem] lg:leading-[1.08] lg:tracking-[-0.032em]",
          )}
        >
          {post.title}
        </h3>
        <p className={cn("mt-2.5 flex-1 text-[0.9rem] leading-6 text-on-surface-variant line-clamp-3", large && "lg:mt-5 lg:flex-none lg:text-[1.05rem] lg:leading-7")}>
          {post.excerpt}
        </p>
        <span className="mt-5 inline-flex items-center gap-1.5 font-display text-[0.95rem] font-medium text-on-surface transition-colors group-hover:text-primary">
          Read note <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  );
}
