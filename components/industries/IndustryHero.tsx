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
 * quiet breadcrumb, balanced 2-3 line H1 on the left, concise lead set under the headline, anchored to the right, and a sharp high-resolution industrial photograph underneath. Readable without JS.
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

        {/* From lg the lead sits under the headline, right-aligned, so the H1 can use a wider
            measure (about 75vw, capped at 1080px). That measure lets a three-line headline stay
            three lines at the shared 100.8px size instead of wrapping to four beside the lead. */}
        <div className="grid gap-6 lg:gap-8">
          <h1 className="max-lg:max-w-[20ch] text-balance font-display text-[clamp(2.7rem,7vw,6.6rem)] font-medium leading-[0.97] tracking-[-0.048em] text-[#0B0E11] lg:max-w-[min(75vw,1080px)]">
            {title}
          </h1>
          <p className="max-w-[36ch] text-[1.05rem] leading-7 text-[#5C6168] lg:ml-auto lg:max-w-[52ch] lg:text-right">{lead}</p>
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
