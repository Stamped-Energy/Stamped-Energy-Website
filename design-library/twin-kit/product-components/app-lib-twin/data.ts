/**
 * Plant twin example data for the Forge line at Northfield Works: coverage per machine, studies (typed questions
 * the twin ran), answers and refusals in the r4 format, and change packages that only leave through approval.
 * Dates sit on the example clock (lib/demo/data DEMO_NOW, 6 Dec 14:00 IST). No savings or performance claims.
 */
import geometry from "./floorGeometry.json";

export type Coverage = "modelled" | "history" | "missing" | "stale";
export type Scope = "line" | "forging" | "heat";
export type TwinAgent = "Orders" | "Scheduling" | "Capacity" | "Process change";
export type LiveAgent = "Throughput" | "Quality" | "Uptime" | "Energy";

export const COVERAGE_WORD: Record<Coverage, string> = {
  modelled: "Modelled",
  history: "History only",
  missing: "Not modelled",
  stale: "Stale",
};

export const COVERAGE_MEANING: Record<Coverage, string> = {
  modelled: "A calibrated process model runs this step.",
  history: "No model. The twin uses recorded history for this step, so answers here are wider.",
  missing: "No model and not enough records. Questions this step decides get no answer.",
  stale: "The model is older than its records. It blocks a question only when it is that question's bottleneck.",
};

export const TWIN_AS_OF = "6 Dec, 05:00 IST";
export const TWIN_RERUN_AS_OF = "6 Dec, 06:30 IST";

export interface TwinMachine {
  id: string;
  code: string;
  name: string;
  dept: string;
  buffer: boolean;
  coverage: Coverage;
  calibratedOn?: string;
  /** Component tree node exists for this machine (Uptime may name a component only then). */
  componentTree: boolean;
  /**
   * On the forge-line twin drawing and forge-line coverage census.
   * False for estate-only plant tags (extra heaters, utilities, die store, …).
   */
  onForgeLine?: boolean;
}

/** Codes and names follow Design's Forge line kit in product-shape iter-1 and iter-2 (IH-1, FP-1, TP-1, HT-2 and so on). */
const META: Record<string, { coverage?: Coverage; calibratedOn?: string; componentTree?: boolean }> = {
  ih1: { calibratedOn: "1 Dec" },
  fp1: { calibratedOn: "1 Dec", componentTree: true },
  tp1: { calibratedOn: "28 Nov" },
  ht2: { coverage: "stale", calibratedOn: "14 Nov" },
  qt1: { calibratedOn: "25 Nov" },
  sp1: { calibratedOn: "22 Nov" },
  cnc1: { calibratedOn: "30 Nov" },
  cnc2: { calibratedOn: "30 Nov" },
  vmc1: { calibratedOn: "30 Nov" },
  cmm1: { calibratedOn: "20 Nov" },
  ws1: { coverage: "missing" },
};

export const FLOOR = geometry as unknown as {
  w: number;
  h: number;
  depts: { id: string; label: string }[];
  machines: { id: string; code: string; name: string; dept: string; buffer: boolean }[];
  anchors: Record<Scope, Record<string, { top: [number, number]; front: [number, number] }>>;
};

/** Plant-tagged Northfield machines that sit on the estate drawing but not on forge-line.svg. */
const ESTATE_MACHINES: TwinMachine[] = [
  { id: "saw1", code: "SAW-1", name: "Billet saw", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "28 Nov", componentTree: true, onForgeLine: false },
  { id: "ih2", code: "IH-2", name: "Induction heater", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "30 Nov", componentTree: true, onForgeLine: false },
  { id: "ih3", code: "IH-3", name: "Induction heater", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "29 Nov", componentTree: true, onForgeLine: false },
  { id: "scr1", code: "SCR-1", name: "Screw press", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "27 Nov", componentTree: true, onForgeLine: false },
  { id: "hm1", code: "HM-1", name: "Hammer", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "27 Nov", componentTree: true, onForgeLine: false },
  { id: "tp2", code: "TP-2", name: "Trim press", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "28 Nov", componentTree: true, onForgeLine: false },
  { id: "tp3", code: "TP-3", name: "Trim press", dept: "forging", buffer: false, coverage: "modelled", calibratedOn: "28 Nov", componentTree: true, onForgeLine: false },
  { id: "die1", code: "DIE-1", name: "Die prep", dept: "die", buffer: false, coverage: "modelled", calibratedOn: "25 Nov", componentTree: true, onForgeLine: false },
  { id: "die2", code: "DIE-2", name: "Die rack", dept: "die", buffer: false, coverage: "modelled", calibratedOn: "25 Nov", componentTree: true, onForgeLine: false },
  { id: "ht1", code: "HT-1", name: "Continuous furnace", dept: "heat", buffer: false, coverage: "modelled", calibratedOn: "26 Nov", componentTree: true, onForgeLine: false },
  { id: "ht3", code: "HT-3", name: "Batch furnace", dept: "heat", buffer: false, coverage: "modelled", calibratedOn: "26 Nov", componentTree: true, onForgeLine: false },
  { id: "ht4", code: "HT-4", name: "Pusher furnace", dept: "heat", buffer: false, coverage: "modelled", calibratedOn: "26 Nov", componentTree: true, onForgeLine: false },
  { id: "qt2", code: "QT-2", name: "Quench tank", dept: "heat", buffer: false, coverage: "modelled", calibratedOn: "25 Nov", componentTree: true, onForgeLine: false },
  { id: "lab1", code: "LAB-1", name: "Lab bench", dept: "inspection", buffer: false, coverage: "modelled", calibratedOn: "24 Nov", componentTree: true, onForgeLine: false },
  { id: "ac1", code: "AC-1", name: "Screw compressor", dept: "utilities", buffer: false, coverage: "modelled", calibratedOn: "23 Nov", componentTree: true, onForgeLine: false },
  { id: "ac2", code: "AC-2", name: "Screw compressor", dept: "utilities", buffer: false, coverage: "modelled", calibratedOn: "23 Nov", componentTree: true, onForgeLine: false },
  { id: "dr1", code: "DR-1", name: "Air dryer", dept: "utilities", buffer: false, coverage: "modelled", calibratedOn: "23 Nov", componentTree: true, onForgeLine: false },
  { id: "cw1", code: "CW-1", name: "Cooling pump", dept: "utilities", buffer: false, coverage: "modelled", calibratedOn: "22 Nov", componentTree: true, onForgeLine: false },
  { id: "gr1", code: "GR-1", name: "Grinder", dept: "utilities", buffer: false, coverage: "modelled", calibratedOn: "21 Nov", componentTree: true, onForgeLine: false },
];

