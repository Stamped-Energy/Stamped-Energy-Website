import Image from "next/image";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { ScrollParallax, ScrollRuleDraw } from "@/components/v2/shared/ScrollMotion";
import { getVerticalPage, type VerticalSlug } from "@/lib/content";
import { getSegmentImageFocus } from "@/lib/industries/imageFocus";
import { cn } from "@/lib/utils";

type IndustryPlantZigZagProps = {
  slug: VerticalSlug;
};

export function IndustryPlantZigZag({ slug }: IndustryPlantZigZagProps) {
  const page = getVerticalPage(slug);

  if (!page || page.plantBand.items.length === 0) {
    return null;
  }

  const { plantBand } = page;

  return (
    <section id="in-this-plant" data-nav-theme="light" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <RevealHeading className="text-balance font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
            {plantBand.title}
          </RevealHeading>
          {plantBand.description ? (
            <p className="mt-4 text-[0.98rem] leading-8 text-on-surface-variant">
              {plantBand.description}
            </p>
          ) : null}
        </div>

        <ScrollRuleDraw className="mt-12" />

        <ul className="divide-y divide-outline-variant border-b border-outline-variant">
          {plantBand.items.map((item, index) => {
            const mediaFirst = index % 2 === 1;
            return (
              <li key={item.id} id={item.id} className="scroll-mt-24 py-12 md:py-16">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                  <div className={cn(!mediaFirst && "lg:order-2")}>
                    <ScrollParallax className="relative aspect-[16/10] rounded-3xl bg-[#F6F6F7]" yFrom={-4} yTo={4}>
                      <Image
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        fill
                        className={getSegmentImageFocus(item.id)}
                        sizes="(min-width: 1024px) 44vw, 100vw"
                      />
                    </ScrollParallax>
                  </div>
                  <div className={cn(!mediaFirst && "lg:order-1")}>
                    <h3 className="font-display text-[1.6rem] font-medium leading-tight tracking-[-0.022em] text-on-surface md:text-[2rem]">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-xl text-[0.98rem] leading-8 text-on-surface-variant">
                      {item.description}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
