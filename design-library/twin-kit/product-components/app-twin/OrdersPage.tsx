"use client";
/**
 * Plant Twin, orders and capacity. Honors `?id=` focus and `?study=` / `?option=` draft impact on
 * affected orders. Read-only until Commit.
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Workspace } from "@/components/shell/Shell";
import { TwinTabs, TwinDraftChip } from "@/components/twin/TwinFrame";
import { CAPACITY, ORDERS, type Order } from "@/lib/shape/plan";
import { TWIN_AS_OF, studyById } from "@/lib/twin/data";
import { optionById, optionLetter } from "@/lib/twin/scenarioOptions";

const PROMISE_TONE: Record<Order["promise"], string> = {
  "On time": "ok",
  "At risk": "wait",
  Late: "bad",
  "Cannot check": "wait",
};

type Filter = "all" | "risk" | "track";

function Finish({ order }: { order: Order }) {
  if (!order.finish) return <span className="twin-not" style={{ color: "var(--text-muted)" }}>Not recorded</span>;
  return (
    <span className="twin-res-v">
      {order.finish.early} to {order.finish.late}
    </span>
  );
}

function Action({ order, draftQs }: { order: Order; draftQs: string }) {
  if (order.study) {
    const href = draftQs.startsWith(`study=${order.study}`)
      ? `/twin/scenarios?${draftQs}`
      : `/twin/scenarios?study=${order.study}`;
    return (
      <Link className="btn btn-sm" href={href}>
        Open scenario
      </Link>
    );
  }
  if (order.promise === "At risk") {
    return (
      <Link className="btn btn-sm btn-primary" href="/twin/scenarios?study=st-150">
        Test Option B
      </Link>
    );
  }
  return (
    <Link className="btn btn-sm" href={draftQs ? `/twin/schedule?${draftQs}` : "/twin/schedule"}>
      In schedule
    </Link>
  );
}

/** Roll capacity into Stitch-style bay cards: Forge press, heat, machining. */
function bayCards() {
  const forge = CAPACITY.find((c) => c.code === "FP-1")!;
  const heat = CAPACITY.filter((c) => c.code === "IH-1" || c.code === "HT-2" || c.code === "QT-1");
  const mach = CAPACITY.filter((c) => c.code.startsWith("CNC") || c.code === "TP-1" || c.code === "VMC");
  const sum = (rows: typeof CAPACITY) => ({
    load: rows.reduce((a, r) => a + r.load, 0),
    available: rows.reduce((a, r) => a + r.available, 0),
  });
  const h = sum(heat);
  const m = sum(mach.length ? mach : CAPACITY.filter((c) => c.code === "TP-1"));
  return [
    {
      title: "Forge F1",
      sub: forge.name,
      load: forge.load,
      available: forge.available,
      badge: forge.bottleneck ? "Constraint" : undefined,
      note: `${Math.round((forge.load / forge.available) * 100)}% booked · Option B brings the press under the hours available`,
    },
    {
      title: "Heat treat",
      sub: heat.map((c) => c.code).join(" · "),
      load: h.load,
      available: h.available,
      note: `${Math.max(0, h.available - h.load)} h slack this week`,
    },
    {
      title: "Machining",
      sub: (mach.length ? mach : CAPACITY.filter((c) => c.code === "TP-1")).map((c) => c.code).join(" · "),
      load: m.load,
      available: m.available,
      note: `${Math.max(0, m.available - m.load)} h slack this week`,
    },
  ];
}

