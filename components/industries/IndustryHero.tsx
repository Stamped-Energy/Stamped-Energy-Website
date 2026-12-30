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
 * quiet breadcrumb, balanced 2-3 line H1 on the left, lead paragraph anchored to its baseline on
 * the right, and a full-width rounded industrial photograph underneath. Readable without JS.
 */
export function IndustryHero({ breadcrumbLabel, title, lead, imageSrc, imageAlt }: IndustryHeroProps) {
  return (
    <header data-nav-theme="light" className="bg-white text-on-surface">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-6 md:pb-14 md:pt-40 lg:px-10">
        <nav aria-label="Breadcrumb" className="mb-5 font-display text-[0.95rem] text-on-surface-variant">
          <Link href="/industries" className="transition-colors hover:text-on-surface">
            Industries
          </Link>
          <span aria-hidden className="mx-2 text-on-surface/35">
            /
          </span>
          <span className="text-on-surface">{breadcrumbLabel}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,25rem)] lg:items-end lg:gap-14">
          <h1 className="max-w-[20ch] text-balance font-display text-[clamp(2.4rem,4.9vw,4.65rem)] font-medium leading-[0.99] tracking-[-0.045em] text-on-surface">
            {title}
          </h1>
          <p className="max-w-[38ch] text-[1.05rem] leading-7 text-on-surface-variant lg:pb-1.5">{lead}</p>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pb-6 sm:px-6 md:pb-10 lg:px-10">
        <div className="relative aspect-[16/9] max-h-[600px] w-full overflow-hidden rounded-[22px] bg-secondary md:rounded-[28px]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1400px"
            className="object-cover"
          />
        </div>
      </div>
    </header>
  );
}
