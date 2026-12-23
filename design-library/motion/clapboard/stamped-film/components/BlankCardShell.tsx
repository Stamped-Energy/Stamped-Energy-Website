/**
 * BlankCardShell — white prescription/model card on canvas or coral ground.
 * Granola law: UI scenes (S07, S09, S11, S13) start from this empty shell, then build content live.
 */
import { useCurrentFrame } from "remotion";
import { blankCardSettle } from "../motion";
import { colours, frame as layout, panel, plateShadow } from "../tokens";

export type BlankCardGround = "canvas" | "coral";

export interface BlankCardShellProps {
  /** Card interior width (VIDEO.md presets: 1240–1280). */
  width: number;
  /** Card interior height (620–690). */
  height: number;
  ground?: BlankCardGround;
  /** Local frame when settle animation starts (default 0). */
  settleStart?: number;
  /** When true, render only the card (parent supplies full-frame ground and centreing). */
  embedded?: boolean;
  /** Default false for hero cards that must not clip assembled content. */
  clip?: boolean;
  /** Optional vertical position (px); default centres the card in the frame. */
  top?: number;
  /** `top-center`: fixed top while height grows down (S11 typing expand). */
  growAnchor?: "center" | "top-center";
  /** Top edge px when `growAnchor` is `top-center`. */
  anchorTop?: number;
  /** Flex-centre card on ground (for growing height, e.g. S11 typing). */
  centerOnGround?: boolean;
  /** Render only the white card (parent supplies full-frame ground + centring). */
  cardOnly?: boolean;
  children?: React.ReactNode;
}

const groundColour = (g: BlankCardGround) => (g === "coral" ? colours.coral : colours.canvas);

export const BlankCardShell: React.FC<BlankCardShellProps> = ({
  width,
  height,
  ground = "canvas",
  settleStart = 0,
  embedded = false,
  clip = false,
  top,
  growAnchor = "center",
  anchorTop,
  centerOnGround = false,
  cardOnly = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const settle = blankCardSettle(frame, settleStart);

  const cardLeft = (layout.width - width) / 2;
  const cardTop =
    top !== undefined
      ? top
      : growAnchor === "top-center" && anchorTop !== undefined
        ? anchorTop
        : (layout.height - height) / 2;

  const cardStyle: React.CSSProperties = {
    width,
    height,
    background: colours.surface,
    borderRadius: panel.radius,
    border: embedded ? panel.border : undefined,
    borderLeft: embedded ? undefined : `1px solid ${colours.border}`,
    borderRight: embedded ? undefined : `1px solid ${colours.border}`,
    borderBottom: embedded ? undefined : `1px solid ${colours.border}`,
    borderTop: `${panel.topBorder}px solid ${panel.topAccent}`,
    boxShadow: plateShadow,
    overflow: clip ? "hidden" : "visible",
    ...settle,
    transformOrigin: growAnchor === "top-center" ? "top center" : "center center",
  };

  if (embedded || cardOnly) {
    return <div style={cardStyle}>{children}</div>;
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: groundColour(ground),
        ...(centerOnGround
          ? { display: "flex", alignItems: "center", justifyContent: "center" }
          : undefined),
      }}
    >
      <div
        style={
          centerOnGround
            ? cardStyle
            : { ...cardStyle, position: "absolute", left: cardLeft, top: cardTop }
        }
      >
        {children}
      </div>
    </div>
  );
};