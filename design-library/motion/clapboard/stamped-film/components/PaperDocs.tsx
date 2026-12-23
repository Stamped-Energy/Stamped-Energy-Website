/**
 * Plant paperwork typeset from PAPERWORK.md for v1 (no AI images). The restaged shoot replaces these
 * when its files exist (media.ts). Sizes are A4 at 1240×1754 px; scenes scale them.
 */
import { random } from "remotion";
import { fonts } from "../tokens";

export const A4 = { w: 1240, h: 1754 } as const;

const PAPER = "#F4F0E6";
const PRINT = "#2E302D";
const RULE = "#9EA29C";
const BALLPOINT = "#26418F";
const PENCIL = "#8A8C88";
const HAND = "Kalam, cursive";
export const MARKER_FONT = "'Permanent Marker', cursive";

const jitter = (key: string, amp: number) => (random(key) - 0.5) * 2 * amp;

const Hand: React.FC<{ k: string; colour?: string; size?: number; children: React.ReactNode }> = ({ k, colour = BALLPOINT, size = 34, children }) => (
  <span style={{ fontFamily: HAND, fontSize: size, color: colour, display: "inline-block", transform: `translate(${jitter(k + "x", 4)}px, ${jitter(k + "y", 3)}px) rotate(${jitter(k + "r", 1.2)}deg)` }}>
    {children}
  </span>
);

const Sheet: React.FC<{ children: React.ReactNode; fold?: boolean; style?: React.CSSProperties }> = ({ children, fold = true, style }) => (
  <div style={{ position: "relative", width: A4.w, height: A4.h, background: PAPER, boxShadow: "0 2px 6px rgba(0,0,0,.18), 0 18px 40px rgba(0,0,0,.12)", overflow: "hidden", ...style }}>
    {fold ? <div style={{ position: "absolute", left: 0, right: 0, top: A4.h / 2, height: 2, background: "rgba(0,0,0,.05)" }} /> : null}
    {children}
  </div>
);

const Printed: React.FC<{ size?: number; weight?: number; mono?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 24, weight = 500, mono, children, style }) => (
  <span style={{ fontFamily: mono ? fonts.mono : fonts.body, fontSize: size, fontWeight: weight, color: PRINT, letterSpacing: mono ? "0.04em" : 0, ...style }}>{children}</span>
);

export const LOG = {
  margin: 80,
  tableTop: 330,
  rowH: 92,
  cols: [150, 150, 140, 330, 310],
  rows: [
    ["22:10", "3304", "H1", "Die check, 6 min stop", "Ok"],
    ["23:40", "3307", "H1", "Die check, 8 min stop", "Billets looked hot"],
    ["01:15", "3307", "H1", "Die check, 5 min stop", "Coil left at run power?"],
    ["03:05", "3307", "H1", "Press stop", "Lab result tomorrow"],
  ],
  heads: ["Time", "Lot", "Heater", "Event", "Remarks"],
  noteTop: 1060,
} as const;

/** Centre of the lot cell in the 23:40 row, where the marker circles 3307 (sheet px). */
export const LOT_3307_CELL = {
  x: LOG.margin + LOG.cols[0] + LOG.cols[1] / 2,
  y: LOG.tableTop + LOG.rowH * 2 + LOG.rowH / 2,
};

const NOTE = "Press stopped 4 times for die check. Billets looked hot coming out of H1. Coil left at run power I think. Lab result for 3307 tomorrow. Night shift says Tuesday was fine. Check the Excel. Ask QA before dispatch.";

