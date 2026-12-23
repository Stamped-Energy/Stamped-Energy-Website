import Image from "next/image";
import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { AboutOriginChoreography } from "@/components/v2/about/AboutOriginChoreography";
import { ScrollDriftCard, ScrollParallax, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { aboutContent } from "@/lib/content/about";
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

      <AboutOriginChoreography />

      {/* Founders */}
      <section id="founders" data-nav-theme="light" className="scroll-mt-24 bg-white pb-24 pt-28 md:pb-32 md:pt-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
              {aboutContent.team.title}
            </RevealHeading>
            <p className="mt-4 text-[1rem] leading-7 text-on-surface-variant">
              {aboutContent.team.description}
            </p>
          </div>

          <ScrollRuleDraw className="mt-12" />

          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
            {aboutContent.team.members.map((member, idx) => (
              <ScrollDriftCard key={member.id} yFrom={18 + idx * 10} yTo={0}>
                <article className="group">
                  <ScrollParallax className="relative aspect-[4/4.1] w-full max-w-md rounded-3xl bg-[#F6F6F7]" yFrom={-3} yTo={3} scaleFrom={1.03} scaleTo={1.06}>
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
                      className="inline-flex h-8 items-center rounded-full border border-outline-variant px-3.5 font-display text-[0.78rem] font-medium text-on-surface-variant transition-colors hover:border-primary hover:text-primary"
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

      {/* Open hairline principles + quiet hiring line */}
      <section data-nav-theme="light" className="bg-[#F6F6F7] py-24 md:py-28">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="grid gap-12 md:grid-cols-3 md:gap-14">
            {aboutContent.values.items.map((item, i) => (
              <ScrollDriftCard
                key={item.id}
                yFrom={12 + i * 6}
                yTo={0}
                className="flex flex-col border-t border-outline-variant pt-7"
              >
                <span className="font-mono text-[0.66rem] font-semibold tracking-[0.14em] text-primary">
                  0{i + 1}
                </span>
                <h3 className="mt-4 font-display text-[1.35rem] font-medium tracking-[-0.02em] text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-sm text-[0.93rem] leading-7 text-on-surface-variant">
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
