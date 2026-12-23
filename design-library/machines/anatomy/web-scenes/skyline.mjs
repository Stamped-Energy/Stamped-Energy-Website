// The footer: one works, drawn as a wide row of buildings.
import * as W from "./works.mjs";
// `t` runs across the picture, `n` towards the viewer.
const at = (t, n) => [(t + n) / 2, (n - t) / 2];
const put = (make, t, n, o) => (K) => { const [x, y] = at(t, n); make(x, y, o)(K); };
const ROW = [];
const add = (make, t, n, o) => ROW.push([make, t, n, o]);
// Behind: towers and chimneys. Then halls and tanks. In front: sheds that run off the bottom edge.
for (const [t, r, h] of [[-1010, 54, 164], [-880, 50, 150], [330, 56, 172], [470, 52, 158]]) add(W.tower, t, -150, { r, h });
for (const [t, h] of [[-700, 236], [-630, 206], [-150, 268], [-84, 232], [-18, 250], [690, 244], [1010, 224]]) add(W.stack, t, -120, { h, r: 12 });
add(W.hall, -900, 40, { w: 210, d: 112, h: 58, teeth: 5 });
add(W.tanks, -560, 0, { n: 4, r: 25, h: 66 });
add(W.hall, -290, 30, { w: 220, d: 120, h: 64, teeth: 5 });
add(W.office, 40, -40, { w: 60, d: 52, h: 96 });
add(W.tanks, 190, 20, { n: 4, r: 25, h: 66 });
add(W.hall, 480, 60, { w: 200, d: 112, h: 58, teeth: 5 });
add(W.tanks, 830, -20, { n: 3, r: 27, h: 70 });
add(W.hall, 1010, 80, { w: 170, d: 110, h: 56, teeth: 4 });
for (const [t, w] of [[-1080, 170], [-800, 150], [-420, 190], [-70, 150], [330, 180], [640, 150], [900, 160]]) add(W.shed, t, 300, { w, d: 78, h: 42, vents: Math.round(w / 45) });
for (const t of [-560, -490, 130, 200, 268, 1130]) add(W.silo, t, 330, { r: 23, h: 104 });
export default { finishes: ["hot"], layers: { works: (K) => ROW.forEach(([m, t, n, o]) => put(m, t, n, o)(K)) } };
