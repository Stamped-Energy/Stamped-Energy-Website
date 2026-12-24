"use client";

import { useEffect, useRef, type RefObject } from "react";

import { preloadPlant, type Finish, type MachineId, type Plant } from "@/lib/plant/anatomy";
import { preloadAssembly } from "@/lib/plant/assembly";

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

/** The same for the pictures of machines being put together. `ids` must keep its identity between renders. */
export function useAssemblyPictures(ref: RefObject<HTMLElement | null>, ids: readonly MachineId[]) {
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preloadAssembly(ids);
        io.disconnect();
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, ids]);
}

/**
 * The clock of a scene that opens the page: it starts when every picture is in, so nothing is built out of thin air.
 * If they have not come in eight seconds, the scene is shown finished.
 */
export function useOpeningClock(ids: readonly MachineId[], dark = false) {
  const from = useRef(-1);
  return (seconds: number) => {
    if (from.current < 0 && preloadAssembly(ids, dark)) from.current = seconds;
    if (from.current < 0) return seconds > 8 ? 99 : 0;
    return seconds - from.current;
  };
}
