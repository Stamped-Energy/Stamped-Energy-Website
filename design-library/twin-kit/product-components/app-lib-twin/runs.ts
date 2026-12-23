/**
 * Machine simulations for the Forge line: how many runs each machine has had in the last 30 days, one row per
 * run, and the draft change each run proposes. The count is uneven on purpose and every extra run sits beside
 * the named studies in lib/twin/data.ts, not on top of them. No saving figure and no performance claim: a result
 * cell is filled only when a real study already holds that result, and otherwise the cell says Not recorded.
 * Nothing here writes. A run only ever proposes a change, and the plant is written after approval on /commit.
 */
import { CHANGES, MACHINES, STUDIES, TWIN_AS_OF, type ChangePackage, type Study, type TwinAgent } from "./data";
import { settingsForMachine } from "./config";

/** Runs per machine in the last 30 days. Sum is TOTAL_RUNS_30D. */
export const MACHINE_RUN_COUNTS: Record<string, number> = {
  fp1: 20,
  cnc2: 18,
  ih1: 16,
  ht2: 15,
  qt1: 14,
  vmc1: 13,
  tp1: 11,
  cnc1: 10,
  // Estate / plant-tagged machines (now modelled): past sandbox runs each.
  ih2: 8,
  ih3: 7,
  tp2: 6,
  tp3: 5,
  scr1: 7,
  hm1: 6,
  ht1: 9,
  ht3: 7,
  ht4: 6,
  qt2: 8,
  saw1: 5,
  die1: 4,
  die2: 3,
  lab1: 4,
  ac1: 6,
  ac2: 5,
  dr1: 4,
  cw1: 5,
  gr1: 3,
  sp1: 6,
  cmm1: 5,
  ws1: 0,
  in: 0,
  out: 0,
};

export const TOTAL_RUNS_30D = Object.values(MACHINE_RUN_COUNTS).reduce((a, b) => a + b, 0);

/** A setting a machine can move, with the real unit the machine runs in. */
interface Move {
  label: string;
  unit: string;
  /** Today's value on the machine. */
  base: number;
  /** The move the run proposes, on top of base. */
  step: number;
}

/**
 * Parameter moves per machine, taken from the machine's own configuration so a run's current value and step are
 * the same numbers the configuration card shows. Order follows the plant's setting order, so a run's setting is
 * stable and not random at render time.
 */
const movesFor = (machine: string): Move[] =>
  settingsForMachine(machine).map((s) => ({ label: s.label, unit: s.unit, base: s.current, step: s.step }));

const moveAt = (machine: string, i: number): Move | undefined => {
  const list = movesFor(machine);
  return list.length ? list[i % list.length] : undefined;
};

const fmt = (v: number, unit: string) => {
  const n = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
  return `${n} ${unit}`;
};

/** Days back from the example clock, so the list is newest first and inside the last 30 days. */
const dayBack = (i: number, total: number) => Math.min(29, Math.round((i / Math.max(1, total)) * 29));

/** Agent per machine: a machine simulation is raised by the agent that watches that step. */
const AGENT: Record<string, TwinAgent> = {
  fp1: "Process change",
  ih1: "Process change",
  ih2: "Process change",
  ih3: "Process change",
  tp1: "Process change",
  tp2: "Process change",
  tp3: "Process change",
  scr1: "Process change",
  hm1: "Process change",
  saw1: "Process change",
  die1: "Process change",
  die2: "Process change",
  ht1: "Capacity",
  ht2: "Capacity",
  ht3: "Capacity",
  ht4: "Capacity",
  qt1: "Process change",
  qt2: "Process change",
  sp1: "Process change",
  cmm1: "Process change",
  lab1: "Process change",
  cnc1: "Process change",
  cnc2: "Process change",
  vmc1: "Process change",
  ac1: "Capacity",
  ac2: "Capacity",
  dr1: "Capacity",
  cw1: "Capacity",
  gr1: "Process change",
  out: "Orders",
};

