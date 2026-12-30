import type { IndustryRecordRow } from "@/lib/content/industry-page-types";

const INK = "#0B0E11";
const HOT = "#F75440";
const MUTED = "#5C6168";
const RULE = "#E5E7EB";

/**
 * Miniature signal strip for each floor record type, aligned on one shared shift-clock
 * vertical at x = 148 (matching stamped.work/platform's PlugInScene visual grammar).
 */
function SignalStrip({ index }: { index: number }) {
  const alignX = 148;

  if (index === 0) {
    // Temperature / pyrometer trace with orange dip at shared moment
    return (
      <svg viewBox="0 0 260 36" className="block h-9 w-full" aria-hidden>
        <line x1={alignX} y1={0} x2={alignX} y2={36} stroke={HOT} strokeWidth={1.25} strokeDasharray="2 2" opacity={0.55} />
        <path
          d="M 4 15 L 22 14 L 40 16 L 58 13 L 76 15 L 94 14 L 112 16 L 128 15"
          fill="none"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path
          d="M 128 15 L 138 18 L 148 29 L 158 19 L 168 15"
          fill="none"
          stroke={HOT}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 168 15 L 186 14 L 204 16 L 222 14 L 240 15 L 256 14"
          fill="none"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <circle cx={alignX} cy={29} r={3.2} fill={HOT} />
      </svg>
    );
  }

  if (index === 1) {
    // Lab / CMM hardness samples against spec line with orange outlier at shared moment
    const pts = [
      [16, 15], [38, 17], [60, 14], [82, 16], [104, 15], [126, 18],
      [148, 30], [170, 16], [192, 14], [214, 17], [236, 15],
    ];
    return (
      <svg viewBox="0 0 260 36" className="block h-9 w-full" aria-hidden>
        <line x1={alignX} y1={0} x2={alignX} y2={36} stroke={HOT} strokeWidth={1.25} strokeDasharray="2 2" opacity={0.55} />
        <line x1={4} y1={22} x2={256} y2={22} stroke={MUTED} strokeWidth={1} strokeDasharray="3 3" opacity={0.55} />
        {pts.map(([x, y], i) => {
          const hot = x === alignX;
          return <circle key={i} cx={x} cy={y} r={hot ? 4.2 : 2.8} fill={hot ? HOT : INK} />;
        })}
      </svg>
    );
  }

  if (index === 2) {
    // MES orders & stop blocks — orange gap/stop right on the shared moment
    const blocks: [number, number, boolean][] = [
      [6, 44, false],
      [54, 38, false],
      [96, 36, false],
      [136, 26, true],
      [166, 42, false],
      [212, 42, false],
    ];
    return (
      <svg viewBox="0 0 260 36" className="block h-9 w-full" aria-hidden>
        <line x1={alignX} y1={0} x2={alignX} y2={36} stroke={HOT} strokeWidth={1.25} strokeDasharray="2 2" opacity={0.55} />
        {blocks.map(([x, w, hot], i) => (
          <rect
            key={i}
            x={x}
            y={9}
            width={w}
            height={18}
            rx={3.5}
            fill={hot ? HOT : INK}
            opacity={hot ? 1 : 0.85}
          />
        ))}
      </svg>
    );
  }

  if (index === 3) {
    // Half-hour sub-meter kWh bars with idle-load band highlighted at shared moment
    const bars = [18, 21, 19, 22, 20, 17, 21, 19, 9, 8, 9, 18, 22, 20, 19, 21];
    return (
      <svg viewBox="0 0 260 36" className="block h-9 w-full" aria-hidden>
        <line x1={alignX} y1={0} x2={alignX} y2={36} stroke={HOT} strokeWidth={1.25} strokeDasharray="2 2" opacity={0.55} />
        {bars.map((h, i) => {
          const x = 10 + i * 15.2;
          const hot = i >= 8 && i <= 10;
          return <rect key={i} x={x} y={32 - h} width={10} height={h} rx={1.5} fill={hot ? HOT : INK} opacity={hot ? 1 : 0.8} />;
        })}
      </svg>
    );
  }

  // ERP / CMMS tray & order cards aligned on shared moment
  const cards = [6, 38, 70, 102, 134, 166, 198, 230];
  return (
    <svg viewBox="0 0 260 36" className="block h-9 w-full" aria-hidden>
      <line x1={alignX} y1={0} x2={alignX} y2={36} stroke={HOT} strokeWidth={1.25} strokeDasharray="2 2" opacity={0.55} />
      {cards.map((x, i) => {
        const hot = i === 4;
        return (
          <rect
            key={i}
            x={x}
            y={8}
            width={28}
            height={20}
            rx={3}
            fill={hot ? "#FFF2F0" : "#FFFFFF"}
            stroke={hot ? HOT : RULE}
            strokeWidth={hot ? 1.8 : 1.2}
          />
        );
      })}
    </svg>
  );
}

type RecordsClockVisualProps = {
  rows: readonly IndustryRecordRow[];
};

export function RecordsClockVisual({ rows }: RecordsClockVisualProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-outline-variant bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant px-5 py-4 md:px-7">
        <span className="font-display text-[0.95rem] font-medium text-on-surface">
          Five plant records, one shared shift clock
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-[0.75rem] text-[#C2361F]">
          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
          Aligned event
        </span>
      </div>

      <ul className="divide-y divide-outline-variant">
        {rows.map((row, idx) => (
          <li
            key={row.record}
            className="grid items-center gap-3 px-5 py-4 sm:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)_minmax(0,13.5rem)] lg:gap-5 md:px-7"
          >
            <div className="min-w-0">
              <p className="font-display text-[0.98rem] font-medium text-on-surface">
                {row.shortRecord ?? row.record}
              </p>
              {row.clockStamp ? (
                <p className="mt-0.5 font-mono text-[0.74rem] text-[#5C6168]">{row.clockStamp}</p>
              ) : null}
            </div>

            <div className="min-w-0">
              <SignalStrip index={idx % 5} />
            </div>

            <p className="text-[0.88rem] leading-5 text-on-surface-variant sm:col-span-2 lg:col-span-1">
              {row.signalReadout ?? row.tellsModel}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
