import { Img } from "remotion";
import markOnDark from "../../../../../brands/stamped/assets/logo/stamped-mark-on-dark.svg";

/** The plain Stamped mark (#FF6A55, for green_band) from the brand pack. */
export const Mark: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={markOnDark} width={size} height={size} style={{ display: "block", ...style }} />
);
