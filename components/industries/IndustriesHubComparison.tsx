import Image from "next/image";
import Link from "next/link";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { industriesContent } from "@/lib/content";
import { cn } from "@/lib/utils";

export function IndustriesHubComparison() {
  const { byIndustry } = industriesContent.hub;

  return (
    <section
      id="comparison"
      data-nav-theme="dark"
      className="mx-2 scroll-mt-28 rounded-[28px] bg-secondary py-20 text-white sm:mx-3 md:mx-4 md:rounded-[36px] md:py-28"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <RevealHeading className="text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
            {byIndustry.title}
          </RevealHeading>
          <p className="mt-4 max-w-2xl text-[0.96rem] leading-7 text-white/65">
            {byIndustry.disclaimer}
          </p>
        </div>

        <ScrollRuleDraw className="mt-12 bg-white/[0.14]" />

        <ul className="mt-12 space-y-8 md:space-y-10">
          {byIndustry.rows.map((row, index) => {
            const imageFirst = index % 2 === 0;

            return (
              <li key={row.id}>
                <Link
                  href={row.href}
                  className="group grid overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] outline-none transition-colors duration-300 hover:border-primary/60 hover:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-primary md:grid-cols-2 md:items-stretch"
                >
                  <ScrollParallax
                    className={cn(
                      "relative aspect-[16/10] min-h-[14rem] md:aspect-auto md:min-h-[20rem]",
                      !imageFirst && "md:order-2",
                    )}
                    yFrom={-4}
                    yTo={4}
                  >
                    <Image
                      src={row.imageSrc}
                      alt={row.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03]"
                    />
                  </ScrollParallax>

                  <div
                    className={cn(
                      "flex flex-col justify-center p-7 sm:p-9 lg:p-12",
                      !imageFirst && "md:order-1",
                    )}
                  >
                    <h3 className="font-display text-[1.6rem] font-medium tracking-[-0.02em] text-white md:text-[2rem]">
                      {row.name}
                    </h3>

                    <p className="mt-4 flex flex-wrap gap-2">
                      {row.equipment.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/[0.14] bg-white/[0.05] px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/78"
                        >
                          {tag}
                        </span>
                      ))}
                    </p>

                    <p className="mt-5 max-w-xl text-[0.95rem] leading-7 text-white/70">
                      {row.body}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.12] pt-5">
                      <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-white/50">
                        {row.footerNote}
                      </span>
                      <span className="inline-flex items-center gap-2 font-display text-[0.88rem] font-medium text-primary transition-transform group-hover:translate-x-1">
                        View industry →
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
