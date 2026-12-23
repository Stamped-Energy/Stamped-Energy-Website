"use client";
/**
 * Home is the plant, in every package. One map shell: Plant or a line (picker), shared Zoom/Fit,
 * and a world that swaps estate drawing vs line drawings. Show on the map opens the machine's line.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { useOnChange } from "@/lib/effects";
import { Workspace } from "@/components/shell/Shell";
import { ContextChip } from "@/components/shell/Toolbar";
import { Segments } from "@/components/ui/Segments";
import { TwinTabs, coverageLine } from "./TwinFrame";
import { dataMode } from "@/lib/data/mode";
import { usePackage, useWays } from "@/lib/package.client";
import type { Ways } from "@/lib/package";
import { LOD, showMachineOpen } from "@/lib/twin/mapLod";
import { ESTATE, labelFor, resolve } from "@/lib/shape/plant";
import { EstateLevel, plantHrefToTwinPath } from "@/components/plant/EstateLevel";
import { TwinReadFailed } from "./TwinReadFailed";
import {
  COVERAGE_MEANING, COVERAGE_WORD, LIVE_PINS, MACHINES, SCOPES, STUDIES, TWIN_AS_OF, TWIN_RERUN_AS_OF, TWIN_WORK,
  machineById, machineLabel, parseScope, studyById, type Scope,
} from "@/lib/twin/data";
import { FORGE_LINE_PATH, twinMapHref } from "@/lib/twin/mapHref";
import { isDrawnLineSlug, linePathForMachine, northfieldLines } from "@/lib/twin/mapLines";
import { findMachineNode } from "@/lib/twin/estateMachineAt";
import { TwinFloor, type FloorTag } from "./TwinFloor";
import { TwinMapCamera, type TwinMapCameraHandle } from "./TwinMapCamera";
import { TwinMapLayers, useTwinMapLayers } from "./TwinMapLayers";
import { TwinMapRail } from "./TwinMapRail";
import { StatusWord, StudyAnswer } from "./StudyAnswer";
import { BottleneckHex } from "@/components/ui/Bottleneck";

export function TwinHome() {
  const sp = useSearchParams();
  const router = useRouter();
  const pkg = usePackage();
  const ways = useWays();
  const mode: "plant" | "list" = sp.get("mode") === "list" ? "list" : "plant";
  const scope: Scope = parseScope(sp.get("scope"));
  const pathSegs = (sp.get("path") ?? "").split("/").filter(Boolean);
  const trail = resolve(pathSegs) ?? [ESTATE];
  const focusNode = trail[trail.length - 1];
  const atLine = focusNode.level === "line";
  const lineSlug = atLine ? focusNode.slug : null;
  const isForgeLine = lineSlug === "forge-line";
  const isCompressedAir = lineSlug === "compressed-air";
  const hasLineDrawing = atLine && isDrawnLineSlug(focusNode.slug);
  const selRaw = sp.get("sel");
  const sel = machineById(selRaw)?.id;
  const plantSel = !sel ? findMachineNode(focusNode.level === "estate" ? ESTATE : focusNode, selRaw) : null;
  const pathKey = pathSegs.join("/") || null;
  const mapLines = northfieldLines();
  const activeLinePath = atLine ? pathSegs.join("/") : null;

  // Bare ?sel= opens that machine's line (Show on the map).
  useOnChange(() => {
    if (sel && !pathSegs.length) {
      const linePath = linePathForMachine(sel) ?? FORGE_LINE_PATH;
      router.replace(twinMapHref({ path: linePath, sel, scope: scope === "line" ? null : scope, mode: mode === "plant" ? null : mode }));
    }
  }, [sel, pathSegs.length, scope, mode, router]);

  const askId = ways.twin ? sp.get("ask") : null;
  const study = askId && askId !== "none" ? studyById(askId) : undefined;
  const [asOf, setAsOf] = useState(TWIN_AS_OF);
  const [mapK, setMapK] = useState(1);
  const [layers, setLayers] = useTwinMapLayers();
  const live = dataMode() === "live";
  const openOnMap = showMachineOpen(mapK);
  const camRef = useRef<TwinMapCameraHandle>(null);

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v === null) p.delete(k); else p.set(k, v); }
    const s = p.toString();
    return s ? `/twin?${s}` : "/twin";
  };
  const go = (patch: Record<string, string | null>) => router.replace(href(patch), { scroll: false });

  const scopeLabel = SCOPES.find((s) => s.id === scope)!.label;
  const tags = floorTags(ways, scope, {
    liveActions: layers.liveActions && ways.live,
    twinCoverage: layers.twinCoverage && ways.twin,
    livePinsOnly: layers.liveActions && mapK < LOD.livePins,
  });

  const answerRail = study || askId === "none" ? (
    <div className="twin-insp" data-testid="twin-answer-panel">
      <div className="twin-insp-head">
        <span className="twin-insp-type">Answer</span>
        <Link className="link" href={href({ ask: null })} scroll={false}>Close</Link>
      </div>
      {study ? <StudyAnswer study={study} compact /> : (
        <div className="twin-answer">
          <div className="twin-answer-head"><StatusWord word="No answer" tone="stop" /></div>
          <p className="twin-answer-a">The twin runs typed questions on Scenarios. Open Scenarios to ask about an order, a shift or a process change.</p>
        </div>
      )}
    </div>
  ) : null;

  const estateCrumbs = [
    { label: "Plant Twin", href: pathSegs.length ? "/twin" : undefined },
    ...trail.filter((n) => n.level !== "estate").map((n, i) => {
      const segs = trail.filter((x) => x.level !== "estate").slice(0, i + 1).map((x) => x.slug);
      return { label: labelFor(n), href: i < trail.filter((x) => x.level !== "estate").length - 1 ? href({ path: segs.join("/"), sel: null, scope: null }) : undefined };
    }),
  ];

  const frame = {
    featureTestId: "feature-plant-home",
    crumbs: atLine
      ? [
          { label: "Plant Twin", href: "/twin" },
          ...trail.filter((n) => n.level !== "estate" && n.level !== "line").map((n, i) => {
            const segs = trail.filter((x) => x.level !== "estate").slice(0, i + 1).map((x) => x.slug);
            return { label: labelFor(n), href: href({ path: segs.join("/"), sel: null }) };
          }),
          { label: labelFor(focusNode) },
        ]
      : estateCrumbs,
    askContext: atLine ? labelFor(focusNode) : "Plant Twin",
  };

  const toolbarTitle = atLine
    ? labelFor(focusNode)
    : labelFor(focusNode) === "Estate" || focusNode.level === "estate"
      ? "Plant Twin"
      : labelFor(focusNode);

  if (live) {
    return (
      <Workspace {...frame} toolbar={{ title: "Plant Twin" }}>
        <TwinTabs active="map" />
        <TwinReadFailed what="the plant drawing, coverage and studies" />
      </Workspace>
    );
  }

  const viewPicker = (
    <Segments
      variant="toggle"
      label="Map view"
      items={[
        { id: "plant", label: "Plant", href: href({ path: null, sel: null, scope: null, mode: null }), active: !atLine },
        ...mapLines.map((l) => ({
          id: l.slug,
          label: l.label,
          href: href({ path: l.path, sel: null, scope: null, mode: null }),
          active: activeLinePath === l.path,
        })),
      ]}
    />
  );

  const zoomTools = (
    <div className="twin-map-cam-tools" role="toolbar" aria-label="Map zoom" data-testid="twin-map-zoom-tools">
      <button type="button" className="btn btn-sm" onClick={() => camRef.current?.zoomBy(1 / 1.35)}>Zoom out</button>
      <button type="button" className="btn btn-sm" onClick={() => camRef.current?.zoomBy(1.35)}>Zoom in</button>
      <button type="button" className="btn btn-sm" onClick={() => camRef.current?.fit()}>Fit</button>
    </div>
  );

  const mapBar = (
    <div className="twin-map-top">
      <div className="twin-map-bar">
        <div className="twin-map-bar-left">
          {viewPicker}
          <div className="twin-map-bar-extra" data-visible={atLine && isForgeLine ? "1" : "0"}>
            {atLine && isForgeLine ? (
              <Segments
                variant="toggle"
                label="Show the line as"
                items={[
                  { id: "drawing", label: "Drawing", href: href({ mode: null }), active: mode === "plant" },
                  { id: "list", label: "List", href: href({ mode: "list" }), active: mode === "list" },
                ]}
              />
            ) : null}
            {atLine && isForgeLine && mode === "plant" ? (
              <TwinMapLayers showLiveToggle={ways.live} value={layers} onChange={setLayers} />
            ) : null}
          </div>
        </div>
        {mode === "list" && isForgeLine ? null : zoomTools}
      </div>
      <div className="twin-map-bar-sub" data-visible={atLine && isForgeLine && mode === "plant" ? "1" : "0"}>
        {atLine && isForgeLine && mode === "plant" ? (
          <Segments
            label="Part of the line"
            items={SCOPES.map((s) => ({ id: s.id, label: s.label, href: href({ scope: s.id === "line" ? null : s.id }), active: s.id === scope }))}
          />
        ) : null}
      </div>
    </div>
  );

  // Forge line keeps TwinMapCamera: latticekit CSS transforms blank the hand SVG <image>/<use> kit.

  let world: ReactNode = null;
  let scene = "estate";

  if (!atLine) {
    scene = "estate";
    world = (
      <EstateLevel
        trail={trail}
        twin={ways.twin}
        cameraRef={camRef}
        hideZoomTools
        mapK={mapK}
        onScale={setMapK}
        selectedId={sel ?? (plantSel ? (plantSel.twinId ?? plantSel.slug) : null)}
        onSelectMachine={(id) => go({ sel: id, ask: null })}
        go={(plantHref) => router.push(plantHrefToTwinPath(plantHref))}
      />
    );
  } else if (isForgeLine && mode === "list") {
    scene = "line-list";
    world = <LineList ways={ways} path={pathSegs.join("/")} onSelect={(id) => go({ sel: id, ask: null })} selected={sel} />;
  } else if (isForgeLine) {
    scene = "line";
    world = (
      <TwinMapCamera
        ref={camRef}
        hideTools
        onScale={setMapK}
        label="Forge line map"
        fitKey={`${scope}-${layers.twinCoverage}`}
      >
        <TwinFloor
          scope={scope}
          coverage={layers.twinCoverage && ways.twin}
          selected={sel}
          tags={tags}
          showOpen={openOnMap}
          onSelect={(id) => go({ sel: id, ask: null })}
        />
      </TwinMapCamera>
    );
  } else if (isCompressedAir) {
    // Placeholder until a real air-line drawing ships. Keep the zoom shell so Plant ↔ Air does not jump.
    scene = "line-air";
    world = (
      <TwinMapCamera
        ref={camRef}
        hideTools
        onScale={setMapK}
        label={`${labelFor(focusNode)} map`}
        fitKey={focusNode.slug}
      >
        <div className="twin-floor twin-floor-empty" data-testid="twin-floor-air-empty">
          <p className="twin-floor-empty-title">Compressed air - coming soon</p>
          <p className="twin-floor-empty-body">
            This line has no drawing in this build. Use Plant or Forge line, or open Browse machines.
          </p>
          <p className="twin-floor-empty-actions">
            <Link className="btn btn-sm btn-ink" href="/twin/machines">Browse machines</Link>
          </p>
        </div>
      </TwinMapCamera>
    );
  } else if (hasLineDrawing) {
    scene = "line";
    world = null;
  } else {
    // Other plants' lines reached via estate drill: still show picker + zoom shell with honest body.
    scene = "line-pending";
    const lineMachines = focusNode.children?.filter((c) => c.level === "machine") ?? [];
    world = (
      <div className="twin-floor twin-floor-empty" data-testid="twin-floor-missing">
        <p className="twin-floor-empty-title">No line drawing yet</p>
        <p className="twin-floor-empty-body">
          {labelFor(focusNode)} is outside Northfield Works in this build. Use the Plant view or a Northfield line.
        </p>
        {lineMachines.length ? (
          <ul className="twin-line-mach-list">
            {lineMachines.map((m) => {
              const id = m.twinId ?? m.slug;
              const on = (sel ?? plantSel?.twinId ?? plantSel?.slug) === id;
              return (
                <li key={m.slug}>
                  <button
                    type="button"
                    className={`twin-mlabel-btn${on ? " is-on" : ""}`}
                    aria-pressed={on}
                    onClick={() => go({ sel: on ? null : id, ask: null })}
                  >
                    {m.code ? <span className="twin-mlabel-code">{m.code}</span> : null}
                    <span className="twin-mlabel-name">{m.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  }

  return (
    <Workspace
      {...frame}
      toolbar={{
        title: toolbarTitle,
        headNote: ways.twin && atLine && isForgeLine ? `Twin run ${asOf}${scope !== "line" ? ` · ${scopeLabel}` : ""}` : undefined,
        chips: ways.twin ? (
          <>
            <ContextChip label="Coverage" value={coverageLine()} />
            <ContextChip label="As of" value={atLine && isForgeLine ? asOf : TWIN_AS_OF} />
          </>
        ) : undefined,
        primary: ways.twin ? (
          <>
            <Link className="btn btn-sm" href="/twin/machines">Browse machines</Link>
            <Link className="btn btn-sm btn-primary" href="/twin/scenarios">New scenario</Link>
            {isForgeLine ? (
              <button type="button" className="btn btn-sm" data-testid="run-twin" onClick={() => setAsOf(TWIN_RERUN_AS_OF)} disabled={asOf === TWIN_RERUN_AS_OF}>
                {asOf === TWIN_RERUN_AS_OF ? "Twin run done" : "Run the twin"}
              </button>
            ) : null}
          </>
        ) : (
          <Link className="btn btn-sm" href="/twin/machines">Browse machines</Link>
        ),
      }}
    >
      <TwinTabs active="map" />
      <div className="twin-page twin-map-shell">
        <div className="twin-home twin-map-layout" data-pkg={pkg} data-mode={mode} data-scene={scene}>
          <div className="twin-map-main">
            {mapBar}
            <div className="twin-map-stage-slot">
              {world}
            </div>
            <div className="twin-map-foot" aria-hidden={!isForgeLine || mode !== "plant"}>
              {atLine && isForgeLine && mode === "plant" ? <FloorLegend ways={ways} /> : null}
            </div>
          </div>
          {ways.twin ? (
            answerRail ? (
              <aside className="twin-map-rail" aria-label="Plant inspector">
                {answerRail}
              </aside>
            ) : (
              <TwinMapRail
                selectedId={sel}
                plantMachine={plantSel}
                path={pathKey}
                atLine={atLine}
                level={focusNode.level}
                focus={focusNode}
              />
            )
          ) : null}
        </div>
      </div>
    </Workspace>
  );
}

/**
 * Tags on the floor, ranked: the bottleneck first, then decisions waiting (approvals and live actions),
 * then coverage the twin cannot vouch for. The whole-line view calls out the top four machines.
 */