export const MACHINES: TwinMachine[] = [
  ...FLOOR.machines.map((m) => {
    const n = META[m.id] ?? {};
    return {
      id: m.id,
      code: m.code,
      name: m.name,
      dept: m.dept,
      buffer: m.buffer,
      coverage: n.coverage ?? ("modelled" as Coverage),
      calibratedOn: n.calibratedOn,
      componentTree: n.componentTree ?? true,
      onForgeLine: true,
    };
  }),
  ...ESTATE_MACHINES,
];

/** Department labels for the machines directory and machine hubs. */
export const DEPT_LABEL: Record<string, string> = {
  forging: "Forging",
  heat: "Heat treatment",
  machining: "Machining",
  inspection: "Inspection and wash",
  dispatch: "Dispatch",
  die: "Die store",
  utilities: "Utilities",
};

export const machineById = (id?: string | null) => MACHINES.find((m) => m.id === id);

/** Match by twin id or plant code (QT-1, qt1, qt-1). */
export function machineByCode(code?: string | null) {
  if (!code) return undefined;
  const key = code.trim().toLowerCase().replace(/-/g, "");
  return MACHINES.find((m) => m.id === key || m.code.toLowerCase().replace(/-/g, "") === key);
}

/** Spoken label: "Induction heater IH-1". Buffers keep their place name. */
export const machineLabel = (m: Pick<TwinMachine, "name" | "code" | "buffer">) =>
  m.buffer || m.name.includes(m.code) ? m.name : `${m.name} ${m.code}`;

export const SCOPES: { id: Scope; label: string; depts: string[] }[] = [
  { id: "line", label: "Whole line", depts: ["forging", "heat", "machining", "inspection", "dispatch"] },
  { id: "forging", label: "Forging", depts: ["forging"] },
  { id: "heat", label: "Heat treatment", depts: ["heat"] },
];

export const parseScope = (v?: string | null): Scope => (v === "forging" || v === "heat" ? v : "line");

/* ---------- Live work pinned to machines (live actions) ---------- */

export interface LivePin {
  machine: string;
  agent: LiveAgent;
  kind: "Decision" | "Trial" | "Flag";
  title: string;
  href: string;
}

export const LIVE_PINS: LivePin[] = [
  { machine: "ih1", agent: "Energy", kind: "Decision", title: "Cut coil power to 455 kW on IH-1", href: "/commit/cp-21" },
  { machine: "ht2", agent: "Throughput", kind: "Trial", title: "Trial soak time 100 min on HT-2", href: "/commit/cp-23" },
  { machine: "qt1", agent: "Quality", kind: "Decision", title: "Cool the quench oil to 67 °C on QT-1", href: "/commit/cp-22" },
  { machine: "fp1", agent: "Uptime", kind: "Flag", title: "Ram guide wear rising on FP-1", href: "/commit/cp-16" },
];

/* ---------- Studies: typed questions the twin ran ---------- */

export type StudyStatus = "Answered" | "No answer" | "Waiting for you" | "Running";

export interface AnswerRow { step: string; value: string; evidence: "Modelled" | "Estimated" | "Assumed" | "Unknown" | "Measured" }

export interface Study {
  id: string;
  agent: TwinAgent;
  question: string;
  scopeLabel: string;
  machine?: string;
  status: StudyStatus;
  ranAt: string;
  /** The answer first, in one sentence. */
  answer: string;
  rows: { head: [string, string, string]; items: AnswerRow[] };
  /** Refusal parts (D269): reason, record missing, who fixes it, a narrower question. */
  refusal?: { reason: string; needed: string; owner: string; narrower: string; narrowerAnswer: string };
  /** The request shown back before any run. */
  readBack: string[];
  trust: { label: string; value: string }[];
  bottleneck?: string;
  changeId?: string;
}

