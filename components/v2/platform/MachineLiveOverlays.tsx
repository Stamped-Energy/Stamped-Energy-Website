"use client";

import { memo } from "react";

type OverlayProps = {
  /** 0 = ambient/inactive, 1 = actively focused machine */
  focus: number;
};

/**
 * Live mechanical overlay aligned to rotary-kiln-light.svg (viewBox 0 0 760 520).
 */
export const KilnLiveOverlay = memo(function KilnLiveOverlay({ focus }: OverlayProps) {
  const accentOpacity = 0.44 + focus * 0.56;

  return (
    <svg
      viewBox="0 0 760 520"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      aria-hidden
    >
      <defs>
        <radialGradient id="kiln-burner-rad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F75440" stopOpacity="0.94" />
          <stop offset="45%" stopColor="#FF8854" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#F75440" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kiln-thermal-shell" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F75440" stopOpacity="0.06" />
          <stop offset="65%" stopColor="#F75440" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F75440" stopOpacity="0.48" />
        </linearGradient>
      </defs>

      {/* Inlet feed pulses entering chute */}
      <g opacity={0.45 + focus * 0.5}>
        <line
          x1="168"
          y1="88"
          x2="200"
          y2="148"
          stroke="#F75440"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="6 18"
          className="kiln-feed-stream"
        />
        <line
          x1="176"
          y1="85"
          x2="208"
          y2="145"
          stroke="#0B0E11"
          strokeOpacity="0.28"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="4 20"
          className="kiln-feed-stream"
          style={{ animationDelay: "-0.7s" }}
        />
      </g>

      {/* Internal drum heat shimmer band */}
      <line
        x1="215"
        y1="194"
        x2="478"
        y2="275"
        stroke="url(#kiln-thermal-shell)"
        strokeWidth="44"
        strokeLinecap="round"
        opacity={0.18 + focus * 0.36}
      />

      {/* Rotating riding tyre 1 hatch ring */}
      <g transform="translate(278 214) rotate(17.2)" opacity={accentOpacity}>
        <ellipse cx="0" cy="0" rx="14" ry="37" fill="none" stroke="#0B0E11" strokeOpacity="0.48" strokeWidth="2.4" strokeDasharray="5 9" className="kiln-band-spin" />
        <ellipse cx="6" cy="0" rx="14" ry="37" fill="none" stroke="#F75440" strokeOpacity={0.35 + focus * 0.55} strokeWidth="1.8" strokeDasharray="4 10" className="kiln-band-spin" />
      </g>

      {/* Rotating girth gear teeth ring */}
      <g transform="translate(375 243) rotate(17.2)" opacity={accentOpacity}>
        <ellipse cx="0" cy="0" rx="16" ry="40" fill="none" stroke="#F75440" strokeWidth="3.2" strokeDasharray="3.5 6.5" className="kiln-gear-spin" />
        <ellipse cx="-8" cy="0" rx="15" ry="36" fill="none" stroke="#0B0E11" strokeOpacity="0.4" strokeWidth="1.8" strokeDasharray="4 10" className="kiln-gear-spin" />
      </g>

      {/* Rotating riding tyre 2 */}
      <g transform="translate(454 267) rotate(17.2)" opacity={accentOpacity}>
        <ellipse cx="0" cy="0" rx="12" ry="32" fill="none" stroke="#0B0E11" strokeOpacity="0.42" strokeWidth="2" strokeDasharray="5 9" className="kiln-band-spin" />
      </g>

      {/* Burner thermal pulse inside cutaway firing hood */}
      <circle cx="516" cy="288" r="30" fill="url(#kiln-burner-rad)" className="kiln-burner-glow" opacity={0.28 + focus * 0.68} />
      <circle cx="516" cy="288" r="9" fill="#F75440" fillOpacity={0.2 + focus * 0.56} className="kiln-burner-glow" style={{ animationDelay: "-0.8s" }} />

      {/* Shell pyrometer live scan beam */}
      <line x1="459" y1="196" x2="452" y2="236" stroke="#F75440" strokeWidth="1.8" strokeDasharray="3 4" opacity={0.42 + focus * 0.58} className="kiln-feed-stream" />

      {/* Highlighted pyrometer live sensor beacon */}
      <g transform="translate(463 184)">
        <circle cx="0" cy="0" r="9" fill="none" stroke="#F75440" strokeWidth="2" className="iso-beacon-ping" opacity={0.55 + focus * 0.45} />
        <circle cx="0" cy="0" r="4" fill="#F75440" />
        <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
});

/**
 * Live mechanical overlay aligned to heat-exchanger-light.svg (viewBox 0 0 760 520).
 */
export const HeatExchangerLiveOverlay = memo(function HeatExchangerLiveOverlay({ focus }: OverlayProps) {
  const accentOpacity = 0.46 + focus * 0.54;

  return (
    <svg viewBox="0 0 760 520" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* Upper inlet stream flow */}
      <path d="M 192 94 L 246 112 Q 266 118 267 146" fill="none" stroke="#F75440" strokeWidth="3" strokeLinecap="round" strokeDasharray="8 20" opacity={accentOpacity} className="hx-tube-flow" />

      {/* Tube bundle cutaway multi-pass thermal streaks */}
      <g opacity={0.48 + focus * 0.52}>
        {[0, 9, 18, 27].map((dy, i) => (
          <line
            key={dy}
            x1={290}
            y1={168 + dy}
            x2={378}
            y2={193 + dy}
            stroke={i < 2 ? "#F75440" : "#2563EB"}
            strokeOpacity={i < 2 ? 0.85 : 0.48}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="10 18"
            className={i < 2 ? "hx-tube-flow" : "hx-tube-flow-reverse"}
            style={{ animationDelay: String(-i * 0.35) + "s" }}
          />
        ))}
      </g>

      {/* Right bypass valve manifold flow */}
      <path d="M 526 202 Q 530 180 554 188 L 598 204 L 598 345 L 552 330" fill="none" stroke="#F75440" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="9 22" opacity={0.38 + focus * 0.6} className="hx-tube-flow" />

      {/* Live oscillating pressure gauge needle */}
      <g transform="translate(267 94)" opacity={0.75 + focus * 0.25}>
        <line x1="0" y1="0" x2="0" y2="-8" stroke="#F75440" strokeWidth="1.8" strokeLinecap="round" className="hx-gauge-needle" />
        <circle cx="0" cy="0" r="1.8" fill="#0B0E11" />
      </g>

      {/* Front flange outlet flow indicator */}
      <line x1="348" y1="274" x2="386" y2="250" stroke="#2563EB" strokeOpacity={0.38 + focus * 0.4} strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 14" className="hx-tube-flow-reverse" />

      {/* Outlet temperature transmitter beacon */}
      <g transform="translate(390 212)">
        <circle cx="0" cy="0" r="9" fill="none" stroke="#F75440" strokeWidth="2" className="iso-beacon-ping" opacity={0.55 + focus * 0.45} />
        <circle cx="0" cy="0" r="4" fill="#F75440" />
        <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
});

/**
 * Live mechanical overlay aligned to cooling-tower-light.svg (viewBox 0 0 760 560).
 */
export const CoolingTowerLiveOverlay = memo(function CoolingTowerLiveOverlay({ focus }: OverlayProps) {
  const accentOpacity = 0.48 + focus * 0.52;

  return (
    <svg viewBox="0 0 760 560" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* Rising evaporative vapour plumes above fan stack */}
      <g opacity={0.4 + focus * 0.48}>
        {[
          { cx: 344, cy: 112, r: 22, delay: "0s" },
          { cx: 368, cy: 102, r: 26, delay: "-1.1s" },
          { cx: 356, cy: 118, r: 19, delay: "-2.2s" },
        ].map((p, i) => (
          <ellipse
            key={i}
            cx={p.cx}
            cy={p.cy}
            rx={p.r}
            ry={p.r * 0.52}
            fill="#9BA3AC"
            fillOpacity="0.3"
            className="ct-vapor-wisp"
            style={{ animationDelay: p.delay }}
          />
        ))}
      </g>

      {/* Continuously spinning 6-blade exhaust fan in true isometric ellipse */}
      <g transform="translate(362 162) scale(1 0.44)">
        <g className="ct-fan-rotor" opacity={0.68 + focus * 0.32}>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <path
              key={deg}
              d="M -3 -6 L 4 -6 L 10 -46 Q 0 -51 -9 -45 Z"
              fill={deg % 120 === 0 ? "#F75440" : "#0B0E11"}
              fillOpacity={deg % 120 === 0 ? 0.55 + focus * 0.35 : 0.28}
              transform={"rotate(" + deg + ")"}
            />
          ))}
          <circle cx="0" cy="0" r="10" fill="#0B0E11" fillOpacity="0.65" />
          <circle cx="0" cy="0" r="4" fill="#F75440" />
        </g>
      </g>

      {/* Animated falling water spray curtains across cutaway fill pack */}
      <g opacity={0.44 + focus * 0.5}>
        {[278, 298, 318, 338, 358, 378, 398].map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1={256 + (idx % 3) * 5}
            x2={x}
            y2={316 + (idx % 2) * 14}
            stroke="#2563EB"
            strokeOpacity="0.54"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="4 10"
            className="ct-spray-line"
            style={{ animationDelay: String(-idx * 0.22) + "s" }}
          />
        ))}
      </g>

      {/* Side hot-water riser flow pulse */}
      <path d="M 505 270 L 528 282 L 534 398 L 568 418" fill="none" stroke="#F75440" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="8 20" opacity={accentOpacity} className="hx-tube-flow" />

      {/* Cold water basin outflow pulse */}
      <line x1="504" y1="428" x2="554" y2="450" stroke="#2563EB" strokeOpacity={0.42 + focus * 0.45} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="6 14" className="hx-tube-flow" />

      {/* Gearbox accelerometer beacon */}
      <g transform="translate(352 86)">
        <circle cx="0" cy="0" r="9" fill="none" stroke="#F75440" strokeWidth="2" className="iso-beacon-ping" opacity={0.55 + focus * 0.45} />
        <circle cx="0" cy="0" r="4" fill="#F75440" />
        <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
});

