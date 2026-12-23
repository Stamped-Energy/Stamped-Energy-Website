"use client";

import { useEffect, type RefObject } from "react";

import { preloadScene, type SceneFinish, type SceneId } from "@/lib/plant/scene";

const NONE: Record<string, SceneFinish> = {};

/** Fetches a scene's pictures when its section is about two screens away. */
export function useScenePictures(ref: RefObject<HTMLElement | null>, scene: SceneId, finish: SceneFinish = "ink", finishFor = NONE) {
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preloadScene(scene, finish, finishFor);
        io.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, scene, finish, finishFor]);
}
