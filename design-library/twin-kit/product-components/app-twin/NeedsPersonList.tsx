"use client";
/**
 * Needs a person: one queue, soonest consequence first, against the 6 Dec 06:01 IST clock.
 * A row opens the next step. Nothing here writes, and nothing here approves.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { Tag } from "@/components/ui/primitives";
import { BottleneckTag } from "@/components/ui/Bottleneck";
import { useWays } from "@/lib/package.client";
import { changeById, machineByCode, machineById, machineLabel, type ChangePackage } from "@/lib/twin/data";
import { plantQueue, type QueueItem } from "@/lib/twin/queue";
import { findingById, simulateFirstHref } from "@/lib/shape/improve";

const NOW = Date.parse("2026-12-06T06:01:00+05:30");
const SHIFT_END = Date.parse("2026-12-06T14:00:00+05:30");
const SOON = Date.parse("2026-12-06T08:01:00+05:30");
const DAY_END = Date.parse("2026-12-07T00:00:00+05:30");

const HEADLINE: Record<string, string> = {
  "cp-14": "Shorten the soak to 41 s",
  "cp-15": "Run order Q-142 before Q-139",
  "cp-16": "Inspect the ram guides at the next changeover",
  "cp-21": "Cut coil power to 455 kW",
  "cp-22": "Cool quench oil to 67 °C",
  "cp-23": "Trial a 100 minute soak for one shift",
  "tw-recal-f1": "Recalibrate the hardening furnace",
  "tw-records-ws1": "Records needed to model the washer",
  "tw-confirm-150": "Confirm the Saturday shift for December orders",
  "PLN-Q-147": "Check order Q-147, it may finish after 12 Dec",
};

const WAITING: Record<string, string> = {
  "cp-22": "Hardness on the recent lots sits at the low edge of the spec. If nobody approves by 12:00, the quench oil stays at 70 °C.",
  "cp-21": "Billet exit temperature has crept up over the last four shifts. If nobody approves by 14:00, coil power stays at 470 kW.",
  "cp-14": "If nobody approves by 17:00, the soak stays at 46 s and the study has to be run again.",
  "cp-15": "If nobody approves by 18:00, the current run order stands and Q-142 loses the morning slot.",
  "cp-23": "If nobody approves by 22:00, the furnace stays at a 90 minute soak and the one-shift trial is missed.",
  "cp-16": "Guide wear stays past the watch level, and no inspection is booked for the next changeover.",
  "PLN-Q-147": "The customer date depends on the forge press getting back to a 34 s cycle. At 38 s the order lands up to 16 hours late.",
  "tw-recal-f1": "Questions the hardening furnace decides, including order Q-150, stay unanswered until it is recalibrated.",
  "tw-records-ws1": "Order dates the washer decides, including order Q-145, get no answer until it is modelled.",
  "tw-confirm-150": "The capacity study for the December orders does not run until this request is confirmed.",
};

type Bucket = "soon" | "shift" | "today" | "later" | "open";

function bucketOf(iso?: string): Bucket {
  if (!iso) return "open";
  const t = Date.parse(iso);
  if (t <= SOON) return "soon";
  if (t <= SHIFT_END) return "shift";
  if (t < DAY_END) return "today";
  return "later";
}

function whenOf(iso?: string): { rel: string; clock: string } | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  const hours = Math.max(0, Math.round((t - NOW) / 3_600_000));
  const day = new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const time = new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const rel = day === "6 Dec" ? `In ${hours} h` : "Tomorrow";
  const clock = day === "6 Dec" ? `${time} IST` : `${day} ${time}`;
  return { rel, clock };
}

function numUnit(s: string): { n: number; unit: string } | null {
  const m = s.trim().match(/^(-?\d+(?:\.\d+)?)\s*(.*)$/);
  return m ? { n: Number(m[1]), unit: m[2].trim() } : null;
}

function placeOf(item: QueueItem): { label: string; code?: string; twin?: string; bottleneck: boolean; stale: boolean } {
  const finding = findingById(item.id);
  const machine = machineById(item.machine) ?? (finding ? machineByCode(finding.machine) : undefined);
  if (!machine) return { label: "Forge line", bottleneck: false, stale: false };
  return {
    label: machineLabel(machine),
    code: machine.code,
    twin: machine.id,
    bottleneck: machine.code === "FP-1",
    stale: machine.coverage === "stale",
  };
}

function headline(item: QueueItem, change?: ChangePackage): { title: string; delta?: string } {
  const title = HEADLINE[item.id] ?? item.title.replace(/^Approve [^:]+:\s*/i, "");
  const from = change ? numUnit(change.change.from) : null;
  const to = change ? numUnit(change.change.to) : null;
  const delta = from && to ? `${change!.change.from} → ${change!.change.to}` : undefined;
  return { title, delta };
}

function consequence(item: QueueItem): string {
  return WAITING[item.id] || item.consequence || "Waiting for a person. Nothing is written until they act.";
}

