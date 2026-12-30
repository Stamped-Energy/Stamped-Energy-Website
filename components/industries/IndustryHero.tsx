import Image from "next/image";
import Link from "next/link";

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
    <header data-nav-theme="light" className="bg-white text-on-surface">
      <div className="mx-auto max-w-[1400px] px-5 pb-9 pt-28 sm:px-6 md:pb-12 md:pt-40 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-5 font-display text-[0.95rem] text-on-surface-variant">
          <Link href="/industries" className="transition-colors hover:text-on-surface">
            Industries
          </Link>
          <span aria-hidden className="mx-2 text-on-surface/35">
            /
          </span>
          <span className="text-on-surface">{breadcrumbLabel}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,23rem)] lg:items-end lg:gap-14">
          <h1 className="max-w-[20ch] text-balance font-display text-[clamp(2.45rem,4.9vw,4.65rem)] font-medium leading-[0.99] tracking-[-0.045em] text-on-surface">
            {title}
          </h1>
          <p className="max-w-[34ch] text-[1.06rem] leading-7 text-on-surface-variant lg:pb-1.5">{lead}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pb-4 sm:px-6 md:pb-8 lg:px-10">
        <div className="relative aspect-[16/9] max-h-[640px] w-full overflow-hidden rounded-[22px] bg-secondary md:rounded-[28px]">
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
      </div>
    </header>
  );
}
