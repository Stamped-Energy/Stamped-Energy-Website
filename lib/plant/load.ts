/**
 * One queue for every picture in the plant scenes. A few load at a time and the lowest rank goes first, so on a slow
 * connection what is on screen does not wait behind what comes later. Asking again with a lower rank moves a picture up.
 */
export const RANK = { small: 0, drawn: 1, glow: 2, parts: 3, machine: 4, extra: 6, moving: 7 } as const;
const AT_ONCE = 10;

type Waiting = { img: HTMLImageElement; src: string; rank: number };
const pictures = new Map<string, HTMLImageElement>();
const waiting = new Map<string, Waiting>();
let loading = 0;

/** The picture once it has arrived, null until then. The first call asks for it. */
export function load(src: string, rank: number = RANK.drawn): HTMLImageElement | null {
  let img = pictures.get(src);
  if (!img) {
    img = new Image();
    img.decoding = "async";
    pictures.set(src, img);
    waiting.set(src, { img, src, rank });
    // After this frame's other requests, so the first to start is the most wanted and not the first named.
    queueMicrotask(next);
    return null;
  }
  const queued = waiting.get(src);
  if (queued) queued.rank = Math.min(queued.rank, rank);
  return img.complete && img.naturalWidth ? img : null;
}

function next() {
  while (loading < AT_ONCE && waiting.size) {
    let first: Waiting | undefined;
    for (const w of waiting.values()) if (!first || w.rank < first.rank) first = w;
    const { img, src } = first!;
    waiting.delete(src);
    loading += 1;
    const settle = () => {
      loading -= 1;
      // A still canvas (reduced motion) repaints when its pictures arrive.
      window.dispatchEvent(new Event("plant-sprite"));
      next();
    };
    img.onload = settle;
    img.onerror = settle;
    img.src = src;
  }
}
