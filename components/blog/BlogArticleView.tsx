"use client";

import Link from "next/link";
import { useRef } from "react";

import { ArticleAuthorCard } from "@/components/blog/ArticleAuthorCard";
import { BlogRelatedArticles } from "@/components/blog/BlogRelatedArticles";
import { RichArticleBody } from "@/components/rich-content/RichArticleBody";
import { useMotion } from "@/components/motion/MotionProvider";
import { Container } from "@/components/ui/Container";
import { ContentImage } from "@/components/ui/ContentImage";
import type { BlogPostDTO, BlogPostListItem } from "@/lib/blog/posts";
import { formatBlogDate } from "@/lib/blog/utils";
import { scrollTriggerDefaults } from "@/lib/motion/config";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { VernierRuler } from "@/components/v2/shared/VernierRuler";
import { cn } from "@/lib/utils";

type BlogArticleViewProps = {
  post: BlogPostDTO;
  related: BlogPostListItem[];
};

/** Main column + sidebar - matches site container width without extra centering gutters. */
const ARTICLE_LAYOUT =
  "grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,20rem)] lg:items-start lg:gap-12 xl:gap-14";

export function BlogArticleView({ post, related }: BlogArticleViewProps) {
  const heroRef = useRef<HTMLElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasCover = Boolean(post.coverImage);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }

      gsap.from("[data-blog-hero]", {
        autoAlpha: 0,
        y: 28,
        duration: 0.85,
        stagger: 0.1,
        ease: "power2.out",
      });
    },
    { scope: heroRef, dependencies: [isReady, prefersReducedMotion] },
  );

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }

      gsap.from("[data-blog-article]", {
        autoAlpha: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: { trigger: sectionRef.current, ...scrollTriggerDefaults },
      });
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion] },
  );

  return (
    <>
      <section
        ref={heroRef}
        className="border-b border-outline-variant bg-white pt-24 md:pt-28"
      >
        <VernierRuler className="px-4 pb-2" />
        <Container className="pb-10 md:pb-14">
          <div className="max-w-3xl">
            <Link
              data-blog-hero
              href="/case-studies"
              className="inline-flex min-h-11 items-center py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-on-surface-variant transition-colors hover:text-primary"
            >
              ← Field notes
            </Link>

            <div
              data-blog-hero
              className="mt-4 flex flex-col gap-2.5 text-on-surface-variant sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2"
            >
              <span className="w-fit border border-outline-variant px-2.5 py-1 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-on-surface">
                {post.categoryLabel}
              </span>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <time dateTime={post.publishedAt ?? undefined}>
                  {formatBlogDate(post.publishedAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{post.readTimeMin} min read</span>
                <span aria-hidden="true" className="hidden min-[380px]:inline">
                  ·
                </span>
                <span className="hidden min-[380px]:inline">{post.author.name}</span>
              </div>
              <p className="text-xs min-[380px]:hidden">{post.author.name}</p>
            </div>

            <h1
              data-blog-hero
              className="mt-4 max-w-4xl font-display text-[clamp(1.75rem,4vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-on-surface sm:mt-5"
            >
              {post.title}
            </h1>

            <p
              data-blog-hero
              className="mt-4 max-w-3xl text-base leading-7 text-on-surface-variant sm:mt-5 md:text-lg md:leading-8"
            >
              {post.excerpt}
            </p>

            {post.tags.length > 0 ? (
              <div data-blog-hero className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-outline-variant px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-on-surface-variant"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            {hasCover ? (
              <div data-blog-hero className="relative mt-8 aspect-[16/9] w-full max-w-4xl overflow-hidden bg-surface-low">
                <ContentImage
                  src={post.coverImage!}
                  alt={post.title}
                  fill
                  priority
                  className="object-cover object-center"
                  sizes="(min-width: 1024px) 896px, 100vw"
                />
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <section ref={sectionRef} className="bg-surface py-8 md:section-y md:pb-20">
        <Container>
          <div className={ARTICLE_LAYOUT}>
            <article data-blog-article className="min-w-0">
              <RichArticleBody
                contentFormat={post.contentFormat}
                bodyJson={post.bodyJson}
                content={post.content}
                className="blog-article-prose"
              />
            </article>

            <aside
              data-blog-article
              className="space-y-5 lg:sticky lg:top-36 lg:self-start lg:space-y-6"
            >
              <ArticleAuthorCard author={post.author} />

              {related.length > 0 ? (
                <div className="hidden rounded-2xl border border-outline-variant/50 bg-surface-lowest p-5 shadow-sm lg:block">
                  <p className="text-sm font-bold text-on-surface">More to read</p>
                  <ul className="mt-4 space-y-4">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/blog/${item.slug}`}
                          className="group block text-sm font-semibold leading-6 text-on-surface hover:text-primary"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          {formatBlogDate(item.publishedAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </Container>
      </section>

      <BlogRelatedArticles posts={related} />
    </>
  );
}
