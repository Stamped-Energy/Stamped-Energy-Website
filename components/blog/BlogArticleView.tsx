import Link from "next/link";

import { ArticleContents } from "@/components/blog/ArticleContents";
import { BlogRelatedArticles } from "@/components/blog/BlogRelatedArticles";
import { RichArticleBody } from "@/components/rich-content/RichArticleBody";
import { ContentImage } from "@/components/ui/ContentImage";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import type { BlogPostDTO, BlogPostListItem } from "@/lib/blog/posts";
import { formatBlogDate } from "@/lib/blog/utils";
import { getRenderableBody, richDocToHtml } from "@/lib/rich-content/document";
import { withHeadingIds } from "@/lib/rich-content/headings";

type BlogArticleViewProps = {
  post: BlogPostDTO;
  related: BlogPostListItem[];
};

const WRAP = "mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10";

export function BlogArticleView({ post, related }: BlogArticleViewProps) {
  const { doc } = getRenderableBody({ contentFormat: post.contentFormat, bodyJson: post.bodyJson, content: post.content });
  const { headings } = withHeadingIds(richDocToHtml(doc).replace(/<(\/?)h1(?=[\s>])/g, "<$1h2"));

  return (
    <>
      <header data-nav-theme="light" className="bg-white pt-32 md:pt-44">
        <div className={WRAP}>
          <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-[1rem] text-on-surface-variant">
            <Link href="/case-studies" className="border-b border-on-surface/30 pb-0.5 font-display font-medium text-on-surface transition-colors hover:border-primary hover:text-primary">
              Field Notes
            </Link>
            <span>{post.categoryLabel}</span>
          </p>
          <RevealHeading
            as="h1"
            immediate
            className="mt-8 max-w-[21ch] text-balance font-display text-[clamp(2.4rem,5.9vw,5.6rem)] font-medium leading-[1] tracking-[-0.044em] text-on-surface"
          >
            {post.title}
          </RevealHeading>
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end md:gap-16">
            <p className="max-w-[54ch] text-[1.12rem] leading-8 text-on-surface-variant md:text-[1.28rem] md:leading-9">{post.excerpt}</p>
            <p className="text-[1rem] leading-7 text-on-surface-variant md:text-right">
              <span className="block font-display text-[1.1rem] font-medium text-on-surface">{post.author.name}</span>
              <time dateTime={post.publishedAt ?? undefined}>{formatBlogDate(post.publishedAt)}</time>, {post.readTimeMin} min read
            </p>
          </div>
        </div>
        {post.coverImage ? (
          <div className={`${WRAP} mt-12 md:mt-16`}>
            <ScrollParallax yFrom={-6} yTo={6} scaleFrom={1.14} scaleTo={1.14} className="relative aspect-[4/3] w-full rounded-[20px] bg-secondary md:aspect-[21/9] md:rounded-[24px]">
              <ContentImage src={post.coverImage} alt="" fill priority className="object-cover" sizes="(min-width: 1400px) 1320px, 100vw" />
            </ScrollParallax>
          </div>
        ) : null}
      </header>

      <section data-nav-theme="light" className="bg-white py-16 md:py-28">
        <div className={`${WRAP} grid gap-14 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20 xl:gap-28`}>
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <ArticleContents headings={headings} />
            </div>
          </aside>
          <div className="min-w-0">
            <article>
              <RichArticleBody contentFormat={post.contentFormat} bodyJson={post.bodyJson} content={post.content} className="blog-article-prose" />
            </article>
            <footer className="mt-16 max-w-[44rem] border-t border-on-surface pt-7 md:mt-24">
              <div className="flex items-baseline justify-between gap-6">
                <p className="font-display text-[1.5rem] font-medium tracking-[-0.025em] text-on-surface">{post.author.name}</p>
                <a
                  href={post.author.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b border-on-surface/30 pb-0.5 font-display text-[0.95rem] font-medium transition-colors hover:border-primary hover:text-primary"
                >
                  LinkedIn
                </a>
              </div>
              <p className="mt-1 text-[1rem] text-on-surface-variant">{post.author.role}, Stamped</p>
            </footer>
          </div>
        </div>
      </section>

      <BlogRelatedArticles posts={related} />
      <V2ClosingBand />
    </>
  );
}
