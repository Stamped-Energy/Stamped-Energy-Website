"use client";

import { ContentImage } from "@/components/ui/ContentImage";
import Link from "next/link";
import { useRef } from "react";

import { ArticleAuthorCard } from "@/components/blog/ArticleAuthorCard";
import { RichArticleBody } from "@/components/rich-content/RichArticleBody";
import { useMotion } from "@/components/motion/MotionProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionBadge } from "@/components/ui/SectionBadge";
import { VernierRuler } from "@/components/v2/shared/VernierRuler";
import type { CaseStudyDTO } from "@/lib/case-studies/studies";
import { formatBlogDate } from "@/lib/blog/utils";
import { scrollTriggerDefaults } from "@/lib/motion/config";
import { gsap, useGSAP } from "@/lib/motion/gsap";

type CaseStudyDetailViewProps = {
  study: CaseStudyDTO;
};

export function CaseStudyDetailView({ study }: CaseStudyDetailViewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { isReady, prefersReducedMotion } = useMotion();
  const coverImage = study.coverImage ?? "/industries/forging.jpg";

  useGSAP(
    () => {
      if (!isReady || prefersReducedMotion) {
        return;
      }

      gsap.from("[data-cs-detail]", {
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
      <section className="border-b border-outline-variant bg-white pt-24 md:pt-28">
        <VernierRuler className="px-4 pb-2" />
        <Container className="pb-10 md:pb-14">
          <Link
            href="/case-studies"
            className="inline-flex font-mono text-xs font-semibold uppercase tracking-[0.14em] text-on-surface-variant hover:text-primary"
          >
            ← Field notes
          </Link>
          <p className="mt-5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant">
            {study.tag ? `${study.categoryLabel} · ${study.tag}` : study.categoryLabel}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-[clamp(1.75rem,4vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-on-surface">
            {study.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-on-surface-variant">{study.excerpt}</p>
          {study.metrics.length > 0 ? (
            <div className="mt-8 grid max-w-xl grid-cols-3 gap-px border border-outline-variant bg-outline-variant">
              {study.metrics.map((metric) => (
                <div key={metric.label} className="bg-white px-3 py-4 text-center">
                  <p className="font-display text-lg font-medium text-on-surface md:text-xl">{metric.value}</p>
                  <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.08em] text-on-surface-variant">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          <div className="relative mt-8 aspect-[16/9] w-full max-w-4xl overflow-hidden bg-surface-low">
            <ContentImage
              src={coverImage}
              alt={study.coverImageAlt || study.title}
              fill
              priority
              className="object-cover object-center"
              sizes="(min-width: 1024px) 896px, 100vw"
            />
          </div>
        </Container>
      </section>

      <section ref={sectionRef} className="section-y bg-surface pb-20">
        <Container>
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,42rem)_240px] lg:justify-center lg:gap-16">
            <div className="min-w-0 space-y-8">
              {study.clientContext ? (
                <article data-cs-detail className="rounded-2xl border border-outline-variant/40 bg-surface-low p-5 md:p-6">
                  <SectionBadge label="Client & context" />
                  <p className="mt-4 text-base leading-7 text-on-surface md:text-lg">
                    {study.clientContext}
                  </p>
                </article>
              ) : null}

              <article data-cs-detail>
                <RichArticleBody
                  contentFormat={study.contentFormat}
                  bodyJson={study.bodyJson}
                  content={study.content}
                />
              </article>

              {study.outcomes.length > 0 && study.contentFormat !== "RICH" ? (
                <article data-cs-detail>
                  <SectionBadge label="Key outcomes" />
                  <ul className="mt-4 space-y-3">
                    {study.outcomes.map((outcome) => (
                      <li
                        key={outcome}
                        className="rounded-xl border border-outline-variant/50 bg-surface-lowest px-4 py-3 text-sm leading-6 text-on-surface md:text-base"
                      >
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </article>
              ) : null}

              {study.disclaimer ? (
                <p
                  data-cs-detail
                  className="text-xs leading-5 text-on-surface-variant/80 md:text-sm"
                >
                  {study.disclaimer}
                </p>
              ) : null}
            </div>

            <aside data-cs-detail className="space-y-5 lg:sticky lg:top-36 lg:self-start">
              <div className="rounded-2xl border border-outline-variant/50 bg-surface-low p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
                  Industry
                </p>
                <p className="mt-1 font-bold text-on-surface">{study.industry}</p>
                <p className="mt-3 text-xs text-on-surface-variant">
                  {study.publishedAt ? `${formatBlogDate(study.publishedAt)} · ` : ""}
                  {study.readTimeMin} min read · {study.author.name}
                </p>
              </div>
              <ArticleAuthorCard author={study.author} />
              <div className="rounded-2xl border border-outline-variant/50 bg-surface-lowest p-5 shadow-sm">
                <p className="text-sm font-bold text-on-surface">
                  Want to see this on your plant?
                </p>
                <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                  Start with a site survey. If it makes sense, a paid pilot on one line follows, priced on its own, and the annual price is decided after you have seen its results.
                </p>
                <Button href="/contact" variant="primary" className="mt-4 w-full">
                  Book a site survey
                </Button>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
