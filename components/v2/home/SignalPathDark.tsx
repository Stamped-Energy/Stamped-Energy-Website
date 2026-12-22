"use client";

import { useEffect, useRef } from "react";

import { useMotion } from "@/components/motion/MotionProvider";
import { gsap } from "@/lib/motion/gsap";

type SignalPathDarkProps = {
  activeStep: number;
};

const INPUTS = [
  { id: "scada", label: "SCADA / PLC", sub: "Exports", y: 52, path: "M 138 52 L 222 52 L 268 122 L 298 122" },
  { id: "recipes", label: "LOAD CARDS", sub: "Recipes", y: 118, path: "M 138 118 L 236 118 L 260 142 L 298 142" },
  { id: "lab", label: "LAB SHEETS", sub: "Quality", y: 184, path: "M 138 184 L 236 184 L 260 162 L 298 162" },
  { id: "meters", label: "METERS", sub: "kWh / shift", y: 250, path: "M 138 250 L 222 250 L 268 182 L 298 182" },
] as const;

const OUTPUTS = [
  { id: "quality", label: "Quality", sub: "Scrap risk", y: 52, path: "M 482 122 L 520 122 L 560 52 L 602 52" },
  { id: "uptime", label: "Uptime", sub: "Stop flags", y: 118, path: "M 482 142 L 528 142 L 552 118 L 602 118" },
  { id: "throughput", label: "Throughput", sub: "Line balance", y: 184, path: "M 482 162 L 528 162 L 552 184 L 602 184" },
  { id: "energy", label: "Energy", sub: "kWh / tonne", y: 250, path: "M 482 182 L 520 182 L 560 250 L 602 250" },
] as const;

const STEP_LABELS = ["SENSE", "MODEL", "SIMULATE", "VERIFY"] as const;

