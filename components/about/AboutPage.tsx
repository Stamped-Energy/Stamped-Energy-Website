import Image from "next/image";

import { StoryScene } from "@/components/about/StoryScene";
import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { v2HomeContent } from "@/lib/content";
import { aboutContent } from "@/lib/content/about";
import { siteConfig } from "@/lib/content/site";

export function AboutPageView() {
  const { hero, story, team, values } = aboutContent;
  const { press } = v2HomeContent.fieldNotes;
  return (
    <>
      <EditorialPageHero title={hero.title} description={hero.description} imageSrc={hero.heroImageSrc} imageAlt={hero.heroImageAlt} film={hero.heroFilm} />

      <StoryScene title={story.title} chapters={story.chapters} />

      <section id="founders" data-nav-theme="light" className="scroll-mt-20 bg-[#F6F6F7] py-16 md:py-36">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <RevealHeading className="max-w-[16ch] text-balance font-display text-[clamp(2.3rem,5.6vw,5.2rem)] font-medium leading-[0.99] tracking-[-0.044em] text-on-surface">
            {team.title}
          </RevealHeading>
          <div className="mt-14 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-10 lg:gap-16">
            {team.members.map((member, i) => (
              <article key={member.id} className={i === 1 ? "md:mt-28" : undefined}>
                <ScrollParallax className="relative aspect-[4/5] w-full rounded-[20px] bg-white" yFrom={-4} yTo={4} scaleFrom={1.09} scaleTo={1.09}>
                  <Image
                    src={member.imageSrc}
                    alt={member.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    className="object-cover object-top grayscale"
                  />
                </ScrollParallax>
                <div className="mt-7 flex items-baseline justify-between gap-4 border-t border-on-surface pt-5">
                  <h3 className="font-display text-[1.7rem] font-medium tracking-[-0.028em] text-on-surface md:text-[2.1rem]">{member.name}</h3>
                  <a
                    href={member.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 border-b border-on-surface/30 pb-0.5 font-display text-[0.95rem] font-medium transition-colors hover:border-primary hover:text-primary"
                  >
                    LinkedIn
                  </a>
                </div>
                <p className="mt-1 text-[0.98rem] text-on-surface-variant">{member.role}</p>
                <p className="mt-4 max-w-[44ch] text-[1.02rem] leading-7 text-on-surface-variant">{member.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-nav-theme="dark" className="bg-secondary py-20 text-white md:py-44">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <ul>
            {values.items.map((item) => (
              <li key={item.id} className="grid gap-4 border-t border-white/20 py-9 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-baseline md:gap-14 md:py-12">
                <RevealHeading className="font-display text-[clamp(2.2rem,5.4vw,5rem)] font-medium leading-[0.99] tracking-[-0.044em]">{item.title}</RevealHeading>
                <p className="max-w-[42ch] text-[1.08rem] leading-8 text-white/72">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-nav-theme="light" className="bg-white py-16 md:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-end lg:gap-20 lg:px-10">
          <a href={press.href} target="_blank" rel="noopener noreferrer" className="group block">
            <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[1rem] text-on-surface-variant">
              {/* eslint-disable-next-line @next/next/no-img-element -- vector wordmark, nothing to resize */}
              <img src="/brand/press/india-today.svg" alt={press.outlet} width={244} height={30} loading="lazy" className="h-[26px] w-auto md:h-[34px]" />
              <span>{press.date}</span>
            </p>
            <p className="mt-4 max-w-[24ch] text-balance font-display text-[clamp(1.8rem,3.9vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.034em] text-on-surface transition-colors group-hover:text-primary">
              {press.title}
            </p>
          </a>
          <div className="border-t border-outline-variant pt-6">
            <p className="max-w-[30ch] font-display text-[1.25rem] font-medium leading-snug tracking-[-0.02em] text-on-surface">Want to build this with us?</p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="mt-3 inline-block border-b border-on-surface/30 pb-0.5 text-[1.02rem] transition-colors hover:border-primary hover:text-primary"
            >
              {siteConfig.contactEmail}
            </a>
          </div>
        </div>
      </section>

      <V2ClosingBand />
    </>
  );
}
