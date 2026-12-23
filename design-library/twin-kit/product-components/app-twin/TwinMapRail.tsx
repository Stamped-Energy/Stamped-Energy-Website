"use client";
/**
 * Right-hand inspector on the Plant Twin map: a bay brief when a machine is
 * selected (identity, role, productivity, setpoints, waiting work, last run,
 * components, neighbors, ask nudge). Empty selection shows a plant/area rollup.
 */
import Link from "next/link";
import {
  COVERAGE_MEANING,
  COVERAGE_WORD,
  DEPT_LABEL,
  LIVE_PINS,
  MACHINES,
  STUDIES,
  TWIN_WORK,
  machineById,
  machineLabel,
  type TwinMachine,
} from "@/lib/twin/data";
import { configForMachine } from "@/lib/twin/config";
import { FORGE_LINE_PATH, twinMapHref } from "@/lib/twin/mapHref";
import { SITE, labelFor, type PlantNode } from "@/lib/shape/plant";
import { findMachineNode, machinesUnder } from "@/lib/twin/estateMachineAt";
import { productivityFor } from "@/lib/twin/productivity";
import { runsForMachine } from "@/lib/twin/runs";
import { BottleneckHex } from "@/components/ui/Bottleneck";

/** Material-path order for neighbor chips on the Northfield plant. */
const FLOW: string[] = [
  "saw1", "ih1", "ih2", "ih3", "fp1", "scr1", "hm1", "tp1", "tp2", "tp3",
  "die1", "die2", "ht1", "ht2", "ht3", "ht4", "qt1", "qt2", "sp1",
  "cnc1", "cnc2", "vmc1", "lab1", "cmm1", "ws1",
  "ac1", "ac2", "dr1", "cw1", "gr1",
];

function neighborsOf(id: string): { prev?: TwinMachine; next?: TwinMachine } {
  const i = FLOW.indexOf(id);
  if (i < 0) return {};
  return {
    prev: i > 0 ? machineById(FLOW[i - 1]) : undefined,
    next: i < FLOW.length - 1 ? machineById(FLOW[i + 1]) : undefined,
  };
}

function plantNodeFor(machine: TwinMachine): PlantNode | null {
  return findMachineNode(SITE, machine.id);
}

function roleFor(machine: TwinMachine): string {
  const node = plantNodeFor(machine);
  if (node?.note) return node.note;
  if (machine.id === "fp1") {
    return "Sets the pace for orders waiting behind it this week, including the Q-142 / Q-139 swap.";
  }
  if (machine.id === "ht2") {
    return `Batch furnace. Model last calibrated ${machine.calibratedOn ?? "unknown"} - runs that lean on it stay out of date until recalibration.`;
  }
  if (machine.coverage === "missing") {
    return "No process model yet. The twin can place it on the map, but will not run a simulation until records exist.";
  }
  const zone = (DEPT_LABEL[machine.dept] ?? machine.dept).toLowerCase();
  return `Process step in ${zone} on the Northfield forge route.`;
}

function askNudge(machine: TwinMachine): { label: string; href: string } {
  const study = STUDIES.find((s) => s.machine === machine.id || s.bottleneck === machine.id);
  if (study) {
    return {
      label: study.question,
      href: twinMapHref({ path: FORGE_LINE_PATH, sel: machine.id, ask: study.id }),
    };
  }
  if (machine.coverage === "missing") {
    return {
      label: "What records does this bay need before it can be simulated?",
      href: `/twin/machines/${machine.id}`,
    };
  }
  if (machine.dept === "heat") {
    return {
      label: "What soak and setpoint keep hardness above the floor?",
      href: `/twin/machines/${machine.id}/settings`,
    };
  }
  if (machine.dept === "utilities") {
    return {
      label: "What discharge pressure keeps the header inside band?",
      href: `/twin/machines/${machine.id}/settings`,
    };
  }
  if (machine.dept === "forging") {
    return {
      label: "What cycle keeps die load inside the signed band?",
      href: `/twin/machines/${machine.id}/settings`,
    };
  }
  return {
    label: "Talk with the agent about this bay",
    href: `/twin/machines/${machine.id}/agent`,
  };
}