export const STUDIES: Study[] = [
  {
    id: "st-131",
    agent: "Process change",
    question: "How short can the heat time on IH-1 go before billet exit temperature falls through its lower limit?",
    scopeLabel: "IH-1",
    machine: "ih1",
    status: "Answered",
    ranAt: "6 Dec, 05:12 IST",
    answer: "Heat time can come down to 41 s and billet exit temperature stays inside band across p05 to p95. At 38 s, exit temperature crosses the lower limit at p95. Decarb gets smaller as time comes down; it is not the limit this cut hits.",
    rows: {
      head: ["Heat time", "Exit temperature against lower limit", "Evidence"],
      items: [
        { step: "46 s, today", value: "Inside the limit", evidence: "Measured" },
        { step: "41 s", value: "Inside the limit across p05 to p95", evidence: "Modelled" },
        { step: "38 s", value: "Crosses the lower limit at p95", evidence: "Modelled" },
      ],
    },
    readBack: ["IH-1, flange family F-80, current billet grade", "Hold pusher rate and coil power as they are"],
    trust: [
      { label: "Coverage", value: "Every step this question touches is modelled" },
      { label: "Data as of", value: TWIN_AS_OF },
      { label: "Calibrated", value: "IH-1 on 1 Dec" },
      { label: "Band", value: "p05 to p95, paired runs" },
    ],
    changeId: "cp-14",
  },
  {
    id: "st-139",
    agent: "Scheduling",
    question: "Should order Q-142 run before Q-139 on FP-1?",
    scopeLabel: "FP-1",
    machine: "fp1",
    status: "Answered",
    ranAt: "6 Dec, 04:48 IST",
    answer: "Running Q-142 first keeps both orders inside their dates. Q-139 still finishes before its due date across the band.",
    rows: {
      head: ["Order", "Done by, p05 to p95", "Evidence"],
      items: [
        { step: "Q-142, due 11 Dec", value: "9 to 10 Dec", evidence: "Modelled" },
        { step: "Q-139, due 14 Dec", value: "11 to 13 Dec", evidence: "Modelled" },
      ],
    },
    readBack: ["Orders Q-142 and Q-139 on the accepted plan", "Swap their order on FP-1 only"],
    trust: [
      { label: "Coverage", value: "Shot blast uses history only, not deciding" },
      { label: "Data as of", value: TWIN_AS_OF },
      { label: "Calibrated", value: "FP-1 on 1 Dec" },
      { label: "Band", value: "p05 to p95, paired runs" },
    ],
    bottleneck: "fp1",
    changeId: "cp-15",
  },
  {
    id: "st-145",
    agent: "Orders",
    question: "When can order Q-145 leave dispatch?",
    scopeLabel: "Forge line",
    status: "No answer",
    ranAt: "6 Dec, 04:30 IST",
    answer: "The washer is not modelled, and it decides when Q-145 can leave. The twin gives no date.",
    rows: {
      head: ["Step", "Done by, p05 to p95", "Evidence"],
      items: [
        { step: "Forging to machining", value: "9 to 10 Dec", evidence: "Modelled" },
        { step: "Inspection", value: "11 to 22 Dec", evidence: "Estimated" },
        { step: "Washer", value: "Not known", evidence: "Unknown" },
      ],
    },
    refusal: {
      reason: "The washer decides this order's date and has no model.",
      needed: "Washer cycle time by part family and four weeks of washer records.",
      owner: "Process engineer, with the Stamped model engineer",
      narrower: "When does Q-145 finish inspection?",
      narrowerAnswer: "Inspection finishes 11 to 22 Dec.",
    },
    readBack: ["Order Q-145, flange family F-80", "Route: forge, trim, harden, quench, shot blast, turn, drill, inspect, wash"],
    trust: [
      { label: "Coverage", value: "Deciding step not modelled" },
      { label: "Data as of", value: TWIN_AS_OF },
      { label: "Abstain", value: "Washer, then narrowed to inspection" },
    ],
    bottleneck: "ws1",
  },
  {
    id: "st-150",
    agent: "Capacity",
    question: "Can the line take a Saturday shift for the December orders?",
    scopeLabel: "Forge line",
    status: "Waiting for you",
    ranAt: "Not run yet",
    answer: "The twin has read the question back. It runs once you confirm the request.",
    rows: { head: ["Step", "Result", "Evidence"], items: [] },
    readBack: ["Add one Saturday shift, 06:00 to 14:00, every week in December", "Orders due in December on the accepted plan", "Staffing as in the current roster"],
    trust: [
      { label: "Data as of", value: TWIN_AS_OF },
      { label: "HT-2", value: "Stale. Deciding for this question, so it is recalibrated first" },
    ],
  },
];

export const studyById = (id?: string | null) => STUDIES.find((s) => s.id === id);

/* ---------- Change packages: the only way anything is written ---------- */

export type CommitState =
  | "Drafted"
  | "Proposed"
  | "Approved"
  | "Re-checked"
  | "Accepted"
  | "Waiting for read-back"
  | "Conflict"
  | "Refused"
  | "Expired";

export interface ChangePackage {
  id: string;
  ref: string;
  title: string;
  agent: TwinAgent | LiveAgent;
  way: "twin" | "live";
  fromStudy?: string;
  machine: string;
  change: { label: string; from: string; to: string };
  destination: string;
  writer: string;
  limits: { label: string; value: string; signedBy: string };
  found: { label: string; value: string }[];
  pins: { label: string; value: string }[];
  owner: string;
  expires: string;
  expiryIso: string;
  history: { state: CommitState; who: string; when: string }[];
  note?: string;
}

/** Where a package sits on the Changes ledger. Awaiting is the only lane that can still be written. */
export type ChangeLane = "awaiting" | "written" | "verifying" | "verdict";

export interface ChangeBand {
  axis: [number, number];
  signed: [number, number];
  current: number;
  proposed: number;
  unit: string;
  caption: string;
}

