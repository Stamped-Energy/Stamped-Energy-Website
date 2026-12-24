/** A small stand-in for a canvas context that writes SVG, so approved drawings can be opened and edited in Figma or Illustrator. */
type M = [number, number, number, number, number, number];
const mul = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const n = (v: number) => String(Math.round(v * 100) / 100);
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function svgContext(width: number, height: number) {
  const out: string[] = [];
  const defs: string[] = [];
  let path = "";
  let clips: string[] = [];
  const first = { m: [1, 0, 0, 1, 0, 0] as M, clip: 0, globalAlpha: 1, fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter", font: "14px sans-serif", textAlign: "left", textBaseline: "alphabetic", dash: [] as number[], shadowBlur: 0, shadowColor: "", shadowOffsetY: 0 };
  let s = { ...first };
  const stack: { s: typeof s; clips: string[] }[] = [];
  const pt = (x: number, y: number) => `${n(s.m[0] * x + s.m[2] * y + s.m[4])} ${n(s.m[1] * x + s.m[3] * y + s.m[5])}`;
  const zoom = () => Math.sqrt(Math.abs(s.m[0] * s.m[3] - s.m[1] * s.m[2]));
  const put = (tag: string) => out.push(clips.length ? clips.reduceRight((inner, id) => `<g clip-path="url(#${id})">${inner}</g>`, tag) : tag);
  const look = () => (s.globalAlpha < 1 ? ` opacity="${n(s.globalAlpha)}"` : "");
  const size = () => Number(/([\d.]+)px/.exec(s.font)?.[1] ?? 14);
  const api = {
    canvas: { clientWidth: width, clientHeight: height, width, height },
    save: () => void stack.push({ s: { ...s, m: [...s.m] as M, dash: [...s.dash] }, clips: [...clips] }),
    restore: () => {
      const last = stack.pop();
      if (last) [s, clips] = [last.s, last.clips];
    },
    translate: (x: number, y: number) => void (s.m = mul(s.m, [1, 0, 0, 1, x, y])),
    scale: (x: number, y: number) => void (s.m = mul(s.m, [x, 0, 0, y, 0, 0])),
    rotate: (a: number) => void (s.m = mul(s.m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0])),
    beginPath: () => void (path = ""),
    closePath: () => void (path += "Z"),
    moveTo: (x: number, y: number) => void (path += `M${pt(x, y)}`),
    lineTo: (x: number, y: number) => void (path += `${path ? "L" : "M"}${pt(x, y)}`),
    quadraticCurveTo: (a: number, b: number, x: number, y: number) => void (path += `Q${pt(a, b)} ${pt(x, y)}`),
    rect: (x: number, y: number, w: number, h: number) => void (path += `M${pt(x, y)}L${pt(x + w, y)}L${pt(x + w, y + h)}L${pt(x, y + h)}Z`),
    arc: (x: number, y: number, r: number, a: number, b: number, back = false) => {
      const turn = back ? -((a - b + Math.PI * 4) % (Math.PI * 2) || Math.PI * 2) : Math.min(Math.PI * 2, b - a);
      const R = n(r * zoom());
      path += `${path && !path.endsWith("Z") ? "L" : "M"}${pt(x + Math.cos(a) * r, y + Math.sin(a) * r)}`;
      for (const k of [0.5, 1]) path += `A${R} ${R} 0 0 ${turn > 0 ? 1 : 0} ${pt(x + Math.cos(a + turn * k) * r, y + Math.sin(a + turn * k) * r)}`;
    },
    roundRect: (x: number, y: number, w: number, h: number, r: number = 0) => {
      const q = Math.max(0, Math.min(r, w / 2, h / 2));
      if (q < 0.01) return api.rect(x, y, w, h);
      const R = n(q * zoom());
      const c = (px: number, py: number) => `A${R} ${R} 0 0 1 ${pt(px, py)}`;
      path += `M${pt(x + q, y)}L${pt(x + w - q, y)}${c(x + w, y + q)}L${pt(x + w, y + h - q)}${c(x + w - q, y + h)}L${pt(x + q, y + h)}${c(x, y + h - q)}L${pt(x, y + q)}${c(x + q, y)}Z`;
    },
    clip: () => {
      const id = `c${defs.length}`;
      defs.push(`<clipPath id="${id}"><path d="${path}"/></clipPath>`);
      clips = [...clips, id];
    },
    fill: () => void (path && put(`<path d="${path}" fill="${s.fillStyle}"${look()}/>`)),
    stroke: () => void (path && put(`<path d="${path}" fill="none" stroke="${s.strokeStyle}" stroke-width="${n(s.lineWidth * zoom())}" stroke-linecap="${s.lineCap}" stroke-linejoin="${s.lineJoin}"${s.dash.length ? ` stroke-dasharray="${s.dash.map((d) => n(d * zoom())).join(" ")}"` : ""}${look()}/>`)),
    fillRect: (x: number, y: number, w: number, h: number) => {
      const keep = path;
      path = "";
      api.rect(x, y, w, h);
      api.fill();
      path = keep;
    },
    strokeRect: (x: number, y: number, w: number, h: number) => {
      const keep = path;
      path = "";
      api.rect(x, y, w, h);
      api.stroke();
      path = keep;
    },
    setLineDash: (d: number[]) => void (s.dash = d),
    measureText: (t: string) => ({ width: t.length * size() * 0.52 }),
    fillText: (t: string, x: number, y: number) => put(text(t, x, y, `fill="${s.fillStyle}"`)),
    strokeText: (t: string, x: number, y: number) => put(text(t, x, y, `fill="none" stroke="${s.strokeStyle}" stroke-width="${n(s.lineWidth * zoom())}" stroke-linejoin="round"`)),
  };
  const text = (t: string, x: number, y: number, paint: string) => {
    const px = size() * zoom();
    const [cx, cy] = pt(x, y).split(" ").map(Number);
    const anchor = s.textAlign === "center" ? "middle" : s.textAlign === "right" ? "end" : "start";
    const hand = s.font.includes("Kalam");
    const turn = (Math.atan2(s.m[1], s.m[0]) * 180) / Math.PI;
    return `<text x="${cx}" y="${n(cy + (s.textBaseline === "middle" ? px * 0.35 : 0))}"${Math.abs(turn) > 0.05 ? ` transform="rotate(${n(turn)} ${cx} ${cy})"` : ""} font-family="${hand ? "Kalam, cursive" : "Hanken Grotesk, sans-serif"}" font-weight="${hand ? 400 : 500}" font-size="${n(px)}" text-anchor="${anchor}" ${paint}${look()}>${esc(t)}</text>`;
  };
  const ctx = new Proxy(api as Record<string, unknown>, {
    get: (t, k: string) => (k in t ? t[k] : (s as Record<string, unknown>)[k]),
    set: (_, k: string, v) => ((s as Record<string, unknown>)[k] = v, true),
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n<defs>${defs.join("")}</defs>\n${out.join("\n")}\n</svg>\n` };
}
