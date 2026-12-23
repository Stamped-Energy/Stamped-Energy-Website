"use client";
/**
 * Plant Twin, machine directory: every Northfield machine with a model record, filterable by
 * coverage, bay, runs and search. Open goes to the machine hub (past sims, settings, productivity).
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { Workspace } from "@/components/shell/Shell";
import { ContextChip } from "@/components/shell/Toolbar";
import { ClickableRow } from "@/components/ui/ClickableRow";
import {
  COVERAGE_MEANING,
  COVERAGE_WORD,
  DEPT_LABEL,
  MACHINES,
  TWIN_AS_OF,
  machineLabel,
  type Coverage,
  type TwinMachine,
} from "@/lib/twin/data";
import { TOTAL_RUNS_30D, runCountFor } from "@/lib/twin/runs";
import { configForMachine } from "@/lib/twin/config";
import { useWays } from "@/lib/package.client";
import { TwinTabs, coverageLine } from "@/components/twin/TwinFrame";

const PREDICTS: Record<string, string> = {
  ih1: "Heat time against decarb depth, and energy per good part",
  ih2: "Heat time and coil power against exit temperature",
  ih3: "Heat time and coil power against exit temperature",
  fp1: "Cycle time, die load and the pace the whole line runs at",
  scr1: "Screw stroke and blow energy against part fill",
  hm1: "Blow energy and rate against forge fill",
  tp1: "Trim force, blade gap and trim scrap",
  tp2: "Trim force, blade gap and trim scrap",
  tp3: "Trim force, blade gap and trim scrap",
  ht1: "Belt speed and zone setpoints against hardness",
  ht2: "Soak, setpoint and carbon potential, all out of date",
  ht3: "Soak and setpoint against batch hardness",
  ht4: "Push interval and setpoint against furnace load",
  qt1: "Quench oil temperature against surface hardness",
  qt2: "Quench oil temperature and dwell against hardness",
  cnc1: "Spindle speed and feed against turning cycle time",
  cnc2: "Spindle speed and feed against turning cycle time",
  vmc1: "Drilling feed and peck depth against hole quality",
  saw1: "Blade speed and cut length against billet yield",
  die1: "Preheat and clamp torque against die readiness",
  die2: "Hold temperature against die set condition",
  lab1: "Hardness load and dwell against sample readings",
  sp1: "Blast time and wheel speed against surface finish",
  cmm1: "Probe speed and touch force against gauge time",
  ws1: "Nothing yet. No model and not enough records",
  ac1: "Discharge pressure and motor load on plant air",
  ac2: "Discharge pressure and unload on the standby compressor",
  dr1: "Dew point and purge cycle against air dryness",
  cw1: "Supply temperature and flow against cooling load",
  gr1: "Wheel speed and feed against grind cycle time",
};

type CovPill = "all" | Coverage | "constraint";
type RunPill = "all" | "has-runs" | "no-runs" | "can-sim";
type SortKey = "code" | "dept" | "runs" | "coverage";

const COV_PILLS: { id: CovPill; label: (n: number) => string }[] = [
  { id: "all", label: (n) => `All (${n})` },
  { id: "modelled", label: (n) => `Modelled (${n})` },
  { id: "history", label: (n) => `History only (${n})` },
  { id: "stale", label: (n) => `Out of date (${n})` },
  { id: "missing", label: (n) => `Not modelled (${n})` },
  { id: "constraint", label: (n) => `Constraint (${n})` },
];

const DEPT_ORDER = ["forging", "die", "heat", "machining", "inspection", "utilities", "dispatch"];

function MachineRow({ m, twin }: { m: TwinMachine; twin: boolean }) {
  const n = runCountFor(m.id);
  const runnable = n > 0;
  const hasSettings = Boolean(configForMachine(m.id)) && m.coverage !== "missing";
  const href = `/twin/machines/${m.id}`;
  const openLabel = runnable && twin ? "Open sim" : hasSettings || !twin ? "Open" : "Open anyway";
  return (
    <ClickableRow href={href} testId={`machine-row-${m.id}`}>
      <td>
        <span className="twin-dir-m">
          {machineLabel(m)}
          {m.id === "fp1" ? <span className="tag tag-shaped tag-action"><span className="tag-shape" aria-hidden />Constraint</span> : null}
          {m.onForgeLine === false ? <span className="twin-dir-tag">Plant</span> : null}
        </span>
        <span className="twin-dir-sub">{DEPT_LABEL[m.dept] ?? m.dept}</span>
      </td>
      <td>
        <span className="twin-cov" data-cov={m.coverage}>{COVERAGE_WORD[m.coverage]}</span>
        <span className="twin-dir-sub">{m.calibratedOn ? `Calibrated ${m.calibratedOn}` : m.coverage === "missing" ? "No model" : "History coverage"}</span>
      </td>
      {twin ? (
        <td>
          <span>{PREDICTS[m.id] ?? "Setpoints and sandbox runs on this bay"}</span>
          {m.coverage !== "modelled" ? <span className="twin-dir-sub">{COVERAGE_MEANING[m.coverage]}</span> : null}
        </td>
      ) : null}
      {twin ? (
        <td className="right">
          <span className={`twin-dir-n${n === 0 ? " twin-dir-zero" : ""}`}>{n}</span>
        </td>
      ) : null}
      <td className="right">
        <span className={`twin-dir-open${runnable && twin ? " is-sim" : ""}`}>{openLabel}</span>
      </td>
    </ClickableRow>
  );
}

export function MachinesPage() {
  const isTwin = useWays().twin;
  const real = useMemo(() => MACHINES.filter((m) => !m.buffer), []);
  const [cov, setCov] = useState<CovPill>("all");
  const [dept, setDept] = useState<string>("all");
  const [runs, setRuns] = useState<RunPill>("all");
  const [sort, setSort] = useState<SortKey>("dept");
  const [q, setQ] = useState("");

  const counts = useMemo(() => {
    const byCov = (c: Coverage) => real.filter((m) => m.coverage === c).length;
    return {
      all: real.length,
      modelled: byCov("modelled"),
      history: byCov("history"),
      stale: byCov("stale"),
      missing: byCov("missing"),
      constraint: real.filter((m) => m.id === "fp1").length,
      depts: Object.fromEntries(
        DEPT_ORDER.map((d) => [d, real.filter((m) => m.dept === d).length]).filter(([, n]) => (n as number) > 0),
      ) as Record<string, number>,
    };
  }, [real]);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    const filtered = real.filter((m) => {
      if (cov === "modelled" && m.coverage !== "modelled") return false;
      if (cov === "history" && m.coverage !== "history") return false;
      if (cov === "stale" && m.coverage !== "stale") return false;
      if (cov === "missing" && m.coverage !== "missing") return false;
      if (cov === "constraint" && m.id !== "fp1") return false;
      if (dept !== "all" && m.dept !== dept) return false;
      const n = runCountFor(m.id);
      const canSim = Boolean(configForMachine(m.id)) && m.coverage !== "missing";
      if (runs === "has-runs" && n === 0) return false;
      if (runs === "no-runs" && n > 0) return false;
      if (runs === "can-sim" && !canSim) return false;
      if (!t) return true;
      const hay = `${machineLabel(m)} ${m.id} ${m.code} ${DEPT_LABEL[m.dept] ?? m.dept} ${COVERAGE_WORD[m.coverage]}`.toLowerCase();
      return hay.includes(t);
    });
    const covRank: Record<Coverage, number> = { modelled: 0, stale: 1, history: 2, missing: 3 };
    return [...filtered].sort((a, b) => {
      if (sort === "code") return a.code.localeCompare(b.code);
      if (sort === "runs") return runCountFor(b.id) - runCountFor(a.id) || a.code.localeCompare(b.code);
      if (sort === "coverage") return covRank[a.coverage] - covRank[b.coverage] || a.code.localeCompare(b.code);
      const da = DEPT_ORDER.indexOf(a.dept);
      const db = DEPT_ORDER.indexOf(b.dept);
      return (da < 0 ? 99 : da) - (db < 0 ? 99 : db) || a.code.localeCompare(b.code);
    });
  }, [real, cov, dept, runs, sort, q]);

  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Machines" }]}
      askContext="Machines"
      featureTestId="feature-twin-machines"
      toolbar={{
        title: "Machines",
        chips: isTwin ? (
          <>
            <ContextChip label="Coverage" value={coverageLine()} />
            <ContextChip label="As of" value={TWIN_AS_OF} />
          </>
        ) : undefined,
        primary: <Link className="btn btn-sm" href="/twin">Open Twin Map</Link>,
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page">
        {isTwin ? (
          <p className="twin-count twin-count-inline">
            <span className="twin-count-n">{TOTAL_RUNS_30D}</span>
            <span className="twin-count-l">runs in the last 30 days across the plant</span>
          </p>
        ) : null}

        <div className="twin-card">
          <div className="twin-card-h">
            <h2>Directory</h2>
            <span className="twin-card-h-note">{rows.length} of {real.length} on Northfield</span>
          </div>
          <div className="twin-card-b">
            <div className="twin-filter-stack">
              <div className="twin-filter-row">
                <span className="twin-filter-k">Model</span>
                <div className="twin-pills" role="group" aria-label="Model status">
                  {COV_PILLS.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      className={`fchip${cov === id ? " on" : ""}`}
                      aria-pressed={cov === id}
                      onClick={() => setCov(id)}
                    >
                      {label(counts[id === "constraint" ? "constraint" : id === "all" ? "all" : id])}
                    </button>
                  ))}
                </div>
              </div>
              <div className="twin-filter-row">
                <span className="twin-filter-k">Bay</span>
                <div className="twin-pills" role="group" aria-label="Department">
                  <button type="button" className={`fchip${dept === "all" ? " on" : ""}`} aria-pressed={dept === "all"} onClick={() => setDept("all")}>
                    All bays
                  </button>
                  {DEPT_ORDER.filter((d) => counts.depts[d]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`fchip${dept === d ? " on" : ""}`}
                      aria-pressed={dept === d}
                      onClick={() => setDept(d)}
                    >
                      {DEPT_LABEL[d]} ({counts.depts[d]})
                    </button>
                  ))}
                </div>
              </div>
              <div className="twin-filter-row">
                <span className="twin-filter-k">Activity</span>
                <div className="twin-pills" role="group" aria-label="Runs and settings">
                  {(
                    [
                      ["all", "Any activity"],
                      ["has-runs", "Has past runs"],
                      ["no-runs", "No runs yet"],
                      ["can-sim", "Can open settings"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`fchip${runs === id ? " on" : ""}`}
                      aria-pressed={runs === id}
                      onClick={() => setRuns(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="twin-filter-row twin-filter-row-end">
                <label className="twin-filter-search">
                  <span className="sr-only">Search machines</span>
                  <input
                    type="search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search code, name, bay or coverage…"
                    aria-label="Search machines"
                  />
                </label>
                <label className="twin-filter-sort">
                  <span className="sr-only">Sort</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort machines">
                    <option value="dept">Sort by bay</option>
                    <option value="code">Sort by code</option>
                    <option value="coverage">Sort by model</option>
                    <option value="runs">Sort by runs</option>
                  </select>
                </label>
              </div>
            </div>
            <table className="twin-dir">
              <caption className="sr-only">
                Every machine on Northfield Works, its model state{isTwin ? ", and how many simulations it has run in the last 30 days" : ""}.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Machine</th>
                  <th scope="col">Model</th>
                  {isTwin ? <th scope="col">What it predicts</th> : null}
                  {isTwin ? <th scope="col" className="right">Runs</th> : null}
                  <th scope="col" className="right">Open</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => <MachineRow key={m.id} m={m} twin={isTwin} />)}
                {!rows.length ? (
                  <tr>
                    <td colSpan={isTwin ? 5 : 3} className="muted">No machines match these filters.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Workspace>
  );
}
