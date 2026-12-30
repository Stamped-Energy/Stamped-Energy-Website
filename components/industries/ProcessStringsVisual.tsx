import { IndustryScrollScene } from "@/components/industries/IndustryScrollScene";
import type { ProcessStringsTrack } from "@/lib/content/industry-page-types";

type ProcessStringsVisualProps = {
  tracks: readonly [ProcessStringsTrack, ProcessStringsTrack];
  stringUnit?: string;
};

const PARTS = 46;
const SAMPLES = 140;
const W = 1000;
const H = 204;
const TOP = 26;
const BOT = 180;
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
    const offset = ((i * 19) % 23) * 0.27;
    const points: [number, number][] = [];
    for (let j = 0; j <= SAMPLES; j++) {
      const x = (j / SAMPLES) * W;
      const w = wide(x);
      const wave = 0.055 * Math.sin(pace * (x / W) + offset) * (0.4 + 0.6 * w);
      points.push([x, lane * w + wave]);
    }
    const outside = Math.abs(points[SAMPLES][1]) > 1;
    return { points, outside };
  });

  const maxY = Math.max(1.22, ...rows.flatMap((r) => r.points.map((p) => Math.abs(p[1]))));
  const Y = (v: number) => MID - (v / maxY) * ((BOT - TOP) / 2);
  const X = (stageIdx: number) => W * (0.125 + (0.75 * stageIdx) / Math.max(1, stageCount - 1));

  const toPath = (points: [number, number][]) =>
    "M" + points.map(([x, v]) => `${f(x)} ${f(Y(v))}`).join("L");

  const basePaths = rows.filter((r) => !r.outside).map((r) => toPath(r.points));
  const outPaths = rows.filter((r) => r.outside).map((r) => toPath(r.points));
  const outsideCount = outPaths.length;
  const interventionX =
    interventionAt !== undefined ? W * (0.125 + (0.75 * interventionAt) / Math.max(1, stageCount - 1)) : null;

  return { basePaths, outPaths, outsideCount, Y, X, interventionX };
}

function splitStageLabel(raw: string): { title: string; note: string } {
  const match = /^([^(]+)\(([^)]+)\)$/.exec(raw.trim());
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
  order,
}: {
  track: ProcessStringsTrack;
  mode: "drift" | "caught";
  order: "a" | "b";
}) {
  const stageCount = Math.max(3, track.stages.length);
  const spread = buildSpreadValues(stageCount, mode);
  const interventionAt = mode === "caught" ? 0 : undefined;
  const { basePaths, outPaths, outsideCount, Y, X, interventionX } = computeStrands(stageCount, spread, interventionAt);
  const parsedStages = track.stages.map(splitStageLabel);

  return (
    <div className="border-t border-[#E6E8EB] pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="font-display text-[1.2rem] font-medium tracking-[-0.025em] text-[#0B0E11] md:text-[1.35rem]">
          {track.label}
        </p>
        <p
          className={
            mode === "drift"
              ? "text-[0.95rem] font-medium text-[#C2361F]"
              : "text-[0.95rem] font-medium text-[#0B0E11]"
          }
        >
          {mode === "drift" ? (
            <>
              <span className="font-mono tabular-nums">{outsideCount}</span> of{" "}
              <span className="font-mono tabular-nums">{PARTS}</span> end outside limits
            </>
          ) : (
            <>
              All <span className="font-mono tabular-nums">{PARTS}</span> stay inside limits
            </>
          )}
        </p>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[0.82rem] text-[#5C6168]">
          <span>Signed spec band</span>
          {mode === "caught" ? (
            <span className="font-medium text-[#0B0E11]">Corrected at first stage</span>
          ) : (
            <span>Drift compounds downstream</span>
          )}
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`${track.label}: ${mode === "drift" ? `${outsideCount} of ${PARTS} parts drift outside limits` : `all ${PARTS} parts stay inside limits`}`}
        >
          {/* Spec band subtle plate */}
          <rect x={0} y={Y(1)} width={W} height={Y(-1) - Y(1)} fill="#F5F5F6" />

          {/* Top & bottom frame hairlines */}
          <line x1={0} y1={TOP - 8} x2={W} y2={TOP - 8} stroke="#E6E8EB" strokeWidth={0.75} />
          <line x1={0} y1={BOT + 8} x2={W} y2={BOT + 8} stroke="#E6E8EB" strokeWidth={0.75} />

          {/* Stage vertical hairlines + precision top/bottom instrument ticks */}
          {parsedStages.map((s, i) => (
            <g key={s.title}>
              <line x1={X(i)} y1={TOP - 8} x2={X(i)} y2={BOT + 8} stroke="#D6D8DC" strokeWidth={0.85} />
              <line x1={X(i)} y1={TOP - 13} x2={X(i)} y2={TOP - 8} stroke="#0B0E11" strokeWidth={1.1} />
              <line x1={X(i)} y1={BOT + 8} x2={X(i)} y2={BOT + 13} stroke="#0B0E11" strokeWidth={1.1} />
            </g>
          ))}

          {/* Upper and lower spec limit dashed rules */}
          <line x1={0} y1={Y(-1)} x2={W} y2={Y(-1)} stroke="#0B0E11" strokeWidth={1.15} strokeDasharray="4 5" />
          <line x1={0} y1={Y(1)} x2={W} y2={Y(1)} stroke="#0B0E11" strokeWidth={1.15} strokeDasharray="4 5" />

          <g className={`istr-draw istr-${order}`}>
          {/* In-spec strands */}
          {basePaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#5C6168" strokeWidth={1.0} strokeOpacity={0.68} />
          ))}

          {/* Out-of-spec strands (single orange focal mark) */}
          {outPaths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#F75440" strokeWidth={1.55} />
          ))}

          </g>

          {/* Early correction marker */}
          {interventionX !== null ? (
            <g className="istr-mark">
              <line x1={interventionX} y1={TOP - 8} x2={interventionX} y2={BOT + 8} stroke="#0B0E11" strokeWidth={2} />
              <circle cx={interventionX} cy={MID} r={5} fill="#0B0E11" stroke="#FFFFFF" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
      </div>

      <div className="mt-3.5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
        {parsedStages.map((stage) => (
          <div key={stage.title} className="min-w-0 lg:px-3 lg:text-center">
            <p className="font-display text-[0.95rem] font-medium leading-snug text-[#0B0E11]">{stage.title}</p>
            {stage.note ? (
              <p className="mt-1 text-[0.86rem] leading-5 text-[#5C6168]">{stage.note}</p>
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
export function ProcessStringsVisual({ tracks, stringUnit = "part" }: ProcessStringsVisualProps) {
  const [drift, caught] = tracks;

  return (
    <IndustryScrollScene className="mt-12" start="top 88%" end="bottom 55%">
    <figure className="space-y-10 border-b border-[#E6E8EB] pb-8" aria-labelledby="process-strings-caption">
      <StringsPanel track={drift} mode="drift" order="a" />
      <StringsPanel track={caught} mode="caught" order="b" />
      <figcaption id="process-strings-caption" className="text-left text-[0.9rem] text-[#5C6168] sm:text-right">
        One string is one {stringUnit} in a lot of <span className="font-mono tabular-nums">{PARTS}</span>. Illustrative.
      </figcaption>
    </figure>
    </IndustryScrollScene>
  );
}
