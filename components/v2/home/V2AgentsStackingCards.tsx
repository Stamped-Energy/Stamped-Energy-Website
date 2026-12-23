"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { RevealHeading } from "@/components/v2/shared/RevealHeading";
import { useMotion } from "@/components/motion/MotionProvider";
import { v2HomeContent } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { clamp, smootherstep } from "@/lib/motion/scroll-curve";
import { cn } from "@/lib/utils";

/** Precision technical drawing: Thermal profile settling into a tighter operating band. */
function ProcessDrawing({ p }: { p: number }) {
  const s = smootherstep(p);
  const pts = Array.from({ length: 28 }, (_, i) => {
    const x = 44 + (i / 27) * 472;
    const rawAmp = 48 * Math.exp(-i * 0.03) * (1 - s * 0.72);
    const wave = Math.sin(i * 0.68) * rawAmp + Math.cos(i * 1.15) * (rawAmp * 0.25);
    const y = 148 + wave;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const settledPts = Array.from({ length: 28 }, (_, i) => {
    const x = 44 + (i / 27) * 472;
    const wave = Math.sin(i * 0.68) * 9 * (0.4 + 0.6 * (1 - s));
    const y = 148 + wave;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const bandHalf = 58 - s * 36;

  return (
    <svg viewBox="0 0 560 300" className="h-full w-full" role="img" aria-label="Furnace zone temperature profile settling into a tighter band">
      <rect x="20" y="20" width="520" height="260" rx="16" fill="none" stroke="#0B0E11" strokeOpacity="0.12" />
      {/* Subtle drafting grid */}
      {[72, 110, 148, 186, 224].map((y) => (
        <line key={y} x1="44" y1={y} x2="516" y2={y} stroke="#0B0E11" strokeOpacity="0.06" />
      ))}
      {[120, 200, 280, 360, 440].map((x) => (
        <line key={x} x1={x} y1="44" x2={x} y2="252" stroke="#0B0E11" strokeOpacity="0.05" />
      ))}
      {/* Tightening control envelope */}
      <rect
        x="44"
        y={148 - bandHalf}
        width="472"
        height={bandHalf * 2}
        rx="4"
        fill="#F75440"
        fillOpacity={0.07 + s * 0.05}
      />
      <line x1="44" y1={148 - bandHalf} x2="516" y2={148 - bandHalf} stroke="#F75440" strokeWidth="1" strokeDasharray="5 5" />
      <line x1="44" y1={148 + bandHalf} x2="516" y2={148 + bandHalf} stroke="#F75440" strokeWidth="1" strokeDasharray="5 5" />
      {/* Target centerline */}
      <line x1="44" y1="148" x2="516" y2="148" stroke="#0B0E11" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 4" />
      {/* Baseline ghost curve */}
      <path d={pts} fill="none" stroke="#0B0E11" strokeOpacity="0.22" strokeWidth="1.25" />
      {/* Active stabilised trace */}
      <path d={settledPts} fill="none" stroke="#F75440" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Tracking head */}
      <circle cx={44 + (0.2 + s * 0.78) * 472} cy={148 + Math.sin((0.2 + s * 0.78) * 18.4) * 9 * (1 - s * 0.6)} r="5.5" fill="#F75440" />
      <circle cx={44 + (0.2 + s * 0.78) * 472} cy={148 + Math.sin((0.2 + s * 0.78) * 18.4) * 9 * (1 - s * 0.6)} r="12" fill="none" stroke="#F75440" strokeOpacity="0.35" strokeWidth="1.5" />
      {/* Technical labels */}
      <text x="44" y="42" fill="#0B0E11" fillOpacity="0.52" fontSize="12.5" fontFamily="var(--font-display), sans-serif">Zone temp profile (example)</text>
      <text x="44" y="268" fill="#0B0E11" fillOpacity="0.52" fontSize="12.5" fontFamily="var(--font-display), sans-serif">Start</text>
      <text x="442" y="268" fill="#F75440" fontSize="12.5" fontFamily="var(--font-display), sans-serif" fontWeight="600">Settled band</text>
    </svg>
  );
}

/** Precision technical drawing: Stepped shaft cross-section with live tolerance drift & correction. */
function QualityDrawing({ p }: { p: number }) {
  const s = smootherstep(p);
  // 0 -> 0.55 drifts toward USL; 0.55 -> 1.0 corrects back inside nominal envelope
  const drift = s < 0.55 ? (s / 0.55) * 0.92 : 0.92 - ((s - 0.55) / 0.45) * 0.72;
  const gaugeY = 104 - drift * 26;
  const isNearLimit = drift > 0.68;

  return (
    <svg viewBox="0 0 560 300" className="h-full w-full" role="img" aria-label="Machined part section with dimension drifting toward tolerance limit and corrected">
      <rect x="20" y="20" width="520" height="260" rx="16" fill="none" stroke="#FFFFFF" strokeOpacity="0.14" />
      {/* Datum centerline */}
      <line x1="48" y1="158" x2="512" y2="158" stroke="#FFFFFF" strokeOpacity="0.28" strokeDasharray="10 5 2 5" strokeWidth="1" />
      {/* Stepped machined shaft section */}
      <g stroke="#FFFFFF" strokeWidth="1.5" fill="#FFFFFF" fillOpacity="0.06">
        <path d="M 96 128 L 166 128 L 166 106 L 352 106 L 352 122 L 444 122 L 444 194 L 352 194 L 352 210 L 166 210 L 166 188 L 96 188 Z" />
      </g>
      {/* Internal bore cross-hatch hint */}
      <line x1="166" y1="106" x2="166" y2="210" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" />
      <line x1="352" y1="106" x2="352" y2="210" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" />
      {[184, 208, 232, 256, 280, 304, 328].map((x) => (
        <line key={x} x1={x} y1="106" x2={x - 10} y2="118" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
      ))}
      {/* Upper spec limit line */}
      <line x1="186" y1="74" x2="334" y2="74" stroke="#F75440" strokeWidth="1.5" strokeDasharray="4 4" />
      <text x="342" y="78" fill="#F75440" fontSize="12.5" fontFamily="var(--font-display), sans-serif" fontWeight="600">Upper limit</text>
      {/* Live caliper / inspection jaw reacting to drift */}
      <g transform={`translate(0, ${(gaugeY - 104).toFixed(1)})`}>
        <line x1="259" y1="62" x2="259" y2="106" stroke={isNearLimit ? "#F75440" : "#FFFFFF"} strokeWidth="2" />
        <line x1="226" y1="106" x2="292" y2="106" stroke={isNearLimit ? "#F75440" : "#FFFFFF"} strokeWidth="2.6" />
        <circle cx="259" cy="106" r="5" fill={isNearLimit ? "#F75440" : "#FFFFFF"} />
        <rect x="210" y="38" width="98" height="22" rx="11" fill={isNearLimit ? "#F75440" : "#FFFFFF"} />
        <text
          x="259"
          y="53"
          textAnchor="middle"
          fill={isNearLimit ? "#FFFFFF" : "#0B0E11"}
          fontSize="12.5"
          fontFamily="var(--font-display), sans-serif"
          fontWeight="600"
        >
          {isNearLimit ? "Drift caught" : "In spec"}
        </text>
      </g>
      {/* Lower dimension bracket */}
      <line x1="96" y1="236" x2="444" y2="236" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
      <line x1="96" y1="228" x2="96" y2="244" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
      <line x1="444" y1="228" x2="444" y2="244" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
      <text x="270" y="254" textAnchor="middle" fill="#FFFFFF" fillOpacity="0.62" fontSize="12.5" fontFamily="var(--font-display), sans-serif">
        Critical outer diameter (example)
      </text>
    </svg>
  );
}

/** Precision technical drawing: Multi-lane schedule re-sequencing around a changeover. */
function PlanningDrawing({ p }: { p: number }) {
  const s = smootherstep(p);
  const bars = [
    { lane: 0, label: "LINE 1", x0: 112, x1: 112, w: 150 },
    { lane: 0, label: "LINE 1", x0: 274, x1: 298, w: 120 },
    { lane: 1, label: "LINE 2", x0: 146, x1: 112, w: 140 },
    { lane: 1, label: "LINE 2", x0: 256, x1: 266, w: 170 }, // initially overlaps before re-sequencing
    { lane: 2, label: "LINE 3", x0: 128, x1: 148, w: 192 },
    { lane: 3, label: "LINE 4", x0: 224, x1: 186, w: 178 },
  ];
  const laneY = [84, 134, 184, 234];
  const laneNames = ["Furnace", "Press A", "Quench", "Machining"];

  return (
    <svg viewBox="0 0 560 300" className="h-full w-full" role="img" aria-label="Production schedule re-sequencing jobs across four lines">
      <rect x="20" y="20" width="520" height="260" rx="16" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" />
      <text x="44" y="46" fill="#FFFFFF" fillOpacity="0.88" fontSize="12.5" fontFamily="var(--font-display), sans-serif">
        {s > 0.55 ? "Schedule re-sequenced (example)" : "Changeover conflict (example)"}
      </text>
      {/* Vertical shift ticks */}
      {[112, 198, 284, 370, 456].map((x) => (
        <line key={x} x1={x} y1="62" x2={x} y2="262" stroke="#FFFFFF" strokeOpacity="0.16" strokeDasharray="3 5" />
      ))}
      {/* Horizontal machine rails */}
      {laneY.map((y, idx) => (
        <g key={idx}>
          <text x="44" y={y + 16} fill="#FFFFFF" fillOpacity="0.84" fontSize="12.5" fontFamily="var(--font-display), sans-serif">
            {laneNames[idx]}
          </text>
          <line x1="112" y1={y + 12} x2="508" y2={y + 12} stroke="#FFFFFF" strokeOpacity="0.24" strokeWidth="1" />
        </g>
      ))}
      {/* Scheduled job blocks smoothly sliding into conflict-free positions */}
      {bars.map((b, idx) => {
        const x = b.x0 + (b.x1 - b.x0) * s;
        const y = laneY[b.lane];
        const isHighlight = idx === 3;
        return (
          <g key={idx} transform={`translate(${x.toFixed(1)}, ${y})`}>
            <rect
              width={b.w}
              height="24"
              rx="12"
              fill={isHighlight && s < 0.5 ? "#0B0E11" : "#FFFFFF"}
              fillOpacity={isHighlight ? 0.96 : 0.88 - idx * 0.06}
            />
            <line
              x1="14"
              y1="12"
              x2={b.w - 14}
              y2="12"
              stroke={isHighlight && s < 0.5 ? "#FFFFFF" : "#F75440"}
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {/* Changeover marker */}
      <line x1={266 + s * 18} y1="62" x2={266 + s * 18} y2="262" stroke="#0B0E11" strokeWidth="2" strokeOpacity={0.35 + s * 0.45} />
    </svg>
  );
}

/** Precision technical drawing: Radial bearing section rotating on scroll beside live vibration trace. */
function MaintenanceDrawing({ p }: { p: number }) {
  const s = smootherstep(p);
  const angle = s * 120;
  const vibPts = Array.from({ length: 42 }, (_, i) => {
    const x = 262 + (i / 41) * 246;
    const prog = i / 41;
    const envelope = prog > 0.45 && prog < 0.72 ? 1 + (1 - Math.abs(prog - 0.585) / 0.135) * 2.8 * (0.35 + 0.65 * s) : 1;
    const y = 152 + Math.sin(i * 1.45) * 11 * envelope;
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  const balls = Array.from({ length: 8 }, (_, i) => {
    const a = ((i * 45 + angle) * Math.PI) / 180;
    return { cx: 136 + Math.cos(a) * 52, cy: 152 + Math.sin(a) * 52 };
  });

  return (
    <svg viewBox="0 0 560 300" className="h-full w-full" role="img" aria-label="Radial ball bearing cross-section with early vibration peak trace">
      <rect x="20" y="20" width="520" height="260" rx="16" fill="none" stroke="#0B0E11" strokeOpacity="0.12" />
      <text x="44" y="46" fill="#0B0E11" fillOpacity="0.54" fontSize="12.5" fontFamily="var(--font-display), sans-serif">
        Bearing & vibration signature (example)
      </text>
      {/* Technical radial ball bearing drawing */}
      <g>
        <circle cx="136" cy="152" r="78" fill="none" stroke="#0B0E11" strokeWidth="1.6" />
        <circle cx="136" cy="152" r="66" fill="none" stroke="#0B0E11" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="136" cy="152" r="52" fill="none" stroke="#0B0E11" strokeOpacity="0.25" strokeDasharray="3 4" />
        <circle cx="136" cy="152" r="38" fill="none" stroke="#0B0E11" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="136" cy="152" r="24" fill="none" stroke="#0B0E11" strokeWidth="1.6" />
        <line x1="50" y1="152" x2="222" y2="152" stroke="#0B0E11" strokeOpacity="0.16" strokeDasharray="6 4" />
        <line x1="136" y1="66" x2="136" y2="238" stroke="#0B0E11" strokeOpacity="0.16" strokeDasharray="6 4" />
        {balls.map((b, i) => (
          <circle
            key={i}
            cx={b.cx}
            cy={b.cy}
            r="10.5"
            fill={i === 1 && s > 0.4 ? "#F75440" : "#FFFFFF"}
            stroke={i === 1 && s > 0.4 ? "#F75440" : "#0B0E11"}
            strokeWidth="1.6"
          />
        ))}
      </g>
      {/* Divider */}
      <line x1="242" y1="74" x2="242" y2="236" stroke="#0B0E11" strokeOpacity="0.1" />
      {/* Vibration threshold + oscilloscope trace */}
      <line x1="262" y1="112" x2="508" y2="112" stroke="#F75440" strokeDasharray="4 4" strokeWidth="1.2" />
      <text x="508" y="104" textAnchor="end" fill="#F75440" fontSize="12.5" fontFamily="var(--font-display), sans-serif" fontWeight="600">
        Watch band
      </text>
      <line x1="262" y1="152" x2="508" y2="152" stroke="#0B0E11" strokeOpacity="0.16" />
      <path d={vibPts} fill="none" stroke="#0B0E11" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {s > 0.35 ? (
        <circle cx={406} cy={152 - 38 * (0.4 + 0.6 * s)} r="5.5" fill="#F75440" />
      ) : null}
      <text x="262" y="246" fill="#0B0E11" fillOpacity="0.54" fontSize="12.5" fontFamily="var(--font-display), sans-serif">
        {s > 0.45 ? "Early wear signature flagged" : "Baseline load trace"}
      </text>
    </svg>
  );
}

const CARD_META = [
  { id: "process", surface: "bg-white text-on-surface border-black/[0.08]", sub: "text-on-surface-variant", btn: "bg-on-surface text-white hover:bg-primary", tag: "Thermal envelope" },
  { id: "quality", surface: "bg-secondary text-white border-white/[0.12]", sub: "text-white/72", btn: "bg-white text-on-surface hover:bg-primary hover:text-white", tag: "Part tolerance" },
  { id: "planning", surface: "bg-primary text-white border-white/[0.18]", sub: "text-white/90", btn: "bg-secondary text-white hover:bg-white hover:text-on-surface", tag: "Line schedule" },
  { id: "maintenance", surface: "bg-[#F6F6F8] text-on-surface border-black/[0.08]", sub: "text-on-surface-variant", btn: "bg-on-surface text-white hover:bg-primary", tag: "Wear signature" },
] as const;

function AgentStackCard({
  area,
  meta,
  index,
}: {
  area: (typeof v2HomeContent.improvementAreas)[number];
  meta: (typeof CARD_META)[number];
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [prog, setProg] = useState(0.15);
  const { isReady, prefersReducedMotion } = useMotion();

  useGSAP(
    () => {
      if (!cardRef.current) return;
      const st = ScrollTrigger.create({
        trigger: cardRef.current,
        start: "top 82%",
        end: "bottom 28%",
        scrub: prefersReducedMotion ? true : 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = clamp(self.progress);
          if (prefersReducedMotion) {
            setProg(p > 0.45 ? 0.92 : 0.08);
          } else {
            setProg(p);
          }
        },
      });
      return () => st.kill();
    },
    { scope: cardRef, dependencies: [isReady, prefersReducedMotion] },
  );

  // Subtle stepped sticky offsets on desktop so the stacked deck reveals prior edges.
  const stickyTopClass =
    index === 0
      ? "md:top-[6rem]"
      : index === 1
        ? "md:top-[7rem]"
        : index === 2
          ? "md:top-[8rem]"
          : "md:top-[9rem]";

  return (
    <div ref={cardRef} className={cn("md:sticky", stickyTopClass)} style={{ zIndex: 10 + index }}>
      <article
        className={cn(
          "grid gap-8 rounded-[28px] border p-6 shadow-[0_24px_64px_rgba(11,14,17,0.09)] sm:p-9 md:min-h-[430px] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-12 md:rounded-[36px] md:p-12 lg:p-14",
          meta.surface,
        )}
      >
        <div className="flex flex-col">
          <p
            className={cn(
              "font-display text-[0.84rem] font-medium",
              meta.id === "process" || meta.id === "maintenance" ? "text-primary" : "text-white/74",
            )}
          >
            {meta.tag}
          </p>
          <h3 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-medium leading-[1.03] tracking-[-0.032em]">
            {area.title}
          </h3>
          <p className={cn("mt-4 max-w-[46ch] text-[0.98rem] leading-7 md:text-[1.05rem] md:leading-8", meta.sub)}>
            {area.copy}
          </p>
          <div className="mt-8">
            <Link
              href={area.href}
              className={cn(
                "v2-cta-pill inline-flex h-11 items-center px-6 font-display text-[0.86rem] font-medium transition-colors",
                meta.btn,
              )}
            >
              Explore {area.title.toLowerCase()}
            </Link>
          </div>
        </div>

        <div className="aspect-[560/300] w-full">
          {meta.id === "process" ? <ProcessDrawing p={prog} /> : null}
          {meta.id === "quality" ? <QualityDrawing p={prog} /> : null}
          {meta.id === "planning" ? <PlanningDrawing p={prog} /> : null}
          {meta.id === "maintenance" ? <MaintenanceDrawing p={prog} /> : null}
        </div>
      </article>
    </div>
  );
}

export function V2AgentsStackingCards() {
  return (
    <section id="agents" data-nav-theme="light" className="scroll-mt-20 bg-white pb-20 pt-24 md:pb-24 md:pt-28 lg:pb-28 lg:pt-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <RevealHeading className="max-w-[18ch] text-balance font-display text-[clamp(2.2rem,4.6vw,4.1rem)] font-medium leading-[1.01] tracking-[-0.038em] text-on-surface">
            Specialised agents across the whole plant.
          </RevealHeading>
          <Link
            href="/solutions"
            className="inline-flex w-fit items-center rounded-full border border-outline-variant px-5 py-2.5 font-display text-[0.86rem] font-medium text-on-surface transition-colors hover:border-on-surface hover:bg-surface-low"
          >
            All solutions
          </Link>
        </div>

        <div className="mt-12 flex flex-col gap-6 md:mt-16 md:gap-10">
          {v2HomeContent.improvementAreas.map((area, idx) => (
            <AgentStackCard key={area.id} area={area} meta={CARD_META[idx]} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
