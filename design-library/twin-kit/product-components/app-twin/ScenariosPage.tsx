"use client";
/**
 * Plant scenarios co-pilot: left conversation thread with composer; right live canvas for options,
 * explanation, and impact links. URL owns study + option. Nothing reaches the plant until Commit.
 */
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useOnChange } from "@/lib/effects";
import { useRouter, useSearchParams } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { StampedMascot } from "@/components/mascot/StampedMascot";
import { TwinTabs, TwinDraftChip, matchTwinQuestion } from "@/components/twin/TwinFrame";
import { TwinChatComposer, TwinChatMessages, type TwinChatMsg } from "@/components/twin/TwinAgentChat";
import { TWIN_AS_OF, machineById, machineLabel, studyById, type Study } from "@/lib/twin/data";
import {
  SCENARIO_STUDY_IDS,
  impactQuery,
  optionById,
  optionLetter,
  optionsForStudy,
  resolveScenarioStudy,
  type ScenarioOption,
} from "@/lib/twin/scenarioOptions";

function VerdictBadge({ verdict }: { verdict: ScenarioOption["verdict"] }) {
  const tone =
    verdict === "Preferred" ? "ok" : verdict === "Risk" || verdict === "Refuse" ? "bad" : verdict === "Pending" ? "wait" : "ok";
  return (
    <span className="twin-check-word" data-tone={tone}>
      {verdict}
    </span>
  );
}

function OptionCards({
  options,
  pickId,
  onPick,
}: {
  options: ScenarioOption[];
  pickId: string;
  onPick: (id: string) => void;
}) {
  if (!options.length) {
    return (
      <div className="twin-none">
        <p className="twin-none-t">No options on the canvas yet</p>
        <p>Confirm the request in the thread, or pick another study.</p>
      </div>
    );
  }
  return (
    <div className="twin-options twin-options-rich">
      {options.map((o) => {
        const selected = o.id === pickId;
        return (
          <button
            key={o.id}
            type="button"
            className="twin-option twin-option-rich"
            data-pick={selected || undefined}
            onClick={() => onPick(o.id)}
            aria-pressed={selected}
          >
            <div className="twin-option-rich-h">
              <p className="twin-option-k">
                {selected ? `${optionLetter(o)} · Selected` : optionLetter(o)}
              </p>
              <VerdictBadge verdict={o.verdict} />
            </div>
            <p className="twin-option-t">{o.title}</p>
            <p className="twin-option-b">{o.assumption}</p>
            <dl className="twin-option-deltas">
              <div>
                <dt>Dates</dt>
                <dd>{o.dateWindow}</dd>
              </div>
              <div>
                <dt>Load</dt>
                <dd>{o.loadDelta}</dd>
              </div>
              <div>
                <dt>Trade-off</dt>
                <dd>{o.costDelta}</dd>
              </div>
            </dl>
            <p className="twin-option-foot">{o.evidence}</p>
          </button>
        );
      })}
    </div>
  );
}