/** Presentation for the Changes ledger and the Commit gate. Missing on drafts built from a run. */
export interface ChangeGate {
  lane: ChangeLane;
  domain: string;
  place: string;
  precheck: string;
  due: string;
  dueIn?: string;
  urgent?: boolean;
  constraint?: boolean;
  aside?: string;
  tag?: string;
  trial?: string;
  band?: ChangeBand;
  reason?: string;
  restore?: string;
  checks?: { label: string; value: string }[];
  simulated?: { model: string; rows: { label: string; value: string }[]; chart?: boolean };
  evidence?: { label: string; value: string }[];
  status?: string;
  statusDetail?: string;
}

export const CHANGES: ChangePackage[] = [
  {
    id: "cp-14",
    ref: "CP-14",
    title: "Shorten the heat time on IH-1 to 41 s",
    agent: "Process change",
    way: "twin",
    fromStudy: "st-131",
    machine: "ih1",
    change: { label: "Heat time", from: "46 s", to: "41 s" },
    destination: "Plant setting on IH-1",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Heat time", value: "38 to 50 s", signedBy: "Signed by the process engineer on 25 Nov" },
    found: [
      { label: "Decarb depth", value: "Inside the limit across p05 to p95" },
      { label: "Energy per good part", value: "Not clearly different" },
      { label: "Evidence", value: "Modelled" },
    ],
    pins: [
      { label: "Heater model", value: "Calibrated 1 Dec" },
      { label: "Plant snapshot", value: TWIN_AS_OF },
    ],
    owner: "Process engineer",
    expires: "6 Dec, 17:00 IST",
    expiryIso: "2026-12-06T17:00:00+05:30",
    history: [
      { state: "Drafted", who: "Process change agent", when: "13:42" },
      { state: "Proposed", who: "Sent to the Inbox", when: "13:44" },
    ],
  },
  {
    id: "cp-15",
    ref: "CP-15",
    title: "Run order Q-142 before Q-139 on FP-1",
    agent: "Scheduling",
    way: "twin",
    fromStudy: "st-139",
    machine: "fp1",
    change: { label: "Run order on FP-1", from: "Q-139, then Q-142", to: "Q-142, then Q-139" },
    destination: "Planning system, accepted schedule",
    writer: "Written to the planning system once a planner accepts it",
    limits: { label: "Order dates", value: "Every order stays on or before its due date", signedBy: "Planning rules set by the plant head on 18 Nov" },
    found: [
      { label: "Q-142", value: "Done 9 to 10 Dec, due 11 Dec" },
      { label: "Q-139", value: "Done 11 to 13 Dec, due 14 Dec" },
      { label: "Evidence", value: "Modelled" },
    ],
    pins: [
      { label: "Press model", value: "Calibrated 1 Dec" },
      { label: "Plant snapshot", value: TWIN_AS_OF },
    ],
    owner: "Planner",
    expires: "6 Dec, 18:00 IST",
    expiryIso: "2026-12-06T18:00:00+05:30",
    history: [
      { state: "Drafted", who: "Scheduling agent", when: "13:15" },
      { state: "Proposed", who: "Sent to the Inbox", when: "13:16" },
    ],
  },
  {
    id: "cp-16",
    ref: "CP-16",
    title: "Open a maintenance ticket for FP-1",
    agent: "Uptime",
    way: "live",
    machine: "fp1",
    change: { label: "Maintenance ticket", from: "None open", to: "Inspect the ram guides at the next changeover" },
    destination: "Maintenance system ticket",
    writer: "Ticket opened in the maintenance system. Nothing on the press starts, stops or is bypassed",
    limits: { label: "Ticket rules", value: "Tickets only, planned for a changeover", signedBy: "Set by the maintenance head on 20 Nov" },
    found: [
      { label: "Ram guide wear", value: "Rising over the last nine shift runs" },
      { label: "Component", value: "Ram and guides on FP-1, from the plant's component tree" },
      { label: "Evidence", value: "Estimated" },
    ],
    pins: [
      { label: "Press model", value: "Calibrated 1 Dec" },
      { label: "Plant snapshot", value: TWIN_AS_OF },
    ],
    owner: "Maintenance head",
    expires: "6 Dec, 20:00 IST",
    expiryIso: "2026-12-06T20:00:00+05:30",
    history: [
      { state: "Drafted", who: "Uptime agent", when: "11:05" },
      { state: "Proposed", who: "Sent to the Inbox", when: "11:06" },
    ],
  },
  {
    id: "cp-21",
    ref: "CP-21",
    title: "Cut coil power to 455 kW on IH-1",
    agent: "Energy",
    way: "live",
    machine: "ih1",
    change: { label: "Coil power", from: "470 kW", to: "455 kW" },
    destination: "Plant setting on IH-1",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Coil power", value: "430 to 485 kW", signedBy: "Signed by the process engineer on 25 Nov" },
    found: [
      { label: "Billet exit temperature", value: "Crept up over the last four shift runs" },
      { label: "Scrap from overheating", value: "Rose with it" },
      { label: "Evidence", value: "Estimated" },
    ],
    pins: [
      { label: "Live data read", value: "6 Dec, 06:01 IST" },
      { label: "Plant snapshot", value: "6 Dec, 06:00 IST" },
    ],
    owner: "Process engineer",
    expires: "6 Dec, 14:00 IST",
    expiryIso: "2026-12-06T14:00:00+05:30",
    history: [
      { state: "Drafted", who: "Energy agent", when: "04:50" },
      { state: "Proposed", who: "Sent to Needs a person", when: "04:51" },
    ],
  },
  {
    id: "cp-22",
    ref: "CP-22",
    title: "Cool the quench oil to 67 °C on QT-1",
    agent: "Quality",
    way: "live",
    machine: "qt1",
    change: { label: "Quench oil temperature", from: "70 °C", to: "67 °C" },
    destination: "Plant setting on QT-1",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Quench oil temperature", value: "62 to 76 °C", signedBy: "Signed by the quality head on 12 Nov" },
    found: [
      { label: "Hardness", value: "F-1185 on hold at the 170 HB floor; F-1184 at the floor" },
      { label: "Quench oil", value: "70 °C inside signed 62 to 76 °C" },
      { label: "Evidence", value: "Estimated" },
    ],
    pins: [
      { label: "Live data read", value: "6 Dec, 06:01 IST" },
      { label: "Plant snapshot", value: "6 Dec, 06:00 IST" },
    ],
    owner: "Quality head",
    expires: "6 Dec, 12:00 IST",
    expiryIso: "2026-12-06T12:00:00+05:30",
    history: [
      { state: "Drafted", who: "Quality agent", when: "05:30" },
      { state: "Proposed", who: "Sent to Needs a person", when: "05:31" },
    ],
  },
  {
    id: "cp-23",
    ref: "CP-23",
    title: "Trial soak time 100 min on HT-2 for one shift",
    agent: "Throughput",
    way: "live",
    machine: "ht2",
    change: { label: "Soak time, one shift", from: "90 min", to: "100 min" },
    destination: "Plant setting on HT-2, back to 90 min at shift end",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Soak time", value: "80 to 120 min", signedBy: "Signed by the plant head on 18 Nov" },
    found: [
      { label: "HT-2", value: "FP-1 is the constraint; +10 min stays inside signed band. Model stale, plant-measured only" },
      { label: "Evidence", value: "Estimated" },
    ],
    pins: [
      { label: "Live data read", value: "6 Dec, 06:01 IST" },
      { label: "Plant snapshot", value: "6 Dec, 06:00 IST" },
    ],
    owner: "Plant head",
    expires: "6 Dec, 22:00 IST",
    expiryIso: "2026-12-06T22:00:00+05:30",
    history: [
      { state: "Drafted", who: "Throughput agent", when: "03:40" },
      { state: "Proposed", who: "Sent to Needs a person", when: "03:41" },
    ],
  },
  {
    id: "cp-18",
    ref: "CP-18",
    title: "Hold blast time at 40 s on SP-1",
    agent: "Process change",
    way: "twin",
    machine: "sp1",
    change: { label: "Blast time", from: "35 s", to: "40 s" },
    destination: "Plant setting on SP-1",
    writer: "Sent to the Plant Box. SP-1 has no live blast-time tag, so a person must confirm the write.",
    limits: { label: "Blast time", value: "30 to 50 s", signedBy: "Signed by the process engineer on 2 Dec" },
    found: [
      { label: "Write", value: "Accepted by the Plant Box at 05:40" },
      { label: "Read back", value: "No live tag · plant confirm still open" },
      { label: "Evidence", value: "Waiting" },
    ],
    pins: [
      { label: "Plant snapshot", value: "6 Dec, 05:40 IST" },
    ],
    owner: "Process engineer",
    expires: "Written 6 Dec, 05:40 IST",
    expiryIso: "2026-12-06T05:40:00+05:30",
    history: [
      { state: "Proposed", who: "Process change agent", when: "05:10" },
      { state: "Re-checked", who: "Approval", when: "05:28" },
      { state: "Approved", who: "Process engineer", when: "05:36" },
      { state: "Accepted", who: "Plant Box", when: "05:40" },
      { state: "Waiting for read-back", who: "Process engineer", when: "05:41" },
    ],
    note: "Written. Waiting to verify the 40 s blast time actually landed. SP-1 has no live tag, so a person must confirm on the plant.",
  },
  {
    id: "cp-12",
    ref: "CP-12",
    title: "Heat time 46 s to 49 s on Lot 1127",
    agent: "Process change",
    way: "twin",
    machine: "ih2",
    change: { label: "Heat time", from: "46 s", to: "49 s" },
    destination: "Plant setting on IH-2",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Heat time", value: "36 to 52 s", signedBy: "Signed by the process engineer on 20 Nov" },
    found: [
      { label: "Matched lots", value: "14 of 24 measured" },
      { label: "Evidence", value: "Measured" },
    ],
    pins: [
      { label: "Read back", value: "49 s at 04:15 IST" },
    ],
    owner: "Process engineer",
    expires: "Verification window open",
    expiryIso: "2026-12-06T04:15:00+05:30",
    history: [
      { state: "Approved", who: "Process engineer", when: "04:02" },
      { state: "Accepted", who: "Plant Box", when: "04:15" },
    ],
    note: "Written and read back at 04:15 IST. Measuring 14 of 24 matched lots on Lot 1127.",
  },
  {
    id: "cp-11",
    ref: "CP-11",
    title: "Idle holding power cut during press stops",
    agent: "Energy",
    way: "live",
    machine: "ht1",
    change: { label: "Idle holding power", from: "On during stops", to: "Cut during press stops" },
    destination: "Plant setting on HT-1",
    writer: "Written by the Plant Box, then read back",
    limits: { label: "Holding power", value: "Off only while the press is stopped", signedBy: "Signed by the process engineer on 18 Nov" },
    found: [
      { label: "Matched gaps", value: "18 press-stop gaps, comparison locked before the write" },
      { label: "Measured", value: "43 to 30 kWh per gap · 234 kWh" },
      { label: "Evidence", value: "Measured" },
    ],
    pins: [
      { label: "Written", value: "28 Nov" },
    ],
    owner: "Process engineer",
    expires: "Verified",
    expiryIso: "2026-11-28T18:00:00+05:30",
    history: [
      { state: "Accepted", who: "Plant Box", when: "28 Nov" },
    ],
    note: "Written 28 Nov. Verified across 18 matched press-stop gaps. Holding energy 43 to 30 kWh per gap (234 kWh).",
  },
  {
    id: "cp-10",
    ref: "CP-10",
    title: "Leave the CNC-1 feed at 0.22 mm/rev",
    agent: "Quality",
    way: "live",
    machine: "cnc1",
    change: { label: "Feed", from: "0.22 mm/rev", to: "0.22 mm/rev" },
    destination: "Plant setting on CNC-1",
    writer: "Nothing new was written. The trial ended on the same feed.",
    limits: { label: "Feed", value: "0.15 to 0.30 mm/rev", signedBy: "Signed by the quality head on 4 Nov" },
    found: [
      { label: "Matched lots", value: "12 lots, comparison locked before the trial" },
      { label: "Measured", value: "No clear change in size" },
      { label: "Evidence", value: "Measured" },
    ],
    pins: [
      { label: "Written", value: "2 Dec" },
    ],
    owner: "Quality head",
    expires: "Verified",
    expiryIso: "2026-12-02T16:00:00+05:30",
    history: [
      { state: "Accepted", who: "Plant Box", when: "2 Dec" },
    ],
    note: "Written 2 Dec. Verified across 12 matched lots. No clear change.",
  },
];

