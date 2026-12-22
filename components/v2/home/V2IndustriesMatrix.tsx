"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { v2HomeContent } from "@/lib/content";
import { cn } from "@/lib/utils";

export function V2IndustriesMatrix() {
  const [hoverId, setHoverId] = useState<string>(v2HomeContent.industries.rows[0].id);
  const { industries } = v2HomeContent;
  const activeRow = industries.rows.find((r) => r.id === hoverId) ?? industries.rows[0];

  return (
    <section data-nav-theme="light" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">
          {industries.index}
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-on-surface md:text-4xl">
            {industries.title}
          </h2>
          <Link
            href={industries.hub.href}
            className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-primary hover:underline underline-offset-4"
          >
            {industries.hub.label} →
          </Link>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px] lg:gap-12">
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
                      "group flex items-center justify-between gap-4 px-2 py-6 transition-colors md:px-4",
                      isActive && "bg-surface-low",
                    )}
                  >
                    <span className="font-display text-xl font-medium text-on-surface md:text-2xl">
                      {row.label}
                    </span>
                    <span className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.14em] text-primary transition-transform group-hover:translate-x-1">
                      {"focus" in row && row.focus ? row.focus : "Explore →"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="relative hidden aspect-[4/5] overflow-hidden border border-outline-variant bg-surface-low lg:block">
            <Image
              key={activeRow.id}
              src={activeRow.image}
              alt={`${activeRow.label} industrial facility`}
              fill
              className="object-cover transition-opacity duration-300"
              sizes="320px"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-secondary/85 via-secondary/40 to-transparent p-4">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/85">
                {activeRow.label}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
