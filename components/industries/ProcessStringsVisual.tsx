import type { ProcessStringsTrack } from "@/lib/content/industry-page-types";

type ProcessStringsVisualProps = {
  tracks: readonly [ProcessStringsTrack, ProcessStringsTrack];
};

/** Two-track causal diagram: drift propagates vs caught early. Text labels duplicate in HTML for crawlers. */
export function ProcessStringsVisual({ tracks }: ProcessStringsVisualProps) {
  const [drift, caught] = tracks;
  const stageCount = Math.max(drift.stages.length, caught.stages.length);

  return (
    <figure className="mt-10 w-full" aria-labelledby="process-strings-caption">
      <svg viewBox="0 0 720 200" className="h-auto w-full text-on-surface" role="img" aria-hidden>
        {[0, 1].map((row) => {
          const track = row === 0 ? drift : caught;
          const y = row === 0 ? 52 : 138;
          const stroke = row === 0 ? "rgba(11,14,17,0.35)" : "rgba(247,84,64,0.85)";
          return (
            <g key={track.label}>
              <text x={8} y={y - 22} className="fill-on-surface-variant text-[11px] font-display font-medium">
                {track.label}
              </text>
              <line x1={40} y1={y} x2={700} y2={y} stroke="rgba(11,14,17,0.12)" strokeWidth={1} />
              {track.stages.map((_, i) => {
                const x = 40 + (i / Math.max(1, stageCount - 1)) * 660;
                const active = row === 1 && i === 0;
                return (
                  <g key={`${row}-${i}`}>
                    <circle cx={x} cy={y} r={active ? 7 : 5} fill={active ? "#F75440" : row === 0 ? "#E5E7EB" : "#FFFFFF"} stroke={stroke} strokeWidth={1.5} />
                    {i < track.stages.length - 1 ? (
                      <line x1={x + 8} y1={y} x2={x + (660 / Math.max(1, stageCount - 1)) - 8} y2={y} stroke={stroke} strokeWidth={1.25} strokeDasharray={row === 0 ? "4 4" : "0"} />
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <figcaption id="process-strings-caption" className="sr-only">
        Process strings diagram comparing {drift.label} and {caught.label} across {stageCount} stages.
      </figcaption>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {[drift, caught].map((track) => (
          <ol key={track.label} className="space-y-2 text-[0.95rem] leading-6 text-on-surface-variant">
            <li className="font-display text-[1rem] font-medium text-on-surface">{track.label}</li>
            {track.stages.map((stage, i) => (
              <li key={stage}>
                <span className="font-mono text-[0.78rem] text-on-surface-variant">{i + 1}. </span>
                {stage}
              </li>
            ))}
          </ol>
        ))}
      </div>
    </figure>
  );
}