export const changeById = (id?: string | null) => CHANGES.find((c) => c.id === id);

export const CHANGE_GATES: Record<string, ChangeGate> = {
  "cp-22": {
    lane: "awaiting",
    domain: "Quality",
    place: "QT-1 · Quench tank",
    precheck: "Signed 62 to 76 °C · Passed",
    due: "12:00 IST",
    dueIn: "In 6 h",
    urgent: true,
    tag: "QT1_OIL_TEMP_SP",
    trial: "1-shift trial",
    band: { axis: [60, 80], signed: [62, 76], current: 70, proposed: 67, unit: "°C", caption: "Signed 62 to 76 °C (Quality head, 12 Nov)" },
    reason: "F-1185 is on hold at the 170 HB floor with oil at 70 °C inside 62 to 76 °C. If nobody approves by 12:00 IST, oil stays at 70 °C.",
    restore: "Quality head. Restores to 70 °C at the 14:00 shift handover unless the trial is kept.",
    checks: [
      { label: "Model version", value: "QT-1 · v2.4 (current)" },
      { label: "PLC read-back", value: "70.0 °C (matched)" },
      { label: "Safety filter", value: "Passed · Inside 62 to 76 °C" },
    ],
    simulated: {
      model: "QT-1 thermal model",
      chart: true,
      rows: [
        { label: "Predicted hardness", value: "176 to 182 HB (core)" },
        { label: "Baseline at 70 °C", value: "170 HB (low edge of 170 to 200)" },
        { label: "Verification window", value: "Next 14 matched lots" },
      ],
    },
    evidence: [
      { label: "Lot F-1182 to F-1185 · QT-1", value: "4 lots" },
      { label: "QT1_OIL_TEMP_PV", value: "70.0 °C" },
      { label: "Lab hardness register", value: "170 HB mean on F-1184 and F-1185" },
      { label: "Signed limits · QT-1", value: "Signed by Quality head" },
    ],
  },
  "cp-21": {
    lane: "awaiting",
    domain: "Energy",
    place: "IH-1 · Induction heater",
    precheck: "Signed 430 to 485 kW · Passed",
    due: "14:00 IST",
    dueIn: "In 8 h",
    tag: "IH1_COIL_POWER_SP",
    band: { axis: [400, 520], signed: [430, 485], current: 470, proposed: 455, unit: "kW", caption: "Signed 430 to 485 kW (Process engineer, 25 Nov)" },
    reason: "Billet exit temperature crept up over the last four shift runs, and scrap from overheating rose with it. If nobody approves, coil power stays at 470 kW.",
    restore: "Process engineer. A revert is a new proposal. Nothing is undone in place.",
    checks: [
      { label: "Model version", value: "IH-1 · calibrated 1 Dec" },
      { label: "PLC read-back", value: "470 kW (matched)" },
      { label: "Safety filter", value: "Passed · Inside 430 to 485 kW" },
    ],
    simulated: {
      model: "IH-1 heater model",
      rows: [
        { label: "Predicted exit temperature", value: "Inside the last good band" },
        { label: "Baseline at 470 kW", value: "Creeping up over four shift runs" },
        { label: "Verification window", value: "Next shift's billets" },
      ],
    },
    evidence: [
      { label: "Last four shift runs · IH-1", value: "4 runs" },
      { label: "IH1_COIL_POWER_PV", value: "470 kW" },
      { label: "Signed limits · IH-1", value: "Signed by Process engineer" },
    ],
  },
  "cp-14": {
    lane: "awaiting",
    domain: "Process change",
    place: "IH-1 · Induction heater",
    precheck: "Signed 38 to 50 s · Passed",
    due: "17:00 IST",
    dueIn: "In 11 h",
    tag: "IH1_HEAT_SP",
    band: { axis: [30, 56], signed: [38, 50], current: 46, proposed: 41, unit: "s", caption: "Signed 38 to 50 s (Process engineer, 25 Nov)" },
    reason: "The study found decarb depth inside the limit. Energy per good part was not clearly different. If nobody approves by 17:00, the heat time stays at 46 s.",
    restore: "Process engineer. The study has to be run again on the new setting if this is declined.",
    checks: [
      { label: "Model version", value: "IH-1 · calibrated 1 Dec" },
      { label: "PLC read-back", value: "46 s (matched)" },
      { label: "Safety filter", value: "Passed · Inside 38 to 50 s" },
    ],
    simulated: {
      model: "IH-1 heater model",
      rows: [
        { label: "Decarb depth", value: "Inside the limit across p05 to p95" },
        { label: "Energy per good part", value: "Not clearly different" },
        { label: "Verification window", value: "Locked before the change is written" },
      ],
    },
    evidence: [
      { label: "Study st-131", value: "Modelled" },
      { label: "Signed limits · IH-1", value: "Signed by Process engineer" },
    ],
  },
  "cp-15": {
    lane: "awaiting",
    domain: "Scheduling",
    place: "FP-1 · Forge press",
    precheck: "Twin schedule · Passed",
    due: "18:00 IST",
    dueIn: "In 12 h",
    constraint: true,
    reason: "Q-142 finishes inside its due date, and Q-139 still finishes on 13 Dec. If nobody approves, the current order stands.",
    restore: "Planner. The accepted schedule is unchanged until this is approved.",
    checks: [
      { label: "Model version", value: "FP-1 · calibrated 1 Dec" },
      { label: "Order dates", value: "Both orders stay on or before their due dates" },
      { label: "Safety filter", value: "Passed · No setting write" },
    ],
    evidence: [
      { label: "Study st-139", value: "Modelled" },
      { label: "Q-142", value: "Due 11 Dec" },
      { label: "Q-139", value: "Due 14 Dec" },
    ],
  },
  "cp-16": {
    lane: "awaiting",
    domain: "Uptime",
    place: "FP-1 · Forge press",
    precheck: "Work order · No PLC write",
    due: "20:00 IST",
    dueIn: "In 14 h",
    reason: "Ram guide wear has been rising over the last nine shift runs. Approving opens a ticket for the next changeover. The press does not start, stop, or get bypassed.",
    restore: "Maintenance head. If nobody approves, no inspection is booked.",
    checks: [
      { label: "Component tree", value: "Ram and guides on FP-1" },
      { label: "Ticket rules", value: "Tickets only, planned for a changeover" },
      { label: "Safety filter", value: "Passed · No PLC write" },
    ],
    evidence: [
      { label: "Last nine shift runs · FP-1", value: "Wear rising" },
      { label: "Signed ticket rules", value: "Set by the maintenance head on 20 Nov" },
    ],
  },
  "cp-23": {
    lane: "awaiting",
    domain: "Throughput",
    place: "HT-2 · Hardening furnace",
    precheck: "Signed 80 to 120 min · Plant-measured",
    due: "22:00 IST",
    dueIn: "In 16 h",
    aside: "Model stale",
    tag: "HT2_SOAK_SP",
    trial: "1-shift trial",
    band: { axis: [70, 130], signed: [80, 120], current: 90, proposed: 100, unit: "min", caption: "Signed 80 to 120 min (Plant head, 18 Nov)" },
    reason: "HT-2 waits for the press on most shifts, so a 100 min soak should not add a tray on a normal day. Matched history at 100 min ran harder on core hardness. The model is stale, so this is a one-shift plant trial, not a twin forecast. If nobody approves, soak stays at 90 min.",
    restore: "Plant head. The setting returns to 90 min at shift end.",
    checks: [
      { label: "Model version", value: "HT-2 · stale, calibrated 14 Nov" },
      { label: "PLC read-back", value: "90 min (matched)" },
      { label: "Safety filter", value: "Passed · Inside 80 to 120 min" },
    ],
    simulated: {
      model: "Plant-measured, model stale",
      rows: [
        { label: "Line wait", value: "HT-2 waits for the press on most shifts" },
        { label: "Baseline soak", value: "90 min" },
        { label: "Verification window", value: "This shift, then back to 90 min" },
      ],
    },
    evidence: [
      { label: "HT-2 model", value: "Stale since 14 Nov" },
      { label: "Signed limits · HT-2", value: "Signed by Plant head" },
    ],
  },
  "cp-18": {
    lane: "written",
    domain: "Process change",
    place: "SP-1 · Shot blast",
    precheck: "Signed 30 to 50 s · Passed",
    due: "05:40 IST",
    status: "Waiting for read-back",
    statusDetail: "Approved write accepted 05:40 IST. No live blast-time tag on SP-1, so Stamped cannot read it back. A person must confirm 40 s on the plant. Stuck here until that confirm.",
    tag: "SP1_BLAST_SP",
    band: { axis: [25, 55], signed: [30, 50], current: 40, proposed: 40, unit: "s", caption: "Signed 30 to 50 s (Process engineer, 2 Dec)" },
    checks: [
      { label: "Model version", value: "SP-1 · history only" },
      { label: "PLC read-back", value: "No live tag · plant confirm open" },
      { label: "Safety filter", value: "Passed · Inside 30 to 50 s" },
    ],
    evidence: [
      { label: "Write", value: "6 Dec, 05:40 IST" },
      { label: "Confirm", value: "Waiting · person on plant" },
    ],
  },
  "cp-12": {
    lane: "verifying",
    domain: "Process change",
    place: "IH-2 · Induction heater",
    precheck: "Signed 36 to 52 s · Passed",
    due: "04:15 IST",
    status: "Verifying (58%)",
    statusDetail: "Written and read back 04:15 IST. Measuring 14 of 24 matched lots.",
    tag: "IH2_HEAT_SP",
    band: { axis: [30, 56], signed: [36, 52], current: 49, proposed: 49, unit: "s", caption: "Signed 36 to 52 s (Process engineer, 20 Nov)" },
    checks: [
      { label: "PLC read-back", value: "49 s (matched)" },
      { label: "Matched lots", value: "14 of 24" },
      { label: "Safety filter", value: "Passed · Inside 36 to 52 s" },
    ],
    evidence: [
      { label: "Lot 1127", value: "Heat time 49 s" },
      { label: "Read back", value: "04:15 IST" },
    ],
  },
  "cp-11": {
    lane: "verdict",
    domain: "Energy",
    place: "HT-1",
    precheck: "Off only while the press is stopped · Passed",
    due: "28 Nov",
    status: "Improved",
    statusDetail: "Written 28 Nov. Verified across 18 matched press-stop gaps. Holding energy 43 to 30 kWh per gap (234 kWh).",
    checks: [
      { label: "Comparison", value: "Locked before the write" },
      { label: "Matched gaps", value: "18" },
      { label: "Measured", value: "43 to 30 kWh per gap" },
    ],
    evidence: [
      { label: "Written", value: "28 Nov" },
      { label: "Verdict", value: "Improved · 234 kWh" },
    ],
  },
  "cp-10": {
    lane: "verdict",
    domain: "Quality",
    place: "CNC-1 · CNC turning",
    precheck: "Signed 0.15 to 0.30 mm/rev · Passed",
    due: "2 Dec",
    status: "No change",
    statusDetail: "Written 2 Dec. Verified across 12 matched lots. No clear change in size.",
    checks: [
      { label: "Comparison", value: "Locked before the trial" },
      { label: "Matched lots", value: "12" },
      { label: "Measured", value: "No clear change in size" },
    ],
    evidence: [
      { label: "Written", value: "2 Dec" },
      { label: "Verdict", value: "No change" },
    ],
  },
};

