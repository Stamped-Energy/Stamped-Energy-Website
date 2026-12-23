import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { progress } from "../motion";
import { colours, fonts, type } from "../tokens";

export interface NoteHighlight {
  phrase: string;
  /** local frame the 0.3s sweep starts */
  at: number;
  colour: string;
  /** optional later colour change (Granola move: the box turns white on coral) */
  recolour?: { at: number; colour: string };
}

export interface WallOfNoteProps {
  text: string;
  highlights: NoteHighlight[];
  /** px per second, up and to the left */
  crawl?: number;
  rotate?: number;
  origin?: { x: number; y: number };
  textColour?: string;
}

/** The handover note at wall size, crawling, with marker sweeps over key phrases. */
export const WallOfNote: React.FC<WallOfNoteProps> = ({
  text, highlights, crawl = 120, rotate = -2, origin = { x: -40, y: 40 }, textColour = colours.ink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = (frame / fps) * crawl;
  const parts = split(text, highlights.map((h) => h.phrase));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: origin.x,
          top: origin.y,
          width: 2300,
          transform: `translate(${-d * 0.45}px, ${-d}px) rotate(${rotate}deg)`,
          transformOrigin: "0 0",
          fontFamily: fonts.display,
          fontSize: type.wall.size,
          fontWeight: type.wall.weight,
          letterSpacing: type.wall.tracking,
          lineHeight: type.wall.lineHeight,
          color: textColour,
        }}
      >
        {parts.map((p, i) => {
          const h = p.highlight === undefined ? undefined : highlights[p.highlight];
          if (!h) return <span key={i}>{p.text}</span>;
          const k = progress(frame, h.at, Math.round(0.3 * fps));
          const c = h.recolour && frame >= h.recolour.at ? h.recolour.colour : h.colour;
          return (
            <span
              key={i}
              style={{
                backgroundImage: `linear-gradient(${c}, ${c})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: `${k * 100}% 100%`,
                boxDecorationBreak: "clone",
                WebkitBoxDecorationBreak: "clone",
                padding: "0 0.08em",
                margin: "0 -0.08em",
                color: colours.ink,
              }}
            >
              {p.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

function split(text: string, phrases: string[]) {
  const out: { text: string; highlight?: number }[] = [];
  let rest = text;
  while (rest) {
    let best = -1, bestAt = Infinity;
    phrases.forEach((p, i) => { const a = rest.indexOf(p); if (a >= 0 && a < bestAt) { best = i; bestAt = a; } });
    if (best < 0) { out.push({ text: rest }); break; }
    if (bestAt > 0) out.push({ text: rest.slice(0, bestAt) });
    out.push({ text: phrases[best], highlight: best });
    rest = rest.slice(bestAt + phrases[best].length);
  }
  return out;
}
