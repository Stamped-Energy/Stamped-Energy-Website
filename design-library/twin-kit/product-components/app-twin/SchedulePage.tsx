"use client";
/**
 * Plant Twin, schedule: week Gantt across the Forge line. Overlay and selected block follow the shared
 * scenario draft (`study` + `option`) when present; otherwise the live baseline with overlay off.
 */
import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { TwinTabs, TwinDraftChip } from "@/components/twin/TwinFrame";
import { SHIFT, SCHEDULE, SCHEDULE_PROPOSAL } from "@/lib/shape/plan";
import { TWIN_AS_OF, studyById } from "@/lib/twin/data";
import { optionById, optionLetter } from "@/lib/twin/scenarioOptions";

const DAYS = [
  { id: 0, label: "Mon 7" },
  { id: 1, label: "Tue 8" },
  { id: 2, label: "Wed 9" },
  { id: 3, label: "Thu 10" },
  { id: 4, label: "Fri 11" },
  { id: 5, label: "Sat 12", optionB: true },
] as const;

const UTIL: Record<string, number> = { "IH-1": 81, "FP-1": 88, "TP-1": 74, "HT-2": 84 };

const RULES: { check: string; body: string; word: "Met" | "Broken" | "Not recorded"; tone: "ok" | "bad" | "wait" }[] = [
  {
    check: "Due dates · Q-142 (11 Dec)",
    body: "Stays on or before its due date when it runs ahead of Q-139 on FP-1.",
    word: "Met",
    tone: "ok",
  },
  {
    check: "Due dates · Q-139 (14 Dec)",
    body: "Also stays on or before its due date with the swap, across the modelled band.",
    word: "Met",
    tone: "ok",
  },
  {
    check: "Due dates · Q-147 (12 Dec)",
    body: "Finishes on the due date only if FP-1 returns to its 34 s cycle. The die change at 2000 strokes is not modelled.",
    word: "Broken",
    tone: "bad",
  },
  {
    check: "No overlap · FP-1",
    body: "The accepted schedule runs Q-139 then Q-142 back to back on the press, with a 10 minute changeover.",
    word: "Met",
    tone: "ok",
  },
];

