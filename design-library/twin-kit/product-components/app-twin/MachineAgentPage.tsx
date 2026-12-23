"use client";
/**
 * Machine agent workspace: conversation left (same as Scenarios), live canvas right.
 * Talk-with-agent uses Ask page composer + turn bubbles. Plant-level questions deep-link to Scenarios.
 */
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { StampedMascot } from "@/components/mascot/StampedMascot";
import { TwinTabs, matchTwinQuestion } from "@/components/twin/TwinFrame";
import { TwinChatComposer, TwinChatMessages, type TwinChatMsg } from "@/components/twin/TwinAgentChat";
import { LIVE_PINS, STUDIES, TWIN_WORK, machineById, machineLabel, type TwinMachine } from "@/lib/twin/data";
import { configForMachine, type MachineSetting } from "@/lib/twin/config";
import { runsForMachine, type MachineRun } from "@/lib/twin/runs";
import { FORGE_LINE_PATH, twinMapHref } from "@/lib/twin/mapHref";
import { useWays } from "@/lib/package.client";
import { scheduleTimeout, useOnChange } from "@/lib/effects";

type Focus = "overview" | "setpoints" | "waiting" | "runs";
const FOCUSES: Focus[] = ["overview", "setpoints", "waiting", "runs"];

function parseFocus(v: string | null): Focus | null {
  return v && (FOCUSES as string[]).includes(v) ? (v as Focus) : null;
}

const FLOW = [
  "saw1", "ih1", "ih2", "ih3", "fp1", "tp1", "tp2", "tp3", "scr1", "hm1",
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

function bandTag(s: MachineSetting): string {
  const [lo, hi] = s.band;
  const span = hi - lo || 1;
  const near = span * 0.08;
  if (s.current < lo || s.current > hi) return "outside band";
  if (s.current - lo <= near || hi - s.current <= near) return "near limit";
  return "in band";
}

function fmtNum(v: number) {
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, "");
}

type CanvasPick =
  | { kind: "setpoint"; key: string; setting: MachineSetting }
  | { kind: "pin"; key: string; title: string; agent: string; href: string; status?: string }
  | { kind: "run"; key: string; run: MachineRun };

function waitingForMachine(machineId: string): CanvasPick[] {
  const seen = new Set<string>();
  const out: CanvasPick[] = [];
  const push = (item: Extract<CanvasPick, { kind: "pin" }>) => {
    if (seen.has(item.href)) return;
    seen.add(item.href);
    out.push(item);
  };
  for (const p of LIVE_PINS.filter((x) => x.machine === machineId)) {
    push({ kind: "pin", key: `pin-${p.href}`, title: p.title, agent: p.agent, href: p.href, status: p.kind });
  }
  for (const w of TWIN_WORK.filter((x) => x.machine === machineId)) {
    push({
      kind: "pin",
      key: `work-${w.href}`,
      title: w.title,
      agent: w.agent ?? "Work",
      href: w.href,
    });
  }
  for (const s of STUDIES.filter(
    (x) => (x.machine === machineId || x.bottleneck === machineId) && x.status === "Waiting for you",
  )) {
    push({
      kind: "pin",
      key: `study-${s.id}`,
      title: s.question,
      agent: s.agent,
      href: twinMapHref({ path: FORGE_LINE_PATH, sel: machineId, ask: s.id }),
      status: s.status,
    });
  }
  return out;
}

