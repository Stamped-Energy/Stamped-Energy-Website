/**
 * Reduced motion shows a scene as a few finished pictures. Nothing travels, but a hard cut between two of them is
 * jarring, so each new picture fades up instead. The matching fade for the words is in `styles/v2-editorial.css`.
 */
export function softCut(scene: HTMLElement | null) {
  scene?.querySelectorAll("canvas").forEach((canvas) => {
    canvas.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
  });
}
