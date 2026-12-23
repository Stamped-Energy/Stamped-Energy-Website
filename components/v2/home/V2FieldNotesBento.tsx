import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ContentImage } from "@/components/ui/ContentImage";
import { ScrollDriftCard, ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { getHomepageResourceContent } from "@/lib/content/homepage-spotlight";
import { v2HomeContent } from "@/lib/content";

export async function V2FieldNotesBento() {
  const { fieldNotes } = v2HomeContent;
  const { content } = await getHomepageResourceContent();
  const posts = content.items.slice(0, 2);
  const lead = posts[0];

  return (
    <section data-nav-theme="light" className="bg-[#F6F6F8] py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <ScrollDriftCard yFrom={20} yTo={0}>
            <RevealHeading className="text-balance font-display text-[clamp(2rem,3.4vw,3rem)] font-medium tracking-[-0.03em] text-on-surface">
              {fieldNotes.title}
            </RevealHeading>
          </ScrollDriftCard>
          <Link
            href="/case-studies"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-black/[0.10] bg-white px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface"
          >
            All field notes
            <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {lead ? (
            <Link
              href={lead.href}
              className="group relative min-h-[300px] overflow-hidden rounded-3xl bg-secondary md:col-span-2 md:min-h-[390px]"
            >
              <ScrollParallax yFrom={-6} yTo={6} scaleFrom={1.05} scaleTo={1.12} className="absolute inset-0">
                <ContentImage
                  src={lead.imageSrc}
                  alt={lead.imageAlt}
                  fill
                  className="object-cover opacity-88 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
                />
              </ScrollParallax>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-secondary/92 via-secondary/30 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-0 p-7 text-white sm:p-9">
                {lead.tag ? (
                  <span className="inline-flex rounded-full bg-white/16 px-3 py-1 font-display text-[0.78rem] font-medium text-white backdrop-blur-md">
                    {lead.tag}
                  </span>
                ) : null}
                <h3 className="mt-3 max-w-xl font-display text-[1.55rem] font-medium leading-tight tracking-[-0.02em] sm:text-[1.95rem]">
                  {lead.title}
                </h3>
              </div>
            </Link>
          ) : null}

          <div className="flex flex-col gap-6">
            <ScrollDriftCard yFrom={26} yTo={0} className="flex-1 flex flex-col">
              <a
                href={fieldNotes.press.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-1 flex-col justify-between rounded-3xl bg-white p-7 transition-shadow duration-300 hover:shadow-[0_12px_32px_rgba(11,14,17,0.07)]"
              >
                <p className="font-display text-[0.8rem] font-medium text-primary">
                  {fieldNotes.press.date}
                </p>
                <h3 className="mt-4 font-display text-[1.18rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                  {fieldNotes.press.title}
                </h3>
                <span className="mt-6 font-display text-[0.84rem] font-medium text-on-surface-variant transition-colors group-hover:text-primary">
                  Read press note →
                </span>
              </a>
            </ScrollDriftCard>

            {posts[1] ? (
              <ScrollDriftCard yFrom={40} yTo={0} className="flex-1 flex flex-col">
                <Link
                  href={posts[1].href}
                  className="group flex flex-1 flex-col justify-between rounded-3xl bg-white p-7 transition-shadow duration-300 hover:shadow-[0_12px_32px_rgba(11,14,17,0.07)]"
                >
                  <p className="font-display text-[0.8rem] font-medium text-on-surface-variant">
                    Field note
                  </p>
                  <h3 className="mt-3 font-display text-[1.18rem] font-medium leading-snug tracking-[-0.015em] text-on-surface">
                    {posts[1].title}
                  </h3>
                  <span className="mt-4 font-display text-[0.84rem] font-medium text-primary">
                    Read note →
                  </span>
                </Link>
              </ScrollDriftCard>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