function floorTags(
  ways: Ways,
  _scope: Scope,
  opts: { liveActions: boolean; twinCoverage: boolean; livePinsOnly: boolean },
): FloorTag[] {
  const out: FloorTag[] = [];
  if (ways.twin) {
    const bn = STUDIES.find((s) => s.id === "st-139");
    if (bn?.bottleneck) out.push({ machine: bn.bottleneck, source: "Bottleneck, last run", text: "FP-1 sets the pace for order Q-142", tone: "bottleneck", rank: 0 });
    for (const w of TWIN_WORK.filter((x) => x.way === "twin" && x.machine && x.kind === "decision")) {
      out.push({ machine: w.machine!, source: w.agent ?? "Approval", text: w.title.replace(/^Approve /, "").replace(/^change package: /, "Change package: ").replace(/^schedule change: /, "Schedule change: "), tone: "work", rank: 2 });
    }
  }
  if (opts.liveActions) {
    if (opts.livePinsOnly) {
      const byMachine = new Map<string, number>();
      for (const p of LIVE_PINS) byMachine.set(p.machine, (byMachine.get(p.machine) ?? 0) + 1);
      for (const [machine, n] of byMachine) {
        out.push({ machine, source: "Live Actions", text: n === 1 ? "1 open" : `${n} open`, tone: "work", rank: 1 });
      }
    } else {
      for (const p of LIVE_PINS) {
        out.push({ machine: p.machine, source: p.agent, text: p.title, tone: "work", rank: 1 });
      }
    }
  }
  if (opts.twinCoverage && ways.twin) {
    for (const m of MACHINES.filter((x) => !x.buffer && (x.coverage === "stale" || x.coverage === "missing"))) {
      out.push({
        machine: m.id,
        source: "Data health",
        text: m.coverage === "stale" ? `Stale calibration, last calibrated ${m.calibratedOn}` : "Not modelled, records needed",
        tone: "gap",
        rank: m.coverage === "stale" ? 3 : 4,
      });
    }
  }
  return out;
}

