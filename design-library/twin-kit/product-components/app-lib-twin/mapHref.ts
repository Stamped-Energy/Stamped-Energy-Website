/**
 * Twin map deep links open the machine's line (not the plant estate).
 * Bare `/twin?sel=fp1` would land on the estate without a path - so every "show on map" link
 * uses this helper with the owning line path.
 */
import { linePathForMachine } from "@/lib/twin/mapLines";

export const FORGE_LINE_PATH = "northfield/forge-shop/forge-line";

export function twinMapHref(opts: {
  path?: string | null;
  sel?: string | null;
  scope?: string | null;
  mode?: string | null;
  ask?: string | null;
} = {}): string {
  const p = new URLSearchParams();
  const path = opts.path ?? (opts.sel ? (linePathForMachine(opts.sel) ?? FORGE_LINE_PATH) : null);
  if (path) p.set("path", path);
  if (opts.sel) p.set("sel", opts.sel);
  if (opts.scope && opts.scope !== "line") p.set("scope", opts.scope);
  if (opts.mode && opts.mode !== "plant") p.set("mode", opts.mode);
  if (opts.ask) p.set("ask", opts.ask);
  const s = p.toString();
  return s ? `/twin?${s}` : "/twin";
}
