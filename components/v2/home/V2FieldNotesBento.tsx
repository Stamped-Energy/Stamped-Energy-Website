import Link from "next/link";

import { ContentImage } from "@/components/ui/ContentImage";
import { DatabaseFetchNotice } from "@/components/ui/DatabaseFetchNotice";
import { getHomepageResourceContent } from "@/lib/content/homepage-spotlight";
import { v2HomeContent } from "@/lib/content";

export async function V2FieldNotesBento() {
  const { fieldNotes } = v2HomeContent;
  const { content, databaseError } = await getHomepageResourceContent();
  const posts = content.items.slice(0, 2);
  const lead = posts[0];

  return (
    <section data-nav-theme="light" className="bg-surface-low py-16 md:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">
          {fieldNotes.index}
        </p>
        <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em]">{fieldNotes.title}</h2>
        {databaseError ? <DatabaseFetchNotice className="mt-6 max-w-md" /> : null}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {lead ? (
            <Link
              href={lead.href}
              className="group relative col-span-2 min-h-[280px] overflow-hidden bg-secondary md:min-h-[360px]"
            >
              <ContentImage
                src={lead.imageSrc}
                alt={lead.imageAlt}
                fill
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/40 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 text-white">
                {lead.tag ? (
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-primary">{lead.tag}</p>
                ) : null}
                <h3 className="mt-2 font-display text-2xl font-medium">{lead.title}</h3>
              </div>
            </Link>
          ) : null}
          <div className="flex flex-col gap-6">
            <a
              href={fieldNotes.press.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 flex-col justify-between border border-outline-variant bg-white p-6 transition-colors hover:border-primary"
            >
              <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary">
                {fieldNotes.press.date}
              </p>
              <h3 className="mt-4 font-display text-lg font-medium leading-snug">{fieldNotes.press.title}</h3>
              <span className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-on-surface-variant">
                Press →
              </span>
            </a>
            {posts[1] ? (
              <Link
                href={posts[1].href}
                className="flex flex-1 flex-col justify-between border border-outline-variant bg-white p-6 hover:border-primary"
              >
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-on-surface-variant">Note</p>
                <h3 className="mt-3 font-display text-lg font-medium">{posts[1].title}</h3>
                <span className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-primary">Read →</span>
              </Link>
            ) : null}
          </div>
        </div>
        <Link href="/case-studies" className="mt-8 inline-flex font-mono text-xs uppercase tracking-[0.16em] text-primary">
          All field notes →
        </Link>
      </div>
    </section>
  );
}