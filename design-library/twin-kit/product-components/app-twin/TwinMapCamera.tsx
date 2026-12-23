"use client";
/**
 * Plant Twin map camera: d3-zoom on a viewport, transform on a world layer.
 * Fit frames the world content in the viewport (with padding), not identity at the origin.
 */
import { zoomIdentity, type ZoomBehavior, type ZoomTransform } from "d3-zoom";
import { select } from "d3-selection";
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { scheduleTimeout, useOnChange } from "@/lib/effects";
import { useD3Zoom } from "@/lib/effects/useD3Zoom";

export type TwinMapCameraHandle = {
  fit: () => void;
  zoomBy: (factor: number) => void;
  scale: () => number;
};

type Props = {
  children: ReactNode;
  className?: string;
  minK?: number;
  maxK?: number;
  onScale?: (k: number) => void;
  /** Accessible name for the viewport */
  label?: string;
  /** When this changes, re-fit the camera (e.g. entering the line). */
  fitKey?: string;
  /** When true, Zoom/Fit live in the shared map bar instead of inside this camera. */
  hideTools?: boolean;
};

function fitTransform(viewport: HTMLElement, world: HTMLElement): ZoomTransform {
  const vw = viewport.clientWidth || 1;
  const vh = viewport.clientHeight || 1;
  const ww = Math.max(world.scrollWidth, world.offsetWidth, 1);
  const wh = Math.max(world.scrollHeight, world.offsetHeight, 1);
  const pad = 0.92;
  const k = Math.min(vw / ww, vh / wh) * pad;
  const x = (vw - ww * k) / 2;
  const y = (vh - wh * k) / 2;
  return zoomIdentity.translate(x, y).scale(k);
}

export const TwinMapCamera = forwardRef<TwinMapCameraHandle, Props>(function TwinMapCamera(
  { children, className, minK = 0.35, maxK = 6, onScale, label = "Plant Twin map", fitKey, hideTools },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<ZoomBehavior<HTMLDivElement, unknown> | null>(null);
  const onScaleRef = useRef(onScale);
  onScaleRef.current = onScale;
  const [k, setK] = useState(1);
  const fittedK = useRef(1);

  const applyFit = () => {
    const viewport = viewportRef.current;
    const world = worldRef.current;
    const z = zoomRef.current;
    if (!viewport || !world || !z) return;
    const t = fitTransform(viewport, world);
    fittedK.current = t.k || 1;
    select(viewport).call(z.transform, t);
  };

  useD3Zoom(viewportRef, worldRef, zoomRef, {
    minK,
    maxK,
    identityOnMount: false,
    onTransform: (t) => {
      setK(t.k);
      onScaleRef.current?.(t.k);
    },
  });

  useOnChange(() => {
    // Wait for layout/SVG to size the world, then Fit again after images settle.
    const cancel0 = scheduleTimeout(() => applyFit(), 0);
    const cancel1 = scheduleTimeout(() => applyFit(), 32);
    const cancel2 = scheduleTimeout(() => applyFit(), 120);
    return () => {
      cancel0();
      cancel1();
      cancel2();
    };
  }, [fitKey]);

  const run = (fn: (z: ZoomBehavior<HTMLDivElement, unknown>, el: HTMLDivElement) => void) => {
    const viewport = viewportRef.current;
    const z = zoomRef.current;
    if (!viewport || !z) return;
    fn(z, viewport);
  };

  useImperativeHandle(ref, () => ({
    fit: () => applyFit(),
    zoomBy: (factor: number) => run((z, el) => select(el).call(z.scaleBy, factor)),
    scale: () => k,
  }), [k]);

  const pct = fittedK.current > 0 ? Math.round((k / fittedK.current) * 100) : Math.round(k * 100);

  return (
    <div className={`twin-map-cam${className ? ` ${className}` : ""}`}>
      {hideTools ? null : (
        <div className="twin-map-cam-tools" role="toolbar" aria-label="Map zoom">
          <button type="button" className="btn btn-sm" onClick={() => run((z, el) => select(el).call(z.scaleBy, 1 / 1.35))}>
            Zoom out
          </button>
          <button type="button" className="btn btn-sm" onClick={() => run((z, el) => select(el).call(z.scaleBy, 1.35))}>
            Zoom in
          </button>
          <button type="button" className="btn btn-sm" onClick={() => applyFit()}>
            Fit
          </button>
          <span className="twin-map-cam-k" aria-live="polite">{pct}%</span>
        </div>
      )}
      <div
        ref={viewportRef}
        className="twin-map-cam-view"
        role="region"
        aria-label={label}
        data-testid="twin-map-camera"
        data-scale={k.toFixed(2)}
      >
        <div ref={worldRef} className="twin-map-cam-world">
          {children}
        </div>
      </div>
    </div>
  );
});
