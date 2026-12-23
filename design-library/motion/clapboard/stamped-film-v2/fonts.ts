/** Deck faces (DM Sans, Spline Sans Mono, both OFL), so the film matches the decks. */
import { loadFont } from "@remotion/fonts";
import sans400 from "./fonts/DMSans-Regular.ttf";
import sans500 from "./fonts/DMSans-Medium.ttf";
import sans600 from "./fonts/DMSans-SemiBold.ttf";
import mono400 from "./fonts/SplineSansMono-Regular.ttf";
import mono500 from "./fonts/SplineSansMono-Medium.ttf";

loadFont({ family: "DM Sans", url: sans400, weight: "400" });
loadFont({ family: "DM Sans", url: sans500, weight: "500" });
loadFont({ family: "DM Sans", url: sans600, weight: "600" });
loadFont({ family: "Spline Sans Mono", url: mono400, weight: "400" });
loadFont({ family: "Spline Sans Mono", url: mono500, weight: "500" });

export const sans = "'DM Sans', system-ui, sans-serif";
export const mono = "'Spline Sans Mono', ui-monospace, monospace";
