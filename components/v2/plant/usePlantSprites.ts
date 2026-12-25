"use client";

import { useEffect, useRef, type RefObject } from "react";

import { preloadPlant, type Finish, type MachineId, type Plant } from "@/lib/plant/anatomy";
import { preloadAssembly, preloadLayers } from "@/lib/plant/assembly";
import { RANK } from "@/lib/plant/load";
import { preloadSmall } from "@/lib/plant/small";

/** Fetches a plant's small stand-ins at once, and its sprites when its section is about two screens away. */
export function usePlantSprites(ref: RefObject<HTMLElement | null>, plant: Plant, finishes: readonly Finish[]) {
  useEffect(() => {
    if (!ref.current) return;
    preloadSmall(plant.folder, finishes);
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
export function useAssemblyPictures(ref: RefObject<HTMLElement | null>, folder: Plant["folder"], ids: readonly MachineId[], layers = false) {
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        (layers ? preloadLayers : preloadAssembly)(folder, ids, false, RANK.parts);
        io.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, folder, ids, layers]);
}

/**
 * The clock of a scene that opens the page: it starts when every picture is in, so nothing is built out of thin air.
 * If they have not come in three seconds it starts anyway, and a machine without its parts fades in whole.
 */
export function useOpeningClock(folder: Plant["folder"], ids: readonly MachineId[], dark = false) {
  const from = useRef(-1);
  return (seconds: number) => {
    if (from.current < 0 && (preloadAssembly(folder, ids, dark) || seconds > 3)) from.current = seconds;
    if (from.current < 0) return 0;
    return seconds - from.current;
  };
}
