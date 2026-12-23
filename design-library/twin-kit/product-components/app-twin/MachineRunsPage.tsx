"use client";
/**
 * Machine hub: identity, past runs, and exactly two doors - Open settings (sandbox sim) and
 * Talk with agent (schematic + conversation). No global what-if bar; no third CTA.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { useWays } from "@/lib/package.client";
import { AgentPanel, TwinTabs } from "@/components/twin/TwinFrame";
import { MachineConfigCard } from "@/components/twin/MachineConfig";
import { CHANGES, COVERAGE_MEANING, COVERAGE_WORD, DEPT_LABEL, MACHINES, STUDIES, TWIN_AS_OF, TWIN_WORK, machineById, machineLabel, type TwinMachine } from "@/lib/twin/data";
import { twinMapHref } from "@/lib/twin/mapHref";
import { configForMachine } from "@/lib/twin/config";
import { runCountFor, runsForMachine, type MachineRun } from "@/lib/twin/runs";
import { productivityFor } from "@/lib/twin/productivity";

const MACHINES_COUNT = MACHINES.filter((m) => !m.buffer).length;

function RunRow({ machineId, run }: { machineId: string; run: MachineRun }) {
  return (
    <li>
      <Link className="twin-run" href={`/twin/machines/${machineId}/${run.id}`} data-testid={`run-${run.id}`}>
        <div>
          <p className="twin-run-t">{run.title}</p>
          <p className="twin-run-meta">
            <span>{run.agent} agent</span>
            <span aria-hidden>·</span>
            <span>{run.ranAt}</span>
            {run.outOfDate ? (
              <>
                <span aria-hidden>·</span>
                <span>Out of date</span>
              </>
            ) : null}
          </p>
        </div>
        <div className="twin-run-side">
          {run.move ? (
            <span className="twin-run-move">
              {run.move.label} {run.move.from} to {run.move.to}
            </span>
          ) : (
            <span className="muted">Open run</span>
          )}
        </div>
      </Link>
    </li>
  );
}

function MachineTruth({ m }: { m: TwinMachine }) {
  return (
    <div className="twin-card" data-testid="twin-machine-truth">
      <div className="twin-card-h">
        <h2>{machineLabel(m)}</h2>
        <span className="twin-card-h-note">{DEPT_LABEL[m.dept] ?? m.dept}</span>
        <Link className="link" href={twinMapHref({ sel: m.id })}>Show on the map</Link>
      </div>
      <div className="twin-card-b">
        <dl className="twin-facts twin-facts-row">
          <div>
            <dt>Coverage</dt>
            <dd><span className="twin-cov-word" data-cov={m.coverage}>{COVERAGE_WORD[m.coverage]}</span></dd>
          </div>
          <div><dt>Calibrated</dt><dd>{m.calibratedOn ?? "No model to calibrate"}</dd></div>
          <div><dt>Data as of</dt><dd>{TWIN_AS_OF}</dd></div>
        </dl>
        {m.coverage !== "modelled" ? <p className="twin-insp-note">{COVERAGE_MEANING[m.coverage]}</p> : null}
      </div>
    </div>
  );
}

function HubDoors({ m, canSettings }: { m: TwinMachine; canSettings: boolean }) {
  return (
    <div className="twin-hub-doors" data-testid="twin-machine-doors" aria-label="Open a workspace on this machine">
      {canSettings ? (
        <Link className="twin-hub-door" href={`/twin/machines/${m.id}/settings`} data-testid={`open-settings-${m.id}`}>
          <span className="twin-hub-door-body">
            <span className="twin-hub-door-k">Settings sandbox</span>
            <span className="twin-hub-door-t">Open settings</span>
            <span className="twin-hub-door-b">Tweak setpoints inside the signed band and run a sandbox simulation. Nothing reaches the plant until Commit.</span>
            <span className="twin-hub-door-go">
              Go to settings
              <span className="twin-hub-door-chev" aria-hidden>→</span>
            </span>
          </span>
        </Link>
      ) : (
        <div className="twin-hub-door is-disabled" aria-disabled>
          <span className="twin-hub-door-body">
            <span className="twin-hub-door-k">Settings sandbox</span>
            <span className="twin-hub-door-t">Settings unavailable</span>
            <span className="twin-hub-door-b">This bay has no signed configuration to simulate yet.</span>
          </span>
        </div>
      )}
      <Link className="twin-hub-door" href={`/twin/machines/${m.id}/agent`} data-testid={`open-agent-${m.id}`}>
        <span className="twin-hub-door-body">
          <span className="twin-hub-door-k">Machine agent</span>
          <span className="twin-hub-door-t">Talk with agent</span>
          <span className="twin-hub-door-b">Sit with the twin beside a schematic: ask, share plant knowledge, and steer a study without leaving this machine.</span>
          <span className="twin-hub-door-go">
            Open conversation
            <span className="twin-hub-door-chev" aria-hidden>→</span>
          </span>
        </span>
      </Link>
    </div>
  );
}

function OnThisMachine({ m, twin }: { m: TwinMachine; twin: boolean }) {
  const waiting =
    CHANGES.filter((c) => c.machine === m.id && (c.way === "twin" ? twin : true)).length +
    (twin ? TWIN_WORK.filter((w) => w.machine === m.id && w.kind === "work").length : 0);
  const studies = STUDIES.filter((s) => s.machine === m.id || s.bottleneck === m.id).length;
  return (
    <div className="twin-card" data-testid="twin-machine-facts">
      <div className="twin-card-h">
        <h2>On this machine</h2>
      </div>
      <div className="twin-card-b">
        <dl className="twin-facts">
          <div>
            <dt>Components</dt>
            <dd>{m.componentTree ? "Component tree held" : "No nodes yet, so findings stay at machine level"}</dd>
          </div>
          <div><dt>Waiting for a person</dt><dd>{waiting === 0 ? "Nothing" : waiting}</dd></div>
          {twin ? <div><dt>Studies</dt><dd>{studies === 0 ? "None name this machine" : studies}</dd></div> : null}
        </dl>
      </div>
    </div>
  );
}

function MachineVisualOnly({ m }: { m: TwinMachine }) {
  const config = configForMachine(m.id);
  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Machines", href: "/twin/machines" }, { label: m.code }]}
      askContext={machineLabel(m)}
      featureTestId="feature-twin-machine-runs"
      toolbar={{
        title: machineLabel(m),
        primary: <Link className="btn btn-sm" href="/twin/machines">All machines</Link>,
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page">
        <MachineTruth m={m} />
        {config ? <MachineConfigCard config={config} code={m.code} /> : null}
        <OnThisMachine m={m} twin={false} />
      </div>
    </Workspace>
  );
}

export function MachineRunsPage({ machineId }: { machineId: string }) {
  const isTwin = useWays().twin;
  const m = machineById(machineId);
  if (!m || m.buffer) notFound();
  if (!isTwin) return <MachineVisualOnly m={m} />;
  const runs = runsForMachine(m.id);
  const n = runCountFor(m.id);
  const config = configForMachine(m.id);
  const canSettings = Boolean(config) && m.coverage !== "missing";
  const productivity = productivityFor(m);

  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Machine models", href: "/twin/machines" }, { label: m.code }]}
      askContext={`${machineLabel(m)}`}
      featureTestId="feature-twin-machine-runs"
      toolbar={{
        title: machineLabel(m),
        headNote: `${n} ${n === 1 ? "run" : "runs"} in the last 30 days${m.calibratedOn ? ` · model calibrated ${m.calibratedOn}` : ""}`,
        primary: (
          <Link className="btn btn-sm" href="/twin/machines">
            ← Back to Machines ({MACHINES_COUNT})
          </Link>
        ),
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page">
        <MachineTruth m={m} />
        <HubDoors m={m} canSettings={canSettings} />

        {m.coverage === "missing" ? (
          <>
            <div className="twin-none">
              <p className="twin-none-t">Why this machine cannot run a simulation</p>
              <dl>
                <dt>Model</dt>
                <dd>{COVERAGE_WORD[m.coverage]}. {COVERAGE_MEANING[m.coverage]}</dd>
                <dt>Records needed</dt>
                <dd>
                  {m.id === "ws1"
                    ? "Washer cycle time by part family, and four weeks of washer records."
                    : "A calibrated model of this step before a simulation can run."}
                </dd>
              </dl>
            </div>
            <AgentPanel
              agent={m.id === "ws1" ? "Process change" : "Orders"}
              title="What this machine needs before it can be simulated"
              note="Raised from the twin's coverage record. Nothing is written from this page."
            >
              <p>
                {m.id === "ws1"
                  ? "The washer decides when an order can leave, and it is not modelled."
                  : `${m.code} is covered by recorded history, not by a model.`}
              </p>
            </AgentPanel>
          </>
        ) : null}

        <div className="twin-card" data-testid="twin-machine-productivity">
          <div className="twin-card-h">
            <h2>Productivity</h2>
            <span className="twin-card-h-note">Last 7 days · example clock</span>
          </div>
          <div className="twin-card-b">
            <dl className="twin-facts twin-facts-row">
              <div><dt>Output</dt><dd>{productivity.output}</dd></div>
              <div><dt>Utilisation</dt><dd>{productivity.utilisation}</dd></div>
              <div><dt>Scrap</dt><dd>{productivity.scrap}</dd></div>
              <div><dt>Pace</dt><dd>{productivity.pace}</dd></div>
            </dl>
            <p className="twin-insp-note">{productivity.note}</p>
          </div>
        </div>

        {config ? <MachineConfigCard config={config} code={m.code} /> : null}

        <div className="twin-card">
          <div className="twin-card-h">
            <h2>Past simulations</h2>
            <span className="twin-card-h-note">{runs.length ? "Newest first" : "None in the last 30 days"}</span>
          </div>
          {runs.length ? (
            <ul className="twin-runs">
              {runs.slice(0, 8).map((r) => <RunRow key={r.id} machineId={m.id} run={r} />)}
            </ul>
          ) : (
            <div className="twin-card-b">
              <p className="muted">
                {m.coverage === "missing"
                  ? "No sandbox runs until this bay has a model."
                  : "Open settings to run the first sandbox simulation on this machine."}
              </p>
            </div>
          )}
        </div>

        <OnThisMachine m={m} twin />
      </div>
    </Workspace>
  );
}
