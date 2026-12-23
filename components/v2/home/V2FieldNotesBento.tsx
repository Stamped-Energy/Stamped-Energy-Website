import Link from "next/link";

import { ContentImage } from "@/components/ui/ContentImage";
import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { v2HomeContent } from "@/lib/content";
import { getHomepageResourceContent } from "@/lib/content/homepage-spotlight";

const ROW_TITLE =
  "font-display text-[1.3rem] font-medium leading-[1.22] tracking-[-0.022em] text-on-surface transition-colors group-hover:text-primary md:text-[1.6rem]";

export async function V2FieldNotesBento() {
  const { fieldNotes } = v2HomeContent;
  const { content } = await getHomepageResourceContent();
  const [lead, second] = content.items;

  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <RevealHeading className="max-w-[12ch] font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
          {fieldNotes.title}
        </RevealHeading>

        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-16">
          {lead ? (
            <Link href={lead.href} className="group block">
              <ScrollParallax
                yFrom={-7}
                yTo={7}
                scaleFrom={1.16}
                scaleTo={1.16}
                className="relative aspect-[4/3] rounded-[20px] bg-secondary md:aspect-[16/10]"
              >
                <ContentImage
                  src={lead.imageSrc}
                  alt={lead.imageAlt}
                  fill
                  className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
                />
              </ScrollParallax>
              <h3 className="mt-6 max-w-[24ch] font-display text-[1.7rem] font-medium leading-[1.12] tracking-[-0.028em] text-on-surface transition-colors group-hover:text-primary md:text-[2.3rem]">
                {lead.title}
              </h3>
            </Link>
          ) : null}

          <div className="flex flex-col border-t border-on-surface">
            <a
              href={fieldNotes.press.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group border-b border-outline-variant py-7"
            >
              <h3 className={ROW_TITLE}>{fieldNotes.press.title}</h3>
              <p className="mt-3 text-[0.92rem] text-on-surface-variant">Press, {fieldNotes.press.date}</p>
            </a>
            {second ? (
              <Link href={second.href} className="group border-b border-outline-variant py-7">
                <h3 className={ROW_TITLE}>{second.title}</h3>
                <p className="mt-3 text-[0.92rem] text-on-surface-variant">Field note</p>
              </Link>
            ) : null}
            <Link
              href="/case-studies"
              className="mt-8 w-fit border-b border-on-surface/30 pb-0.5 font-display text-[1rem] font-medium text-on-surface transition-colors hover:border-primary hover:text-primary lg:mt-auto"
            >
              All field notes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
