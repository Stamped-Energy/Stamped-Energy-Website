// Presenting: arrows or space to move, F for full screen, N for speaker notes. ?all lays every slide out for export.
if (!location.search.includes("all")) {
  const s = [...document.querySelectorAll(".slide")]; let i = Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1), n;
  const show = k => { i = Math.max(0, Math.min(s.length - 1, k)); s.forEach((e, j) => e.classList.toggle("on", j === i)); history.replaceState(null, "", "#" + (i + 1)); if (n) n.innerHTML = s[i].querySelector(".notes")?.innerHTML || "No notes"; };
  const fit = () => document.body.style.setProperty("--fit", Math.min(innerWidth / 1920, innerHeight / 1080));
  window.stampedReady.then(() => { document.body.classList.add("show"); fit(); show(i); }); addEventListener("resize", fit);
  addEventListener("keydown", e => {
    if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(e.key)) { e.preventDefault(); show(i + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); show(i - 1); }
    else if (/^f$/i.test(e.key)) document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    else if (/^n$/i.test(e.key)) { if (n) { n.remove(); n = null; } else { n = document.body.appendChild(document.createElement("aside")); n.style.cssText = "position:fixed;left:0;right:0;bottom:0;background:#fff;padding:24px;font-size:18px;z-index:9;border-top:1px solid #0B0E11"; show(i); } }
  });
}
