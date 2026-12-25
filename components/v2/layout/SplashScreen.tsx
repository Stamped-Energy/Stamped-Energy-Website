import { SPLASH_SCRIPT } from "@/lib/motion/splash-script";

/**
 * The first thing in the page, so it is drawn before anything else. Sent as plain HTML: it starts without waiting for
 * React, and a browser without script never sees it.
 */
export function SplashScreen() {
  return (
    <div
      id="splash"
      className="v2-splash"
      aria-hidden
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: `<canvas style="background:#fff"></canvas><script>${SPLASH_SCRIPT}</script>` }}
    />
  );
}