/**
 * Live mechanical overlay aligned to control-cabinet-light.svg (viewBox 0 0 760 520).
 */
export const CabinetLiveOverlay = memo(function CabinetLiveOverlay({ focus }: OverlayProps) {
  const accentOpacity = 0.5 + focus * 0.5;

  return (
    <svg viewBox="0 0 760 520" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {/* Door pilot status indicators */}
      <g opacity={0.68 + focus * 0.32}>
        <circle cx="145" cy="148" r="3.4" fill="#16A34A" className="cab-led-a" />
        <circle cx="165" cy="146" r="3.4" fill="#F75440" className="cab-led-b" />
        <circle cx="185" cy="144" r="3.4" fill="#2563EB" className="cab-led-c" />
      </g>

      {/* Live cycling PLC CPU & I/O status LEDs */}
      <g opacity={0.6 + focus * 0.4}>
        {[
          { x: 484, y: 222, cls: "cab-led-a", color: "#16A34A" },
          { x: 492, y: 224, cls: "cab-led-b", color: "#F75440" },
          { x: 521, y: 228, cls: "cab-led-c", color: "#16A34A" },
          { x: 541, y: 232, cls: "cab-led-d", color: "#16A34A" },
          { x: 562, y: 236, cls: "cab-led-b", color: "#F75440" },
          { x: 583, y: 240, cls: "cab-led-a", color: "#2563EB" },
          { x: 604, y: 244, cls: "cab-led-c", color: "#16A34A" },
          { x: 486, y: 300, cls: "cab-led-d", color: "#16A34A" },
          { x: 512, y: 305, cls: "cab-led-a", color: "#16A34A" },
          { x: 538, y: 310, cls: "cab-led-b", color: "#F75440" },
          { x: 564, y: 315, cls: "cab-led-c", color: "#16A34A" },
          { x: 590, y: 320, cls: "cab-led-d", color: "#2563EB" },
          { x: 616, y: 325, cls: "cab-led-a", color: "#16A34A" },
        ].map((led, i) => (
          <circle key={i} cx={led.x} cy={led.y} r="2.3" fill={led.color} className={led.cls} />
        ))}
      </g>

      {/* Active data pulses travelling along gateway patch cables */}
      <path d="M 432 246 Q 430 278 446 286" fill="none" stroke="#F75440" strokeWidth="2.4" strokeDasharray="6 14" opacity={accentOpacity} className="hx-tube-flow" />
      <path d="M 455 248 Q 470 256 484 244" fill="none" stroke="#F75440" strokeWidth="2.4" strokeDasharray="5 12" opacity={accentOpacity} className="hx-tube-flow" style={{ animationDelay: "-0.6s" }} />

      {/* Downward telemetry stream into floor conduit gland */}
      <line x1="422" y1="292" x2="422" y2="365" stroke="#F75440" strokeWidth="2.4" strokeDasharray="6 14" opacity={0.44 + focus * 0.56} className="ct-spray-line" />

      {/* Spinning side cabinet exhaust filter fan */}
      <g transform="translate(646 202) scale(0.46 1)">
        <g className="ct-fan-rotor" opacity={0.5 + focus * 0.45}>
          {[0, 90, 180, 270].map((deg) => (
            <rect key={deg} x="-3" y="-18" width="6" height="16" rx="2" fill="#0B0E11" fillOpacity="0.45" transform={"rotate(" + deg + ")"} />
          ))}
        </g>
      </g>

      {/* Edge gateway sensor beacon */}
      <g transform="translate(442 194)">
        <circle cx="0" cy="0" r="9" fill="none" stroke="#F75440" strokeWidth="2" className="iso-beacon-ping" opacity={0.55 + focus * 0.45} />
        <circle cx="0" cy="0" r="4" fill="#F75440" />
        <circle cx="0" cy="0" r="1.6" fill="#FFFFFF" />
      </g>
    </svg>
  );
});

