import Image from "next/image";
import Link from "next/link";

import { ScrollParallax } from "@/components/v2/shared/ScrollMotion";

type IndustryHeroProps = {
  breadcrumbLabel: string;
  title: string;
  lead: string;
  imageSrc: string;
  imageAlt: string;
};

/**
 * Industry page opening matched to stamped.work editorial heroes:
 * quiet breadcrumb, balanced 2-3 line H1 on the left, concise lead anchored to its baseline on
 * the right, and a sharp high-resolution industrial photograph underneath. Readable without JS.
 */
export function IndustryHero({ breadcrumbLabel, title, lead, imageSrc, imageAlt }: IndustryHeroProps) {
  return (
    <header data-nav-theme="light" className="bg-white text-[#0B0E11]">
      <div className="mx-auto max-w-[1400px] px-5 pb-9 pt-28 sm:px-6 md:pb-12 md:pt-40 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-5 font-display text-[0.95rem] text-[#5C6168]">
          <Link href="/industries" className="transition-colors hover:text-[#0B0E11]">
            Industries
          </Link>
          <span aria-hidden className="mx-2 text-[#0B0E11]/35">
            /
          </span>
          <span className="text-[#0B0E11]">{breadcrumbLabel}</span>
        </nav>

        {/* From xl the original two columns hold every headline to three lines. From lg to xl the
            headline column widens beside the lead so all five headlines stay at three lines. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,61.2vw)_minmax(0,1fr)] lg:items-end lg:gap-8 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,23rem)] xl:gap-14">
          <h1 className="max-w-[20ch] text-balance font-display text-[clamp(2.7rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em] text-[#0B0E11] lg:max-w-[61.2vw] xl:max-w-[20ch]">
            {title}
          </h1>
          <p className="max-w-[36ch] text-pretty text-[1.05rem] leading-7 text-[#5C6168] lg:pb-1.5">{lead}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pb-4 sm:px-6 md:pb-8 lg:px-10">
        <ScrollParallax
          className="relative aspect-[16/9] max-h-[640px] w-full rounded-[22px] bg-[#0B0E11] md:rounded-[28px]"
          yFrom={-4}
          yTo={4}
          scaleFrom={1.06}
          scaleTo={1.1}
        >
          <div className="relative h-full w-full">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            quality={95}
            sizes="(min-width: 1480px) 1320px, calc(100vw - 48px)"
            className="object-cover"
          />
          </div>
        </ScrollParallax>
      </div>
    </header>
  );
}