export function SignalPathDark({ activeStep }: SignalPathDarkProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { prefersReducedMotion } = useMotion();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion) {
      return;
    }
    const inLines = svg.querySelectorAll<SVGPathElement>("[data-sig-in]");
    const outLines = svg.querySelectorAll<SVGPathElement>("[data-sig-out]");
    const coreFrame = svg.querySelector<SVGRectElement>("[data-sig-core]");

    const animateDraw = (els: NodeListOf<SVGPathElement>, active: boolean, strong: boolean) => {
      els.forEach((el, idx) => {
        const len = el.getTotalLength();
        el.style.strokeDasharray = `${len}`;
        gsap.to(el, {
          strokeDashoffset: active ? 0 : len * 0.0,
          opacity: strong ? 1 : active ? 0.8 : 0.28,
          duration: 0.65,
          delay: active ? idx * 0.06 : 0,
          ease: "expo.out",
        });
      });
    };

    if (activeStep === 0) {
      inLines.forEach((el, idx) => {
        const len = el.getTotalLength();
        el.style.strokeDasharray = `${len}`;
        gsap.fromTo(
          el,
          { strokeDashoffset: len * 0.72, opacity: 0.35 },
          { strokeDashoffset: 0, opacity: 1, duration: 0.85, delay: idx * 0.07, ease: "expo.out" },
        );
      });
      animateDraw(outLines, false, false);
    } else if (activeStep === 1) {
      animateDraw(inLines, true, false);
      animateDraw(outLines, false, false);
    } else if (activeStep === 2) {
      animateDraw(inLines, true, false);
      outLines.forEach((el, idx) => {
        const len = el.getTotalLength();
        el.style.strokeDasharray = `${len}`;
        gsap.fromTo(
          el,
          { strokeDashoffset: len * 0.68, opacity: 0.35 },
          { strokeDashoffset: 0, opacity: 1, duration: 0.85, delay: idx * 0.07, ease: "expo.out" },
        );
      });
    } else {
      animateDraw(inLines, true, false);
      animateDraw(outLines, true, true);
    }

    if (coreFrame) {
      gsap.to(coreFrame, {
        stroke: activeStep >= 1 ? "#F75440" : "rgba(255,255,255,0.28)",
        duration: 0.45,
        ease: "expo.out",
      });
    }
  }, [activeStep, prefersReducedMotion]);

  const inActive = activeStep >= 0;
  const coreActive = activeStep >= 1;
  const simActive = activeStep >= 2;
  const verActive = activeStep >= 3;

  return (
    <div className="relative border border-white/[0.12] bg-secondary/90 p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3 font-mono text-[0.62rem] uppercase tracking-[0.16em]">
        <span className="text-white/50">Signal path</span>
        <span className="inline-flex items-center gap-2 text-white/85">
          <span className="h-1.5 w-1.5 bg-primary" aria-hidden />
          0{activeStep + 1} · {STEP_LABELS[activeStep] ?? "SENSE"}
        </span>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 720 302"
        className="h-auto w-full"
        role="img"
        aria-label="Signal path from plant records into a calibrated plant world model and verified shift outputs"
      >
        {/* Subtle horizontal alignment guides */}
        {[52, 118, 184, 250].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="720"
            y2={y}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
        ))}

        {/* Input signal paths */}
        {INPUTS.map((inp, idx) => {
          const highlight = activeStep === 0 || (activeStep === 1 && idx === 1);
          return (
            <path
              key={inp.id}
              data-sig-in
              d={inp.path}
              fill="none"
              stroke={highlight ? "#F75440" : inActive ? "rgba(255,255,255,0.48)" : "rgba(255,255,255,0.2)"}
              strokeWidth={highlight ? 2 : 1.25}
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          );
        })}

        {/* Output signal paths */}
        {OUTPUTS.map((out, idx) => {
          const highlight = (activeStep === 2 && idx !== 2) || (activeStep === 3 && idx === 1);
          const stroke = verActive
            ? idx === 0
              ? "#25774F"
              : idx === 1
                ? "#F75440"
                : "rgba(255,255,255,0.72)"
            : highlight
              ? "#F75440"
              : simActive
                ? "rgba(255,255,255,0.58)"
                : "rgba(255,255,255,0.2)";
          return (
            <path
              key={out.id}
              data-sig-out
              d={out.path}
              fill="none"
              stroke={stroke}
              strokeWidth={highlight || verActive ? 1.85 : 1.2}
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          );
        })}

        {/* Central World Model node */}
        <g>
          <rect
            data-sig-core
            x="298"
            y="84"
            width="184"
            height="136"
            fill="#0F141A"
            stroke={coreActive ? "#F75440" : "rgba(255,255,255,0.28)"}
            strokeWidth={coreActive ? 1.75 : 1.1}
          />
          <line x1="298" y1="84" x2="482" y2="84" stroke="#F75440" strokeWidth="2.5" />
          {/* Internal grid lines */}
          <line x1="316" y1="168" x2="464" y2="168" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
          <text
            x="316"
            y="112"
            fill="rgba(255,255,255,0.52)"
            fontSize="9.5"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="1.6"
          >
            {simActive ? "ENVELOPE TEST" : "CALIBRATED CORE"}
          </text>
          <text
            x="316"
            y="138"
            fill="#FFFFFF"
            fontSize="18"
            fontWeight="500"
            fontFamily="var(--font-display), sans-serif"
            letterSpacing="-0.3"
          >
            Plant World
          </text>
          <text
            x="316"
            y="158"
            fill="#FFFFFF"
            fontSize="18"
            fontWeight="500"
            fontFamily="var(--font-display), sans-serif"
            letterSpacing="-0.3"
          >
            Model
          </text>
          <text
            x="316"
            y="188"
            fill="rgba(255,255,255,0.62)"
            fontSize="10"
            fontFamily="var(--font-mono), monospace"
          >
            {verActive ? "Limits passed" : simActive ? "Physics checked" : coreActive ? "Shifts coupled" : "Ingesting logs"}
          </text>
          {/* 4 live state dots */}
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={316 + i * 16}
              y={199}
              width="10"
              height="3"
              fill={
                i <= activeStep
                  ? i === 3 && verActive
                    ? "#25774F"
                    : "#F75440"
                  : "rgba(255,255,255,0.14)"
              }
            />
          ))}
        </g>

        {/* Left input nodes & labels */}
        {INPUTS.map((inp, idx) => (
          <g key={inp.id}>
            <text
              x="6"
              y={inp.y - 3}
              fill={activeStep === 0 ? "#FFFFFF" : "rgba(255,255,255,0.78)"}
              fontSize="10.5"
              fontFamily="var(--font-mono), monospace"
              letterSpacing="1.1"
            >
              {inp.label}
            </text>
            <text
              x="6"
              y={inp.y + 12}
              fill="rgba(255,255,255,0.42)"
              fontSize="9.5"
              fontFamily="var(--font-sans), sans-serif"
            >
              {inp.sub}
            </text>
            <rect
              x="133"
              y={inp.y - 4}
              width="8"
              height="8"
              fill={activeStep === 0 || (idx === 1 && activeStep === 1) ? "#F75440" : "#FFFFFF"}
              fillOpacity={activeStep === 0 ? 1 : 0.72}
            />
          </g>
        ))}

        {/* Right output nodes & labels */}
        {OUTPUTS.map((out, idx) => {
          const isVerified = verActive && idx === 0;
          const isConstraint = verActive && idx === 2;
          const isSignal = (simActive && idx === 1) || (verActive && idx === 1);
          const nodeColor = isVerified
            ? "#25774F"
            : isConstraint
              ? "#1D4ED8"
              : isSignal
                ? "#F75440"
                : simActive
                  ? "#FFFFFF"
                  : "rgba(255,255,255,0.38)";
          return (
            <g key={out.id}>
              <rect x="598" y={out.y - 4} width="8" height="8" fill={nodeColor} />
              <text
                x="618"
                y={out.y - 2}
                fill={simActive || verActive ? "#FFFFFF" : "rgba(255,255,255,0.62)"}
                fontSize="13.5"
                fontWeight="500"
                fontFamily="var(--font-display), sans-serif"
              >
                {out.label}
              </text>
              <text
                x="618"
                y={out.y + 12}
                fill="rgba(255,255,255,0.45)"
                fontSize="9.5"
                fontFamily="var(--font-mono), monospace"
                letterSpacing="0.5"
              >
                {out.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
