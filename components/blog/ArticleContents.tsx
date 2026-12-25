"use client";

import { useEffect, useState } from "react";

import type { ArticleHeading } from "@/lib/rich-content/headings";

/** The article's sections, with the one being read marked. */
export function ArticleContents({ headings }: { headings: readonly ArticleHeading[] }) {
  const [current, setCurrent] = useState(headings[0]?.id);

  useEffect(() => {
    const read = () => {
      let on = headings[0]?.id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) on = h.id;
      }
      setCurrent(on);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [headings]);

  if (headings.length < 3) return null;
  return (
    <nav aria-label="In this note">
      <ul className="border-l border-outline-variant">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={current === h.id ? "true" : undefined}
              className="-ml-px block border-l-2 border-transparent py-2 pl-5 text-[0.95rem] leading-6 text-on-surface-variant transition-colors hover:text-on-surface aria-[current]:border-primary aria-[current]:font-medium aria-[current]:text-on-surface"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
