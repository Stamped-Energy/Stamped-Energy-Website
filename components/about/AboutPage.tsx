import Image from "next/image";
import Link from "next/link";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { ScrollDriftCard, ScrollParallax, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { aboutContent, plantDecisionMoves } from "@/lib/content/about";
import { siteConfig } from "@/lib/content/site";

export function AboutPageView() {
  return (
    <>
      <EditorialPageHero
        index="About"
        title={aboutContent.hero.title}
        description={aboutContent.hero.description}
        imageSrc={aboutContent.hero.heroImageSrc}
        imageAlt={aboutContent.hero.heroImageAlt}
        cta={{ label: "Book a site survey", href: "/contact" }}
        secondaryCta={{ label: "Meet the founders", href: "#founders" }}
      />

      {/* Origin spread with editorial plant photo */}
      <section data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:px-10">
          <div className="flex flex-col justify-between gap-10">
            <h2 className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              Built on the plant floor, shaped by real shifts.
            </h2>
            <ScrollParallax className="relative aspect-[16/10] w-full rounded-3xl bg-[#F6F6F7]" yFrom={-4} yTo={4}>
              <Image
                src="/images/stock/factory-hall.jpg"
                alt="Industrial plant floor under steel truss roof"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
            </ScrollParallax>
          </div>

          <div className="flex flex-col justify-center space-y-6 text-[1.02rem] leading-8 text-on-surface-variant">
            {aboutContent.story.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <ScrollRuleDraw className="my-2" />
            <p className="font-display text-[1.4rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
              Being wrong in a factory carries a real cost, so every recommendation stays grounded in your own baseline and limits.
            </p>
          </div>
        </div>
      </section>

      {/* Four plant decisions index */}
      <section data-nav-theme="dark" className="mx-2 rounded-[28px] bg-secondary py-20 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <h2 className="max-w-2xl text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.028em]">
            Four calls plant teams make on every shift
          </h2>

          <ScrollRuleDraw className="mt-12 bg-white/[0.14]" />

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {plantDecisionMoves.map((move, i) => (
              <ScrollDriftCard
                key={move}
                yFrom={16 + i * 8}
                yTo={0}
                className="flex min-h-[150px] flex-col justify-between rounded-2xl border border-white/[0.10] bg-white/[0.03] p-6"
              >
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                <p className="font-display text-[1.35rem] font-medium leading-tight tracking-[-0.015em] text-white">
                  {move}
                </p>
              </ScrollDriftCard>
            ))}
          </div>
        </div>
      </section>

      {/* Founders */}
      <section id="founders" data-nav-theme="light" className="bg-white py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <h2 className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              {aboutContent.team.title}
            </h2>
            <p className="mt-4 text-[1rem] leading-7 text-on-surface-variant">
              {aboutContent.team.description}
            </p>
          </div>

          <ScrollRuleDraw className="mt-12" />

          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-14">
            {aboutContent.team.members.map((member, idx) => (
              <ScrollDriftCard key={member.id} yFrom={18 + idx * 12} yTo={0}>
                <article className="group">
                  <ScrollParallax className="relative aspect-[4/4.1] w-full max-w-md rounded-3xl bg-[#F6F6F7]" yFrom={-3} yTo={3} scaleFrom={1.03} scaleTo={1.07}>
                    <Image
                      src={member.imageSrc}
                      alt={member.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 448px"
                      className="object-cover object-top grayscale-[14%] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.02]"
                    />
                  </ScrollParallax>
                  <div className="mt-6 flex max-w-md items-center justify-between gap-4">
                    <h3 className="font-display text-[1.55rem] font-medium tracking-[-0.02em] text-on-surface">
                      {member.name}
                    </h3>
                    <a
                      href={member.linkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center rounded-full border border-outline-variant px-3.5 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
                    >
                      LinkedIn →
                    </a>
                  </div>
                  <p className="mt-3 max-w-md text-[0.94rem] leading-7 text-on-surface-variant">
                    {member.bio}
                  </p>
                </article>
              </ScrollDriftCard>
            ))}
          </div>
        </div>
      </section>

      {/* Commitments + quiet hiring line */}
      <section data-nav-theme="light" className="bg-[#F6F6F7] py-24 md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-8 md:grid-cols-3 md:gap-10">
            {aboutContent.values.items.map((item, i) => (
              <ScrollDriftCard
                key={item.id}
                yFrom={14 + i * 8}
                yTo={0}
                className="rounded-2xl bg-white p-7 shadow-[0_1px_2px_rgba(11,14,17,0.03)]"
              >
                <span className="h-2 w-2 block rounded-full bg-primary" aria-hidden />
                <h3 className="mt-5 font-display text-[1.35rem] font-medium tracking-[-0.02em] text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-7 text-on-surface-variant">
                  {item.description}
                </p>
              </ScrollDriftCard>
            ))}
          </div>

          <ScrollRuleDraw className="mt-16" />

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.95rem] text-on-surface-variant">
              Building industrial software from first principles? Write to us directly.
            </p>
            <Link
              href={`mailto:${siteConfig.contactEmail}`}
              className="v2-cta-pill inline-flex h-10 items-center gap-2 self-start border border-outline-variant bg-white px-5 font-display text-[0.84rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary sm:self-auto"
            >
              Join us: {siteConfig.contactEmail} →
            </Link>
          </div>
        </div>
      </section>

      <V2ClosingBand />
    </>
  );
}
