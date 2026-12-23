import { AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame } from "remotion";
import { FOOTAGE_GRADE, Grain } from "../components/Grain";
import { Placeholder } from "../components/Placeholder";
import { WordReveal } from "../components/WordReveal";
import { MEDIA, hasMedia, mediaSrc } from "../media";
import { LINES, SCENES } from "../timing";
import { colours, fonts, frame as F, type } from "../tokens";

/** Frames the footage keeps running under the S14 coral flood. */
export const S13_TAIL = 13;

const Footage: React.FC = () => {
  if (hasMedia("forge")) return <OffthreadVideo src={mediaSrc("forge")} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: FOOTAGE_GRADE }} />;
  if (hasMedia("forgeStill")) return <Img src={mediaSrc("forgeStill")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: FOOTAGE_GRADE }} />;
  return <Placeholder label={MEDIA.forge.label} />;
};

export const S13PointOfView: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, SCENES.S13.length + S13_TAIL], [1, 1.06]);
  const line = LINES.find((l) => l.id === "pov")!;
  return (
    <AbsoluteFill style={{ background: colours.greenBand }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        <Footage />
      </AbsoluteFill>
      <Grain />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: F.height * 0.4, background: colours.greenBand, opacity: 0.35 }} />
      <div style={{ position: "absolute", left: F.marginX, right: F.marginX, bottom: F.height - 900 - type.hero.size * 0.22 }}>
        <WordReveal
          text={line.text}
          start={line.start - SCENES.S13.from}
          style={{ fontFamily: fonts.display, fontSize: type.hero.size, fontWeight: type.hero.weight, letterSpacing: type.hero.tracking, lineHeight: type.hero.lineHeight, color: colours.onDark.wordmark }}
        />
      </div>
    </AbsoluteFill>
  );
};