export const changeGate = (id?: string | null) => (id ? CHANGE_GATES[id] : undefined);

export const COMMIT_OUTCOMES: { state: CommitState; meaning: string }[] = [
  { state: "Accepted", meaning: "Re-checked under the same pins and a fresh plant state, then written once." },
  { state: "Conflict", meaning: "Another change holds this machine. Approval names the run that won and writes nothing." },
  { state: "Refused", meaning: "The re-check or a limit said no. Nothing is written, and the reason is shown." },
  { state: "Expired", meaning: "Nobody approved in time. Nothing changes, and a new run is needed." },
];

/* ---------- Twin work for the one queue ---------- */

export interface TwinWork {
  id: string;
  kind: "decision" | "work";
  title: string;
  owner: string;
  consequence: string;
  expiry?: string;
  href: string;
  agent?: string;
  machine?: string;
  way: "twin" | "live";
}

export const TWIN_WORK: TwinWork[] = [
  { id: "cp-14", kind: "decision", title: "Approve change package: heat time on IH-1 to 41 s", owner: "Process engineer", consequence: "Expires, then nothing changes.", expiry: "2026-12-06T17:00:00+05:30", href: "/commit/cp-14", agent: "Process change", machine: "ih1", way: "twin" },
  { id: "cp-15", kind: "decision", title: "Approve schedule change: Q-142 before Q-139 on FP-1", owner: "Planner", consequence: "Expires, then the current plan stands.", expiry: "2026-12-06T18:00:00+05:30", href: "/commit/cp-15", agent: "Scheduling", machine: "fp1", way: "twin" },
  { id: "cp-21", kind: "decision", title: "Cut coil power to 455 kW on IH-1", owner: "Process engineer", consequence: "", expiry: "2026-12-06T14:00:00+05:30", href: "/commit/cp-21", agent: "Energy", machine: "ih1", way: "live" },
  { id: "cp-22", kind: "decision", title: "Cool the quench oil to 67 °C on QT-1", owner: "Quality head", consequence: "", expiry: "2026-12-06T12:00:00+05:30", href: "/commit/cp-22", agent: "Quality", machine: "qt1", way: "live" },
  { id: "cp-23", kind: "decision", title: "Trial soak time 100 min on HT-2 for one shift", owner: "Plant head", consequence: "", expiry: "2026-12-06T22:00:00+05:30", href: "/commit/cp-23", agent: "Throughput", machine: "ht2", way: "live" },
  { id: "cp-16", kind: "decision", title: "Approve maintenance ticket: ram guides on FP-1", owner: "Maintenance head", consequence: "Expires, then no ticket is opened.", expiry: "2026-12-06T20:00:00+05:30", href: "/commit/cp-16", agent: "Uptime", machine: "fp1", way: "live" },
  { id: "tw-recal-f1", kind: "work", title: "Recalibrate HT-2, its model is stale", owner: "Process engineer", consequence: "Questions that HT-2 decides stay unanswered until then.", href: "/twin?sel=ht2", machine: "ht2", way: "twin" },
  { id: "tw-records-ws1", kind: "work", title: "Records needed to model the washer", owner: "Process engineer", consequence: "Order dates that the washer decides get no answer.", href: "/twin/scenarios?study=st-145", machine: "ws1", way: "twin" },
  { id: "tw-confirm-150", kind: "work", title: "Confirm the request: Saturday shift for December orders", owner: "Plant head", consequence: "The study does not run until the request is confirmed.", href: "/twin/scenarios?study=st-150", agent: "Capacity", way: "twin" },
];