export function SchedulePage() {
  const sp = useSearchParams();
  const studyId = sp.get("study");
  const optionId = sp.get("option");
  const study = studyId ? studyById(studyId) : undefined;
  const opt = studyId ? optionById(studyId, optionId) : undefined;

  /** Overlay only when a scenario draft is in the URL. */
  const overlayOn = Boolean(study);
  /** Saturday blocks belong to the Saturday-shift study, not the Monday swap. */
  const showSaturday = overlayOn && studyId === "st-150" && opt?.id === "confirm";

  const showSwapMon = overlayOn && studyId === "st-139" && (opt?.id === "swap" || !optionId);

  const bottleneck = SCHEDULE.find((r) => r.bottleneck);
  const selected = useMemo(() => {
    if (studyId === "st-139" && (opt?.id === "swap" || !optionId)) {
      return { run: "Q-142", order: "Q-142", start: "06:10", end: "10:30", machine: "FP-1", note: "Option B · ahead of Q-139" };
    }
    if (studyId === "st-150" && opt?.id === "confirm") {
      return { run: "Sat shift", order: "December orders", start: "06:00", end: "14:00", machine: "FP-1", note: "Pending Saturday overlay" };
    }
    const base =
      SCHEDULE.flatMap((r) => r.slots.map((s) => ({ ...s, machine: r.code }))).find((s) => s.run === "Q-142") ??
      SCHEDULE[0]?.slots[0];
    return base ? { ...base, machine: "machine" in base ? (base as { machine: string }).machine : "FP-1" } : undefined;
  }, [studyId, opt?.id, optionId]);

  const overlayLabel = study
    ? opt
      ? `${study.agent} · ${optionLetter(opt)}`
      : study.agent
    : "Off";

  const qs = studyId
    ? `study=${encodeURIComponent(studyId)}${opt ? `&option=${encodeURIComponent(opt.id)}` : ""}`
    : "";

  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Schedule" }]}
      askContext="Schedule"
      featureTestId="feature-twin-schedule"
      toolbar={{
        title: "Schedule",
        headNote: `Shift calendar as of ${TWIN_AS_OF} · Read-only until Commit`,
        primary: (
          <>
            <span className={`btn btn-sm${overlayOn ? " btn-ink" : ""}`} aria-pressed={overlayOn}>
              Overlay: {overlayLabel}
            </span>
            <Link
              className="btn btn-sm btn-primary"
              href={qs ? `/twin/scenarios?${qs}` : `/twin/scenarios?study=${SCHEDULE_PROPOSAL.study}`}
            >
              {overlayOn ? "Open draft in Scenarios" : "Simulate schedule change"}
            </Link>
          </>
        ),
      }}
    >
      <TwinTabs active="schedule" />
      <TwinDraftChip />
      <div className="twin-page">
        {overlayOn && study ? (
          <div className="twin-banner" role="status">
            <span className="twin-banner-k">Scenario draft</span>
            <p>
              Showing impact for <strong>{study.question}</strong>
              {opt ? (
                <>
                  {" "}
                  · <strong>{optionLetter(opt)}</strong> ({opt.title})
                </>
              ) : null}
              . Clear the draft chip to return to the live baseline.
            </p>
            <Link className="link" href={`/twin/scenarios?${qs}`}>
              Back to Scenarios
            </Link>
          </div>
        ) : bottleneck ? (
          <div className="twin-banner" role="status">
            <span className="twin-banner-k">Constraint</span>
            <p>
              <strong>{bottleneck.code}</strong> ({bottleneck.name}) sets the pace. Every order on this plan waits on it.
            </p>
            <Link className="link" href="/twin/scenarios?study=st-150">
              Recover in Scenarios
            </Link>
          </div>
        ) : null}

        <div className="twin-card">
          <div className="twin-card-h">
            <h2>Week plan</h2>
            <span className="twin-card-h-note">
              {SHIFT.label} · 06:00 to 14:00 IST on Mon
              {overlayOn ? ` · draft overlay ${overlayLabel}` : " · live baseline"}
            </span>
          </div>
          <div className="twin-card-b twin-sched-wrap">
            <div className="twin-sched-legend" aria-hidden>
              <span>
                <i data-k="job" /> Scheduled job
              </span>
              <span>
                <i data-k="bn" /> Constraint
              </span>
              <span>
                <i data-k="sat" /> Draft overlay
              </span>
            </div>
            <table className="twin-sched twin-sched-week">
              <caption className="sr-only">Accepted schedule by machine across the week</caption>
              <thead>
                <tr>
                  <th scope="col">Resource</th>
                  <th scope="col" className="right">
                    Util.
                  </th>
                  {DAYS.map((d) => (
                    <th key={d.label} scope="col" data-sat={"optionB" in d && d.optionB && showSaturday ? "" : undefined}>
                      {d.label}
                      {"optionB" in d && d.optionB && showSaturday ? <span className="twin-dir-sub">Draft</span> : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SCHEDULE.map((row) => (
                  <tr key={row.code}>
                    <td>
                      <span className="twin-sched-m">{row.code}</span>
                      <span className="twin-dir-sub">
                        {row.name}
                        {row.bottleneck ? " · constraint" : ""}
                      </span>
                    </td>
                    <td className="right twin-sched-util">{UTIL[row.code] ?? "-"}%</td>
                    {DAYS.map((d) => (
                      <td key={d.label} data-sat={"optionB" in d && d.optionB && showSaturday ? "" : undefined}>
                        {d.id === 0
                          ? showSwapMon && row.code === "FP-1"
                            ? [
                                <span key="q142" className="twin-slot" data-bottleneck={row.bottleneck || undefined} data-sat="">
                                  Q-142 06:10–10:30
                                </span>,
                                <span key="q139" className="twin-slot" data-bottleneck={row.bottleneck || undefined}>
                                  Q-139 10:40–14:00
                                </span>,
                              ]
                            : row.slots.map((s) => (
                                <span key={s.run + s.start} className="twin-slot" data-bottleneck={row.bottleneck || undefined}>
                                  {s.run} {s.start}–{s.end}
                                </span>
                              ))
                          : null}
                        {d.id === 5 && showSaturday && row.code === "FP-1" ? (
                          <span className="twin-slot" data-sat="">
                            {studyId === "st-150" ? "Sat shift · Dec orders" : SCHEDULE_PROPOSAL.title.replace("Run ", "")}
                          </span>
                        ) : null}
                        {d.id === 5 && showSaturday && row.code === "IH-1" ? (
                          <span className="twin-slot" data-sat="">
                            Q-142 prep 06:00–10:00
                          </span>
                        ) : null}
                        {d.id > 0 && !(d.id === 5 && showSaturday && (row.code === "FP-1" || row.code === "IH-1")) ? (
                          <span className="twin-slot-empty muted">-</span>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="twin-split twin-split-3">
          <div className="twin-card">
            <div className="twin-card-h">
              <h2>Selected block</h2>
            </div>
            <div className="twin-card-b">
              {selected ? (
                <dl className="twin-facts">
                  <div>
                    <dt>Run</dt>
                    <dd>{selected.run}</dd>
                  </div>
                  <div>
                    <dt>Window</dt>
                    <dd>
                      {selected.start} to {selected.end}
                    </dd>
                  </div>
                  <div>
                    <dt>Order</dt>
                    <dd>{"order" in selected ? selected.order : "-"}</dd>
                  </div>
                  {"note" in selected && selected.note ? (
                    <div>
                      <dt>Note</dt>
                      <dd>{selected.note}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : (
                <p className="muted">Pick a block on the grid.</p>
              )}
            </div>
          </div>
          <div className="twin-card">
            <div className="twin-card-h">
              <h2>APS rule checks</h2>
              <span className="twin-card-h-note">
                {RULES.filter((r) => r.word === "Met").length} of {RULES.length} pass
              </span>
            </div>
            <div className="twin-card-b">
              <div className="twin-checks">
                {RULES.map((r) => (
                  <div key={r.check} className="twin-check">
                    <span className="twin-check-k">{r.check}</span>
                    <span className="twin-check-word" data-tone={r.tone}>
                      {r.word}
                    </span>
                    <p className="twin-check-b">{r.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="twin-card">
            <div className="twin-card-h">
              <h2>{overlayOn ? "Draft impact" : "Live baseline"}</h2>
            </div>
            <div className="twin-card-b">
              <p className="twin-lead">
                {overlayOn && opt
                  ? opt.explanation
                  : overlayOn && study
                    ? study.answer
                    : `${SCHEDULE_PROPOSAL.what} Open a scenario draft to turn the overlay on.`}
              </p>
              <p className="twin-agent-note">
                {overlayOn ? (opt?.evidence ?? study?.trust.map((t) => t.value).join(" · ")) : SCHEDULE_PROPOSAL.why}
              </p>
              <Link
                className="btn btn-sm"
                href={qs ? `/twin/scenarios?${qs}` : `/twin/scenarios?study=${SCHEDULE_PROPOSAL.study}`}
              >
                Open scenario
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Workspace>
  );
}
