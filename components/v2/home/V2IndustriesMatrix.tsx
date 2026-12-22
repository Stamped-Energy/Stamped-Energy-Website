"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { v2HomeContent } from "@/lib/content";
import { cn } from "@/lib/utils";

export function V2IndustriesMatrix() {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const { industries } = v2HomeContent;
  const preview = industries.rows.find((r) => r.id === hoverId)?.image ?? industries.rows[0].image;

  return (
    <section data-nav-theme="light" className="bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">
          {industries.index}
        </p>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl font-medium tracking-[-0.03em] md:text-4xl">{industries.title}</h2>
          <Link href={industries.hub.href} className="font-mono text-xs uppercase tracking-[0.16em] text-primary">
            {industries.hub.label} →
          </Link>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_280px]">
          <ul className="divide-y divide-outline-variant border-y border-outline-variant">
            {industries.rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={row.href}
                  onMouseEnter={() => setHoverId(row.id)}
                  onFocus={() => setHoverId(row.id)}
                  className={cn(
                    "flex items-center justify-between gap-4 py-5 transition-colors",
                    hoverId === row.id && "bg-surface-low",
                  )}
                >
                  <span className="font-display text-xl font-medium md:text-2xl">{row.label}</span>
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-primary">
                    {"focus" in row && row.focus ? row.focus : "Explore →"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="relative hidden aspect-[4/5] overflow-hidden bg-surface-low lg:block">
            <Image
              src={preview}
              alt=""
              fill
              className="object-cover transition-opacity duration-300"
              sizes="280px"
            />
          </div>
        </div>
      </div>
    </section>
  );
}