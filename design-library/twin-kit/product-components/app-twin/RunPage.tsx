"use client";
/**
 * One machine run: the current value against the proposed one, the inputs and limits, the predicted results,
 * and the twin agent that raised it. A result is shown only when the run already holds one; otherwise the cell
 * says Not recorded rather than guessing. Sending a run forward opens the approval page, and nothing is written
 * until a person approves it there.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { AgentPanel, TwinTabs } from "@/components/twin/TwinFrame";
import { COVERAGE_MEANING, COVERAGE_WORD, machineById, machineLabel, studyById, type Study } from "@/lib/twin/data";
import { runById } from "@/lib/twin/runs";

const PREDICTS: Record<string, string[]> = {
  ih1: ["Surface hardness", "Decarb depth", "Energy per good part"],
  fp1: ["Cycle time", "Die load", "Out of spec rate"],
  tp1: ["Trim force", "Blade gap", "Trim scrap"],
  ht2: ["Surface hardness", "Case depth", "Soak time"],
  qt1: ["Surface hardness", "Cooling curve", "Distortion"],
  cnc1: ["Turning cycle time", "Tool wear", "Surface finish"],
  cnc2: ["Turning cycle time", "Tool wear", "Surface finish"],
  vmc1: ["Drilling cycle time", "Hole quality", "Tool life"],
};

function StudyBlock({ study }: { study: Study }) {
  if (!study.rows.items.length && !study.refusal) return null;
  return (
    <>
      {study.rows.items.length ? (
        <div className="twin-card">
          <div className="twin-card-h">
            <h2>The answer this run holds</h2>
            <span className="twin-card-h-note">{study.ranAt}</span>
          </div>
          <div className="twin-card-b">
            <p className="twin-lead">{study.answer}</p>
            <table className="twin-res">
              <thead>
                <tr>
                  {study.rows.head.map((h) => <th key={h} scope="col">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {study.rows.items.map((r) => (
                  <tr key={r.step}>
                    <td>{r.step}</td>
                    <td className="twin-res-v">{r.value}</td>
                    <td>{r.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
      {study.refusal ? (
        <div className="twin-none">
          <p className="twin-none-t">Why this run has no answer</p>
          <dl>
            <dt>Reason</dt>
            <dd>{study.refusal.reason}</dd>
            <dt>Records needed</dt>
            <dd>{study.refusal.needed}</dd>
            <dt>Who can fix it</dt>
            <dd>{study.refusal.owner}</dd>
            <dt>Narrower question</dt>
            <dd>{study.refusal.narrower} {study.refusal.narrowerAnswer}</dd>
          </dl>
        </div>
      ) : null}
      <div className="twin-card">
        <div className="twin-card-h">
          <h2>How far to trust this run</h2>
        </div>
        <div className="twin-card-b">
          <dl className="twin-none twin-dl-plain">
            {study.trust.map((t) => (
              <div key={t.label} style={{ display: "contents" }}>
                <dt>{t.label}</dt>
                <dd>{t.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}

export function RunPage({ machineId, runId }: { machineId: string; runId: string }) {
  const m = machineById(machineId);
  if (!m || m.buffer) notFound();
  const run = runById(m.id, runId);
  if (!run) notFound();

  const study = run.studyId ? studyById(run.studyId) : undefined;
  const move = run.move;
  const predicts = PREDICTS[m.id] ?? [];
  /** A named study already shows its own answer table below, with its own columns. */
  const studyHoldsAnswer = Boolean(study && (study.rows.items.length || study.refusal));
  const approvalHref = run.changeId ? `/commit/${run.changeId}` : `/commit/sim-${run.id}`;

  return (
    <Workspace
      exampleOnly
      crumbs={[
        { label: "Plant Twin", href: "/twin" },
        { label: "Machine models", href: "/twin/machines" },
        { label: m.code, href: `/twin/machines/${m.id}` },
        { label: "Run" },
      ]}
      askContext={run.title}
      featureTestId="feature-twin-run"
      toolbar={{
        title: "Run",
        headNote: `${run.ranAt}${m.calibratedOn ? ` · model calibrated ${m.calibratedOn}` : ""}`,
        primary: (
          <Link className="btn btn-sm btn-ink" href={approvalHref} data-testid="send-for-approval">
            Send for approval
          </Link>
        ),
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page">
        {move ? (
          <div className="twin-pair">
            <div className="twin-case">
              <p className="twin-case-k">Current on {m.code}</p>
              <p className="twin-case-v">{move.from}</p>
              <p className="twin-case-sub">{move.label} as the machine runs it now</p>
            </div>
            <div className="twin-case" data-tone="candidate">
              <p className="twin-case-k">This run proposes</p>
              <p className="twin-case-v">{move.to}</p>
              <p className="twin-case-sub">{move.label} on {m.code}. Not written.</p>
            </div>
          </div>
        ) : (
          <div className="twin-none">
            <p className="twin-none-t">This run proposes no setting change</p>
            <p>The run answers a question about {m.code} rather than moving one of its settings.</p>
          </div>
        )}

        {studyHoldsAnswer ? null : (
          <div className="twin-card">
            <div className="twin-card-h">
              <h2>Predicted results</h2>
              <span className="twin-card-h-note">Only what this run actually holds</span>
            </div>
            <div className="twin-card-b">
              <table className="twin-res">
                <caption className="sr-only">Predicted results for this run, with Not recorded where the twin holds no outcome</caption>
                <thead>
                  <tr>
                    <th scope="col">Outcome</th>
                    <th scope="col">Current</th>
                    <th scope="col" className="right">This run</th>
                  </tr>
                </thead>
                <tbody>
                  {(predicts.length ? predicts : ["Outcome"]).map((label) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td className="twin-res-v"><span className="twin-not">Not recorded</span></td>
                      <td className="twin-res-v right"><span className="twin-not">Not recorded</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="twin-agent-note">
                {run.unrecorded ?? "The twin holds no measured or modelled outcome for this move."}
              </p>
            </div>
          </div>
        )}

        {study ? <StudyBlock study={study} /> : null}

        <div className="twin-card">
          <div className="twin-card-h">
            <h2>Inputs and limits</h2>
          </div>
          <div className="twin-card-b">
            <dl className="twin-none">
              <dt>Machine</dt>
              <dd>{machineLabel(m)}, {COVERAGE_WORD[m.coverage]}</dd>
              <dt>Model</dt>
              <dd>{m.calibratedOn ? `Calibrated ${m.calibratedOn}` : "No model"}</dd>
              {study?.bottleneck ? (
                <>
                  <dt>Line constraint</dt>
                  <dd>{machineLabel(machineById(study.bottleneck)!)} sets the pace for the line</dd>
                </>
              ) : null}
              <dt>Data as of</dt>
              <dd>6 Dec, 05:00 IST</dd>
            </dl>
            {m.coverage !== "modelled" ? <p className="twin-agent-note">{COVERAGE_MEANING[m.coverage]}</p> : null}
          </div>
        </div>

        <AgentPanel
          agent={run.agent}
          title={study ? `What the ${run.agent.toLowerCase()} agent says about this run` : "This run is a draft the agent raised"}
          note="The agent proposes. A person approves on the approval page, and only then does the plant change."
        >
          <p>
            {study
              ? study.answer
              : `The ${run.agent.toLowerCase()} agent raised this move on ${m.code} during the last 30 days. It holds no predicted outcome yet, so the result cells above say Not recorded until a run fills them.`}
          </p>
          <div className="twin-actions" style={{ marginTop: 12 }}>
            <Link className="btn btn-sm btn-ink" href={approvalHref}>Send for approval</Link>
            <Link className="btn btn-sm" href={`/twin/machines/${m.id}`}>Back to {m.code} runs</Link>
          </div>
        </AgentPanel>

      </div>
    </Workspace>
  );
}
