"use client";

import { useEffect, useState } from "react";

export type EditorialNavTheme = "transparent-dark" | "light" | "dark" | "orange";

export function useEditorialNavTheme(): EditorialNavTheme {
  const [theme, setTheme] = useState<EditorialNavTheme>("light");

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-nav-theme]");
    if (!sections.length) {
      return;
    }

    const visible = new Map<Element, boolean>();

    const pickTheme = () => {
      const viewportMid = window.innerHeight * 0.22;
      let bestTop = -Infinity;
      let bestTheme: EditorialNavTheme | null = null;

      sections.forEach((section) => {
        if (!visible.get(section)) {
          return;
        }
        const rect = section.getBoundingClientRect();
        if (rect.top <= viewportMid && rect.bottom >= viewportMid) {
          const t = (section.dataset.navTheme as EditorialNavTheme) ?? "light";
          if (rect.top > bestTop) {
            bestTop = rect.top;
            bestTheme = t;
          }
        }
      });

      if (bestTheme) {
        setTheme(bestTheme);
        return;
      }

      const first = sections[0]?.dataset.navTheme as EditorialNavTheme | undefined;
      setTheme(first ?? "light");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
        pickTheme();
      },
      { rootMargin: "-8% 0px -72% 0px", threshold: [0, 0.1, 0.25] },
    );

    sections.forEach((s) => observer.observe(s));
    const onScroll = () => pickTheme();
    window.addEventListener("scroll", onScroll, { passive: true });
    pickTheme();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return theme;
}