function ImpactChart({ opt }: { opt: ScenarioOption }) {
  const bars = [
    { label: "Baseline load", w: 72 },
    { label: optionLetter(opt), w: opt.verdict === "Preferred" ? 58 : opt.verdict === "Pending" ? 80 : 68 },
  ];
  return (
    <svg viewBox="0 0 320 88" className="twin-scn-chart" role="img" aria-label="Demo load comparison">
      <text x="0" y="14" fontSize="11" fill="currentColor" opacity="0.55">
        Relative press-week load (demo)
      </text>
      {bars.map((b, i) => {
        const y = 28 + i * 28;
        return (
          <g key={b.label}>
            <text x="0" y={y + 12} fontSize="11" fill="currentColor">
              {b.label}
            </text>
            <rect x="110" y={y} width="180" height="16" rx="3" fill="var(--border, #e4e4e2)" opacity="0.45" />
            <rect
              x="110"
              y={y}
              width={Math.round((b.w / 100) * 180)}
              height="16"
              rx="3"
              fill={i === 1 ? "var(--accent-border, #fbb4ab)" : "var(--text-muted, #8a8a86)"}
            />
            <text x="298" y={y + 12} textAnchor="end" fontSize="11" fontFamily="var(--font-mono)" fill="currentColor">
              {b.w}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function seedThread(study: Study, asked: string | null, matched: boolean): TwinChatMsg[] {
  const out: TwinChatMsg[] = [];
  if (asked && !matched) {
    out.push({ from: "person", text: asked });
    out.push({
      from: "agent",
      who: "Orders & Twin agent",
      text: "I do not have a finished study for that wording. Confirm the read-back below, or pick a named scenario on the canvas.",
      list: [
        `Scope: ${study.scopeLabel}`,
        ...study.readBack,
        "Nothing from another study is shown as your answer.",
      ],
    });
    return out;
  }
  if (asked) {
    out.push({ from: "person", text: asked });
  }
  out.push({ from: "person", text: study.question });
  out.push({
    from: "agent",
    who: `${study.agent} agent · ${study.ranAt}`,
    text: study.answer,
    list: study.readBack.length ? study.readBack : undefined,
  });
  if (study.status === "Waiting for you") {
    out.push({
      from: "agent",
      who: "Orders & Twin agent",
      text: "Confirm the Saturday shift assumptions to run, or keep five-day weeks on the canvas.",
    });
  }
  if (study.refusal) {
    out.push({
      from: "agent",
      who: "Orders & Twin agent",
      text: `${study.refusal.reason} Needed: ${study.refusal.needed}. Owner: ${study.refusal.owner}.`,
      list: [`Narrower: ${study.refusal.narrower} - ${study.refusal.narrowerAnswer}`],
    });
  }
  return out;
}

export function ScenariosPage() {
  const sp = useSearchParams();
  const router = useRouter();
  const asked = sp.get("q")?.trim() || null;
  const studyParam = sp.get("study");
  const optionParam = sp.get("option");

  const match = asked ? matchTwinQuestion(asked) : null;
  const matchedStudyId =
    match?.kind === "scenario" ? match.study : match?.kind === "machine" ? undefined : undefined;
  const matched = Boolean(asked && matchedStudyId && (!studyParam || studyParam === matchedStudyId));

  const study = resolveScenarioStudy(
    studyParam ?? (matchedStudyId && match?.kind === "scenario" ? matchedStudyId : null),
  );
  const options = optionsForStudy(study.id);
  const selected = optionById(study.id, optionParam) ?? options[0];
  const pickId = selected?.id ?? "";

  const [confirmed150, setConfirmed150] = useState(false);
  const [draft, setDraft] = useState("");
  const [msgs, setMsgs] = useState<TwinChatMsg[]>(() => seedThread(study, asked, matched || !asked));

  useOnChange(() => {
    setMsgs(seedThread(study, asked, matched || !asked));
    setConfirmed150(false);
  }, [study.id, asked, matched]);

  const writeUrl = useCallback(
    (nextStudy: string, nextOption?: string, nextQ?: string | null) => {
      const q = new URLSearchParams();
      q.set("study", nextStudy);
      if (nextOption) q.set("option", nextOption);
      if (nextQ) q.set("q", nextQ);
      router.replace(`/twin/scenarios?${q.toString()}`, { scroll: false });
    },
    [router],
  );

  useOnChange(() => {
    if (!selected) return;
    if (studyParam === study.id && optionParam === selected.id) return;
    writeUrl(study.id, selected.id, asked);
  }, [study.id, selected?.id]); // sync URL once when study/option resolve

  const bottleneck = study.bottleneck ? machineById(study.bottleneck) : undefined;
  const approvalHref = selected?.changeId
    ? `/commit/${selected.changeId}`
    : study.changeId
      ? `/commit/${study.changeId}`
      : undefined;

  const canvasEmpty =
    study.id === "st-150" && study.status === "Waiting for you" && !confirmed150 && selected?.id === "confirm";

  const onPickStudy = (id: string) => {
    const first = optionById(id);
    writeUrl(id, first?.id, null);
  };

  const onPickOption = (id: string) => {
    writeUrl(study.id, id, asked);
  };

  const onConfirmRun = () => {
    setConfirmed150(true);
    setMsgs((m) => [
      ...m,
      { from: "person", text: "Confirm: run the Saturday shift study with the read-back assumptions." },
      {
        from: "agent",
        who: "Capacity agent",
        text: "Running. HT-2 recalibrates first, then the band returns. Until then Option A stays Pending on the canvas - use See on Schedule only after you pick a finished option, or keep five-day weeks as Option B.",
      },
    ]);
  };

  const onAsk = (text: string) => {
    const hit = matchTwinQuestion(text);
    if (hit.kind === "scenario") {
      const s = studyById(hit.study)!;
      const opt = optionById(hit.study);
      setMsgs([
        { from: "person", text },
        {
          from: "agent",
          who: `${s.agent} agent`,
          text: s.answer,
          list: s.readBack,
        },
      ]);
      writeUrl(hit.study, opt?.id, text);
      return;
    }
    if (hit.kind === "machine") {
      setMsgs((m) => [
        ...m,
        { from: "person", text },
        {
          from: "agent",
          who: "Orders & Twin agent",
          text: `That is a machine setting question. Open the machine agent for a schematic thread, or keep talking here about plant-level options.`,
        },
      ]);
      return;
    }
    setMsgs((m) => [
      ...m,
      { from: "person", text },
      {
        from: "agent",
        who: "Orders & Twin agent",
        text: "No finished study matches that wording. Confirm a read-back against the open scenario, or pick a named study on the canvas. I will not answer with another study under your ask.",
        list: study.readBack,
      },
    ]);
  };

  const impact = useMemo(() => (selected ? impactQuery(study.id, selected.id) : `study=${study.id}`), [study.id, selected]);

  const commitLabel = selected
    ? `Send ${optionLetter(selected)} to Commit`
    : "Send option to Commit";

  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Scenarios" }]}
      askContext="Plant scenario"
      featureTestId="feature-twin-scenarios"
      toolbar={{
        title: "Scenarios",
        headNote: `Sandbox · nothing sent to plant until Commit · as of ${TWIN_AS_OF}`,
        primary: (
          <>
            <Link className="btn btn-sm" href={`/twin/schedule?${impact}`}>
              See on Schedule
            </Link>
            {approvalHref ? (
              <Link className="btn btn-sm btn-primary" href={approvalHref} data-testid="send-scenario-for-approval">
                {commitLabel}
              </Link>
            ) : (
              <span className="btn btn-sm btn-primary is-disabled" aria-disabled>
                {commitLabel}
              </span>
            )}
          </>
        ),
      }}
    >
      <TwinTabs active="scenarios" />
      <TwinDraftChip />
      <div className="twin-page twin-agent-ws">
        <div className="twin-scn twin-scn-cockpit">
          <div className="twin-card twin-scn-thread twin-ask-pane">
            <div className="twin-card-h twin-ask-head">
              <span className="twin-agent-mascot" aria-hidden>
                <StampedMascot mode="ambient" size={28} label="Orders and Twin agent" />
              </span>
              <h2>Orders &amp; Twin agent</h2>
              <span className="twin-card-h-note">{study.status === "Answered" ? "Ready" : study.status}</span>
            </div>
            <div className="twin-card-b twin-ask-scroll">
              <TwinChatMessages msgs={msgs} />
              {study.id === "st-150" && study.status === "Waiting for you" && !confirmed150 ? (
                <div className="twin-actions" style={{ marginTop: "var(--space-3)" }}>
                  <button type="button" className="btn btn-sm btn-primary" onClick={onConfirmRun}>
                    Confirm and run
                  </button>
                </div>
              ) : null}
              <div className="followups twin-ask-steers" role="group" aria-label="Suggested asks">
                <button type="button" className="chip" onClick={() => setDraft("Check raw bar stock")}>
                  Check raw bar stock
                </button>
                <button type="button" className="chip" onClick={() => setDraft("No weekend overtime")}>
                  No weekend overtime
                </button>
                <button type="button" className="chip" onClick={() => onPickStudy("st-150")}>
                  Compare a Saturday shift
                </button>
              </div>
            </div>
            <TwinChatComposer
              placeholder="Ask about orders, shifts, or sequence…"
              steps={{
                "Check raw bar stock": "Checking stock assumptions",
                "No weekend overtime": "Reading the weekday plan",
                "Can the line take a Saturday shift for the December orders?": "Reading capacity",
              }}
              value={draft}
              onChange={setDraft}
              onAsk={onAsk}
            />
          </div>

          <div className="twin-scn-canvas">
            <div className="twin-card">
              <div className="twin-card-h">
                <h2>Live canvas</h2>
                <span className="twin-card-h-note">
                  {bottleneck ? `Deciding step: ${machineLabel(bottleneck)}` : `Scope: ${study.scopeLabel}`}
                </span>
              </div>
              <div className="twin-card-b">
                <div className="twin-pills twin-scn-studies" role="group" aria-label="Scenario study">
                  {SCENARIO_STUDY_IDS.map((id) => {
                    const s = studyById(id)!;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`fchip${id === study.id ? " on" : ""}`}
                        onClick={() => onPickStudy(id)}
                        aria-pressed={id === study.id}
                      >
                        {s.agent}: {s.question.slice(0, 36)}
                        {s.question.length > 36 ? "…" : ""}
                      </button>
                    );
                  })}
                </div>

                {canvasEmpty ? (
                  <div className="twin-none" style={{ marginTop: "var(--space-3)" }}>
                    <p className="twin-none-t">Waiting for your confirm</p>
                    <p>
                      Saturday shift is read back only. Confirm in the thread to run, or select Option B to stay on
                      five-day weeks. The canvas will not pretend another study answered this.
                    </p>
                  </div>
                ) : (
                  <div style={{ marginTop: "var(--space-3)" }}>
                    <OptionCards options={options} pickId={pickId} onPick={onPickOption} />
                  </div>
                )}
              </div>
            </div>

            {selected && !canvasEmpty ? (
              <div className="twin-card">
                <div className="twin-card-h">
                  <h2>
                    {optionLetter(selected)} · Explanation
                  </h2>
                  <VerdictBadge verdict={selected.verdict} />
                </div>
                <div className="twin-card-b">
                  <p className="twin-lead">{selected.explanation}</p>
                  <dl className="twin-facts">
                    <div>
                      <dt>Who is affected</dt>
                      <dd>{selected.affected}</dd>
                    </div>
                    <div>
                      <dt>Evidence</dt>
                      <dd>{selected.evidence}</dd>
                    </div>
                  </dl>
                  <ImpactChart opt={selected} />
                  <div className="twin-actions" style={{ marginTop: "var(--space-3)" }}>
                    <Link className="btn btn-primary" href={`/twin/schedule?${impact}`}>
                      See on Schedule
                    </Link>
                    <Link className="btn" href={`/twin/orders?${impact}`}>
                      See on Orders
                    </Link>
                    {approvalHref ? (
                      <Link className="btn" href={approvalHref} data-testid="send-scenario-for-approval">
                        {commitLabel}
                      </Link>
                    ) : (
                      <span className="btn is-disabled" aria-disabled>
                        Nothing to send yet
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Workspace>
  );
}
