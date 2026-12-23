export const FRAME_WIDTH = 1920;
export const FRAME_HEIGHT = 1080;

export interface TextAvoidRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const FRAME_SAFE_MARGIN = 96;

export interface ChipBBox {
  x: number;
  y: number;
  halfW: number;
  halfH: number;
}

export const clampToSafeArea = (
  x: number,
  y: number,
  halfW: number,
  halfH: number,
  frameW = FRAME_WIDTH,
  frameH = FRAME_HEIGHT,
  margin = FRAME_SAFE_MARGIN,
) => ({
  x: Math.min(frameW - margin - halfW, Math.max(margin + halfW, x)),
  y: Math.min(frameH - margin - halfH, Math.max(margin + halfH, y)),
});

export const resolveChipPosition = (
  x: number,
  y: number,
  rects: TextAvoidRect[],
  clearance: number,
  halfW: number,
  halfH: number,
): { x: number; y: number } => {
  let px = x;
  let py = y;
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    for (const r of rects) {
      const left = r.x - clearance - halfW;
      const right = r.x + r.width + clearance + halfW;
      const top = r.y - clearance - halfH;
      const bottom = r.y + r.height + clearance + halfH;
      const inside = px >= left && px <= right && py >= top && py <= bottom;
      if (!inside) continue;
      const toLeft = px - left;
      const toRight = right - px;
      const toTop = py - top;
      const toBottom = bottom - py;
      const min = Math.min(toLeft, toRight, toTop, toBottom);
      if (min === toLeft) px = left;
      else if (min === toRight) px = right;
      else if (min === toTop) py = top;
      else py = bottom;
      moved = true;
    }
    if (!moved) break;
  }
  return clampToSafeArea(px, py, halfW, halfH);
};

export const chipBboxInsideSafeArea = (
  b: ChipBBox,
  frameW = FRAME_WIDTH,
  frameH = FRAME_HEIGHT,
  margin = FRAME_SAFE_MARGIN,
) => {
  const left = b.x - b.halfW;
  const right = b.x + b.halfW;
  const top = b.y - b.halfH;
  const bottom = b.y + b.halfH;
  return left >= margin && right <= frameW - margin && top >= margin && bottom <= frameH - margin;
};

export const assertChipsInSafeArea = (boxes: ChipBBox[], label: string) => {
  const bad = boxes.filter((b) => !chipBboxInsideSafeArea(b));
  if (bad.length) {
    throw new Error(`${label}: ${bad.length} chip bbox(es) outside safe area (margin ${FRAME_SAFE_MARGIN}px)`);
  }
};

export interface ChipLayoutOpts {
  centreX: number;
  centreY: number;
  radius?: number;
  avoidRects?: TextAvoidRect[];
  clearance?: number;
  settleInlineFrame?: number;
  inlineRowY?: number;
  inlinePitch?: number;
  halfW: number;
  halfH: number;
}

export const computeChipPosition = (frame: number, i: number, chipCount: number, opts: ChipLayoutOpts) => {
  const {
    centreX,
    centreY,
    radius = 320,
    avoidRects = [],
    clearance = 32,
    settleInlineFrame = Number.POSITIVE_INFINITY,
    inlineRowY = centreY,
    inlinePitch = 200,
    halfW,
    halfH,
  } = opts;
  const rowStartX = centreX - ((chipCount - 1) * inlinePitch) / 2;
  const useInline = frame >= settleInlineFrame;
  const blend = Math.min(1, Math.max(0, (frame - (settleInlineFrame - 14)) / 14));
  const angle = (frame / 90 + (i * Math.PI * 2) / chipCount) % (Math.PI * 2);
  const orbitX = centreX + Math.cos(angle) * radius;
  const orbitY = centreY + Math.sin(angle) * radius * 0.45;
  const targetX = useInline ? rowStartX + i * inlinePitch : orbitX;
  const targetY = useInline ? inlineRowY : orbitY;
  const preBlendX = orbitX + (targetX - orbitX) * (useInline ? 1 : blend);
  const preBlendY = orbitY + (targetY - orbitY) * (useInline ? 1 : blend);
  if (avoidRects.length > 0 && blend < 1) {
    return resolveChipPosition(preBlendX, preBlendY, avoidRects, clearance, halfW, halfH);
  }
  return clampToSafeArea(preBlendX, preBlendY, halfW, halfH);
};