import Image from "next/image";
import Link from "next/link";

import { V2ClosingBand } from "@/components/v2/home/V2ClosingBand";
import { EditorialPageHero } from "@/components/v2/pages/EditorialPageHero";
import { aboutContent, plantDecisionMoves } from "@/lib/content/about";
import { siteConfig } from "@/lib/content/site";

export function AboutPageView() {
  return (
    <>
      <EditorialPageHero
        index="01 / ABOUT"
        title={aboutContent.hero.title}
        description={aboutContent.hero.description}
        imageSrc={aboutContent.hero.heroImageSrc}
        imageAlt={aboutContent.hero.heroImageAlt}
        cta={{ label: "Book a site survey", href: "/contact" }}
        secondaryCta={{ label: "Meet the founders", href: "#founders" }}
      />

      {/* Origin spread */}
      <section data-nav-theme="light" className="bg-white py-28 md:py-36">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:px-10">
          <div>
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              02 / OUR STORY
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
              Started on the plant floor, not in a slide deck.
            </h2>
          </div>

          <div className="space-y-6 text-[1.02rem] leading-8 text-on-surface-variant">
            {aboutContent.story.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
            <p className="border-t border-outline-variant pt-6 font-display text-[1.35rem] leading-snug text-on-surface">
              We know that being wrong in a factory has a real cost, so every recommendation stays grounded in your own baseline and limits.
            </p>
          </div>
        </div>
      </section>

      {/* Four plant decisions index */}
      <section data-nav-theme="dark" className="bg-secondary py-24 text-white md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
            03 / WHAT WE BUILD FOR
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-[clamp(1.85rem,3.4vw,2.9rem)] font-normal leading-[1.08] tracking-[-0.025em]">
            Four calls plant teams make on every shift
          </h2>

          <div className="mt-14 grid grid-cols-1 divide-y divide-white/[0.12] border-y border-white/[0.12] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
            {plantDecisionMoves.map((move, i) => (
              <div
                key={move}
                className="flex flex-col justify-between gap-8 py-8 sm:pr-8 lg:border-l lg:border-white/[0.12] lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
              >
                <span className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-white/40">
                  0{i + 1}
                </span>
                <p className="font-display text-[1.45rem] font-normal leading-tight text-white">
                  {move}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founders */}
      <section id="founders" data-nav-theme="light" className="bg-white py-28 md:py-36">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
              04 / LEADERSHIP
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.03em] text-on-surface">
              {aboutContent.team.title}
            </h2>
            <p className="mt-4 text-[1rem] leading-7 text-on-surface-variant">
              {aboutContent.team.description}
            </p>
          </div>

          <div className="mt-16 grid gap-12 md:grid-cols-2 md:gap-14">
            {aboutContent.team.members.map((member) => (
              <article key={member.id} className="group border-t border-outline-variant pt-8">
                <div className="relative aspect-[4/4.2] w-full max-w-md overflow-hidden bg-surface-low">
                  <Image
                    src={member.imageSrc}
                    alt={member.imageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 448px"
                    className="object-cover object-top grayscale-[18%] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-4 max-w-md">
                  <div>
                    <h3 className="font-display text-[1.55rem] font-medium tracking-[-0.02em] text-on-surface">
                      {member.name}
                    </h3>
                    <p className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.18em] text-primary">
                      {member.role}
                    </p>
                  </div>
                  <a
                    href={member.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-on-surface-variant hover:text-primary"
                  >
                    LinkedIn →
                  </a>
                </div>
                <p className="mt-4 max-w-md text-[0.94rem] leading-7 text-on-surface-variant">
                  {member.bio}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Commitments + quiet hiring line */}
      <section data-nav-theme="light" className="border-t border-outline-variant bg-surface-low py-24 md:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
          <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
            05 / COMMITMENTS
          </p>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
            {aboutContent.values.items.map((item, idx) => (
              <div key={item.id} className="border-t border-on-surface/15 pt-6">
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-on-surface-variant">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-display text-[1.35rem] font-medium text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[0.92rem] leading-7 text-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-20 flex flex-col gap-4 border-t border-outline-variant pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.92rem] text-on-surface-variant">
              Building industrial software from first principles? Write to us directly.
            </p>
            <Link
              href={`mailto:${siteConfig.contactEmail}`}
              className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-on-surface transition-colors hover:text-primary"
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
