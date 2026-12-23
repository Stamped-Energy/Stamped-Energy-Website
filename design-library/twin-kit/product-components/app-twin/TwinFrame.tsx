"use client";
/**
 * The Plant Twin frame: one header for every twin page. Tabs run Map (the default home), Machines (a directory),
 * Scenarios, Schedule and Orders. A Live-only plant sees Map and Machines only.
 * There is no all-runs page, because a simulation belongs to a machine and is reached by opening that machine.
 * Ask lives inside Scenarios or the machine agent thread - not as a global bar under the tabs.
 * When a scenario draft is in the URL (`study` + optional `option`), TwinDraftChip carries it across pages.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { StampedMascot } from "@/components/mascot/StampedMascot";
import { PageTabs } from "@/components/ui/NavTabs";
import { useWays } from "@/lib/package.client";
import { COVERAGE_WORD, MACHINES, STUDIES, studyById } from "@/lib/twin/data";
import { draftLabel, optionById } from "@/lib/twin/scenarioOptions";

const TABS: { id: string; label: string; href: string }[] = [
  { id: "map", label: "Map", href: "/twin" },
  { id: "machines", label: "Machines", href: "/twin/machines" },
  { id: "scenarios", label: "Scenarios", href: "/twin/scenarios" },
  { id: "schedule", label: "Schedule", href: "/twin/schedule" },
  { id: "orders", label: "Orders", href: "/twin/orders" },
];

/** Outcomes is a quiet secondary link, not one of the tabs, so no tab is current there. */
const OUTCOMES_HREF = "/twin/outcomes";

export function activeTab(path: string): string {
  if (path.startsWith(OUTCOMES_HREF)) return "outcomes";
  if (path.startsWith("/twin/machines")) return "machines";
  if (path.startsWith("/twin/scenarios")) return "scenarios";
  if (path.startsWith("/twin/schedule")) return "schedule";
  if (path.startsWith("/twin/orders")) return "orders";
  return "map";
}

/**
 * Forge-line twin census (non-buffer MACHINES). Plant plates use the plant tree
 * (including utilities); this chip stays scoped to the modelled forge line so the
 * two numbers are not compared as if they shared a denominator.
 */
export function coverageLine(): string {
  const real = MACHINES.filter((m) => !m.buffer && m.onForgeLine !== false);
  const n = (c: string) => real.filter((m) => m.coverage === c).length;
  const parts = [`${n("modelled")} modelled`];
  if (n("stale")) parts.push(`${n("stale")} ${COVERAGE_WORD.stale.toLowerCase()}`);
  if (n("history")) parts.push(`${n("history")} history only`);
  if (n("missing")) parts.push(`${n("missing")} not modelled`);
  return `Forge line: ${parts.join(", ")} of ${real.length}`;
}

/** Which study a typed question is, so a composer can open the run or scenario that answers it. */
export function matchTwinQuestion(q: string): { kind: "machine"; machine: string; run: string } | { kind: "scenario"; study: string } | { kind: "none" } {
  const t = q.toLowerCase();
  const byStudy = (id: string) => STUDIES.find((s) => s.id === id);
  const hit = (id: string) => {
    const s = byStudy(id);
    return s && s.machine ? { kind: "machine" as const, machine: s.machine, run: `run-${s.id}` } : { kind: "scenario" as const, study: id };
  };
  if (/soak|decarb|ih-?1/.test(t)) return hit("st-131");
  if (/q-?142|q-?139|before|swap/.test(t)) return hit("st-139");
  if (/q-?145|dispatch|leave|washer/.test(t)) return hit("st-145");
  if (/saturday|shift|capacity|december/.test(t)) return hit("st-150");
  return { kind: "none" };
}

/** Tabs a Live-only plant keeps: the map and the machine directory. Scenarios, Schedule, Orders and Outcomes are twin runs. */
const VISUAL_TABS = new Set(["map", "machines"]);

export function TwinTabs({ active }: { active: string }) {
  const isTwin = useWays().twin;
  const tabs = isTwin ? TABS : TABS.filter((t) => VISUAL_TABS.has(t.id));
  return (
    <PageTabs
      label="Part of Plant Twin"
      className="twin-page-head"
      items={tabs.map((t) => ({ href: t.href, label: t.label, active: t.id === active }))}
      end={isTwin ? (
        <Link
          href={OUTCOMES_HREF}
          className="twin-outcomes-link"
          aria-current={active === "outcomes" ? "page" : undefined}
          scroll={false}
        >
          Outcomes
        </Link>
      ) : null}
    />
  );
}

/** Shared scenario draft under the Twin tabs when `?study=` is present. Clear drops study/option and keeps the path. */
export function TwinDraftChip() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const studyId = sp.get("study");
  const optionId = sp.get("option");
  if (!studyId) return null;
  const study = studyById(studyId);
  if (!study) return null;
  const opt = optionById(studyId, optionId);
  const clear = () => {
    const next = new URLSearchParams(sp.toString());
    next.delete("study");
    next.delete("option");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const scenariosHref = `/twin/scenarios?study=${encodeURIComponent(studyId)}${opt ? `&option=${encodeURIComponent(opt.id)}` : ""}`;
  return (
    <div className="twin-draft-chip" role="status">
      <span className="twin-draft-chip-k">Draft · scenario</span>
      <Link className="twin-draft-chip-t" href={scenariosHref} prefetch={false}>
        {draftLabel(study, opt)}
        {opt ? ` · ${opt.title}` : ` · ${study.question.slice(0, 40)}${study.question.length > 40 ? "…" : ""}`}
      </Link>
      <button type="button" className="twin-draft-chip-clear" onClick={clear}>
        Clear
      </button>
    </div>
  );
}

/** A plant-side panel that is an agent: the mascot sits in its head, and the panel says who it is. */
export function AgentPanel({ agent, title, children, note }: { agent: string; title: string; children: ReactNode; note?: string }) {
  return (
    <section className="twin-agent" aria-label={`${agent} agent`}>
      <header className="twin-agent-head">
        <span className="twin-agent-mascot" aria-hidden>
          <StampedMascot mode="ambient" size={26} label={`${agent} agent`} />
        </span>
        <div>
          <p className="twin-agent-k">{agent} agent</p>
          <h2 className="twin-agent-t">{title}</h2>
        </div>
      </header>
      <div className="twin-agent-body">{children}</div>
      {note ? <p className="twin-agent-note">{note}</p> : null}
    </section>
  );
}
