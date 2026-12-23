"use client";

import { useEffect, type RefObject } from "react";

import { preloadPlant, type Finish, type Plant } from "@/lib/plant/anatomy";

/** Fetches a plant's sprites when its section is about two screens away. */
export function usePlantSprites(ref: RefObject<HTMLElement | null>, plant: Plant, finishes: readonly Finish[]) {
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preloadPlant(plant, finishes);
        io.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, plant, finishes]);
}