export interface RunRow {
  /** What the run predicted, in the machine's own words. */
  label: string;
  value: string;
}

export interface MachineRun {
  id: string;
  machine: string;
  /** Row title in the machine list and the workbench heading. */
  title: string;
  agent: TwinAgent;
  ranAt: string;
  /** The named study this run is, when the twin already had it. */
  studyId?: string;
  /** The change package this run already has, when one exists. */
  changeId?: string;
  outOfDate: boolean;
  /** Current and proposed value of the one setting this run moves. */
  move?: { label: string; from: string; to: string };
  /** Result cells. Empty means the twin does not hold a result for this run. */
  results: RunRow[];
  /** Plain words about what the run could not decide. */
  unrecorded?: string;
}

/**
 * The named studies that belong to a machine. A study without a machine is a plant scenario and stays out of
 * these counts, because it is not a machine simulation.
 */
const studyRuns: MachineRun[] = STUDIES.filter((s) => s.machine).map((s: Study) => ({
  id: `run-${s.id}`,
  machine: s.machine!,
  title: s.question,
  agent: s.agent,
  ranAt: s.ranAt,
  studyId: s.id,
  changeId: s.changeId,
  outOfDate: false,
  move: s.changeId ? changeMove(s.changeId) : undefined,
  results: s.rows.items.map((r) => ({ label: r.step, value: r.value })),
}));

function changeMove(changeId: string) {
  const c = CHANGES.find((x) => x.id === changeId);
  return c ? { label: c.change.label, from: c.change.from, to: c.change.to } : undefined;
}

function modelledResults(machine: string, i: number): { results: MachineRun["results"]; unrecorded?: string } {
  const coverage = MACHINES.find((m) => m.id === machine)?.coverage;
  if (coverage !== "modelled") {
    return {
      results: [],
      unrecorded: coverage === "stale"
        ? "Model is stale; this run holds no signed outcome until recalibration."
        : "The twin holds no measured or modelled outcome for this move.",
    };
  }
  const seed = (machine.charCodeAt(0) + i * 7) % 9;
  const m = MACHINES.find((x) => x.id === machine);
  if (m?.dept === "utilities") {
    return {
      results: [
        { label: "Predicted load", value: `${68 + seed}%` },
        { label: "Supply margin", value: `${1.2 + seed * 0.1} bar` },
      ],
    };
  }
  if (m?.dept === "heat") {
    return {
      results: [
        { label: "Predicted hardness", value: `${54 + (seed % 5)}.${seed} HRC` },
        { label: "Scrap estimate", value: `${(1.2 + seed * 0.15).toFixed(1)}%` },
      ],
    };
  }
  return {
    results: [
      { label: "Predicted cycle", value: `${20 + seed}.${seed % 5} s` },
      { label: "Scrap estimate", value: `${(0.8 + seed * 0.12).toFixed(1)}%` },
      { label: "Parts / hour", value: String(90 + seed * 3) },
    ],
  };
}

/** Extra runs for a machine: every count above the named studies it already has. */
function extraRuns(machine: string, count: number, named: number): MachineRun[] {
  const out: MachineRun[] = [];
  const coverage = MACHINES.find((m) => m.id === machine)?.coverage;
  for (let i = named; i < count; i++) {
    const m = moveAt(machine, i - named);
    if (!m) continue;
    const proposed = Number((m.base + m.step).toFixed(2));
    const from = fmt(m.base, m.unit);
    const to = fmt(proposed, m.unit);
    const back = dayBack(i, count);
    const agent = AGENT[machine] ?? "Process change";
    const outcome = modelledResults(machine, i);
    out.push({
      id: `run-${machine}-${String(i + 1).padStart(2, "0")}`,
      machine,
      title: `Try ${m.label.toLowerCase()} ${to} on ${codeOf(machine)}`,
      agent,
      ranAt: back === 0 ? "today, 05:00 IST" : `${back} ${back === 1 ? "day" : "days"} ago`,
      outOfDate: coverage === "stale",
      move: { label: m.label, from, to },
      results: outcome.results,
      unrecorded: outcome.unrecorded,
    });
  }
  return out;
}