function nextStep(item: QueueItem): { href: string; label: string; note: string } {
  if (item.kind === "decision") {
    return { href: item.href, label: "Open for approval", note: "Opens the approval page to review and decide. Nothing is written from here." };
  }
  if (item.href.startsWith("/twin/scenarios")) return { href: item.href, label: "Open the scenario", note: "Opens the scenario. Nothing is written from here." };
  if (item.href.startsWith("/twin/orders")) return { href: item.href, label: "Open the orders", note: "Opens orders and capacity. Nothing is written from here." };
  if (item.href.startsWith("/improve")) {
    const finding = findingById(item.id);
    const sim = finding ? simulateFirstHref(finding) : null;
    if (sim) return { href: sim, label: "Simulate first", note: "Opens the machine settings sandbox. Nothing is written from here." };
    return { href: item.href, label: "Open the finding", note: "Opens the finding. Nothing is written from here." };
  }
  const place = placeOf(item);
  const href = place.twin
    ? `/twin/machines/${place.twin}/settings`
    : place.code
      ? `/twin/machines`
      : item.href;
  return { href, label: place.twin ? "Simulate first" : "Open on Plant Twin", note: "Opens the machine sandbox or Twin. Nothing is written from here." };
}

const GROUPS: { id: Bucket; label: string }[] = [
  { id: "soon", label: "Due now" },
  { id: "shift", label: "Due this shift" },
  { id: "today", label: "Later today" },
  { id: "later", label: "Tomorrow and later" },
  { id: "open", label: "No deadline" },
];

export function NeedsPersonList() {
  const sp = useSearchParams();
  const router = useRouter();
  const ways = useWays();
  const all = plantQueue(ways);
  const kind = sp.get("kind") === "decision" || sp.get("kind") === "work" ? sp.get("kind")! : "all";
  const owner = sp.get("owner") ?? "all";
  const owners = [...new Set(all.map((i) => i.owner))].sort();
  const filtered = all
    .filter((i) => (kind === "all" ? true : i.kind === kind))
    .filter((i) => (owner === "all" ? true : i.owner === owner))
    .slice()
    .sort((a, b) => (a.expiry ?? "z").localeCompare(b.expiry ?? "z"));
  const shiftCount = all.filter((i) => bucketOf(i.expiry) === "shift" || bucketOf(i.expiry) === "soon").length;

  const href = (next: { kind?: string; owner?: string; id?: string | null }) => {
    const q = new URLSearchParams();
    const k = next.kind ?? kind;
    const o = next.owner ?? owner;
    if (k !== "all") q.set("kind", k);
    if (o !== "all") q.set("owner", o);
    if (next.id) q.set("id", next.id);
    const s = q.toString();
    return s ? `/inbox?${s}` : "/inbox";
  };

  return (
    <Workspace
      featureTestId="feature-needs-person"
      crumbs={[{ label: "Action Queue" }]}
      toolbar={{ title: "Action Queue", headNote: "Northfield Works, Forge line · Live read 06:01 IST" }}
      askContext="Action Queue"
    >
      <div className="nq">
        <div className="nq-bar">
          <div className="nq-filters" role="group" aria-label="Which items">
            {(["decision", "work", "all"] as const).map((k) => {
              const n = k === "all" ? all.length : all.filter((i) => i.kind === k).length;
              const label = k === "all" ? "All" : k === "decision" ? "Decisions" : "Work";
              return (
                <Link key={k} href={href({ kind: k, id: null })} scroll={false} className={kind === k ? "nq-chip is-on" : "nq-chip"} aria-current={kind === k ? "true" : undefined}>
                  {label} <span className="nq-chip-n">{n}</span>
                </Link>
              );
            })}
            <label className="nq-owner">
              <span className="sr-only">Owner</span>
              <select
                value={owner}
                onChange={(e) => router.push(href({ owner: e.target.value, id: null }))}
              >
                <option value="all">All owners</option>
                {owners.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          </div>
          <p className="nq-sum">{shiftCount ? <span className="nq-shift">{shiftCount} due this shift</span> : <span>None due this shift</span>} · {all.length} waiting</p>
        </div>
        {filtered.length ? GROUPS.map((g) => {
          const rows = filtered.filter((i) => bucketOf(i.expiry) === g.id);
          if (!rows.length) return null;
          return (
            <section key={g.id} className="nq-group" aria-label={g.label}>
              <h2 className="nq-h">{g.label} <span className="nq-n">{rows.length}</span></h2>
              <ul className="nq-list">
                {rows.map((item) => {
                  const change = item.id.startsWith("cp-") ? changeById(item.id) : undefined;
                  const head = headline(item, change);
                  const place = placeOf(item);
                  const time = whenOf(item.expiry);
                  const shift = bucketOf(item.expiry) === "shift" || bucketOf(item.expiry) === "soon";
                  const step = nextStep(item);
                  return (
                    <li key={item.id}>
                      <Link href={step.href} className="nq-row" data-testid={`np-${item.id}`}>
                        <span className="nq-main">
                          <span className="nq-title">{head.title}{head.delta ? <span className="nq-delta"> {head.delta}</span> : null}</span>
                          <span className="nq-cons">{consequence(item)}</span>
                          <span className="nq-ctx">
                            <span>{place.label}</span>
                            {place.bottleneck ? <BottleneckTag /> : null}
                            {place.stale ? <Tag tone="warning">Model stale</Tag> : null}
                            <span>{item.agent ?? "Data health"}</span>
                            <span>{item.kind === "decision" ? "Approval decision" : "Work"}</span>
                            <span>{item.owner}</span>
                          </span>
                        </span>
                        <span className={shift ? "nq-time is-shift" : "nq-time"}>
                          {time ? <><span>{time.rel}</span><span className="nq-clock">{time.clock}</span></> : <span>{item.id === "tw-confirm-150" ? "Waiting" : "Blocking"}</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        }) : (
          <p className="nq-empty">{all.length ? "Nothing in this filter. " : "Nothing is waiting for you."}{all.length ? <Link href="/inbox">Reset filters</Link> : null}</p>
        )}
      </div>
    </Workspace>
  );
}
