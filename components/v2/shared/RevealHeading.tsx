"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type RevealHeadingProps = {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
  /** Plays from first paint in CSS alone. Use only for a page's opening headline. */
  immediate?: boolean;
  /** Starts each sentence on its own line from tablet up. */
  bySentence?: boolean;
  /** Word indices after which the headline starts a new line on desktop. */
  desktopBreakAfter?: number[];
};

function toPlainText(node: ReactNode): string | null {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) {
    const parts = node.map(toPlainText);
    return parts.every((p) => p !== null) ? parts.join("") : null;
  }
  return null;
}

/**
 * Masked headline that rises line by line, once.
 *
 * The server always sends readable text. A headline is only hidden by script, only while it is
 * still below the fold, and never with reduced motion.
 */
export function RevealHeading({
  children,
  as: Tag = "h2",
  className,
  id,
  immediate = false,
  bySentence = false,
  desktopBreakAfter,
}: RevealHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const text = toPlainText(children);

  useEffect(() => {
    const el = ref.current;
    if (!el || text === null || immediate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const playReveal = () => {
      let line = -1;
      let lastTop = Number.NEGATIVE_INFINITY;
      el.querySelectorAll<HTMLElement>(".rh-word").forEach((word) => {
        if (word.offsetTop > lastTop + 4) {
          line += 1;
          lastTop = word.offsetTop;
        }
        word.style.setProperty("--rh-line", String(line));
      });
      el.dataset.reveal = "in";
    };

    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      playReveal();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        playReveal();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.reveal;
    };
  }, [text, immediate]);

  return (
    <Tag ref={ref} id={id} aria-label={text ?? undefined} className={cn("rh", immediate && "rh-immediate", className)}>
      {text === null
        ? children
        : text
            .trim()
            .split(/\s+/)
            .map((word, i, words) => (
              <Fragment key={`${word}-${i}`}>
                {i > 0 ? " " : null}
                <span className="rh-word" style={immediate ? { ["--rh-i" as string]: i } : undefined}>
                  <span className="rh-inner">{word}</span>
                </span>
                {bySentence && word.endsWith(".") && i < words.length - 1 ? <br className="hidden md:block" /> : null}
                {desktopBreakAfter?.includes(i) ? <br className="hidden lg:block" /> : null}
              </Fragment>
            ))}
    </Tag>
  );
}
