"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { ScrollDriftCard, ScrollParallax } from "@/components/v2/shared/ScrollMotion";
import { v2HomeContent } from "@/lib/content";
import { cn } from "@/lib/utils";

export function V2IndustriesMatrix() {
  const [hoverId, setHoverId] = useState<string>(v2HomeContent.industries.rows[0].id);
  const { industries } = v2HomeContent;
  const activeRow = industries.rows.find((r) => r.id === hoverId) ?? industries.rows[0];

  return (
    <section data-nav-theme="light" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <ScrollDriftCard yFrom={20} yTo={0}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-balance font-display text-[clamp(2rem,3.4vw,3rem)] font-medium tracking-[-0.03em] text-on-surface">
              {industries.title}
            </h2>
            <Link
              href={industries.hub.href}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
            >
              {industries.hub.label}
              <span aria-hidden>→</span>
            </Link>
          </div>
          <p className="mt-6 max-w-3xl text-balance text-[1.02rem] leading-8 text-on-surface-variant">
            {industries.framing}
          </p>
        </ScrollDriftCard>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
          <ul className="divide-y divide-outline-variant border-y border-outline-variant">
            {industries.rows.map((row) => {
              const isActive = hoverId === row.id;
              return (
                <li key={row.id}>
                  <Link
                    href={row.href}
                    onMouseEnter={() => setHoverId(row.id)}
                    onFocus={() => setHoverId(row.id)}
                    className={cn(
                      "group my-1 flex items-center justify-between gap-4 rounded-2xl px-4 py-6 transition-all duration-200 md:px-5 md:py-7",
                      isActive ? "bg-[#F6F6F8]" : "hover:bg-[#F6F6F8]/65",
                    )}
                  >
                    <span className="font-display text-[1.45rem] font-medium tracking-[-0.02em] text-on-surface md:text-[1.7rem]">
                      {row.label}
                    </span>
                    <span className="font-mono text-[0.64rem] font-medium uppercase tracking-[0.14em] text-primary transition-transform duration-200 group-hover:translate-x-1">
                      {"focus" in row && row.focus ? row.focus : "Explore"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-3xl bg-[#F6F6F8] lg:block">
            <ScrollParallax yFrom={-6} yTo={6} scaleFrom={1.06} scaleTo={1.14} className="absolute inset-0">
              <Image
                key={activeRow.id}
                src={activeRow.image}
                alt={`${activeRow.label} industrial facility`}
                fill
                className="object-cover transition-all duration-500"
                sizes="360px"
              />
            </ScrollParallax>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-secondary/80 via-secondary/20 to-transparent p-5">
              <span className="inline-flex rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-white backdrop-blur-md">
                {activeRow.label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