export function MachineAgentPage({ machineId }: { machineId: string }) {
  const isTwin = useWays().twin;
  const router = useRouter();
  const sp = useSearchParams();
  const m = machineById(machineId);
  if (!m || m.buffer || !isTwin) notFound();

  const config = configForMachine(m.id);
  const settings = config?.settings ?? [];
  const pins = LIVE_PINS.filter((p) => p.machine === m.id);
  const waitingItems = useMemo(() => waitingForMachine(m.id), [m.id]);
  const runs = useMemo(() => runsForMachine(m.id).slice(0, 5), [m.id]);
  const studies = STUDIES.filter((s) => s.machine === m.id || s.bottleneck === m.id);
  const { prev, next } = neighborsOf(m.id);
  const mapHref = twinMapHref({ path: FORGE_LINE_PATH, sel: m.id });

  const setpointCards = useMemo<CanvasPick[]>(
    () => settings.map((s) => ({ kind: "setpoint", key: `sp-${s.label}`, setting: s })),
    [settings],
  );
  const runCards = useMemo<CanvasPick[]>(
    () => runs.map((r) => ({ kind: "run", key: `run-${r.id}`, run: r })),
    [runs],
  );
  const allByKey = useMemo(() => {
    const map = new Map<string, CanvasPick>();
    for (const c of [...setpointCards, ...waitingItems, ...runCards]) map.set(c.key, c);
    return map;
  }, [setpointCards, waitingItems, runCards]);

  const seed = useMemo<TwinChatMsg[]>(() => {
    const pin = pins[0];
    const out: TwinChatMsg[] = [
      { from: "person", text: `What should I know about ${machineLabel(m)} before I change anything?` },
      {
        from: "agent",
        who: "Stamped agent",
        text: pin
          ? `${pin.agent} has open work: ${pin.title}. Coverage is ${m.coverage}${m.calibratedOn ? `, last calibrated ${m.calibratedOn}` : ""}. Use the live canvas for setpoints, waiting work, and recent runs.`
          : `${machineLabel(m)} is on the forge line${m.calibratedOn ? `, calibrated ${m.calibratedOn}` : ""}. Ask a process question here, or open the live canvas for setpoints and runs. Line or order what-ifs open in Scenarios.`,
      },
    ];
    if (studies[0]) {
      out.push({
        from: "agent",
        who: "Stamped agent",
        text: `A related study: “${studies[0].question}” - status ${studies[0].status}.`,
      });
    }
    return out;
  }, [m, pins, studies]);

  const focusFromUrl = parseFocus(sp.get("focus"));
  const pickFromUrl = sp.get("pick");

  const [msgs, setMsgs] = useState<TwinChatMsg[]>(seed);
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState<Focus>(() => focusFromUrl ?? (settings.length ? "overview" : "runs"));
  const [pickKey, setPickKey] = useState<string | null>(() => pickFromUrl);

  const writeUrl = useCallback(
    (nextFocus: Focus, nextPick: string | null) => {
      const q = new URLSearchParams();
      if (nextFocus !== "overview") q.set("focus", nextFocus);
      if (nextPick) q.set("pick", nextPick);
      const qs = q.toString();
      router.replace(`/twin/machines/${m.id}/agent${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [router, m.id],
  );

  useOnChange(() => {
    if (focusFromUrl && focusFromUrl !== focus) setFocus(focusFromUrl);
    if (pickFromUrl !== pickKey) setPickKey(pickFromUrl);
  }, [focusFromUrl, pickFromUrl]);

  const pick = pickKey ? allByKey.get(pickKey) ?? null : null;

  const setFocusAndUrl = (id: Focus) => {
    setFocus(id);
    setPickKey(null);
    writeUrl(id, null);
  };

  const onPickCard = (c: CanvasPick) => {
    setPickKey(c.key);
    writeUrl(focus, c.key);
    if (c.kind === "setpoint") setDraft(`Tell me about ${c.setting.label} on ${m.code}`);
    else if (c.kind === "pin") setDraft(`What should I do about: ${c.title}`);
    else setDraft(`Summarise the run: ${c.run.title}`);
  };

  const ask = (text: string) => {
    const match = matchTwinQuestion(text);
    const pickNote =
      pick?.kind === "setpoint"
        ? ` Looking at ${pick.setting.label} (${fmtNum(pick.setting.current)} ${pick.setting.unit}, ${bandTag(pick.setting)}).`
        : pick?.kind === "pin"
          ? ` Looking at waiting work: ${pick.title}.`
          : pick?.kind === "run"
            ? ` Looking at run “${pick.run.title}”.`
            : "";
    setMsgs((prevMsgs) => [
      ...prevMsgs,
      { from: "person", text },
      {
        from: "agent",
        who: "Stamped agent",
        text:
          match.kind === "scenario"
            ? `That is a plant-level question. Open Scenarios to run it on the line canvas (study ${match.study}).`
            : match.kind === "machine"
              ? `I can open the run that answers that on ${match.machine}. Or stay here and use the live canvas / Settings for a setpoint trial.`
              : `Got it.${pickNote} For a line or order what-if, open Scenarios. For a setpoint trial on ${m.code}, open Settings or pick a setpoint on the live canvas.`,
      },
    ]);
    if (match.kind === "scenario") {
      scheduleTimeout(() => router.push(`/twin/scenarios?study=${match.study}&q=${encodeURIComponent(text)}`), 400);
    } else if (match.kind === "machine" && match.machine === m.id) {
      scheduleTimeout(() => router.push(`/twin/machines/${match.machine}/${match.run}`), 400);
    }
  };

  const steps: Record<string, string> = {};
  for (const s of studies.slice(0, 2)) steps[s.question] = `Opening ${s.id}`;

  const cards =
    focus === "setpoints"
      ? setpointCards
      : focus === "waiting"
        ? waitingItems
        : focus === "runs"
          ? runCards
          : [...setpointCards.slice(0, 2), ...waitingItems.slice(0, 2), ...runCards.slice(0, 2)];

  const emptyCopy =
    focus === "setpoints"
      ? "No setpoints configured for this machine"
      : focus === "waiting"
        ? "Nothing waiting on this machine"
        : focus === "runs"
          ? "No recent runs on this machine"
          : "Nothing on the live canvas yet for this machine";

  return (
    <Workspace
      exampleOnly
      crumbs={[
        { label: "Plant Twin", href: "/twin" },
        { label: "Machines", href: "/twin/machines" },
        { label: m.code, href: `/twin/machines/${m.id}` },
        { label: "Agent" },
      ]}
      askContext={`${machineLabel(m)} agent`}
      featureTestId="feature-twin-machine-agent"
      toolbar={{
        title: `${machineLabel(m)} · Agent`,
        headNote: "Conversation sandbox · nothing written to the plant",
        primary: (
          <>
            <Link className="btn btn-sm" href={`/twin/machines/${m.id}`}>Machine hub</Link>
            {config ? <Link className="btn btn-sm" href={`/twin/machines/${m.id}/settings`}>Open settings</Link> : null}
            <Link className="btn btn-sm btn-primary" href="/twin/scenarios">Plant scenarios</Link>
          </>
        ),
      }}
    >
      <TwinTabs active="machines" />
      <div className="twin-page twin-agent-ws">
        <div className="twin-mach-agent">
          <section className="twin-card twin-mach-agent-thread twin-ask-pane" aria-label="Machine agent conversation">
            <div className="twin-card-h twin-ask-head">
              <span className="twin-agent-mascot" aria-hidden>
                <StampedMascot mode="ambient" size={28} label="Stamped agent" />
              </span>
              <h2>Talk with agent</h2>
              <span className="twin-card-h-note">{m.code}</span>
            </div>
            <div className="twin-card-b twin-ask-scroll">
              <TwinChatMessages msgs={msgs} />
              <div className="followups twin-ask-steers" role="group" aria-label="Suggested asks">
                {studies.slice(0, 2).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="chip"
                    onClick={() => setDraft(s.question)}
                  >
                    {s.question.slice(0, 48)}{s.question.length > 48 ? "…" : ""}
                  </button>
                ))}
                {config ? (
                  <Link className="chip" href={`/twin/machines/${m.id}/settings`}>Open settings sandbox</Link>
                ) : null}
              </div>
            </div>
            <TwinChatComposer
              placeholder={`Ask about ${m.code}, or a plant what-if…`}
              steps={steps}
              value={draft}
              onChange={setDraft}
              onAsk={ask}
            />
          </section>

          <div className="twin-scn-canvas twin-mach-canvas" aria-label="Machine live canvas">
            <div className="twin-card">
              <div className="twin-card-h">
                <h2>Live canvas</h2>
                <span className="twin-card-h-note">
                  {m.code} · {m.coverage}
                  {m.calibratedOn ? ` · calibrated ${m.calibratedOn}` : ""}
                </span>
              </div>
              <div className="twin-card-b">
                <div className="twin-pills twin-scn-studies" role="group" aria-label="Canvas focus">
                  {(
                    [
                      ["overview", "Overview", 0],
                      ["setpoints", "Setpoints", settings.length],
                      ["waiting", "Waiting", waitingItems.length],
                      ["runs", "Runs", runs.length],
                    ] as const
                  ).map(([id, label, count]) => (
                    <button
                      key={id}
                      type="button"
                      className={`fchip${focus === id ? " on" : ""}`}
                      onClick={() => setFocusAndUrl(id)}
                      aria-pressed={focus === id}
                    >
                      {label}
                      {count > 0 && id !== "overview" ? ` · ${count}` : ""}
                    </button>
                  ))}
                </div>

                {cards.length === 0 ? (
                  <div className="twin-none twin-mach-canvas-empty">
                    <p className="twin-none-t">{emptyCopy}</p>
                    <p>
                      {config
                        ? "Open Settings to try a setpoint, or ask in the thread."
                        : "Ask in the thread, or open the machine hub for coverage and calibration."}
                    </p>
                  </div>
                ) : (
                  <div className="twin-options twin-options-rich twin-mach-canvas-cards">
                    {cards.map((c) => {
                      const selected = pick?.key === c.key;
                      if (c.kind === "setpoint") {
                        const s = c.setting;
                        const tag = bandTag(s);
                        return (
                          <button
                            key={c.key}
                            type="button"
                            className="twin-option twin-option-rich"
                            data-pick={selected || undefined}
                            onClick={() => onPickCard(c)}
                            aria-pressed={selected}
                          >
                            <div className="twin-option-rich-h">
                              <p className="twin-option-k">{selected ? "Setpoint · Selected" : "Setpoint"}</p>
                              <span className="tag">{tag}</span>
                            </div>
                            <p className="twin-option-t">{s.label}</p>
                            <p className="twin-option-b">
                              <span className="mono">{fmtNum(s.current)} {s.unit}</span>
                              {" · measured "}
                              <span className="mono">{fmtNum(s.actual)} {s.unit}</span>
                              {" · band "}
                              <span className="mono">{fmtNum(s.band[0])}–{fmtNum(s.band[1])} {s.unit}</span>
                            </p>
                          </button>
                        );
                      }
                      if (c.kind === "pin") {
                        return (
                          <button
                            key={c.key}
                            type="button"
                            className="twin-option twin-option-rich"
                            data-pick={selected || undefined}
                            onClick={() => onPickCard(c)}
                            aria-pressed={selected}
                          >
                            <div className="twin-option-rich-h">
                              <p className="twin-option-k">{selected ? "Waiting · Selected" : "Waiting"}</p>
                              <span className="tag">{c.agent}</span>
                            </div>
                            <p className="twin-option-t">{c.title}</p>
                            <p className="twin-option-b">{c.status ?? "Open work on this machine"}</p>
                          </button>
                        );
                      }
                      const r = c.run;
                      const first = r.results[0];
                      return (
                        <button
                          key={c.key}
                          type="button"
                          className="twin-option twin-option-rich"
                          data-pick={selected || undefined}
                          onClick={() => onPickCard(c)}
                          aria-pressed={selected}
                        >
                          <div className="twin-option-rich-h">
                            <p className="twin-option-k">{selected ? "Run · Selected" : "Run"}</p>
                            <span className="tag">{r.agent}</span>
                          </div>
                          <p className="twin-option-t">{r.title}</p>
                          <p className="twin-option-b">
                            {r.ranAt}
                            {r.move ? ` · ${r.move.label} ${r.move.from} → ${r.move.to}` : ""}
                            {first ? ` · ${first.label}: ${first.value}` : r.unrecorded ? ` · ${r.unrecorded}` : ""}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {focus === "overview" && (prev || next) ? (
                  <p className="twin-mach-canvas-route">
                    Route{" "}
                    {prev ? (
                      <Link className="link" href={twinMapHref({ path: FORGE_LINE_PATH, sel: prev.id })}>
                        ← {prev.code}
                      </Link>
                    ) : (
                      <span>-</span>
                    )}
                    <span aria-hidden> · </span>
                    {next ? (
                      <Link className="link" href={twinMapHref({ path: FORGE_LINE_PATH, sel: next.id })}>
                        {next.code} →
                      </Link>
                    ) : (
                      <span>-</span>
                    )}
                  </p>
                ) : null}
              </div>
            </div>

            {pick ? (
              <div className="twin-card">
                <div className="twin-card-h">
                  <h2>
                    {pick.kind === "setpoint"
                      ? pick.setting.label
                      : pick.kind === "pin"
                        ? pick.title
                        : pick.run.title}
                  </h2>
                  <span className="twin-card-h-note">
                    {pick.kind === "setpoint" ? "Setpoint" : pick.kind === "pin" ? "Waiting" : "Run"}
                  </span>
                </div>
                <div className="twin-card-b">
                  <p className="twin-lead">
                    {pick.kind === "setpoint" ? (
                      <>
                        {m.code} holds {pick.setting.label} at {fmtNum(pick.setting.current)} {pick.setting.unit}
                        {" "}(measured {fmtNum(pick.setting.actual)} {pick.setting.unit}). Signed band{" "}
                        {fmtNum(pick.setting.band[0])}–{fmtNum(pick.setting.band[1])} {pick.setting.unit}
                        {" "}({bandTag(pick.setting)}). Last change: {pick.setting.changed}. Coverage is {m.coverage}
                        {m.calibratedOn ? `; last calibrated ${m.calibratedOn}` : ""}.
                      </>
                    ) : pick.kind === "pin" ? (
                      <>
                        {pick.agent} owns this open work on {m.code}: “{pick.title}”. Coverage is {m.coverage}
                        {m.calibratedOn ? `; calibrated ${m.calibratedOn}` : ""}. Open the pin to continue, or show the
                        machine on the forge line.
                      </>
                    ) : (
                      <>
                        {pick.run.agent} ran this on {m.code} ({pick.run.ranAt}).
                        {pick.run.move
                          ? ` Proposed ${pick.run.move.label} from ${pick.run.move.from} to ${pick.run.move.to}.`
                          : ""}
                        {pick.run.results[0]
                          ? ` First result: ${pick.run.results[0].label} ${pick.run.results[0].value}.`
                          : pick.run.unrecorded
                            ? ` ${pick.run.unrecorded}`
                            : " No signed result cell on this run."}
                        {pick.run.outOfDate ? " This run is marked out of date." : ""}
                      </>
                    )}
                  </p>
                  <div className="twin-actions twin-mach-canvas-actions">
                    {pick.kind === "setpoint" && config ? (
                      <Link className="btn btn-primary" href={`/twin/machines/${m.id}/settings`}>
                        Open Settings
                      </Link>
                    ) : null}
                    {pick.kind === "pin" ? (
                      <Link className="btn btn-primary" href={pick.href}>
                        Open pin
                      </Link>
                    ) : null}
                    {pick.kind === "run" ? (
                      <Link className="btn btn-primary" href={`/twin/machines/${m.id}/${pick.run.id}`}>
                        Open run
                      </Link>
                    ) : null}
                    <Link className="btn" href={mapHref}>
                      Show on map
                    </Link>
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
