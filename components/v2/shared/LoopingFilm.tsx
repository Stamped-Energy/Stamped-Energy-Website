"use client";

import { useEffect, useRef } from "react";

export type Film = {
  /** Wide cut, for screens from 768 px. */
  wide: string;
  /** Square cut, for phones. */
  phone: string;
};

/**
 * A short silent film laid over its own first frame. It is fetched and played only while it can be seen.
 * The still picture underneath stays for reduced motion, data saving, and until there is a frame to show.
 */
export function LoopingFilm({ film }: { film: Film }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saving || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = () => {
      v.style.opacity = "1";
    };
    v.addEventListener("timeupdate", show, { once: true });
    const seen = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        if (!v.src) v.src = window.innerWidth >= 768 ? film.wide : film.phone;
        v.play().catch(() => undefined);
      } else v.pause();
    });
    seen.observe(v);
    return () => {
      seen.disconnect();
      v.removeEventListener("timeupdate", show);
    };
  }, [film]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500"
    />
  );
}