export function OrdersPage() {
  const sp = useSearchParams();
  const focusId = sp.get("id");
  const studyId = sp.get("study");
  const optionId = sp.get("option");
  const study = studyId ? studyById(studyId) : undefined;
  const opt = studyId ? optionById(studyId, optionId) : undefined;
  const affected = new Set(opt?.orderIds ?? (studyId === "st-139" ? ["Q-142", "Q-139"] : studyId === "st-145" ? ["Q-145"] : studyId === "st-150" ? ["Q-147", "Q-142"] : []));

  const draftQs = studyId
    ? `study=${encodeURIComponent(studyId)}${opt ? `&option=${encodeURIComponent(opt.id)}` : ""}`
    : "";

  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState(focusId ?? "");
  const bays = bayCards();
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ORDERS.filter((o) => {
      if (filter === "risk" && o.promise !== "At risk" && o.promise !== "Late") return false;
      if (filter === "track" && o.promise !== "On time") return false;
      if (!t) return true;
      return o.id.toLowerCase().includes(t) || o.part.toLowerCase().includes(t);
    });
  }, [filter, q]);
  const riskN = ORDERS.filter((o) => o.promise === "At risk" || o.promise === "Late").length;
  const trackN = ORDERS.filter((o) => o.promise === "On time").length;

  const draftOrders = study ? ORDERS.filter((o) => affected.has(o.id)) : [];

  return (
    <Workspace
      exampleOnly
      crumbs={[{ label: "Plant Twin", href: "/twin" }, { label: "Orders" }]}
      askContext="Orders and capacity"
      featureTestId="feature-twin-orders"
      toolbar={{
        title: "Orders",
        headNote: `ERP snapshot ${TWIN_AS_OF} · ${ORDERS.length} open orders · material not checked`,
        primary: (
          <>
            <Link className="btn btn-sm" href={draftQs ? `/twin/schedule?${draftQs}` : "/twin/schedule"}>
              Open schedule
            </Link>
            <Link
              className="btn btn-sm btn-primary"
              href={draftQs ? `/twin/scenarios?${draftQs}` : "/twin/scenarios?q=Can%20the%20line%20take%20a%20new%20order%3F"}
            >
              {study ? "Open draft in Scenarios" : "Test new order"}
            </Link>
          </>
        ),
      }}
    >
      <TwinTabs active="orders" />
      <TwinDraftChip />
      <div className="twin-page">
        {study && opt ? (
          <div className="twin-banner" role="status">
            <span className="twin-banner-k">Scenario draft</span>
            <p>
              Impact under <strong>{optionLetter(opt)}</strong> ({opt.title}): {opt.affected}.
            </p>
            <Link className="link" href={`/twin/scenarios?${draftQs}`}>
              Back to Scenarios
            </Link>
          </div>
        ) : null}

        {draftOrders.length ? (
          <div className="twin-card">
            <div className="twin-card-h">
              <h2>Orders under this draft</h2>
              <span className="twin-card-h-note">{draftOrders.length} affected</span>
            </div>
            <div className="twin-card-b">
              <ul className="twin-ul twin-draft-orders">
                {draftOrders.map((o) => (
                  <li key={o.id}>
                    <strong>{o.id}</strong> · {o.part} · due {o.due}
                    {opt ? (
                      <span className="twin-dir-sub"> - {opt.dateWindow}</span>
                    ) : (
                      <span className="twin-dir-sub"> - {o.answer}</span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="twin-agent-note">{opt?.explanation ?? study?.answer}</p>
            </div>
          </div>
        ) : null}

        <div className="twin-cap-cards">
          {bays.map((b) => {
            const pct = Math.round((b.load / b.available) * 100);
            return (
              <div key={b.title} className="twin-cap-card" data-over={pct > 100 || undefined}>
                <div className="twin-cap-card-h">
                  <h2>{b.title}</h2>
                  {b.badge ? (
                    <span className="tag tag-shaped tag-action">
                      <span className="tag-shape" aria-hidden />
                      {b.badge}
                    </span>
                  ) : null}
                </div>
                <p className="twin-cap-card-v">
                  {b.load} / {b.available} h <span>({pct}%)</span>
                </p>
                <p className="twin-dir-sub">{b.sub}</p>
                <p className="twin-cap-card-n">{b.note}</p>
              </div>
            );
          })}
        </div>

        <div className="twin-card">
          <div className="twin-card-h">
            <h2>Open orders</h2>
            <span className="twin-card-h-note">{rows.length} shown</span>
          </div>
          <div className="twin-card-b">
            <div className="twin-filter-row">
              <div className="twin-pills" role="group" aria-label="Order status">
                {(
                  [
                    ["all", `All (${ORDERS.length})`],
                    ["risk", `At risk (${riskN})`],
                    ["track", `On track (${trackN})`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`fchip${filter === id ? " on" : ""}`}
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className="twin-filter-search">
                <span className="sr-only">Filter orders</span>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Filter by order ID or part…"
                  aria-label="Filter by order ID or part"
                />
              </label>
            </div>
            <table className="twin-res twin-orders-table">
              <caption className="sr-only">Open orders with the twin&apos;s predicted finish, or Not recorded</caption>
              <thead>
                <tr>
                  <th scope="col">Order &amp; part</th>
                  <th scope="col" className="right">
                    Qty
                  </th>
                  <th scope="col">Due</th>
                  <th scope="col">Predicted finish</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr
                    key={o.id}
                    data-draft={affected.has(o.id) || undefined}
                    data-focus={focusId === o.id || undefined}
                  >
                    <td>
                      <span className="twin-dir-m">{o.id}</span>
                      <span className="twin-dir-sub">{o.part}</span>
                    </td>
                    <td className="right">{o.qty}</td>
                    <td>{o.due}</td>
                    <td>
                      <Finish order={o} />
                    </td>
                    <td>
                      <span className="twin-check-word" data-tone={PROMISE_TONE[o.promise]}>
                        {o.promise}
                      </span>
                      {o.notChecked ? <span className="twin-dir-sub">{o.notChecked}</span> : null}
                      {affected.has(o.id) && opt ? (
                        <span className="twin-dir-sub">Draft · {optionLetter(opt)}</span>
                      ) : null}
                    </td>
                    <td className="right">
                      <Action order={o} draftQs={draftQs} />
                    </td>
                  </tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td colSpan={6} className="muted">
                      No orders match this filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Workspace>
  );
}
