import { loadFont as loadGoogleFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont } from "@remotion/fonts";
import geistRegular from "@geist-fonts/geist-sans/Geist-Regular.woff2";
import geistMedium from "@geist-fonts/geist-sans/Geist-Medium.woff2";
import geistSemiBold from "@geist-fonts/geist-sans/Geist-SemiBold.woff2";
import geistMonoRegular from "@geist-fonts/geist-mono/GeistMono-Regular.woff2";

// Geist is not in @remotion/google-fonts 4.0.272, so it loads from Vercel's OFL `geist` package.
loadGoogleFont("normal", { weights: ["500", "600"], subsets: ["latin"] });
loadFont({ family: "Geist", url: geistRegular, weight: "400" });
loadFont({ family: "Geist", url: geistMedium, weight: "500" });
loadFont({ family: "Geist", url: geistSemiBold, weight: "600" });
loadFont({ family: "Geist Mono", url: geistMonoRegular, weight: "400" });
// Paperwork plates only: ballpoint entries and the marker note.
loadKalam("normal", { weights: ["400"], subsets: ["latin"] });
loadMarker("normal", { weights: ["400"], subsets: ["latin"] });
