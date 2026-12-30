import type { ProcessStringsTrack } from "@/lib/content/industry-page-types";

type ProcessStringsVisualProps = {
  tracks: readonly [ProcessStringsTrack, ProcessStringsTrack];
};

const PARTS = 46;
const SAMPLES = 140;
const W = 1000;
const H = 196;
const TOP = 20;
const BOT = 176;
const MID = (TOP + BOT) / 2;

const f = (n: number) => n.toFixed(1);

/** Monotone cubic Hermite curve matching design-library/collateral/charts.js strands(). */
function buildSpreadCurve(spread: readonly number[]) {
  const n = spread.length;
  const s = spread.slice(1).map((v, i) => v - spread[i]);
  const m = spread.map((_, i) => {
    if (i === 0) return 0;
    if (i === n - 1) return s[i - 1];
    if (s[i - 1] * s[i] <= 0) return 0;
    return (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i]);
  });

  return (x: number) => {
    const k = ((x / W - 0.125) / 0.75) * (n - 1);
    if (k <= 0) return spread[0];
    if (k >= n - 1) {
      const g = Math.min(1, k - (n - 1));
      return spread[n - 1] + m[n - 1] * (g - (g * g) / 2) * 0.7;
    }
    const i = Math.min(n - 2, Math.floor(k));
    const h = k - i;
    return (
      spread[i] * (1 + 2 * h) * (1 - h) ** 2 +
      m[i] * h * (1 - h) ** 2 +
      spread[i + 1] * h * h * (3 - 2 * h) +
      m[i + 1] * h * h * (h - 1)
    );
  };
}

function computeStrands(stageCount: number, spread: readonly number[], interventionAt?: number) {
  const wide = buildSpreadCurve(spread);
  const rows = Array.from({ length: PARTS }, (_, i) => {
    const lane = ((i + 0.5) / PARTS) * 2 - 1;
    const pace = 4.6 + ((i * 7) % 11) * 0.55;
    const ph = i * 2.399;
    return (x: number) => (lane * 0.68 + 0.32 * Math.sin((x / W) * pace + ph)) * wide(x);
  });

  const pts = rows.map((fn) =>
    Array.from({ length: SAMPLES + 1 }, (_, k) => {
      const x = (W * k) / SAMPLES;
      return [x, fn(x)] as const;
    }),
  );

  let maxAbs = 1.15;
  for (const row of pts) {
    for (const [, v] of row) {
      const a = Math.abs(v);
      if (a > maxAbs) maxAbs = a;
    }
  }

  const Y = (v: number) => MID + (v / maxAbs) * ((BOT - TOP) / 2);
  const X = (i: number) => W * (0.125 + (0.75 * i) / Math.max(1, stageCount - 1));

  const basePaths = pts.map((row) => "M" + row.map(([x, v]) => `${f(x)} ${f(Y(v))}`).join("L"));

  const outPaths: string[] = [];
  for (const row of pts) {
    let d = "";
    let on = false;
    for (let k = 0; k < row.length; k++) {
      const [x, v] = row[k];
      const out = Math.abs(v) > 1;
      const prev = row[k - 1];
      if (prev && out !== on) {
        const side = (out ? v : prev[1]) > 0 ? 1 : -1;
        const h = (side - prev[1]) / (v - prev[1]);
        const ix = prev[0] + (x - prev[0]) * h;
        d += (out ? "M" : "L") + `${f(ix)} ${f(Y(side))}`;
      }
      if (out) {
        d += ((d && on) || prev ? "L" : "M") + `${f(x)} ${f(Y(v))}`;
      }
      on = out;
    }
    if (d) outPaths.push(d);
  }

  const outsideCount = pts.filter((row) => Math.abs(row[row.length - 1][1]) > 1).length;
  const interventionX = interventionAt !== undefined ? X(interventionAt) : null;

  return { basePaths, outPaths, outsideCount, Y, X, interventionX };
}

function splitStageLabel(raw: string): { title: string; note: string } {
  const match = raw.match(/^([^(]+)\(([^)]+)\)$/);
  if (!match) return { title: raw.trim(), note: "" };
  const title = match[1].trim();
  const noteRaw = match[2].trim();
  const note = noteRaw ? noteRaw.charAt(0).toUpperCase() + noteRaw.slice(1) : "";
  return { title, note };
}