function fmtSetpoint(v: number, unit: string) {
  const n = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${n} ${unit}`;
}

type MachineAction = { key: string; source: string; title: string; href: string };

/** Pins, approvals, coverage work and waiting studies for one bay - name + link only. */
function actionsForMachine(machine: TwinMachine): MachineAction[] {
  const out: MachineAction[] = [];
  const seen = new Set<string>();
  const push = (a: MachineAction) => {
    const k = a.href + "|" + a.title;
    if (seen.has(k)) return;
    seen.add(k);
    out.push(a);
  };

  for (const p of LIVE_PINS.filter((x) => x.machine === machine.id)) {
    push({ key: `pin-${p.href}`, source: p.agent, title: p.title, href: p.href });
  }
  for (const w of TWIN_WORK.filter((x) => x.machine === machine.id)) {
    push({
      key: w.id,
      source: w.agent ?? (w.kind === "decision" ? "Approval" : "Work"),
      title: w.title.replace(/^Approve /, ""),
      href: w.href,
    });
  }
  if (machine.coverage === "stale") {
    push({
      key: `cov-stale-${machine.id}`,
      source: "Data health",
      title: `Recalibrate ${machine.code} (stale since ${machine.calibratedOn ?? "unknown"})`,
      href: twinMapHref({ path: FORGE_LINE_PATH, sel: machine.id }),
    });
  }
  if (machine.coverage === "missing") {
    push({
      key: `cov-miss-${machine.id}`,
      source: "Data health",
      title: `Records needed to model ${machine.code}`,
      href: `/twin/machines/${machine.id}`,
    });
  }
  for (const s of STUDIES.filter((x) => (x.machine === machine.id || x.bottleneck === machine.id) && x.status === "Waiting for you")) {
    push({
      key: `study-${s.id}`,
      source: s.agent,
      title: s.question,
      href: twinMapHref({ path: FORGE_LINE_PATH, sel: machine.id, ask: s.id }),
    });
  }
  return out;
}

function MachineActionsCard({ machine }: { machine: TwinMachine }) {
  const actions = actionsForMachine(machine);
  if (!actions.length) return null;
  return (
    <section className="twin-rail-card twin-rail-actions-card" aria-label="Actions on this machine" data-testid="twin-rail-actions">
      <div className="twin-rail-actions-h">
        <div className="twin-rail-k">Actions</div>
        <span className="twin-rail-actions-n" aria-hidden>{actions.length}</span>
      </div>
      <ul className="twin-rail-action-list">
        {actions.map((a) => (
          <li key={a.key}>
            <Link className="twin-rail-action-item" href={a.href}>
              <span className="twin-rail-action-src">{a.source}</span>
              <span className="twin-rail-action-title">{a.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SelectedStory({ machine, path }: { machine: TwinMachine; path: string }) {
  const node = plantNodeFor(machine);
  const config = configForMachine(machine.id);
  const canSettings = Boolean(config) && machine.coverage !== "missing";
  const onLine = path.includes("forge-line");
  const isBottleneck = Boolean(node?.bottleneck) || machine.id === "fp1";
  const zone = DEPT_LABEL[machine.dept] ?? machine.dept;
  const lineLabel = machine.dept === "utilities" ? "Utilities" : "Forge line";
  const prod = productivityFor(machine);
  const settings = (config?.settings ?? []).slice(0, 2);
  const pins = LIVE_PINS.filter((p) => p.machine === machine.id);
  const work = TWIN_WORK.filter((w) => w.machine === machine.id);
  const waitingStudy = STUDIES.find((s) => (s.machine === machine.id || s.bottleneck === machine.id) && s.status === "Waiting for you");
  const waiting = pins[0] ?? (work[0] ? { title: work[0].title, href: work[0].href, agent: work[0].agent ?? "Work" } : null)
    ?? (waitingStudy ? { title: waitingStudy.question, href: twinMapHref({ path: FORGE_LINE_PATH, sel: machine.id, ask: waitingStudy.id }), agent: waitingStudy.agent } : null);
  const waitingExtra = pins.length + work.length + (waitingStudy ? 1 : 0) - (waiting ? 1 : 0);
  const last = runsForMachine(machine.id)[0];
  const components = (node?.children ?? []).filter((c) => c.level === "component");
  const { prev, next } = neighborsOf(machine.id);
  const ask = askNudge(machine);

  return (
    <section className="twin-rail-card is-selected twin-rail-card-compact" aria-label="Selected machine" data-testid="twin-rail-selected">
      <div className="twin-rail-card-h">
        <div className="min-w-0">
          <div className="twin-rail-k">
            <span className="twin-rail-dot" aria-hidden />
            <span>Selected</span>
            {isBottleneck ? <><BottleneckHex size={10} /><span>Constraint</span></> : null}
          </div>
          <h2 className="twin-rail-title">
            <span className="twin-rail-title-code">{machine.code}</span>
            <span className="twin-rail-title-name">{machine.name.replace(` ${machine.code}`, "").replace(machine.code, "").trim() || machine.name}</span>
          </h2>
          <p className="twin-rail-meta">
            <span className="twin-cov-word" data-cov={machine.coverage}>{COVERAGE_WORD[machine.coverage]}</span>
            <span>{zone}</span>
            <span>{lineLabel}</span>
            <span className="twin-rail-meta-cal">{machine.calibratedOn ? `Cal ${machine.calibratedOn}` : "No cal"}</span>
          </p>
        </div>
      </div>

      <div className="twin-rail-card-b">
        <p className="twin-rail-note twin-rail-lead">{roleFor(machine)}</p>
        {machine.coverage !== "modelled" ? (
          <p className="twin-rail-note twin-rail-note-quiet">{COVERAGE_MEANING[machine.coverage]}</p>
        ) : null}

        <dl className="twin-rail-facts twin-rail-facts-tight">
          <div><span className="twin-rail-fact-k">Output</span><div className="twin-rail-fact-v">{prod.output}</div></div>
          <div><span className="twin-rail-fact-k">Util</span><div className="twin-rail-fact-v">{prod.utilisation}</div></div>
          <div><span className="twin-rail-fact-k">Scrap</span><div className="twin-rail-fact-v">{prod.scrap}</div></div>
          <div><span className="twin-rail-fact-k">Pace</span><div className="twin-rail-fact-v">{prod.pace}</div></div>
        </dl>

        {settings.length ? (
          <ul className="twin-rail-setpoints twin-rail-setpoints-tight">
            {settings.map((s) => (
              <li key={s.label}>
                <span className="twin-rail-sp-k">{s.label}</span>
                <span className="twin-rail-sp-v">{fmtSetpoint(s.current, s.unit)}</span>
                <span className="twin-rail-sp-band">{s.band[0]}–{s.band[1]}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="twin-rail-rows">
          <div className="twin-rail-row">
            <span className="twin-rail-sec">Waiting</span>
            {waiting ? (
              <span className="twin-rail-row-v">
                <Link className="link" href={waiting.href}>{waiting.title}</Link>
                {waitingExtra > 0 ? <span className="twin-rail-note-quiet"> +{waitingExtra}</span> : null}
              </span>
            ) : (
              <span className="twin-rail-row-v twin-rail-note-quiet">Nothing</span>
            )}
          </div>
          <div className="twin-rail-row">
            <span className="twin-rail-sec">Last run</span>
            {last ? (
              <span className="twin-rail-row-v">
                <Link className="link" href={`/twin/machines/${machine.id}/${last.id}`}>
                  {last.move ? `${last.move.label} → ${last.move.to}` : last.title}
                </Link>
                {last.results[0] ? <span className="twin-rail-note-quiet"> · {last.results[0].value}</span> : null}
              </span>
            ) : (
              <span className="twin-rail-row-v twin-rail-note-quiet">None yet</span>
            )}
          </div>
          <div className="twin-rail-row">
            <span className="twin-rail-sec">Parts</span>
            <span className="twin-rail-row-v twin-rail-note-quiet">
              {components.length
                ? `${components.length} component${components.length === 1 ? "" : "s"}`
                : machine.componentTree ? "Tree on hub" : "None yet"}
            </span>
          </div>
          {(prev || next) ? (
            <div className="twin-rail-row">
              <span className="twin-rail-sec">Route</span>
              <span className="twin-rail-row-v twin-rail-route">
                {prev ? <Link className="link" href={twinMapHref({ path: path || null, sel: prev.id })}>← {prev.code}</Link> : <span>-</span>}
                <span aria-hidden>·</span>
                {next ? <Link className="link" href={twinMapHref({ path: path || null, sel: next.id })}>{next.code} →</Link> : <span>-</span>}
              </span>
            </div>
          ) : null}
        </div>

        <div className="twin-rail-actions twin-rail-actions-2">
          <Link className="btn btn-sm btn-primary" href={`/twin/machines/${machine.id}`} data-testid={`open-machine-hub-${machine.id}`}>
            Open machine
          </Link>
          {canSettings ? (
            <Link className="btn btn-sm" href={`/twin/machines/${machine.id}/settings`}>Settings</Link>
          ) : (
            <Link className="btn btn-sm" href={ask.href}>Ask</Link>
          )}
        </div>
        <p className="twin-rail-close">
          <Link className="link" href={`/twin/machines/${machine.id}/agent`}>Talk with agent</Link>
          {!onLine ? <> · <Link className="link" href={twinMapHref({ sel: machine.id })}>Show on line</Link></> : null}
          {" · "}
          <Link className="link" href={twinMapHref({ path: path || null, sel: null })} scroll={false}>Clear</Link>
        </p>
      </div>
    </section>
  );
}

function PlantMachineStory({ node, path }: { node: PlantNode; path: string }) {
  const twin = node.twinId ? machineById(node.twinId) : null;
  if (twin) return <SelectedStory machine={twin} path={path} />;
  return (
    <section className="twin-rail-card is-selected" aria-label="Selected machine" data-testid="twin-rail-selected">
      <div className="twin-rail-card-h">
        <div className="min-w-0">
          <div className="twin-rail-k">
            <span className="twin-rail-dot" aria-hidden />
            <span>Selected machine</span>
          </div>
          <h2 className="twin-rail-title">{labelFor(node)}</h2>
        </div>
        {node.code ? <span className="twin-rail-chip">{node.code}</span> : null}
      </div>
      <div className="twin-rail-card-b">
        <p className="twin-rail-note">
          {node.note ?? `${node.name} sits on this plant drawing. Coverage: ${node.coverage}.`}
        </p>
        <div className="twin-rail-actions">
          <Link className="btn btn-sm" href={twinMapHref({ path: FORGE_LINE_PATH })}>
            Open Forge line
          </Link>
        </div>
        <p className="twin-rail-close">
          <Link className="link" href={twinMapHref({ path: path || null, sel: null })} scroll={false}>
            Clear selection
          </Link>
        </p>
      </div>
    </section>
  );
}

function EmptyRollup({
  level,
  atLine,
  focus,
}: {
  level?: string;
  atLine?: boolean;
  focus?: PlantNode | null;
}) {
  const scope = !focus || focus.level === "estate" ? SITE : focus;
  const machines = machinesUnder(scope);
  const twinIds = new Set(machines.map((m) => m.twinId).filter(Boolean) as string[]);
  const pool = MACHINES.filter((m) => !m.buffer && (twinIds.size ? twinIds.has(m.id) : m.onForgeLine !== false));
  const modelled = pool.filter((m) => m.coverage === "modelled").length;
  const stale = pool.filter((m) => m.coverage === "stale").length;
  const missing = pool.filter((m) => m.coverage === "missing").length;
  const openPins = LIVE_PINS.length;
  const openWork = TWIN_WORK.filter((w) => w.kind === "decision").length;
  const bn = machineById("fp1");

  const title =
    atLine ? "No machine selected"
      : level === "area" ? "Forge shop"
        : level === "site" ? "Northfield Works"
          : "Forging group";

  return (
    <section className="twin-rail-card" data-testid="twin-rail-empty">
      <div className="twin-rail-k">Inspector</div>
      <h2 className="twin-rail-title">{title}</h2>
      <p className="twin-rail-note">
        {atLine
          ? "Click a named machine on the drawing (or a row in List) for a bay brief."
          : level === "area"
            ? "Tap a machine plate or open a line. The inspector will fill with that bay."
            : level === "site"
              ? "Open Forge shop or Utilities, or zoom in to reveal machine plates."
              : "Click a plant plate to go in. Zoom and Fit sit in the map bar."}
      </p>

      {pool.length ? (
        <div className="twin-rail-block">
          <h3 className="twin-rail-sec">Coverage here</h3>
          <dl className="twin-rail-facts">
            <div>
              <span className="twin-rail-fact-k">Modelled</span>
              <div className="twin-rail-fact-v">{modelled} of {pool.length}</div>
            </div>
            <div>
              <span className="twin-rail-fact-k">Attention</span>
              <div className="twin-rail-fact-v">
                {stale + missing === 0 ? "None" : `${stale ? `${stale} stale` : ""}${stale && missing ? ", " : ""}${missing ? `${missing} missing` : ""}`}
              </div>
            </div>
          </dl>
        </div>
      ) : null}

      <div className="twin-rail-block">
        <h3 className="twin-rail-sec">Open work</h3>
        <p className="twin-rail-note">
          {openPins + openWork === 0
            ? "Nothing waiting plant-wide in the example."
            : `${openPins} live pin${openPins === 1 ? "" : "s"}, ${openWork} decision${openWork === 1 ? "" : "s"} waiting.`}
        </p>
        {bn ? (
          <p className="twin-rail-bn-line">
            <BottleneckHex size={12} />
            <Link className="link" href={twinMapHref({ path: FORGE_LINE_PATH, sel: bn.id })}>
              {bn.code} sets line pace
            </Link>
          </p>
        ) : null}
      </div>

      <div className="twin-rail-actions">
        {!atLine ? (
          <Link className="btn btn-sm" href={twinMapHref({ path: FORGE_LINE_PATH })}>
            Open Forge line
          </Link>
        ) : (
          <Link className="btn btn-sm" href="/twin/machines">
            Browse machines
          </Link>
        )}
      </div>
    </section>
  );
}

export function TwinMapRail({
  selectedId,
  path,
  atLine,
  level,
  plantMachine,
  focus,
}: {
  selectedId?: string | null;
  path?: string | null;
  atLine?: boolean;
  /** Current map level for the empty prompt. */
  level?: string;
  /** Plant-tree machine when sel is not in Twin MACHINES (demo plants / utilities). */
  plantMachine?: PlantNode | null;
  /** Current focus node for empty-state rollups. */
  focus?: PlantNode | null;
}) {
  const selected = machineById(selectedId);
  const linePath = path || FORGE_LINE_PATH;

  if (selected && selected.buffer) {
    return (
      <aside className="twin-map-rail" aria-label="Plant inspector">
        <section className="twin-rail-card" data-testid="twin-rail-empty">
          <p className="twin-rail-note">
            {machineLabel(selected)} is a buffer on the line, not a modelled machine. Pick a press, heater or other step to open settings or talk with an agent.
          </p>
        </section>
      </aside>
    );
  }

  if (selected) {
    return (
      <aside className="twin-map-rail" aria-label="Plant inspector">
        <SelectedStory machine={selected} path={linePath} />
        <MachineActionsCard machine={selected} />
      </aside>
    );
  }

  if (plantMachine) {
    return (
      <aside className="twin-map-rail" aria-label="Plant inspector">
        <PlantMachineStory node={plantMachine} path={linePath} />
      </aside>
    );
  }

  return (
    <aside className="twin-map-rail" aria-label="Plant inspector">
      <EmptyRollup level={level} atLine={atLine} focus={focus} />
    </aside>
  );
}