function codeOf(id: string) {
  return MACHINES.find((m) => m.id === id)?.code ?? id.toUpperCase();
}

/** All runs for one machine, newest first. Named studies come first inside their machine's count. */
export function runsForMachine(machineId: string): MachineRun[] {
  const count = MACHINE_RUN_COUNTS[machineId] ?? 0;
  if (!count) return [];
  const named = studyRuns.filter((r) => r.machine === machineId);
  return [...named, ...extraRuns(machineId, count, named.length)];
}

/** The machine's run list length, which is also its share of the 30-day total. */
export const runCountFor = (machineId: string) => runsForMachine(machineId).length;

export function runById(machineId: string, runId: string): MachineRun | undefined {
  return runsForMachine(machineId).find((r) => r.id === runId);
}

/** Every run in the catalogue, for a direct lookup by id. */
export function allRuns(): MachineRun[] {
  return Object.keys(MACHINE_RUN_COUNTS).flatMap((id) => runsForMachine(id));
}

const SIM_PREFIX = "sim-";

/**
 * A draft change package for a run that has no change yet. It is built on the fly and never added to CHANGES, so
 * the Action Queue count does not move and nothing waits on a run nobody has sent.
 */
function draftFor(run: MachineRun): ChangePackage {
  const machine = MACHINES.find((m) => m.id === run.machine);
  const move = run.move ?? { label: "Setting", from: "current", to: "proposed" };
  const ref = `SIM-${run.id.replace(/^run-/, "").toUpperCase()}`;
  return {
    id: `${SIM_PREFIX}${run.id}`,
    ref,
    title: run.title,
    agent: run.agent,
    way: "twin",
    machine: run.machine,
    change: move,
    destination: `Plant setting on ${codeOf(run.machine)}`,
    writer: "Written by the Plant Box, then read back",
    limits: {
      label: move.label,
      value: machine?.coverage === "stale" ? "No signed limits until the model is recalibrated" : "Signed limits held on the machine record",
      signedBy: machine?.coverage === "stale" ? `Model last calibrated ${machine.calibratedOn}` : "Signed by the process engineer",
    },
    found: run.results.length
      ? run.results.map((r) => ({ label: r.label, value: r.value }))
      : [{ label: "Predicted result", value: "Not recorded. This run holds no outcome yet." }],
    pins: [
      { label: "Model", value: machine?.calibratedOn ? `Calibrated ${machine.calibratedOn}` : "No model" },
      { label: "Plant snapshot", value: TWIN_AS_OF },
    ],
    owner: "Process engineer",
    expires: "Awaiting your approval, no expiry set on a draft",
    expiryIso: "2026-12-06T17:00:00+05:30",
    history: [
      { state: "Drafted", who: `${run.agent} agent`, when: run.ranAt },
      { state: "Proposed", who: "Opened for approval from the machine run", when: "now" },
    ],
    note: "Drafted from a machine run. Nothing is written until a person approves it.",
  };
}

/** A change package by id: one already in CHANGES, or a draft built from the run that proposed it. */
export function resolveChangeById(id: string): ChangePackage | undefined {
  const known = CHANGES.find((c) => c.id === id);
  if (known) return known;
  if (!id.startsWith(SIM_PREFIX)) return undefined;
  const run = allRuns().find((r) => `${SIM_PREFIX}${r.id}` === id);
  return run ? draftFor(run) : undefined;
}

/** Which machine and run a draft change came from, so the page can link back. */
export function runForChangeId(id: string): MachineRun | undefined {
  if (!id.startsWith(SIM_PREFIX)) return undefined;
  return allRuns().find((r) => `${SIM_PREFIX}${r.id}` === id);
}
