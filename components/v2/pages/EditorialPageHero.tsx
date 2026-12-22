import Link from "next/link";

import { VernierRuler } from "@/components/v2/shared/VernierRuler";

type EditorialPageHeroProps = {
  index: string;
  title: string;
  description: string;
  navTheme?: "light" | "dark";
  cta?: { label: string; href: string };
};

export function EditorialPageHero({
  index,
  title,
  description,
  navTheme = "light",
  cta,
}: EditorialPageHeroProps) {
  return (
    <header data-nav-theme={navTheme} className="border-b border-outline-variant bg-white pt-24 md:pt-28">
      <VernierRuler className="px-4 pb-2 pt-2" />
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">{index}</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.03em]">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-on-surface-variant md:text-lg">{description}</p>
        {cta ? (
          <Link
            href={cta.href}
            className="v2-cta-rect mt-8 inline-flex h-12 items-center bg-primary px-6 text-sm font-semibold uppercase tracking-[0.1em] text-on-primary"
          >
            {cta.label}
          </Link>
        ) : null}
      </div>
    </header>
  );
}