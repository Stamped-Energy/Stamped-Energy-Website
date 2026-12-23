"use client";
/**
 * The plant floor: Forge line SVG with compact machine plates on top.
 * Plates reuse estate `.est-plate` so the line matches Plant view. Waiting
 * work stays in the side inspector Actions card - no tags on the drawing.
 */
import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { useOnChange, useOnMount } from "@/lib/effects";
import { BottleneckHex } from "@/components/ui/Bottleneck";
import { MapSkeleton } from "@/components/ui/PageSkeleton";
import { darkSvg } from "@/lib/twin/darkSvg";
import { COVERAGE_WORD, FLOOR, MACHINES, SCOPES, type Scope } from "@/lib/twin/data";

/** Waiting work for a machine (inspector / list). Not drawn on the map. */
export interface FloorTag { machine: string; source: string; text: string; tone: "work" | "gap" | "bottleneck"; rank: number }

/** Keep forge-line SVGs across remounts (Plant ↔ Forge line). */
const forgeSvgCache = new Map<string, string>();

function normalizeForgeSvg(t: string) {
  return t.replace(/ width="\d+" height="\d+"/, ' width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
}

/** Approx compact plate size in floor units (matches estate machinePlateSize scale). */
const LABEL_W = 100;
const LABEL_H = 22;

/**
 * Plant-style collision: keep pins near machine tops; when two labels collide, try
 * alternate X offsets then push up so forging-cluster plates do not sit on each other.
 */
function layoutPins(
  pins: { id: string; x: number; y: number; selected?: boolean; w?: number; h?: number }[],
): Map<string, { x: number; y: number }> {
  const placed: { l: number; t: number; r: number; b: number }[] = [];
  const out = new Map<string, { x: number; y: number }>();
  const rows = [...pins].sort((a, b) =>
    Number(Boolean(b.selected)) - Number(Boolean(a.selected)) || a.x - b.x || a.y - b.y);
  const overlaps = (l: number, t: number, w: number, h: number) =>
    placed.find((q) => l < q.r && l + w > q.l && t < q.b && t + h > q.t);

  for (const p of rows) {
    const w = p.w ?? LABEL_W;
    const h = p.h ?? LABEL_H;
    const boxAt = (ax: number, ay: number) => ({
      l: ax - w / 2,
      t: ay - 6 - h,
      x: ax,
      y: ay,
    });
    const xOffsets = [0, 52, -52, 100, -100, 148, -148, 196, -196];
    let best = boxAt(p.x, p.y);
    for (const dx of xOffsets) {
      let ay = p.y;
      let settled = false;
      for (let guard = 0; guard < 14; guard++) {
        const spot = boxAt(p.x + dx, ay);
        if (!overlaps(spot.l, spot.t, w, h)) {
          best = spot;
          settled = true;
          break;
        }
        const hit = overlaps(spot.l, spot.t, w, h)!;
        ay = hit.t - 4;
      }
      if (settled) break;
    }
    placed.push({ l: best.l, t: best.t, r: best.l + w, b: best.t + h });
    out.set(p.id, { x: best.x, y: best.y });
  }
  return out;
}

function shortName(name: string, code: string) {
  const bare = name.replace(` ${code}`, "").replace(code, "").trim() || name;
  return bare.length > 14 ? `${bare.slice(0, 13)}…` : bare;
}

export function TwinFloor({
  scope,
  coverage,
  selected,
  tags,
  onSelect,
  showOpen = false,
}: {
  scope: Scope;
  coverage: boolean;
  selected?: string;
  tags: FloorTag[];
  onSelect: (id: string | null) => void;
  /** When true (close LOD), each machine plate offers Open to the machine page. */
  showOpen?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [rawSvg, setRawSvg] = useState<string>("");
  const [drawing, setDrawing] = useState<"loading" | "ready" | "missing">("loading");
  const [theme, setTheme] = useState("light");
  const svg = theme === "dark" && rawSvg ? darkSvg(rawSvg) : rawSvg;
  // Always the whole-line SVG (and coverage layer). Department scope fades out-of-scope groups
  // instead of swapping clipped forging/heat files that put machines outside the viewBox.
  const file = `/twin/forge-line${coverage ? "-coverage" : ""}.svg`;
  useOnChange(() => {
    let live = true;
    const hit = forgeSvgCache.get(file);
    if (hit) {
      setRawSvg(hit);
      setDrawing("ready");
      return () => { live = false; };
    }
    setDrawing("loading");
    setRawSvg("");
    fetch(file)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => {
        const body = normalizeForgeSvg(t);
        forgeSvgCache.set(file, body);
        if (!live) return;
        setRawSvg(body);
        setDrawing("ready");
      })
      .catch(() => {
        if (!live) return;
        setRawSvg("");
        setDrawing("missing");
      });
    return () => { live = false; };
  }, [file]);

  // Department fade on the inlined SVG groups. Selection is plate-only (plant style) - no SVG outline.
  useOnChange(() => {
    const host = stage.current;
    if (!host || drawing !== "ready") return;
    const root = host.querySelector(".twin-floor-svg");
    if (!root) return;
    root.querySelectorAll("[data-gid].is-sel").forEach((el) => el.classList.remove("is-sel"));
    const want = scope === "line" ? null : scope;
    root.querySelectorAll("[data-dept]").forEach((el) => {
      const dept = el.getAttribute("data-dept") ?? "";
      const inScope = !want || dept.includes(want) || dept.includes(`/${want}`);
      el.classList.toggle("is-dim", Boolean(want && !inScope));
    });
  }, [scope, drawing, svg]);

  useOnMount(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.getAttribute("data-theme") || "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { mo.disconnect(); };
  });

  const depts = SCOPES.find((s) => s.id === scope)?.depts ?? [];
  const anchors = FLOOR.anchors.line;
  const shown = MACHINES.filter((m) => !m.buffer && depts.includes(m.dept) && m.onForgeLine !== false && anchors[m.id]);
  const whole = scope === "line";

  const bottleneckIds = new Set(
    tags.filter((t) => t.tone === "bottleneck").map((t) => t.machine),
  );

  const click = (e: MouseEvent<HTMLDivElement>) => {
    const g = (e.target as Element).closest?.("[data-gid]");
    if (!g) { onSelect(null); return; }
    const id = g.getAttribute("data-gid")?.split(".")[1];
    if (id && shown.some((m) => m.id === id)) onSelect(selected === id ? null : id);
  };

  if (drawing === "missing") {
    return (
      <div className="twin-floor twin-floor-empty" data-testid="twin-floor" data-drawing="missing">
        <p className="twin-floor-empty-title">Forge line drawing missing</p>
        <p className="twin-floor-empty-body">
          The SVG kit did not load. Check <span className="mono">/twin/forge-line.svg</span> or open Browse machines.
        </p>
        <p className="twin-floor-empty-actions">
          <Link className="btn btn-sm btn-ink" href="/twin/machines">Browse machines</Link>
        </p>
      </div>
    );
  }

  const pins = shown.flatMap((m) => {
    const a = anchors[m.id];
    if (!a) return [];
    return [{
      id: m.id,
      x: a.top[0],
      y: a.top[1],
      selected: selected === m.id,
      w: LABEL_W,
      h: LABEL_H,
    }];
  });
  const spots = layoutPins(pins);

  if (drawing === "loading") {
    return (
      <div className="twin-floor" data-scope={scope} data-testid="twin-floor" ref={wrap} data-drawing="loading">
        <div className="twin-floor-stage twin-floor-stage-skel" style={{ aspectRatio: `${FLOOR.w} / ${FLOOR.h}` }}>
          <MapSkeleton label="Loading forge line" />
        </div>
      </div>
    );
  }

  return (
    <div className="twin-floor" data-scope={scope} data-testid="twin-floor" ref={wrap} data-drawing={drawing}>
      <div ref={stage} className="twin-floor-stage" style={{ aspectRatio: `${FLOOR.w} / ${FLOOR.h}` }} onClick={click}>
        <div className="twin-floor-svg" role="img" aria-label="Forge line floor" dangerouslySetInnerHTML={{ __html: svg }} />
        <div className="est-plates twin-floor-plates">
          {shown.map((m) => {
            const spot = spots.get(m.id);
            if (!spot) return null;
            const x = (spot.x / FLOOR.w) * 100;
            const y = (spot.y / FLOOR.h) * 100;
            const isSel = selected === m.id;
            const isBn = bottleneckIds.has(m.id) || m.id === "fp1";
            const cov = coverage && m.coverage !== "modelled";
            const covWord = COVERAGE_WORD[m.coverage];
            return (
              <div
                key={m.id}
                className="twin-floor-pin"
                data-mid={m.id}
                data-open={showOpen || undefined}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <button
                  type="button"
                  className={`est-plate is-above is-compact${isSel ? " is-sel" : ""}${isBn ? " is-pin" : ""}`}
                  aria-pressed={isSel}
                  onClick={(e) => { e.stopPropagation(); onSelect(isSel ? null : m.id); }}
                  aria-label={m.name}
                >
                  <span className="est-plate-name">
                    {isBn ? <BottleneckHex size={10} /> : null}
                    <span className="est-mach-code">{m.code}</span>
                    {shortName(m.name, m.code)}
                  </span>
                  {!whole && cov ? (
                    <span className="est-plate-sub" data-cov={covWord}>{covWord}</span>
                  ) : null}
                </button>
                {showOpen ? (
                  <Link
                    className="twin-mlabel-open btn btn-sm btn-ink"
                    href={`/twin/machines/${m.id}`}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Open ${m.name}`}
                    data-testid={`twin-open-${m.id}`}
                  >
                    Open
                  </Link>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
