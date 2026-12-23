import { AbsoluteFill, random, useCurrentFrame } from "remotion";

/** 2% film grain for footage scenes only; UI plates never get grain. Re-seeded every frame. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.02 }) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(random(`grain-${frame}`) * 1000);
  return (
    <AbsoluteFill style={{ opacity: opacity * 4, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${frame}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${frame})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Warm natural grade for footage: about +150K, contrast +5, saturation −5. */
export const FOOTAGE_GRADE = "sepia(0.06) saturate(0.95) contrast(1.05)";
