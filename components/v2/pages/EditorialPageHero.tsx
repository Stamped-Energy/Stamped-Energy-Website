"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type EditorialPageHeroProps = {
  index: string;
  title: string;
  description: string;
  navTheme?: "light" | "dark";
  cta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  note?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export function EditorialPageHero({
  index,
  title,
  description,
  navTheme = "dark",
  cta,
  secondaryCta,
  note,
  imageSrc,
  imageAlt = "",
}: EditorialPageHeroProps) {
  const isLight = navTheme === "light" && !imageSrc;

  return (
    <header
      data-nav-theme={isLight ? "light" : "dark"}
      className={cn(
        "relative overflow-hidden border-b",
        isLight
          ? "border-outline-variant bg-white text-on-surface"
          : "border-white/[0.08] bg-secondary text-white",
      )}
    >
      {imageSrc ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-[0.62]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary/95 via-secondary/58 to-secondary/38" />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/88 via-secondary/46 to-transparent" />
        </div>
      ) : !isLight ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
          aria-hidden
        />
      ) : null}

      <div className="relative mx-auto max-w-[1400px] px-5 pb-20 pt-36 sm:px-6 md:pb-24 md:pt-44 lg:px-10 lg:pb-28 lg:pt-48">
        <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary">
          {index}
        </p>
        <h1
          className={cn(
            "mt-5 max-w-4xl font-display text-[clamp(2.35rem,4.9vw,4.35rem)] font-normal leading-[1.03] tracking-[-0.032em] text-balance",
            isLight ? "text-on-surface" : "text-white",
          )}
        >
          {title}
        </h1>
        <p
          className={cn(
            "mt-7 max-w-2xl text-[1.05rem] leading-8 md:text-[1.12rem]",
            isLight ? "text-on-surface-variant" : "text-white/78",
          )}
        >
          {description}
        </p>

        {(cta || secondaryCta) && (
          <div className="mt-10 flex flex-wrap items-center gap-6">
            {cta ? (
              <Link
                href={cta.href}
                className="v2-cta-rect v2-cta-wipe inline-flex h-12 items-center bg-primary px-7 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-on-primary"
              >
                {cta.label}
              </Link>
            ) : null}
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className={cn(
                  "inline-flex items-center gap-2 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-75",
                  isLight ? "text-on-surface" : "text-white/90",
                )}
              >
                <span className="border-b border-current/40 pb-0.5">{secondaryCta.label}</span>
                <span aria-hidden>→</span>
              </Link>
            ) : null}
          </div>
        )}

        {note ? (
          <p
            className={cn(
              "mt-6 max-w-xl text-sm leading-7",
              isLight ? "text-on-surface-variant" : "text-white/62",
            )}
          >
            {note}
          </p>
        ) : null}
      </div>
    </header>
  );
}