function LineList({
  ways,
  path,
  onSelect,
  selected,
}: {
  ways: Ways;
  path: string;
  onSelect: (id: string) => void;
  selected?: string;
}) {
  const tags = floorTags(ways, "line", { liveActions: ways.live, twinCoverage: ways.twin, livePinsOnly: false });
  return (
    <table className="twin-table" aria-label="Forge line machines" data-testid="line-list">
      <thead><tr><th scope="col">Machine</th>{ways.twin ? <th scope="col">Coverage</th> : null}{ways.twin ? <th scope="col">Calibrated</th> : null}<th scope="col">Waiting</th><th scope="col">Open</th></tr></thead>
      <tbody>
        {MACHINES.filter((m) => !m.buffer && m.onForgeLine !== false).map((m) => {
          const mine = tags.filter((t) => t.machine === m.id);
          return (
            <tr key={m.id} data-sel={selected === m.id || undefined}>
              <td>
                <button type="button" className="twin-table-link" onClick={() => onSelect(m.id)}>
                  {machineLabel(m)}
                </button>
              </td>
              {ways.twin ? <td><span className="twin-cov-word" data-cov={m.coverage}>{COVERAGE_WORD[m.coverage]}</span></td> : null}
              {ways.twin ? <td>{m.calibratedOn ?? "No model"}</td> : null}
              <td>{mine.length ? mine.map((t) => <span key={t.source + t.text} className="twin-list-tag" data-tone={t.tone}><strong>{t.source}</strong> {t.text}</span>) : <span className="muted">Nothing</span>}</td>
              <td>
                <Link className="link" href={`/twin/machines/${m.id}`}>Open</Link>
                {" · "}
                <Link className="link" href={twinMapHref({ path, sel: m.id, mode: "list" })}>On map</Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function FloorLegend({ ways }: { ways: Ways }) {
  return (
    <div className="twin-legend">
      <span className="twin-legend-i"><span className="twin-flow-key" aria-hidden />Flow</span>
      {ways.twin ? <span className="twin-legend-i"><BottleneckHex size={10} />Bottleneck, last run</span> : null}
      {ways.twin ? (["stale", "history", "missing"] as const).map((c) => (
        <span key={c} className="twin-legend-i" title={COVERAGE_MEANING[c]}><span className="twin-cov-word" data-cov={c}>{COVERAGE_WORD[c]}</span></span>
      )) : null}
      <span className="twin-legend-i muted">Tags name the agent whose work waits at that machine</span>
    </div>
  );
}
