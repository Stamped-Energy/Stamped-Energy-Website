/**
 * A plant twin answer in the r4 format: the answer first, then the rows with their band and evidence word, then
 * the trust strip (coverage, data as of, calibration, band). A refusal says why, what record is missing, who
 * can fix it, and offers a narrower question.
 */
import Link from "next/link";
import type { Study } from "@/lib/twin/data";

export function StatusWord({ word, tone }: { word: string; tone?: "ok" | "wait" | "stop" | "quiet" }) {
  return <span className="ps-word" data-tone={tone ?? "quiet"}><span className="ps-word-shape" aria-hidden />{word}</span>;
}

export function studyTone(status: Study["status"]): "ok" | "wait" | "stop" | "quiet" {
  if (status === "Answered") return "ok";
  if (status === "No answer") return "stop";
  if (status === "Waiting for you") return "wait";
  return "quiet";
}

export function StudyAnswer({ study, compact = false }: { study: Study; compact?: boolean }) {
  return (
    <div className="twin-answer" data-testid={`answer-${study.id}`} data-compact={compact || undefined}>
      <div className="twin-answer-head">
        <StatusWord word={study.status} tone={studyTone(study.status)} />
        <span className="twin-answer-agent">{study.agent} agent</span>
        <span className="twin-answer-when">{study.ranAt}</span>
      </div>
      <p className="twin-answer-q">{study.question}</p>
      <p className="twin-answer-a">{study.answer}</p>
      {study.rows.items.length ? (
        <table className="twin-answer-rows">
          <thead><tr>{study.rows.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {study.rows.items.map((r) => (
              <tr key={r.step}><td>{r.step}</td><td>{r.value}</td><td><StatusWord word={r.evidence} tone={r.evidence === "Unknown" ? "stop" : "quiet"} /></td></tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {study.refusal ? (
        <dl className="twin-refusal">
          <div><dt>Why there is no answer</dt><dd>{study.refusal.reason}</dd></div>
          <div><dt>Records needed</dt><dd>{study.refusal.needed}</dd></div>
          <div><dt>Who can fix it</dt><dd>{study.refusal.owner}</dd></div>
          <div><dt>Narrower question</dt><dd>{study.refusal.narrower} <strong>{study.refusal.narrowerAnswer}</strong></dd></div>
        </dl>
      ) : null}
      {study.status === "Waiting for you" ? (
        <div className="twin-readback">
          <p className="twin-readback-t">The twin read your question as</p>
          <ul>{study.readBack.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      ) : null}
      <dl className="twin-trust" aria-label="How far to trust this answer">
        {study.trust.map((t) => (
          <div key={t.label}><dt>{t.label}</dt><dd>{t.value}</dd></div>
        ))}
      </dl>
      {study.changeId ? (
        <div className="twin-answer-foot">
          <Link className="btn btn-ink" href={`/commit/${study.changeId}`} data-testid="send-to-commit">Send for approval</Link>
          {compact ? <Link className="link" href={`/twin/scenarios?study=${study.id}`}>Open the study</Link> : null}
        </div>
      ) : compact ? (
        <div className="twin-answer-foot"><Link className="link" href={`/twin/scenarios?study=${study.id}`}>Open the study</Link></div>
      ) : null}
    </div>
  );
}