/** The shift handover log: printed form, ballpoint rows and the note. Children draw on top in sheet px. */
export const HandoverLog: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const w = LOG.cols.reduce((a, b) => a + b, 0);
  return (
    <Sheet style={style}>
      <div style={{ position: "absolute", left: LOG.margin, top: 90, right: LOG.margin, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <Printed size={34} weight={600}>FORGE LINE · SHIFT HANDOVER</Printed>
        <Printed size={20} mono>DOC NO. FMT/PROD/07</Printed>
      </div>
      <div style={{ position: "absolute", left: LOG.margin, top: 170, display: "flex", gap: 56, alignItems: "baseline" }}>
        <Printed size={22}>Date&nbsp;&nbsp;<Hand k="date">14/11</Hand></Printed>
        <Printed size={22}>Shift A / B / <span style={{ border: `2px solid ${BALLPOINT}`, borderRadius: 20, padding: "0 6px" }}>C</span></Printed>
        <Printed size={22}>Signed by&nbsp;&nbsp;<Hand k="sig">R. Patil</Hand></Printed>
      </div>
      <div style={{ position: "absolute", left: LOG.margin, top: LOG.tableTop, width: w, borderTop: `2px solid ${PRINT}` }}>
        <Row cells={LOG.heads.map((h) => <Printed key={h} size={21} weight={600}>{h}</Printed>)} />
        {LOG.rows.map((r, i) => <Row key={i} cells={r.map((c, j) => <Hand key={j} k={`log-${i}-${j}`} size={j >= 3 ? 30 : 34}>{c}</Hand>)} />)}
        {[0, 1, 2].map((i) => <Row key={`e${i}`} cells={LOG.cols.map(() => null)} />)}
      </div>
      <div style={{ position: "absolute", left: LOG.margin, right: LOG.margin, top: LOG.noteTop }}>
        <Printed size={21} weight={600}>Remarks for next shift</Printed>
        <div style={{ marginTop: 18, fontFamily: HAND, fontSize: 34, lineHeight: "62px", color: BALLPOINT, backgroundImage: `repeating-linear-gradient(transparent 0 60px, ${RULE} 60px 61px)`, transform: "rotate(-0.4deg)" }}>
          {NOTE}
        </div>
      </div>
      {children}
    </Sheet>
  );
};

const Row: React.FC<{ cells: React.ReactNode[] }> = ({ cells }) => (
  <div style={{ display: "flex", height: LOG.rowH, borderBottom: `1.5px solid ${RULE}` }}>
    {cells.map((c, i) => (
      <div key={i} style={{ width: LOG.cols[i], borderRight: i < cells.length - 1 ? `1.5px solid ${RULE}` : undefined, display: "flex", alignItems: "center", paddingLeft: 14 }}>{c}</div>
    ))}
  </div>
);

/** Decarb and hardness report: 3304 tested, 3307 pending in pencil. */
export const LabSheet: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const cols = [180, 160, 300, 160, 280];
  const head = ["Lot", "Sample", "Decarb depth (mm)", "Limit", "Result"];
  return (
    <Sheet style={style}>
      <div style={{ position: "absolute", left: 80, top: 90 }}><Printed size={34} weight={600}>DECARB / HARDNESS TEST REPORT</Printed></div>
      <div style={{ position: "absolute", left: 80, top: 150 }}><Printed size={20} mono>LAB · HEAT TREATMENT · FMT/QA/12</Printed></div>
      <div style={{ position: "absolute", left: 80, top: 260, borderTop: `2px solid ${PRINT}` }}>
        {[head, ["3304", "S1", "0.71", "0.8", "Ok"], ["3307", "S1", "", "0.8", "pending"]].map((r, i) => (
          <div key={i} style={{ display: "flex", height: 92, borderBottom: `1.5px solid ${RULE}` }}>
            {r.map((c, j) => (
              <div key={j} style={{ width: cols[j], borderRight: j < 4 ? `1.5px solid ${RULE}` : undefined, display: "flex", alignItems: "center", paddingLeft: 14 }}>
                {i === 0 ? <Printed size={21} weight={600}>{c}</Printed> : <Hand k={`lab-${i}-${j}`} colour={c === "pending" ? PENCIL : BALLPOINT}>{c}</Hand>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Sheet>
  );
};

/** A plain spreadsheet printout with one highlighted row. */
export const ExcelPrintout: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const rows = [
    ["Lot", "Coil power kW", "Billet exit °C", "Decarb mm"],
    ["3301", "470", "1062", "0.62"],
    ["3302", "472", "1065", "0.64"],
    ["3303", "476", "1066", "0.66"],
    ["3304", "488", "1071", "0.71"],
    ["3305", "490", "1072", "0.70"],
    ["3306", "505", "1076", "0.74"],
    ["3307", "520", "1080", ""],
  ];
  const cols = [70, 200, 260, 260, 240];
  return (
    <Sheet fold={false} style={{ background: "#FBFAF7", ...style }}>
      <div style={{ position: "absolute", left: 80, top: 100, fontFamily: "Arial, sans-serif", fontSize: 24, color: PRINT }}>
        <div style={{ display: "flex", background: "#ECECEA" }}>
          {["", "A", "B", "C", "D"].map((c, i) => <div key={i} style={{ width: cols[i], height: 40, border: "1px solid #C8C8C4", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{c}</div>)}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{ display: "flex", background: r[0] === "3307" ? "rgba(255,230,90,.65)" : undefined }}>
            <div style={{ width: cols[0], height: 52, border: "1px solid #C8C8C4", background: "#ECECEA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{i + 1}</div>
            {r.map((c, j) => <div key={j} style={{ width: cols[j + 1], height: 52, border: "1px solid #D8D8D4", display: "flex", alignItems: "center", padding: "0 12px", fontWeight: i === 0 ? 700 : 400, justifyContent: j > 0 && i > 0 ? "flex-end" : "flex-start" }}>{c}</div>)}
          </div>
        ))}
      </div>
    </Sheet>
  );
};

export const BENCH = "#D8D2C6";