/**
 * Compact live animated telemetry trace shown inside each floating Agent card.
 * Pure illustrative operational curve, zero numeric claims.
 */
export function AgentLiveSparkline({ variant }: { variant: string }) {
  const path =
    variant === "process"
      ? "M0 28 L18 26 L34 23 L52 21 L68 15 L82 11 L96 14 L114 21 L132 23 L150 28 L168 26 L184 23 L202 21 L218 15 L232 11 L246 14 L264 21 L282 23 L300 28"
      : variant === "quality"
        ? "M0 25 L20 23 L38 20 L54 13 L70 22 L88 25 L108 23 L128 15 L150 25 L170 23 L188 20 L204 13 L220 22 L238 25 L258 23 L278 15 L300 25"
        : variant === "planning"
          ? "M0 28 L24 28 L24 16 L62 16 L62 21 L98 21 L98 10 L150 10 L150 28 L174 28 L174 16 L212 16 L212 21 L248 21 L248 10 L300 10"
          : "M0 24 L16 24 L22 11 L28 31 L34 21 L72 21 L78 7 L84 32 L90 22 L150 24 L166 24 L172 11 L178 31 L184 21 L222 21 L228 7 L234 32 L240 22 L300 24";

  const area = path + " L300 38 L0 38 Z";
  const gradId = "spark-grad-" + variant;

  return (
    <div className="relative h-10 w-full overflow-hidden rounded-lg border border-[#0B0E11]/[0.06] bg-[#F6F6F3] px-2">
      <div className="pointer-events-none absolute inset-x-0 top-[11px] border-t border-dashed border-[#F75440]/50" aria-hidden />
      <span className="pointer-events-none absolute right-2 top-[3px] font-mono text-[0.52rem] font-medium uppercase tracking-[0.1em] text-[#F75440]/80">
        Band
      </span>
      <div className="relative h-full w-full overflow-hidden">
        <svg viewBox="0 0 300 38" preserveAspectRatio="none" className="cab-waveform-track h-full w-[200%]" aria-hidden>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F75440" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#F75440" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={area} fill={"url(#" + gradId + ")"} />
          <path d={path} fill="none" stroke="#F75440" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