function buildSpreadValues(count: number, mode: "drift" | "caught"): number[] {
  if (mode === "drift") {
    if (count === 4) return [0.2, 0.42, 0.95, 1.92];
    if (count === 5) return [0.2, 0.34, 0.56, 0.98, 1.56];
    return Array.from({ length: count }, (_, i) => 0.2 + (i / Math.max(1, count - 1)) ** 2 * 1.38);
  }
  if (count === 4) return [0.56, 0.24, 0.2, 0.22];
  if (count === 5) return [0.24, 0.56, 0.24, 0.2, 0.22];
  return Array.from({ length: count }, (_, i) => (i === 0 ? 0.56 : 0.22));
}

function StringsPanel({
  track,
  mode,
}: {
  track: ProcessStringsTrack;
  mode: "drift" | "caught";
}) {
  const stageCount = Math.max(3, track.stages.length);
  const spread = buildSpreadValues(stageCount, mode);
  const interventionAt = mode === "caught" ? 0 : undefined;
  const { basePaths, outPaths, outsideCount, Y, X, interventionX } = computeStrands(stageCount, spread, interventionAt);
  const parsedStages = track.stages.map(splitStageLabel);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-display text-[1.15rem] font-medium tracking-[-0.02em] text-on-surface md:text-[1.25rem]">
          {track.label}
        </p>
        <p
          className={
            mode === "drift"
              ? "font-display text-[0.95rem] font-medium text-[#C2361F]"
              : "font-display text-[0.95rem] font-medium text-on-surface"
          }
        >
          {mode === "drift" ? `${outsideCount} of ${PARTS} end outside` : `All ${PARTS} end inside`}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white px-2 pt-3 pb-2 md:px-4 md:pt-4">
        <div className="mb-1 flex items-center justify-between px-1 text-[0.78rem] text-[#5C6168]">
          <span>Limits</span>
          {mode === "caught" ? (
            <span className="font-display font-medium text-on-surface">Corrected at first stage</span>
          ) : (
            <span>Spec band</span>
          )}
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`${track.label}: ${mode === "drift" ? `${outsideCount} of ${PARTS} parts drift outside limits` : `all ${PARTS} parts stay inside limits`}`}
        >
          <rect x={0} y={Y(-1)} width={W} height={Y(1) - Y(-1)} fill="#F6F6F7" />
          {parsedStages.map((s, i) => (
            <line key={s.title} x1={X(i)} y1={TOP} x2={X(i)} y2={BOT} stroke="#D6D8DC" strokeWidth={1} />
          ))}
          <line x1={0} y1={Y(-1)} x2={W} y2={Y(-1)} stroke="#0B0E11" strokeWidth={1.25} strokeDasharray="5 6" />
          <line x1={0} y1={Y(1)} x2={W} y2={Y(1)} stroke="#0B0E11" strokeWidth={1.25} strokeDasharray="5 6" />
          {basePaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#5C6168" strokeWidth={1.05} strokeOpacity={0.72} />
          ))}
          {outPaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#F75440" strokeWidth={1.55} />
          ))}
          {interventionX !== null ? (
            <g>
              <line x1={interventionX} y1={TOP - 6} x2={interventionX} y2={Y(1)} stroke="#0B0E11" strokeWidth={2.5} />
              <circle cx={interventionX} cy={MID} r={5} fill="#0B0E11" stroke="#FFFFFF" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
      </div>

      <div className="grid gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        {parsedStages.map((stage) => (
          <div key={stage.title} className="min-w-0 lg:px-3 lg:text-center">
            <p className="font-display text-[0.95rem] font-medium leading-snug text-on-surface">{stage.title}</p>
            {stage.note ? (
              <p className="mt-1 text-[0.88rem] leading-5 text-on-surface-variant">{stage.note}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Stamped design-library strings visual adapted for web:
 * 46 thin strands (one per part in a lot) crossing the process stages, comparing drift left alone
 * against early correction at the first stage. Pure SSR SVG, zero JS required.
 */
export function ProcessStringsVisual({ tracks }: ProcessStringsVisualProps) {
  const [drift, caught] = tracks;

  return (
    <figure className="mt-12 space-y-10" aria-labelledby="process-strings-caption">
      <StringsPanel track={drift} mode="drift" />
      <StringsPanel track={caught} mode="caught" />
      <figcaption id="process-strings-caption" className="text-right text-[0.85rem] text-[#5C6168]">
        One string is one part in a lot of {PARTS}. Illustrative.
      </figcaption>
    </figure>
  );
}
