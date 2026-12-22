"use client";

import { cn } from "@/lib/utils";

type SignalPathDarkProps = {
  activeStep: number;
};

const INPUTS = [
  { id: "scada", label: "SCADA & PLC", sub: "Live signals", y: 68, path: "M 230 68 C 340 68, 370 156, 466 156" },
  { id: "load", label: "Load cards", sub: "Recipes & batches", y: 148, path: "M 230 148 C 330 148, 365 178, 466 178" },
  { id: "lab", label: "Lab sheets", sub: "Quality records", y: 232, path: "M 230 232 C 330 232, 365 202, 466 202" },
  { id: "meters", label: "Energy meters", sub: "kWh per shift", y: 312, path: "M 230 312 C 340 312, 370 224, 466 224" },
] as const;

const OUTPUTS = [
  { id: "process", label: "Process", sub: "Heat & drift", y: 68, color: "#F75440", path: "M 734 156 C 830 156, 860 68, 970 68" },
  { id: "quality", label: "Quality", sub: "Scrap caught early", y: 148, color: "#1D4ED8", path: "M 734 178 C 835 178, 870 148, 970 148" },
  { id: "planning", label: "Planning", sub: "Bottlenecks ranked", y: 232, color: "#25774F", path: "M 734 202 C 835 202, 870 232, 970 232" },
  { id: "maintenance", label: "Maintenance", sub: "Wear flagged early", y: 312, color: "#94A3B8", path: "M 734 224 C 830 224, 860 312, 970 312" },
] as const;

const STAGE_META = [
  { code: "01 · INGEST", label: "Read-only timeline built from records" },
  { code: "02 · CALIBRATE", label: "Machines, recipes and shifts coupled" },
  { code: "03 · SIMULATE", label: "Changes replayed against safety limits" },
  { code: "04 · VERIFY", label: "Named owner approves every action" },
] as const;

export function SignalPathDark({ activeStep }: SignalPathDarkProps) {
  const step = Math.max(0, Math.min(3, activeStep));
  const inputsLit = step === 0 || step === 1;
  const centerLit = step >= 1;
  const outputsLit = step >= 2;
  const meta = STAGE_META[step];

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 1200 380"
        fill="none"
        className="block h-auto w-full"
        role="img"
        aria-label="Signal path diagram connecting plant records through Stamped's physics-grounded world model to four plant functions"
      >
        <defs>
          <radialGradient id="wmCoreGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F75440" stopOpacity={step === 2 ? "0.24" : "0.14"} />
            <stop offset="100%" stopColor="#F75440" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle ambient architectural radial behind core (frameless on obsidian) */}
        <circle cx="600" cy="190" r="210" fill="url(#wmCoreGlow)" />

        {/* Subtle horizontal reference datum lines */}
        <line x1="0" y1="190" x2="1200" y2="190" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
        <line x1="600" y1="16" x2="600" y2="364" stroke="rgba(255,255,255,0.045)" strokeWidth="1" strokeDasharray="3 6" />

        {/* Input paths */}
        {INPUTS.map((inp, idx) => (
          <g key={inp.id}>
            <path
              d={inp.path}
              stroke={inputsLit ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.12)"}
              strokeWidth="1.25"
              className="transition-colors duration-500"
            />
            <path
              d={inp.path}
              stroke={step === 0 ? "#F75440" : "rgba(255,255,255,0.68)"}
              strokeWidth={step === 0 ? "1.6" : "1.1"}
              strokeDasharray="16 164"
              className="v2-signal-pulse"
              style={{ animationDelay: `${idx * 0.42}s`, opacity: step <= 2 ? 0.9 : 0.3 }}
            />
            <rect
              x="226"
              y={inp.y - 4}
              width="8"
              height="8"
              fill={inputsLit ? "#F75440" : "rgba(255,255,255,0.32)"}
              className="transition-colors duration-500"
            />
            <text
              x="206"
              y={inp.y - 2}
              textAnchor="end"
              fill={inputsLit ? "#FFFFFF" : "rgba(255,255,255,0.68)"}
              fontFamily="var(--font-hanken-grotesk), sans-serif"
              fontSize="16"
              fontWeight="500"
            >
              {inp.label}
            </text>
            <text
              x="206"
              y={inp.y + 18}
              textAnchor="end"
              fill="rgba(255,255,255,0.42)"
              fontFamily="var(--font-azeret-mono), monospace"
              fontSize="10"
              letterSpacing="0.08em"
            >
              {inp.sub.toUpperCase()}
            </text>
          </g>
        ))}

        {/* Output paths */}
        {OUTPUTS.map((out, idx) => (
          <g key={out.id}>
            <path
              d={out.path}
              stroke={outputsLit ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.12)"}
              strokeWidth="1.25"
              className="transition-colors duration-500"
            />
            <path
              d={out.path}
              stroke={step === 3 ? out.color : "#F75440"}
              strokeWidth={outputsLit ? "1.65" : "1"}
              strokeDasharray="18 162"
              className="v2-signal-pulse"
              style={{ animationDelay: `${idx * 0.35 + 0.25}s`, opacity: outputsLit ? 0.95 : 0.25 }}
            />
            <rect
              x="966"
              y={out.y - 4}
              width="8"
              height="8"
              fill={outputsLit ? out.color : "rgba(255,255,255,0.28)"}
              className="transition-colors duration-500"
            />
            <text
              x="994"
              y={out.y - 2}
              textAnchor="start"
              fill={outputsLit ? "#FFFFFF" : "rgba(255,255,255,0.68)"}
              fontFamily="var(--font-hanken-grotesk), sans-serif"
              fontSize="16"
              fontWeight="500"
            >
              {out.label}
            </text>
            <text
              x="994"
              y={out.y + 18}
              textAnchor="start"
              fill="rgba(255,255,255,0.42)"
              fontFamily="var(--font-azeret-mono), monospace"
              fontSize="10"
              letterSpacing="0.08em"
            >
              {out.sub.toUpperCase()}
            </text>
          </g>
        ))}

        {/* Central monumental World Model frame — crisp architectural single stroke */}
        <g>
          {/* Outer faint corner brackets */}
          <path d="M 452 132 V 114 H 470 M 730 114 H 748 V 132 M 748 248 V 266 H 730 M 470 266 H 452 V 248" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

          <rect
            x="466"
            y="128"
            width="268"
            height="124"
            fill="#0F1318"
            stroke={centerLit ? "#F75440" : "rgba(255,255,255,0.24)"}
            strokeWidth={centerLit ? "1.5" : "1"}
            className="transition-colors duration-500"
          />

          <text
            x="600"
            y="162"
            textAnchor="middle"
            fill="#F75440"
            fontFamily="var(--font-azeret-mono), monospace"
            fontSize="10"
            fontWeight="600"
            letterSpacing="0.18em"
          >
            {meta.code}
          </text>
          <text
            x="600"
            y="196"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="var(--font-hanken-grotesk), sans-serif"
            fontSize="24"
            fontWeight="500"
            letterSpacing="-0.02em"
          >
            Plant World Model
          </text>
          <text
            x="600"
            y="224"
            textAnchor="middle"
            fill="rgba(255,255,255,0.52)"
            fontFamily="var(--font-dm-sans), sans-serif"
            fontSize="12"
          >
            {meta.label}
          </text>

          {/* 4-segment indicator rail */}
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={552 + i * 26}
              y="241"
              width="18"
              height="2"
              fill={i <= step ? "#F75440" : "rgba(255,255,255,0.16)"}
              className={cn("transition-colors duration-300")}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
