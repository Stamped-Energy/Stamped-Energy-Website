"use client";
/**
 * d3-zoom on a viewport element, writing a transform onto a child world layer. It lives in the effects layer so
 * components stay effect-free and the dependency array is reviewed in one place. The callback is held in a ref,
 * so a new closure each render does not tear the zoom behaviour down.
 */
import { zoom as d3Zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { select } from "d3-selection";
import { useEffect, useRef, type RefObject } from "react";

export interface D3ZoomOptions {
  /** Lowest and highest scale the camera allows. */
  minK: number;
  maxK: number;
  /** Called on every zoom. Also called once on mount when identityOnMount is true. */
  onTransform: (t: ZoomTransform) => void;
  /** When false, mount leaves transform alone so the host can Fit. Default true. */
  identityOnMount?: boolean;
}

export function useD3Zoom(
  viewportRef: RefObject<HTMLDivElement | null>,
  worldRef: RefObject<HTMLDivElement | null>,
  behaviorRef: RefObject<ZoomBehavior<HTMLDivElement, unknown> | null>,
  { minK, maxK, onTransform, identityOnMount = true }: D3ZoomOptions,
) {
  const onTransformRef = useRef(onTransform);
  onTransformRef.current = onTransform;

  useEffect(() => {
    const viewport = viewportRef.current;
    const world = worldRef.current;
    if (!viewport || !world) return;

    const apply = (t: ZoomTransform) => {
      world.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.k})`;
      onTransformRef.current(t);
    };

    const z = d3Zoom<HTMLDivElement, unknown>()
      .scaleExtent([minK, maxK])
      // Wheel zooms; a ctrl-drag is the browser's own page zoom and is left alone.
      .filter((event) => (event.type === "wheel" ? true : !event.ctrlKey))
      .on("zoom", (event) => apply(event.transform));

    behaviorRef.current = z;
    const sel = select(viewport);
    sel.call(z);
    if (identityOnMount) {
      sel.call(z.transform, zoomIdentity);
      apply(zoomIdentity);
    }

    return () => {
      sel.on(".zoom", null);
      behaviorRef.current = null;
    };
  }, [viewportRef, worldRef, behaviorRef, minK, maxK, identityOnMount]);
}
