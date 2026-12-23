"use client";

import { useEffect, useState } from "react";

export type EditorialNavTheme = "transparent-dark" | "light" | "dark" | "orange";

function parseRgb(color: string): [number, number, number, number] | null {
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
}

function classifyBackground(el: Element | null): EditorialNavTheme | null {
  let node: Element | null = el;
  while (node && node !== document.documentElement) {
    if (node instanceof HTMLElement) {
      const explicit = node.dataset.navTheme as EditorialNavTheme | undefined;
      if (explicit) return explicit;
      const bg = getComputedStyle(node).backgroundColor;
      const rgb = parseRgb(bg);
      if (rgb && rgb[3] > 0.65) {
        const [r, g, b] = rgb;
        // Detect Stamped signal orange (#F75440)
        if (r > 215 && g < 120 && b < 100) return "orange";
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance < 0.45 ? "dark" : "light";
      }
    }
    node = node.parentElement;
  }
  return null;
}

export function useEditorialNavTheme(pathname: string): EditorialNavTheme {
  const [theme, setTheme] = useState<EditorialNavTheme>("dark");

  useEffect(() => {
    let rafId = 0;

    const pickTheme = () => {
      const sampleY = 44; // Vertical center of the floating glass nav bar
      const sections = document.querySelectorAll<HTMLElement>("[data-nav-theme]");
      let bestTop = -Infinity;
      let bestTheme: EditorialNavTheme | null = null;

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= sampleY && rect.bottom >= sampleY && rect.top > bestTop) {
          bestTop = rect.top;
          bestTheme = (section.dataset.navTheme as EditorialNavTheme) ?? "light";
        }
      });

      if (bestTheme) {
        setTheme(bestTheme);
        return;
      }

      // Fallback: inspect section directly beneath the nav center via elementsFromPoint
      const header = document.querySelector("header");
      const prevPe = header ? header.style.pointerEvents : "";
      if (header) header.style.pointerEvents = "none";
      const stack = document.elementsFromPoint(window.innerWidth * 0.5, sampleY);
      if (header) header.style.pointerEvents = prevPe;

      for (const el of stack) {
        if (header && header.contains(el)) continue;
        const found = classifyBackground(el);
        if (found) {
          setTheme(found);
          return;
        }
      }

      setTheme("light");
    };

    const schedule = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(pickTheme);
    };

    // Initial double-tick so newly navigated sections are painted
    pickTheme();
    const timer = window.setTimeout(pickTheme, 120);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.clearTimeout(timer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return theme;
}
