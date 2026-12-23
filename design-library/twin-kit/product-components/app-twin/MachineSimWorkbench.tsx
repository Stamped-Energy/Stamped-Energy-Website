"use client";
/**
 * Settings sandbox: signed setpoints, trial column, Run → machine-specific analysis.
 * Demo-only; Commit links to an existing change package or past run for this machine when one exists.
 */
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { MachineConfig, MachineSetting } from "@/lib/twin/config";
import { CHANGES, DEPT_LABEL, machineLabel, TWIN_AS_OF, type TwinMachine } from "@/lib/twin/data";
import { twinMapHref } from "@/lib/twin/mapHref";
import type { MachineRun } from "@/lib/twin/runs";
import { scheduleTimeout } from "@/lib/effects";

const fmt = (v: number, unit: string) => {
  const n = Math.abs(v) >= 100 || Number.isInteger(v) ? String(Math.round(v * 100) / 100) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${n} ${unit}`;
};

const fmtN = (v: number) => {
  if (Math.abs(v) >= 100 || Number.isInteger(v)) return String(Math.round(v * 100) / 100);
  return v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
};

/** Fine slider grain: 1 for integer bands, 0.01 / 0.1 for decimals - not the coarse “typical move” step. */
function sliderStep(s: MachineSetting): number {
  const [lo, hi] = s.band;
  const samples = [lo, hi, s.current, s.actual];
  const decimal = samples.some((v) => Math.abs(v - Math.round(v)) > 1e-9);
  if (!decimal) return 1;
  if (s.step > 0 && s.step < 0.1) return 0.01;
  if (s.step > 0 && s.step <= 0.5) return 0.01;
  return 0.1;
}

/** Faceplate tag from label - e.g. Ram speed → SP.RAM_SPEED */
function settingTag(label: string): string {
  const slug = label
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 18);
  return `SP.${slug || "PARAM"}`;
}

function SliderRow({ s, value, onChange }: { s: MachineSetting; value: number; onChange: (v: number) => void }) {
  const [lo, hi] = s.band;
  const step = sliderStep(s);
  const clamp = (n: number) => Math.min(hi, Math.max(lo, n));
  const span = hi - lo || 1;
  const pct = ((value - lo) / span) * 100;
  const curPct = ((s.current - lo) / span) * 100;
  const delta = value - s.current;
  const moved = Math.abs(delta) > 1e-9;
  const tag = settingTag(s.label);
  return (
    <div className="twin-sim-row" data-moved={moved || undefined}>
      <div className="twin-sim-row-meta">
        <span className="twin-sim-row-tag">{tag}</span>
        <span className="twin-sim-row-k">{s.label}</span>
        <span className="twin-sim-row-band">
          L={fmtN(lo)} · H={fmtN(hi)} · {s.unit}
        </span>
      </div>
      <div className="twin-sim-row-nums" aria-label={`${s.label} plant and trial`}>
        <span className="twin-sim-cell">
          <span className="twin-sim-cell-l">Plant SP</span>
          <span className="twin-sim-cell-v">{fmtN(s.current)}</span>
        </span>
        <span className="twin-sim-cell is-trial">
          <span className="twin-sim-cell-l">Trial SP</span>
          <input
            type="number"
            className="twin-sim-slider-num"
            min={lo}
            max={hi}
            step={step}
            value={value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n)) onChange(clamp(n));
            }}
            aria-label={`${s.label} trial value`}
          />
        </span>
        <span className={`twin-sim-cell twin-sim-delta${moved ? " is-on" : ""}`}>
          <span className="twin-sim-cell-l">Δ</span>
          <span className="twin-sim-cell-v">
            {moved ? `${delta > 0 ? "+" : ""}${fmtN(delta)}` : "-"}
          </span>
        </span>
      </div>
      <div className="twin-sim-track-wrap">
        <div className="twin-sim-track" aria-hidden>
          <span className="twin-sim-track-fill" style={{ width: `${pct}%` }} />
          <span className="twin-sim-track-mark" style={{ left: `${curPct}%` }} title={`Plant ${fmt(s.current, s.unit)}`} />
        </div>
        <input
          type="range"
          className="twin-sim-range"
          min={lo}
          max={hi}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`${s.label}, trial ${fmt(value, s.unit)}`}
        />
      </div>
    </div>
  );
}

type Analysis = {
  note: "Improved" | "Worse" | "Near baseline";
  rows: { label: string; from: string; to: string; tone?: "ok" | "bad" | "quiet" }[];
  drivers: string[];
  risks: string[];
  downstream: string;
  doesNotProve: string;
};

function analyse(machine: TwinMachine, settings: MachineSetting[], values: number[]): Analysis {
  let drift = 0;
  const drivers: string[] = [];
  settings.forEach((s, i) => {
    const span = s.band[1] - s.band[0] || 1;
    const d = (values[i] - s.current) / span;
    drift += d;
    if (Math.abs(values[i] - s.current) > 1e-9) {
      drivers.push(`${s.label}: ${fmt(s.current, s.unit)} → ${fmt(values[i], s.unit)} (${d >= 0 ? "+" : ""}${(d * 100).toFixed(0)}% of band)`);
    }
  });
  const improve = Math.max(-0.4, Math.min(0.8, drift));
  const note: Analysis["note"] = improve >= 0.15 ? "Improved" : improve <= -0.15 ? "Worse" : "Near baseline";

  const rows: Analysis["rows"] = [];
  if (machine.dept === "heat" || machine.id === "ih1" || machine.id === "ih2" || machine.id === "ih3" || machine.id === "qt1" || machine.id === "qt2") {
    const h0 = 56.3;
    const h1 = Math.round((h0 + improve * 1.4) * 10) / 10;
    const s0 = 2.4;
    const s1 = Math.round((s0 - improve * 1.1) * 10) / 10;
    rows.push(
      { label: "Predicted hardness", from: `${h0} HRC`, to: `${h1} HRC`, tone: h1 >= h0 ? "ok" : "bad" },
      { label: "Scrap estimate", from: `${s0}%`, to: `${s1}%`, tone: s1 <= s0 ? "ok" : "bad" },
      { label: "Cycle / piece", from: "18.2 s", to: `${Math.round((18.2 + Math.abs(improve) * 0.4) * 10) / 10} s`, tone: "quiet" },
    );
  } else if (machine.dept === "forging") {
    const load0 = 103;
    const load1 = Math.round(load0 - improve * 12);
    rows.push(
      { label: "Bay load (demo)", from: `${load0}%`, to: `${load1}%`, tone: load1 < load0 ? "ok" : "bad" },
      { label: "Die risk band", from: "Inside", to: improve > 0.3 ? "Watch guides" : "Inside", tone: improve > 0.3 ? "bad" : "ok" },
      { label: "Parts / hour", from: "106", to: String(Math.round(106 + improve * 8)), tone: improve >= 0 ? "ok" : "bad" },
    );
  } else if (machine.dept === "utilities") {
    const load0 = 72;
    const load1 = Math.round(load0 - improve * 10);
    rows.push(
      { label: "Predicted load", from: `${load0}%`, to: `${load1}%`, tone: load1 <= load0 ? "ok" : "bad" },
      { label: "Supply margin", from: "1.4 bar", to: `${Math.round((1.4 + improve * 0.4) * 10) / 10} bar`, tone: improve >= 0 ? "ok" : "bad" },
      { label: "Energy proxy", from: "baseline", to: improve > 0.2 ? "Lower" : improve < -0.2 ? "Higher" : "Near baseline", tone: improve >= 0 ? "ok" : "bad" },
    );
  } else if (machine.dept === "die" || machine.id === "lab1" || machine.id === "cmm1") {
    rows.push(
      { label: "Job time", from: "14 min", to: `${Math.round((14 - improve * 2) * 10) / 10} min`, tone: improve >= 0 ? "ok" : "bad" },
      { label: "Rework share", from: "2.1%", to: `${Math.max(0.3, Math.round((2.1 - improve * 0.8) * 10) / 10)}%`, tone: improve >= 0 ? "ok" : "bad" },
      { label: "Primary setpoint", from: fmt(settings[0]?.current ?? 0, settings[0]?.unit ?? ""), to: fmt(values[0] ?? 0, settings[0]?.unit ?? ""), tone: "quiet" },
    );
  } else {
    const cyc0 = settings.find((s) => /cycle|feed|speed/i.test(s.label))?.current ?? 1;
    const idx = settings.findIndex((s) => /cycle|feed|speed/i.test(s.label));
    const cyc1 = idx >= 0 ? values[idx] : cyc0;
    rows.push(
      { label: "Primary setpoint", from: fmt(settings[0]?.current ?? 0, settings[0]?.unit ?? ""), to: fmt(values[0] ?? 0, settings[0]?.unit ?? ""), tone: "quiet" },
      { label: "Throughput proxy", from: String(cyc0), to: String(cyc1), tone: improve >= 0 ? "ok" : "bad" },
      { label: "Scrap proxy", from: "1.8%", to: `${Math.max(0.4, Math.round((1.8 - improve * 0.6) * 10) / 10)}%`, tone: improve >= 0 ? "ok" : "bad" },
    );
  }

  return {
    note,
    rows,
    drivers: drivers.length ? drivers : ["No setpoint moved from current."],
    risks: [
      improve > 0.35 ? "Near the edge of the signed band - ask Process before Commit." : "All moves stay inside the signed band in this sandbox.",
      machine.coverage === "stale" ? "Model is stale; treat numbers as directional only." : "Model coverage is current enough for a demo compare.",
    ],
    downstream:
      machine.id === "fp1"
        ? "Orders behind FP-1 move with load; open Scenarios to see Q-142 / Q-139 dates."
        : machine.dept === "heat"
          ? "Hardness floor and quench dwell affect Lot finish; Machining M1 delay stays near zero in this demo."
          : "Downstream steps inherit cycle time; open Schedule after a plant scenario to see the week.",
    doesNotProve:
      "This sandbox does not recompute the full plant schedule, does not write PLC setpoints, and does not replace a named study on Scenarios.",
  };
}

function seedValues(settings: MachineSetting[], param?: string | null, proposed?: string | null): number[] {
  const target = proposed != null ? Number(proposed) : NaN;
  const want = (param ?? "").trim().toLowerCase();
  return settings.map((s) => {
    if (!Number.isFinite(target)) return s.current;
    const label = s.label.toLowerCase();
    const match = !want || label.includes(want) || want.includes(label.split(" ")[0] ?? "");
    if (!match) return s.current;
    const [lo, hi] = s.band;
    return Math.min(hi, Math.max(lo, target));
  });
}

export function MachineSimWorkbench({
  machine,
  config,
  runs,
}: {
  machine: TwinMachine;
  config: MachineConfig;
  runs: MachineRun[];
}) {
  const sp = useSearchParams();
  const param = sp.get("param");
  const proposed = sp.get("proposed");
  const initials = useMemo(
    () => seedValues(config.settings, param, proposed),
    [config, param, proposed],
  );
  const [values, setValues] = useState<number[]>(initials);
  const [seedKey, setSeedKey] = useState(() => `${param ?? ""}|${proposed ?? ""}`);
  const nextKey = `${param ?? ""}|${proposed ?? ""}`;
  if (nextKey !== seedKey) {
    setSeedKey(nextKey);
    setValues(initials);
  }
  const [ran, setRan] = useState(false);
  const [busy, setBusy] = useState(false);
  const dirty = values.some((v, i) => Math.abs(v - config.settings[i].current) > 1e-9);
  const baseline = useMemo(
    () => analyse(machine, config.settings, config.settings.map((s) => s.current)),
    [machine, config],
  );
  const result = ran ? analyse(machine, config.settings, values) : null;
  /** Soft preview while dirty - same solver, not committed as a run. */
  const preview = !result && dirty ? analyse(machine, config.settings, values) : null;
  const display = result ?? preview ?? baseline;
  const primary = config.settings[0];
  const proposedPrimary = primary ? values[0] : null;
  /** Only a Process change package can honestly carry a setpoint tweak - never a schedule/uptime package. */
  const processChange = CHANGES.find((c) => c.machine === machine.id && c.agent === "Process change");
  const commitHref = processChange
    ? `/commit/${processChange.id}`
    : runs.find((r) => r.move)?.id
      ? `/twin/machines/${machine.id}/${runs.find((r) => r.move)!.id}`
      : "/twin/scenarios";
  const canStageSetpoint = Boolean(processChange);
  const movedCount = config.settings.filter((s, i) => Math.abs(values[i] - s.current) > 1e-9).length;

  const setAt = (i: number, v: number) => {
    setValues((prev) => prev.map((x, j) => (j === i ? v : x)));
    setRan(false);
  };

  const reset = () => {
    setValues(config.settings.map((s) => s.current));
    setRan(false);
  };

  const run = () => {
    setBusy(true);
    scheduleTimeout(() => {
      setBusy(false);
      setRan(true);
    }, 450);
  };

  const zone = DEPT_LABEL[machine.dept] ?? machine.dept;
  const phase = busy ? "running" : result ? "result" : dirty ? "trial" : "idle";

  return (
    <div className="twin-sim" data-testid="twin-machine-sim" data-phase={phase}>
      <section className="twin-sim-id twin-card" aria-label="Machine header">
        <div className="twin-sim-id-banner">
          <span className="twin-sim-id-place">
            {machine.code} · {zone} · Northfield
          </span>
          <span className="twin-sim-id-meta">
            <span className="twin-cov" data-cov={machine.coverage}>
              {machine.coverage === "modelled" ? "Modelled" : machine.coverage}
            </span>
            <span className="twin-sim-mode">Sandbox · write gated</span>
          </span>
        </div>
        <div className="twin-sim-id-body">
          <div className="twin-sim-id-row">
            <div>
              <p className="twin-sim-kicker">Setpoint trial · sandbox</p>
              <h2>{machineLabel(machine)}</h2>
              <p className="twin-lead">
                Calibrated {machine.calibratedOn ?? "-"} · live read {TWIN_AS_OF} · recipe {config.settings[0]?.recipe ?? "-"}
              </p>
            </div>
          </div>
          <div className="twin-actions">
            <Link className="btn btn-sm" href={twinMapHref({ sel: machine.id })}>Map</Link>
            <Link className="btn btn-sm" href={`/twin/machines/${machine.id}`}>Hub</Link>
            {canStageSetpoint && primary && proposedPrimary != null && dirty ? (
              <Link className="btn btn-sm btn-primary" href={commitHref}>
                Stage {fmt(proposedPrimary, primary.unit)}
              </Link>
            ) : canStageSetpoint ? (
              <Link className="btn btn-sm btn-primary" href={commitHref}>
                Related Commit
              </Link>
            ) : (
              <Link className="btn btn-sm" href="/twin/scenarios">
                Scenarios
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="twin-sim-bench">
        <div className="twin-card twin-sim-panel">
          <div className="twin-card-h">
            <div>
              <h2>Setpoint board</h2>
              <p className="twin-card-h-note">
                Plant SP is live. Trial SP stays local until Commit. Mark on track = plant.
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={reset} disabled={!dirty && !ran}>
              Reset trial
            </button>
          </div>
          <div className="twin-card-b twin-sim-sliders">
            <div className="twin-sim-colhead" aria-hidden>
              <span>Parameter</span>
              <span>Plant / trial / Δ</span>
              <span>Band</span>
            </div>
            {config.settings.map((s, i) => (
              <SliderRow key={s.label} s={s} value={values[i]} onChange={(v) => setAt(i, v)} />
            ))}
            <div className="twin-sim-obs">
              <span>Signed · {config.signedBy} · {config.signedOn}</span>
              <span>
                {movedCount ? `${movedCount} trial move${movedCount === 1 ? "" : "s"}` : "Trial = plant"}
              </span>
            </div>
            <div className="twin-sim-runrow">
              <p className="twin-sim-run-status">
                {busy
                  ? "Solving trial against calibrated model…"
                  : result
                    ? `Last run · ${result.note}`
                    : dirty
                      ? "Trial differs from plant · run to score"
                      : "Aligned with plant · change a trial SP to enable Run"}
              </p>
              <button type="button" className="btn btn-sm btn-primary" onClick={run} disabled={busy || !dirty}>
                {busy ? "Running…" : "Run trial"}
              </button>
            </div>
          </div>
        </div>

        <aside
          className="twin-card twin-sim-analysis"
          data-phase={phase}
          data-tone={result?.note === "Improved" ? "ok" : result?.note === "Worse" ? "bad" : undefined}
          aria-label="Model read-out"
        >
          <div className="twin-card-h">
            <div>
              <h2>Model read-out</h2>
              <p className="twin-card-h-note">
                {result
                  ? "Plant baseline → trial (solved)"
                  : preview
                    ? "Live preview · not yet solved"
                    : "Plant hold · trial aligned"}
              </p>
            </div>
            {result ? (
              <span className="twin-sim-badge" data-tone={result.note === "Improved" ? "ok" : result.note === "Worse" ? "bad" : undefined}>
                {result.note}
              </span>
            ) : preview ? (
              <span className="twin-sim-badge twin-sim-badge-queued">Queued</span>
            ) : (
              <span className="twin-sim-phase">Hold</span>
            )}
          </div>
          <div className="twin-card-b">
            <div className="twin-sim-face" aria-label="Solver status">
              <div className="twin-sim-face-cell">
                <span className="twin-sim-face-l">Solver</span>
                <span className="twin-sim-face-v">
                  {busy ? "RUNNING" : result ? "SOLVED" : preview ? "QUEUED" : "HOLD"}
                </span>
              </div>
              <div className="twin-sim-face-cell">
                <span className="twin-sim-face-l">Out gate</span>
                <span className="twin-sim-face-v">GATED</span>
              </div>
              <div className="twin-sim-face-cell">
                <span className="twin-sim-face-l">Coverage</span>
                <span className="twin-sim-face-v">{machine.coverage.toUpperCase()}</span>
              </div>
              <div className="twin-sim-face-cell">
                <span className="twin-sim-face-l">Cal</span>
                <span className="twin-sim-face-v">{machine.calibratedOn ?? "-"}</span>
              </div>
            </div>

            <table className="twin-sim-kpi" data-mode={result ? "solved" : preview ? "preview" : "hold"}>
              <thead>
                <tr>
                  <th scope="col">Measure</th>
                  <th scope="col">Plant</th>
                  <th scope="col">{result ? "Trial" : preview ? "Preview" : "Hold"}</th>
                  <th scope="col">Δ</th>
                </tr>
              </thead>
              <tbody>
                {display.rows.map((r) => {
                  const plant = r.from;
                  const pred = result || preview ? r.to : r.from;
                  const changed = (result || preview) && r.from !== r.to;
                  return (
                    <tr key={r.label} data-tone={result || preview ? r.tone : undefined}>
                      <th scope="row">{r.label}</th>
                      <td>{plant}</td>
                      <td data-emph={result || preview ? "1" : undefined} data-soft={preview && !result ? "1" : undefined}>
                        {preview && !result ? `~${pred}` : pred}
                      </td>
                      <td className={changed ? "is-on" : undefined}>
                        {changed ? "chg" : "0"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {preview && !result ? (
              <div className="twin-sim-block twin-sim-pending">
                <div className="twin-sim-pending-h">
                  <h3>Pending Δ vector</h3>
                  <span className="twin-sim-pending-cta">Run trial to lock</span>
                </div>
                <table className="twin-sim-vector">
                  <thead>
                    <tr>
                      <th scope="col">Tag</th>
                      <th scope="col">Plant</th>
                      <th scope="col">Trial</th>
                      <th scope="col">Δ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.settings.map((s, i) => {
                      const d = values[i] - s.current;
                      if (Math.abs(d) <= 1e-9) return null;
                      return (
                        <tr key={s.label}>
                          <th scope="row">
                            <code>{settingTag(s.label)}</code>
                          </th>
                          <td>
                            {fmtN(s.current)} {s.unit}
                          </td>
                          <td>
                            {fmtN(values[i])} {s.unit}
                          </td>
                          <td className="is-on">
                            {d > 0 ? "+" : ""}
                            {fmtN(d)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}

            {!result && !preview ? (
              <div className="twin-sim-block">
                <h3>SP snapshot</h3>
                <table className="twin-sim-vector">
                  <thead>
                    <tr>
                      <th scope="col">Tag</th>
                      <th scope="col">Plant SP</th>
                      <th scope="col">Band</th>
                    </tr>
                  </thead>
                  <tbody>
                    {config.settings.map((s) => (
                      <tr key={s.label}>
                        <th scope="row">
                          <code>{settingTag(s.label)}</code>
                        </th>
                        <td>
                          {fmtN(s.current)} {s.unit}
                        </td>
                        <td>
                          {fmtN(s.band[0])}–{fmtN(s.band[1])}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {result ? (
              <>
                <div className="twin-sim-block">
                  <h3>Drivers</h3>
                  <ul className="twin-ul twin-sim-dense">{result.drivers.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
                <div className="twin-sim-block">
                  <h3>Risk / band</h3>
                  <ul className="twin-ul twin-sim-dense">{result.risks.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
                <div className="twin-sim-block">
                  <h3>Downstream</h3>
                  <p className="twin-lead">{result.downstream}</p>
                </div>
                <div className="twin-sim-block">
                  <h3>Does not prove</h3>
                  <p className="twin-lead">{result.doesNotProve}</p>
                </div>
                {canStageSetpoint ? (
                  <Link className="btn btn-sm" href={commitHref}>
                    Stage in Commit →
                  </Link>
                ) : (
                  <p className="muted">
                    No matching change package for this tweak. Use Scenarios or a past run to stage a real decision.
                  </p>
                )}
              </>
            ) : preview ? (
              <div className="twin-sim-block">
                <h3>Preview note</h3>
                <p className="twin-lead">
                  Directional ~{preview.note.toLowerCase()} vs plant. Numbers soft until Run locks the solve.
                </p>
                <ul className="twin-ul twin-sim-dense">
                  {preview.drivers.slice(0, 3).map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="twin-sim-block twin-sim-block-last">
              <h3>Envelope</h3>
              <dl className="twin-sim-env">
                <div>
                  <dt>Signed</dt>
                  <dd>
                    {config.signedBy} · {config.signedOn}
                  </dd>
                </div>
                <div>
                  <dt>Recipe</dt>
                  <dd>{config.settings[0]?.recipe ?? "-"}</dd>
                </div>
                <div>
                  <dt>PLC</dt>
                  <dd>No write from sandbox</dd>
                </div>
                <div>
                  <dt>As-of</dt>
                  <dd>{TWIN_AS_OF}</dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>

      {runs.length ? (
        <section className="twin-sim-past" aria-label="Past simulations">
          <h2 className="twin-sim-past-h">Prior trials on {machine.code}</h2>
          <ul className="twin-runs twin-runs-card">
            {runs.slice(0, 6).map((r) => (
              <li key={r.id}>
                <Link className="twin-run" href={`/twin/machines/${machine.id}/${r.id}`}>
                  <div>
                    <p className="twin-run-t">{r.title}</p>
                    <p className="twin-run-meta">
                      <span>{r.agent}</span>
                      <span aria-hidden>·</span>
                      <span>{r.ranAt}</span>
                    </p>
                  </div>
                  <span className="twin-sim-past-badge">{r.outOfDate ? "Stale" : r.move ? "Tested" : "Open"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
