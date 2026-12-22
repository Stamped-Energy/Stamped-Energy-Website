"use client";

import Link from "next/link";

import { VernierRuler } from "@/components/v2/shared/VernierRuler";

type EditorialPageHeroProps = {
  index: string;
  title: string;
  description: string;
  navTheme?: "light" | "dark";
  cta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  note?: string;
};

export function EditorialPageHero({
  index,
  title,
  description,
  navTheme = "light",
  cta,
  secondaryCta,
  note,
}: EditorialPageHeroProps) {
  return (
    <header data-nav-theme={navTheme} className="border-b border-outline-variant bg-white pt-28 md:pt-32">
      <VernierRuler className="border-y border-outline-variant/70 bg-surface-low px-4 py-1.5" />
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
          {index}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-on-surface">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-on-surface-variant md:text-lg">{description}</p>
        {(cta || secondaryCta) && (
          <div className="mt-8 flex flex-wrap items-center gap-5">
            {cta ? (
              <Link
                href={cta.href}
                className="v2-cta-rect v2-cta-wipe inline-flex h-12 items-center bg-primary px-6 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-on-primary"
              >
                {cta.label}
              </Link>
            ) : null}
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:underline underline-offset-4"
              >
                {secondaryCta.label} →
              </Link>
            ) : null}
          </div>
        )}
        {note ? <p className="mt-5 max-w-xl text-sm leading-7 text-on-surface-variant">{note}</p> : null}
      </div>
    </header>
  );
}
