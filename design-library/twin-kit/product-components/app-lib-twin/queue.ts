/**
 * The one Needs a person queue for the product-shape prototype: Forge line only, on the 6 Dec clock. Every
 * decision is an approval (live actions and twin change packages alike), so nothing here writes directly.
 */
import type { Ways } from "@/lib/package";
import { TWIN_WORK, type TwinWork } from "./data";

export type QueueItem = TwinWork;
export type QueueSource = "improve" | "plan";

const extra = new Map<QueueSource, QueueItem[]>();

/**
 * Replace the items one area contributes to the one Needs a person queue.
 * Improve and Plan should call this (see docs/product-shape/QUEUE-API.md) so the rail, menu bar and list stay in sync.
 */
export function setQueueSource(source: QueueSource, items: readonly QueueItem[]): void {
  extra.set(source, items.map((item) => ({ ...item })));
}

export function clearQueueSource(source: QueueSource): void {
  extra.delete(source);
}

export function plantQueue(ways: Ways): QueueItem[] {
  const rank = (w: QueueItem) => (w.kind === "decision" ? 0 : 1);
  const all = [...TWIN_WORK, ...[...extra.values()].flat()];
  return all.filter((w) => (w.way === "twin" ? ways.twin : ways.live)).sort((a, b) => rank(a) - rank(b) || (a.expiry ?? "z").localeCompare(b.expiry ?? "z"));
}

/** "Due 14:00 IST" from an ISO time on 6 Dec, or the day for later ones. */
export function dueLabel(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const day = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  return day === "6 Dec" ? `Due ${time} IST` : `Due ${day}, ${time} IST`;
}
