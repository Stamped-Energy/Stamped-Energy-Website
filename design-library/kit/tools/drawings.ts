/** Every approved drawing, by name. Add a new one here to see it in the sheet and export it as a vector. */
import { drawAgentMarks } from "@/components/v2/agents/agent-marks";
import { drawEquipment } from "@/components/v2/home/decisions/equipment";
import { drawMaterial } from "@/components/v2/home/decisions/material";
import { drawOrder } from "@/components/v2/home/decisions/order";
import { drawSettings } from "@/components/v2/home/decisions/settings";
import { RESULT_FIGURES } from "@/components/v2/home/result-figures";

import { drawRecorder } from "../templates/drawing";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, f: number, font: string) => void;
type Drawing = { draw: Draw; size: [number, number]; phone: [number, number]; still: number; moments: number[] };
const middle = (draw: Draw): Draw => (ctx, ...rest) => {
  ctx.textBaseline = "middle";
  draw(ctx, ...rest);
};
const agent = (n: number): Draw => (ctx, w, h, f, font) => drawAgentMarks(ctx, w, h, n, f, 0, font);
const result = (n: number): Draw => (ctx, w, h, f, font) => RESULT_FIGURES[n](ctx, w, h, f, { type: font, hand: "Kalam, Segoe Print, cursive" });
const wide = { size: [1300, 430] as [number, number], phone: [350, 400] as [number, number], moments: [0.1, 0.25, 0.42, 0.52, 0.66, 0.95] };
const card = { size: [600, 440] as [number, number], phone: [320, 240] as [number, number], moments: [0, 0.2, 0.4, 0.55, 0.75, 1] };

const record = { size: [1300, 340] as [number, number], phone: [350, 230] as [number, number], moments: [0, 0.2, 0.4, 0.6, 0.8, 1] };

export const DRAWINGS: Record<string, Drawing> = {
  "order-schedule": { draw: middle(drawOrder), still: 0.95, ...wide },
  "furnace-contour-map": { draw: middle(drawSettings), still: 0.95, ...wide },
  "steel-structure": { draw: middle(drawMaterial), still: 0.95, ...wide },
  "plant-layout": { draw: middle(drawEquipment), still: 0.95, ...wide },
  "starter-recorder": { draw: middle(drawRecorder), still: 1, ...wide },
  "result-scrap-tally": { draw: result(0), still: 1, ...record },
  "result-run-strip": { draw: result(1), still: 1, ...record },
  "result-output-chart": { draw: result(2), still: 1, ...record },
  "result-half-hour-meter": { draw: result(3), still: 1, ...record },
  "result-dispatch-register": { draw: result(4), still: 1, ...record },
  "agent-process": { draw: agent(0), still: 1, ...card },
  "agent-quality": { draw: agent(1), still: 1, ...card },
  "agent-planning": { draw: agent(2), still: 0.5, ...card },
  "agent-maintenance": { draw: agent(3), still: 1, ...card },
};
