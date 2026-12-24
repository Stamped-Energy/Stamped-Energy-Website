/**
 * Small stand-ins. One light picture per plant and finish holds all its machines at a quarter of their size, so the plant is
 * there almost at once. Each machine turns sharp when its own picture arrives. Made by `web-sprites/small.mjs`.
 */
import type { Finish, MachineId, Plant } from "@/lib/plant/anatomy";
import { load, RANK } from "@/lib/plant/load";
import SMALL from "@/lib/plant/small.json";

const cut = new Map<string, HTMLCanvasElement>();
const keyOf = (folder: Plant["folder"], finish: Finish) => `${folder}-${finish}`;

export function preloadSmall(folder: Plant["folder"], finishes: readonly Finish[]) {
  for (const f of finishes) if (keyOf(folder, f) in SMALL) load(`/brand/v2/plant/small/${keyOf(folder, f)}.webp`, RANK.small);
}

export function smallOf(folder: Plant["folder"], id: MachineId, finish: Finish): HTMLCanvasElement | null {
  const sheet = keyOf(folder, finish);
  const key = `${sheet}-${id}`;
  const ready = cut.get(key);
  if (ready) return ready;
  const at = (SMALL as unknown as Record<string, Partial<Record<MachineId, number[]>>>)[sheet]?.[id];
  const img = at ? load(`/brand/v2/plant/small/${sheet}.webp`, RANK.small) : null;
  if (!at || !img) return null;
  const [x, y, w, h] = at;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d")!.drawImage(img, x, y, w, h, 0, 0, w, h);
  cut.set(key, c);
  return c;
}
