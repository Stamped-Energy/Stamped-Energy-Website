import Link from "next/link";

import { ContentImage } from "@/components/ui/ContentImage";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { v2HomeContent } from "@/lib/content";
import { getHomepageResourceContent } from "@/lib/content/homepage-spotlight";

/** Press first, then two field notes. A single note sits beside its title and fills the row. */
export async function V2FieldNotesBento() {
  const { fieldNotes } = v2HomeContent;
  const { content } = await getHomepageResourceContent();
  const [lead, second] = content.items;

  return (
    <section data-nav-theme="light" className="bg-white py-16 md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[12ch] font-display text-[clamp(2.4rem,5.6vw,5.2rem)] font-medium leading-[0.98] tracking-[-0.044em] text-on-surface">
          {fieldNotes.title}
        </RevealHeading>

        <a
          href={fieldNotes.press.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-12 grid overflow-hidden rounded-[24px] bg-secondary text-white md:mt-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
        >
          <div className="flex flex-col justify-between gap-14 p-7 md:p-12 lg:min-h-[30rem]">
            <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 font-display text-[1.1rem] font-medium tracking-[-0.015em] md:text-[1.3rem]">
              {/* eslint-disable-next-line @next/next/no-img-element -- vector wordmark, nothing to resize */}
              <img src="/brand/press/india-today.svg" alt={fieldNotes.press.outlet} width={244} height={30} loading="lazy" className="box-content h-[22px] w-auto rounded-[6px] bg-white px-4 py-3 md:h-[30px] md:px-5 md:py-4" />
              <span className="text-[0.95rem] font-normal text-white/72">{fieldNotes.press.date}</span>
            </p>
            <div>
              <h3 className="max-w-[20ch] text-balance font-display text-[clamp(1.8rem,3.5vw,3.3rem)] font-medium leading-[1.04] tracking-[-0.036em]">
                {fieldNotes.press.title}
              </h3>
              <span className="mt-8 inline-flex h-12 items-center rounded-full bg-white px-6 font-display text-[0.95rem] font-medium text-on-surface transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                Read the story
              </span>
            </div>
          </div>
          <ScrollParallax yFrom={-6} yTo={6} scaleFrom={1.14} scaleTo={1.14} className="relative min-h-[17rem] lg:min-h-0">
            <ContentImage
              src="/brand/v2/press-steel-hall.jpg"
              alt="Sparks beside a ladle in a steel works crane hall"
              fill
              className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
            />
          </ScrollParallax>
        </a>

        <div className="mt-16 grid gap-10 md:mt-28 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end md:gap-10 lg:gap-16">
          {[lead, second].map((item, i) =>
            item ? (
              <Link key={item.href} href={item.href} className={second ? "group block" : "group grid md:col-span-2 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:items-end md:gap-10 lg:gap-16"}>
                <ScrollParallax
                  yFrom={-6}
                  yTo={6}
                  scaleFrom={1.14}
                  scaleTo={1.14}
                  className={`relative rounded-[20px] bg-secondary ${i ? "aspect-[4/3]" : "aspect-[16/10]"}`}
                >
                  <ContentImage
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
                  />
                </ScrollParallax>
                <h3
                  className={`mt-6 max-w-[26ch] text-balance font-display font-medium leading-[1.14] tracking-[-0.028em] text-on-surface transition-colors group-hover:text-primary ${i ? "text-[1.35rem] md:text-[1.6rem]" : "text-[1.6rem] md:text-[2.2rem]"}`}
                >
                  {item.title}
                </h3>
              </Link>
            ) : null,
          )}
        </div>
        <Link
          href="/case-studies"
          className="mt-12 inline-block border-b border-on-surface/30 pb-0.5 font-display text-[1.02rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary"
        >
          All field notes
        </Link>
      </div>
    </section>
  );
}
