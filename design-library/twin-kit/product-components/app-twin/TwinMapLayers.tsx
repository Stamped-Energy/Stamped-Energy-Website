"use client";
/**
 * Twin map layers: Twin coverage stays on by default; Live Actions is off until turned on
 * so the drawing does not drown in agent pins.
 */
import { useOnMount } from "@/lib/effects";
import { useState } from "react";

const KEY = "stamped.twin.mapLayers";

export type TwinMapLayerState = {
  twinCoverage: boolean;
  liveActions: boolean;
};

const DEFAULTS: TwinMapLayerState = { twinCoverage: true, liveActions: false };

function readStored(): TwinMapLayerState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<TwinMapLayerState>;
    return {
      twinCoverage: parsed.twinCoverage !== false,
      liveActions: parsed.liveActions === true,
    };
  } catch {
    return DEFAULTS;
  }
}

export function TwinMapLayers({
  showLiveToggle,
  value,
  onChange,
}: {
  /** Live-only plants have no Live Actions layer control. */
  showLiveToggle: boolean;
  value: TwinMapLayerState;
  onChange: (next: TwinMapLayerState) => void;
}) {
  const set = (patch: Partial<TwinMapLayerState>) => {
    const next = { ...value, ...patch };
    onChange(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  return (
    <div className="twin-map-layers" role="group" aria-label="Map layers">
      <label className="twin-map-layer">
        <input
          type="checkbox"
          checked={value.twinCoverage}
          onChange={(e) => set({ twinCoverage: e.target.checked })}
        />
        <span>Twin coverage</span>
      </label>
      {showLiveToggle ? (
        <label className="twin-map-layer">
          <input
            type="checkbox"
            checked={value.liveActions}
            onChange={(e) => set({ liveActions: e.target.checked })}
          />
          <span>Live Actions</span>
        </label>
      ) : null}
    </div>
  );
}

/** Hook: load layer prefs once on mount, then keep React state. */
export function useTwinMapLayers(): [TwinMapLayerState, (next: TwinMapLayerState) => void] {
  const [layers, setLayers] = useState<TwinMapLayerState>(DEFAULTS);
  useOnMount(() => { setLayers(readStored()); });
  return [layers, setLayers];
}
