type AgentId = "process" | "quality" | "planning" | "maintenance";

type AgentMiniChartProps = {
  agentId: AgentId;
};

/**
 * Four SSR SVG charts adapted directly from design-library/reference/deck-agents.jpg.
 * Strictly Stamped palette (#0B0E11 ink, neutral greys, #F75440 orange, #FFF2F0 tint, white).
 * Zero blue/green, zero canvas/JS dependency, legible labels at 1440, 1024 and 390.
 */
export function AgentMiniChart({ agentId }: AgentMiniChartProps) {
  if (agentId === "process") {
    return (
      <svg viewBox="0 0 380 185" className="block h-auto w-full" role="img" aria-label="Process response curve showing current setting moved to tested peak inside signed band">
        <rect x={86} y={28} width={166} height={124} fill="#F6F6F7" stroke="#D6D8DC" strokeWidth={1} />
        <text x={169} y={20} textAnchor="middle" fontSize={13} fill="#5C6168">
          Signed band
        </text>
        <line x1={18} y1={152} x2={362} y2={152} stroke="#0B0E11" strokeWidth={1} />
        <path
          d="M 24 146 C 72 132, 112 96, 146 66 C 174 42, 196 34, 214 38 C 246 44, 294 82, 356 122"
          fill="none"
          stroke="#0B0E11"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <line x1={134} y1={78} x2={134} y2={152} stroke="#0B0E11" strokeWidth={1.3} strokeDasharray="3 3" />
        <circle cx={134} cy={78} r={4.5} fill="#0B0E11" stroke="#FFFFFF" strokeWidth={1.5} />
        <line x1={206} y1={37} x2={206} y2={152} stroke="#F75440" strokeWidth={1.5} strokeDasharray="3 3" />
        <circle cx={206} cy={37} r={5} fill="#F75440" stroke="#FFFFFF" strokeWidth={1.5} />
        <text x={134} y={173} textAnchor="middle" fontSize={13} fontWeight={500} fill="#0B0E11">
          Now
        </text>
        <text x={246} y={173} textAnchor="middle" fontSize={13} fontWeight={500} fill="#C2361F">
          Proposed
        </text>
      </svg>
    );
  }

  if (agentId === "quality") {
    const pts: readonly [number, number][] = [
      [28, 118],
      [54, 108],
      [80, 122],
      [106, 109],
      [132, 115],
      [158, 102],
      [184, 106],
      [210, 105],
      [236, 95],
      [262, 87],
      [288, 69],
      [314, 52],
      [340, 35],
    ];
    const d = "M" + pts.map(([x, y]) => `${x} ${y}`).join("L");
    const hotD = "M" + pts.slice(9).map(([x, y]) => `${x} ${y}`).join("L");
    const lots = Array.from({ length: 14 }, (_, i) => i);

    return (
      <svg viewBox="0 0 380 185" className="block h-auto w-full" role="img" aria-label="Quality drift trend approaching spec limit with flagged lots highlighted">
        <text x={18} y={20} fontSize={13} fill="#5C6168">
          Spec limit
        </text>
        <line x1={18} y1={28} x2={362} y2={28} stroke="#F75440" strokeWidth={1.4} strokeDasharray="5 4" />
        <path d={d} fill="none" stroke="#0B0E11" strokeWidth={1.8} strokeLinejoin="round" />
        <path d={hotD} fill="none" stroke="#F75440" strokeWidth={2.2} strokeLinejoin="round" />
        {pts.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i >= 10 ? 4 : 3.2}
            fill={i >= 10 ? "#F75440" : "#0B0E11"}
            stroke="#FFFFFF"
            strokeWidth={1.2}
          />
        ))}
        {lots.map((i) => (
          <rect
            key={i}
            x={18 + i * 24.8}
            y={140}
            width={20}
            height={11}
            rx={1.5}
            fill={i >= 11 ? "#F75440" : "#D6D8DC"}
          />
        ))}
        <text x={18} y={173} fontSize={13} fill="#5C6168">
          Passing lots
        </text>
        <text x={362} y={173} textAnchor="end" fontSize={13} fontWeight={500} fill="#C2361F">
          Drift flagged
        </text>
      </svg>
    );
  }

  if (agentId === "planning") {
    return (
      <svg viewBox="0 0 380 185" className="block h-auto w-full" role="img" aria-label="Three-line shift schedule showing a stop on Line A and a job moved cleanly onto Line B">
        {[128, 212, 296].map((x) => (
          <line key={x} x1={x} y1={14} x2={x} y2={152} stroke="#EEEFF1" strokeWidth={1} />
        ))}
        <text x={16} y={42} fontSize={13} fontWeight={500} fill="#0B0E11">
          Line A
        </text>
        <rect x={72} y={20} width={82} height={34} rx={2} fill="#D6D8DC" />
        <rect x={158} y={20} width={56} height={34} rx={2} fill="#0B0E11" />
        <text x={186} y={41} textAnchor="middle" fontSize={12} fontWeight={500} fill="#FFFFFF">
          Stop
        </text>
        <rect x={218} y={20} width={144} height={34} rx={2} fill="#D6D8DC" />

        <text x={16} y={88} fontSize={13} fontWeight={500} fill="#0B0E11">
          Line B
        </text>
        <rect x={72} y={66} width={104} height={34} rx={2} fill="#D6D8DC" />
        <rect x={180} y={66} width={106} height={34} rx={2} fill="#FFF2F0" stroke="#F75440" strokeWidth={1.8} />
        <text x={233} y={87} textAnchor="middle" fontSize={13} fontWeight={500} fill="#C2361F">
          Moved
        </text>
        <rect x={290} y={66} width={72} height={34} rx={2} fill="#D6D8DC" />

        <text x={16} y={134} fontSize={13} fontWeight={500} fill="#0B0E11">
          Line C
        </text>
        <rect x={72} y={112} width={164} height={34} rx={2} fill="#D6D8DC" />
        <rect x={240} y={112} width={122} height={34} rx={2} fill="#D6D8DC" />

        <text x={72} y={173} fontSize={13} fill="#5C6168">
          06:00
        </text>
        <text x={217} y={173} textAnchor="middle" fontSize={13} fill="#5C6168">
          10:00
        </text>
        <text x={362} y={173} textAnchor="end" fontSize={13} fill="#5C6168">
          14:00
        </text>
      </svg>
    );
  }

  // maintenance
  const bars = [34, 36, 33, 38, 40, 42, 52, 66, 78, 92, 108, 122];
  return (
    <svg viewBox="0 0 380 185" className="block h-auto w-full" role="img" aria-label="Asset wear trend climbing toward watch limit with planned fix window highlighted">
      <text x={18} y={22} fontSize={13} fill="#5C6168">
        Watch limit
      </text>
      <line x1={18} y1={32} x2={362} y2={32} stroke="#0B0E11" strokeWidth={1.4} strokeDasharray="6 5" />
      <line x1={18} y1={152} x2={362} y2={152} stroke="#0B0E11" strokeWidth={1} />
      {bars.map((h, i) => {
        const x = 20 + i * 28.5;
        const y = 152 - h;
        const isForecast = i >= 10;
        const isWatch = i >= 7 && i < 10;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={20}
            height={h}
            rx={1.5}
            fill={isForecast ? "#FFF2F0" : isWatch ? "#F75440" : "#9BA0A6"}
            stroke={isForecast ? "#F75440" : "none"}
            strokeWidth={isForecast ? 1.8 : 0}
          />
        );
      })}
      <text x={18} y={173} fontSize={13} fill="#5C6168">
        Healthy run
      </text>
      <text x={362} y={173} textAnchor="end" fontSize={13} fontWeight={500} fill="#C2361F">
        Planned fix
      </text>
    </svg>
  );
}
