"use client";

import Image from "next/image";
import { useState } from "react";

import { v2HomeContent } from "@/lib/content";
import { cn } from "@/lib/utils";

const { anatomy } = v2HomeContent;

export function V2AnatomyStage() {
  const [activeId, setActiveId] = useState<string>(anatomy.plates[0].id);
  const active = anatomy.plates.find((p) => p.id === activeId) ?? anatomy.plates[0];

  return (
    <section data-nav-theme="light" className="bg-surface-low py-20 md:py-28">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-on-surface-variant">
              {anatomy.index}
            </p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-[1.08] tracking-[-0.03em] md:text-4xl">
              {anatomy.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-on-surface-variant md:text-base">{anatomy.body}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {anatomy.plates.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  className={cn(
                    "v2-cta-rect border px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.12em]",
                    p.id === activeId
                      ? "border-on-surface bg-on-surface text-white"
                      : "border-outline-variant bg-white text-on-surface-variant",
                  )}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          <div className="v2-plate-bracket bg-white p-6 md:p-10">
            <div className="flex items-start justify-between gap-4 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-on-surface-variant">
              <span>{active.plate}</span>
              <span>{active.machine}</span>
            </div>
            <div className="relative mt-6 aspect-[4/3] w-full">
              <Image
                key={active.id}
                src={active.src}
                alt={`${active.title} isometric anatomy plate`}
                fill
                className="object-contain transition-opacity duration-500"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
            <p className="mt-4 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-primary">
              ■ {active.callout}
            </p>
            <div className="mt-6 flex flex-col gap-1 border-t border-outline-variant pt-6 sm:flex-row sm:items-end sm:justify-between">
              <p className="font-display text-lg font-medium">{active.title}</p>
              <p className="text-sm text-on-surface-variant">{active.caption}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}