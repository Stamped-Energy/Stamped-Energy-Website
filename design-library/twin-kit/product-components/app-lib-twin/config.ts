/**
 * What each Forge line machine runs at right now: every mapped setting, the setpoint it holds, the last measured
 * actual, the signed band the setting has to stay inside, and where that band and value came from. Runs in
 * lib/twin/runs.ts take their current value and proposed step from here, so a proposed number always sits beside
 * the real one. Example data on the twin's clock, read-only: nothing here writes to a machine.
 */

export interface MachineSetting {
  /** The setting in the plant's own words. */
  label: string;
  unit: string;
  /** The setpoint the machine holds now. */
  current: number;
  /** The last measured actual, read beside the setpoint. */
  actual: number;
  /** The signed band the setting has to stay inside. */
  band: [number, number];
  /** The move a simulation tries on this setting, in the setting's own unit. */
  step: number;
  /** When a person last changed it, and through what. */
  changed: string;
  /** Recipe or part family the value belongs to. */
  recipe: string;
}

export interface MachineConfig {
  /** Who signed the bands on this machine, and when. */
  signedBy: string;
  signedOn: string;
  settings: MachineSetting[];
}

const CONFIG: Record<string, MachineConfig> = {
  fp1: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Ram speed", unit: "%", current: 88, actual: 87, band: [70, 95], step: 1, changed: "2 Dec, 06:40 · recipe F-80", recipe: "Flange F-80" },
      { label: "Blow energy", unit: "kJ", current: 62, actual: 61, band: [50, 75], step: 1, changed: "2 Dec, 06:40 · recipe F-80", recipe: "Flange F-80" },
      // Hot-forge die inserts commonly run near ~200 °C; keep a warm production set.
      { label: "Die temperature", unit: "°C", current: 220, actual: 217, band: [190, 260], step: 1, changed: "2 Dec, 07:10 · die change", recipe: "Die set 41" },
      { label: "Cycle time", unit: "s", current: 38, actual: 38.3, band: [28, 40], step: 1, changed: "1 Dec, 14:20 · process engineer", recipe: "Flange F-80" },
      { label: "Ram stroke", unit: "mm", current: 180, actual: 180, band: [160, 200], step: 1, changed: "28 Nov, 09:05 · maintenance", recipe: "Flange F-80" },
    ],
  },
  ih1: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Coil power", unit: "kW", current: 470, actual: 468, band: [430, 485], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
      { label: "Heat time", unit: "s", current: 46, actual: 46, band: [36, 52], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
      { label: "Pusher rate", unit: "parts/min", current: 24, actual: 24, band: [18, 30], step: 1, changed: "2 Dec, 06:35 · shift A", recipe: "Flange F-80" },
      { label: "Frequency", unit: "Hz", current: 1000, actual: 998, band: [900, 1100], step: 1, changed: "25 Nov, 11:20 · process engineer", recipe: "Flange F-80" },
    ],
  },
  tp1: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Trim force", unit: "kN", current: 320, actual: 318, band: [280, 360], step: 1, changed: "2 Dec, 06:50 · recipe F-80", recipe: "Flange F-80" },
      { label: "Blade gap", unit: "mm", current: 0.4, actual: 0.42, band: [0.2, 0.8], step: 0.01, changed: "30 Nov, 13:15 · blade change", recipe: "Blade set 7" },
      { label: "Trim speed", unit: "mm/s", current: 60, actual: 60, band: [45, 80], step: 1, changed: "30 Nov, 13:15 · blade change", recipe: "Blade set 7" },
    ],
  },
  ht2: {
    signedBy: "the plant head",
    signedOn: "18 Nov",
    settings: [
      { label: "Soak time", unit: "min", current: 90, actual: 88, band: [80, 120], step: 1, changed: "29 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      // Neutral harden / protective atmosphere - not carburize (Cp would be ~0.8–1.0%).
      { label: "Setpoint", unit: "°C", current: 860, actual: 857, band: [830, 880], step: 1, changed: "29 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Carbon potential", unit: "%", current: 0.42, actual: 0.41, band: [0.35, 0.55], step: 0.01, changed: "29 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Fan speed", unit: "%", current: 68, actual: 69, band: [50, 90], step: 1, changed: "14 Nov, 10:00 · maintenance", recipe: "Batch runs" },
    ],
  },
  qt1: {
    signedBy: "the quality head",
    signedOn: "12 Nov",
    settings: [
      { label: "Quench oil temperature", unit: "°C", current: 70, actual: 70, band: [62, 76], step: 1, changed: "2 Dec, 05:55 · shift A", recipe: "Flange F-80" },
      { label: "Dwell", unit: "s", current: 24, actual: 24, band: [18, 35], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
      { label: "Agitation", unit: "%", current: 55, actual: 56, band: [40, 75], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
    ],
  },
  cnc1: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      // Roughing 4140 shafts: mid-range spindle / ~0.2–0.3 mm/rev feed is common.
      { label: "Spindle speed", unit: "rpm", current: 2200, actual: 2197, band: [1600, 2800], step: 1, changed: "1 Dec, 08:00 · program O-2211", recipe: "Shaft 4140" },
      { label: "Feed rate", unit: "mm/rev", current: 0.28, actual: 0.28, band: [0.15, 0.4], step: 0.01, changed: "1 Dec, 08:00 · program O-2211", recipe: "Shaft 4140" },
      { label: "Depth of cut", unit: "mm", current: 1.5, actual: 1.5, band: [0.5, 2.5], step: 0.1, changed: "1 Dec, 08:00 · program O-2211", recipe: "Shaft 4140" },
      { label: "Coolant pressure", unit: "bar", current: 11, actual: 11, band: [8, 16], step: 0.1, changed: "30 Nov, 12:30 · maintenance", recipe: "Shaft 4140" },
    ],
  },
  cnc2: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Spindle speed", unit: "rpm", current: 1850, actual: 1848, band: [1400, 2600], step: 1, changed: "1 Dec, 08:20 · program O-2214", recipe: "Shaft 4140" },
      { label: "Feed rate", unit: "mm/rev", current: 0.2, actual: 0.2, band: [0.12, 0.32], step: 0.01, changed: "1 Dec, 08:20 · program O-2214", recipe: "Shaft 4140" },
      { label: "Depth of cut", unit: "mm", current: 0.8, actual: 0.8, band: [0.4, 1.6], step: 0.1, changed: "1 Dec, 08:20 · program O-2214", recipe: "Shaft 4140" },
      { label: "Coolant pressure", unit: "bar", current: 14, actual: 14, band: [8, 18], step: 0.1, changed: "30 Nov, 12:30 · maintenance", recipe: "Shaft 4140" },
    ],
  },
  vmc1: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Spindle speed", unit: "rpm", current: 1650, actual: 1648, band: [1000, 2200], step: 1, changed: "1 Dec, 09:10 · program D-118", recipe: "Shaft 4140" },
      { label: "Peck depth", unit: "mm", current: 2.5, actual: 2.5, band: [1, 5], step: 0.1, changed: "1 Dec, 09:10 · program D-118", recipe: "Shaft 4140" },
      { label: "Feed", unit: "mm/min", current: 95, actual: 96, band: [60, 160], step: 1, changed: "1 Dec, 09:10 · program D-118", recipe: "Shaft 4140" },
    ],
  },
  saw1: {
    signedBy: "the process engineer",
    signedOn: "20 Nov",
    settings: [
      // Alloy billet band-saw speeds typically ~45–70 m/min; carbon steel higher.
      { label: "Blade speed", unit: "m/min", current: 55, actual: 54, band: [45, 70], step: 1, changed: "28 Nov, 10:00 · maintenance", recipe: "Billet cut" },
      { label: "Feed rate", unit: "mm/min", current: 78, actual: 77, band: [50, 110], step: 1, changed: "28 Nov, 10:00 · maintenance", recipe: "Billet cut" },
      { label: "Cut length", unit: "mm", current: 220, actual: 220, band: [180, 280], step: 1, changed: "1 Dec, 06:00 · recipe F-80", recipe: "Flange F-80" },
    ],
  },
  ih2: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Coil power", unit: "kW", current: 445, actual: 443, band: [400, 520], step: 1, changed: "6 Dec, 04:15 · CP-12 read-back", recipe: "Flange F-80" },
      { label: "Heat time", unit: "s", current: 49, actual: 49, band: [36, 52], step: 1, changed: "6 Dec, 04:15 · CP-12 read-back", recipe: "Flange F-80" },
      { label: "Pusher rate", unit: "parts/min", current: 22, actual: 22, band: [18, 28], step: 1, changed: "2 Dec, 06:35 · shift A", recipe: "Flange F-80" },
    ],
  },
  ih3: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Coil power", unit: "kW", current: 510, actual: 507, band: [420, 560], step: 1, changed: "29 Nov, 06:10 · recipe F-92", recipe: "Flange F-92" },
      { label: "Heat time", unit: "s", current: 54, actual: 53, band: [40, 65], step: 1, changed: "29 Nov, 06:10 · recipe F-92", recipe: "Flange F-92" },
      { label: "Pusher rate", unit: "parts/min", current: 18, actual: 18, band: [14, 24], step: 1, changed: "2 Dec, 06:40 · shift A", recipe: "Flange F-92" },
    ],
  },
  scr1: {
    signedBy: "the process engineer",
    signedOn: "22 Nov",
    settings: [
      { label: "Screw stroke", unit: "mm", current: 172, actual: 172, band: [140, 190], step: 1, changed: "28 Nov, 09:00 · maintenance", recipe: "Flange F-80" },
      { label: "Blow energy", unit: "kJ", current: 52, actual: 51, band: [35, 65], step: 1, changed: "28 Nov, 09:00 · maintenance", recipe: "Flange F-80" },
      { label: "Cycle time", unit: "s", current: 38, actual: 38.4, band: [30, 48], step: 1, changed: "1 Dec, 14:00 · process engineer", recipe: "Flange F-80" },
    ],
  },
  hm1: {
    signedBy: "the process engineer",
    signedOn: "22 Nov",
    settings: [
      { label: "Blow energy", unit: "kJ", current: 61, actual: 60, band: [40, 75], step: 1, changed: "27 Nov, 11:00 · maintenance", recipe: "Flange F-80" },
      { label: "Blow rate", unit: "blows/min", current: 42, actual: 42, band: [30, 55], step: 1, changed: "27 Nov, 11:00 · maintenance", recipe: "Flange F-80" },
      // Hot-forge die / insert temps commonly sit near ~200 °C in production.
      { label: "Die temperature", unit: "°C", current: 205, actual: 203, band: [180, 260], step: 1, changed: "2 Dec, 07:00 · die change", recipe: "Die set 38" },
    ],
  },
  tp2: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Trim force", unit: "kN", current: 285, actual: 283, band: [250, 330], step: 1, changed: "1 Dec, 06:50 · recipe F-80", recipe: "Flange F-80" },
      { label: "Blade gap", unit: "mm", current: 0.48, actual: 0.49, band: [0.2, 0.8], step: 0.01, changed: "28 Nov, 13:15 · blade change", recipe: "Blade set 5" },
      { label: "Trim speed", unit: "mm/s", current: 52, actual: 52, band: [40, 75], step: 1, changed: "28 Nov, 13:15 · blade change", recipe: "Blade set 5" },
    ],
  },
  tp3: {
    signedBy: "the process engineer",
    signedOn: "25 Nov",
    settings: [
      { label: "Trim force", unit: "kN", current: 335, actual: 333, band: [280, 380], step: 1, changed: "1 Dec, 07:00 · recipe F-92", recipe: "Flange F-92" },
      { label: "Blade gap", unit: "mm", current: 0.35, actual: 0.36, band: [0.2, 0.8], step: 0.01, changed: "29 Nov, 13:15 · blade change", recipe: "Blade set 6" },
      { label: "Trim speed", unit: "mm/s", current: 48, actual: 48, band: [35, 70], step: 1, changed: "29 Nov, 13:15 · blade change", recipe: "Blade set 6" },
    ],
  },
  die1: {
    signedBy: "the toolroom lead",
    signedOn: "18 Nov",
    settings: [
      { label: "Preheat temperature", unit: "°C", current: 180, actual: 178, band: [150, 220], step: 1, changed: "1 Dec, 05:40 · die prep", recipe: "Die set 41" },
      { label: "Clamp torque", unit: "N·m", current: 85, actual: 85, band: [60, 110], step: 1, changed: "1 Dec, 05:40 · die prep", recipe: "Die set 41" },
    ],
  },
  die2: {
    signedBy: "the toolroom lead",
    signedOn: "18 Nov",
    settings: [
      { label: "Rack slot", unit: "#", current: 12, actual: 12, band: [1, 24], step: 1, changed: "30 Nov, 16:00 · store move", recipe: "Die store" },
      { label: "Hold temperature", unit: "°C", current: 40, actual: 39, band: [20, 60], step: 1, changed: "30 Nov, 16:00 · store move", recipe: "Die store" },
    ],
  },
  ht1: {
    signedBy: "the plant head",
    signedOn: "18 Nov",
    settings: [
      { label: "Belt speed", unit: "m/h", current: 14, actual: 14, band: [8, 20], step: 1, changed: "28 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      // Harden / austenitize zones for forged carbon-alloy parts: ~815–870 °C.
      { label: "Zone 1 setpoint", unit: "°C", current: 845, actual: 843, band: [815, 870], step: 1, changed: "28 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Zone 2 setpoint", unit: "°C", current: 865, actual: 864, band: [830, 880], step: 1, changed: "28 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Idle holding power", unit: "kW", current: 30, actual: 30, band: [20, 50], step: 1, changed: "28 Nov · CP-11 verified", recipe: "Press-stop setback" },
    ],
  },
  ht3: {
    signedBy: "the plant head",
    signedOn: "18 Nov",
    settings: [
      { label: "Soak time", unit: "min", current: 100, actual: 98, band: [80, 130], step: 1, changed: "27 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Setpoint", unit: "°C", current: 855, actual: 853, band: [820, 880], step: 1, changed: "27 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Fan speed", unit: "%", current: 58, actual: 59, band: [40, 90], step: 1, changed: "14 Nov, 10:00 · maintenance", recipe: "Batch runs" },
    ],
  },
  ht4: {
    signedBy: "the plant head",
    signedOn: "18 Nov",
    settings: [
      // Tray push interval sets residence; minutes-scale is normal for pusher HT.
      { label: "Push interval", unit: "min", current: 16, actual: 16, band: [12, 28], step: 1, changed: "26 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Setpoint", unit: "°C", current: 860, actual: 858, band: [830, 890], step: 1, changed: "26 Nov, 05:30 · recipe F-80", recipe: "Flange F-80" },
      { label: "Atmosphere flow", unit: "m³/h", current: 32, actual: 31, band: [20, 45], step: 1, changed: "14 Nov, 10:00 · maintenance", recipe: "Batch runs" },
    ],
  },
  qt2: {
    signedBy: "the quality head",
    signedOn: "20 Nov",
    settings: [
      // Quench oil commonly held ~55–80 °C in production (often near ~70–80 °C).
      { label: "Quench oil temperature", unit: "°C", current: 75, actual: 76, band: [55, 85], step: 1, changed: "1 Dec, 05:55 · shift A", recipe: "Flange F-80" },
      { label: "Dwell", unit: "s", current: 28, actual: 28, band: [18, 40], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
      { label: "Agitation", unit: "%", current: 62, actual: 63, band: [40, 80], step: 1, changed: "1 Dec, 06:10 · recipe F-80", recipe: "Flange F-80" },
    ],
  },
  lab1: {
    signedBy: "the quality head",
    signedOn: "15 Nov",
    settings: [
      { label: "Hardness load", unit: "kgf", current: 3000, actual: 3000, band: [500, 3000], step: 1, changed: "28 Nov, 09:00 · lab SOP", recipe: "HB check" },
      { label: "Dwell", unit: "s", current: 10, actual: 10, band: [5, 20], step: 1, changed: "28 Nov, 09:00 · lab SOP", recipe: "HB check" },
    ],
  },
  sp1: {
    signedBy: "the process engineer",
    signedOn: "12 Nov",
    settings: [
      { label: "Blast time", unit: "s", current: 90, actual: 92, band: [60, 140], step: 1, changed: "20 Nov, 11:00 · recipe F-80", recipe: "Flange F-80" },
      { label: "Wheel speed", unit: "rpm", current: 2200, actual: 2195, band: [1800, 2600], step: 1, changed: "20 Nov, 11:00 · recipe F-80", recipe: "Flange F-80" },
      { label: "Media flow", unit: "%", current: 70, actual: 70, band: [50, 90], step: 1, changed: "12 Nov, 08:00 · maintenance", recipe: "Shot blast" },
    ],
  },
  cmm1: {
    signedBy: "the quality head",
    signedOn: "10 Nov",
    settings: [
      { label: "Probe speed", unit: "mm/s", current: 8, actual: 8, band: [4, 15], step: 0.1, changed: "22 Nov, 10:00 · program CMM-14", recipe: "Flange F-80" },
      { label: "Touch force", unit: "N", current: 0.2, actual: 0.2, band: [0.1, 0.5], step: 0.01, changed: "22 Nov, 10:00 · program CMM-14", recipe: "Flange F-80" },
    ],
  },
  ac1: {
    signedBy: "the utilities lead",
    signedOn: "8 Nov",
    settings: [
      { label: "Discharge pressure", unit: "bar", current: 7.2, actual: 7.1, band: [6, 8.5], step: 0.1, changed: "1 Dec, 04:00 · utilities", recipe: "Plant air" },
      { label: "Unload setpoint", unit: "bar", current: 7.8, actual: 7.8, band: [7, 9], step: 0.1, changed: "1 Dec, 04:00 · utilities", recipe: "Plant air" },
      { label: "Motor load", unit: "%", current: 78, actual: 76, band: [40, 100], step: 1, changed: "25 Nov, 12:00 · maintenance", recipe: "Plant air" },
    ],
  },
  ac2: {
    signedBy: "the utilities lead",
    signedOn: "8 Nov",
    settings: [
      { label: "Discharge pressure", unit: "bar", current: 7.0, actual: 6.9, band: [6, 8.5], step: 0.1, changed: "1 Dec, 04:05 · utilities", recipe: "Plant air" },
      { label: "Unload setpoint", unit: "bar", current: 7.6, actual: 7.6, band: [7, 9], step: 0.1, changed: "1 Dec, 04:05 · utilities", recipe: "Plant air" },
      { label: "Motor load", unit: "%", current: 42, actual: 40, band: [20, 100], step: 1, changed: "25 Nov, 12:00 · maintenance", recipe: "Plant air" },
    ],
  },
  dr1: {
    signedBy: "the utilities lead",
    signedOn: "8 Nov",
    settings: [
      { label: "Dew point", unit: "°C", current: -20, actual: -19, band: [-40, -10], step: 1, changed: "28 Nov, 04:00 · utilities", recipe: "Plant air" },
      { label: "Purge cycle", unit: "min", current: 8, actual: 8, band: [4, 15], step: 1, changed: "28 Nov, 04:00 · utilities", recipe: "Plant air" },
    ],
  },
  cw1: {
    signedBy: "the utilities lead",
    signedOn: "8 Nov",
    settings: [
      { label: "Supply temperature", unit: "°C", current: 28, actual: 29, band: [20, 35], step: 1, changed: "2 Dec, 03:00 · utilities", recipe: "Cooling water" },
      { label: "Flow", unit: "m³/h", current: 45, actual: 44, band: [30, 60], step: 1, changed: "2 Dec, 03:00 · utilities", recipe: "Cooling water" },
      { label: "Pump speed", unit: "%", current: 72, actual: 71, band: [40, 100], step: 1, changed: "20 Nov, 09:00 · maintenance", recipe: "Cooling water" },
    ],
  },
  gr1: {
    signedBy: "the maintenance lead",
    signedOn: "5 Nov",
    settings: [
      { label: "Wheel speed", unit: "rpm", current: 2800, actual: 2795, band: [2000, 3500], step: 1, changed: "15 Nov, 14:00 · maintenance", recipe: "Tool grind" },
      { label: "Feed", unit: "mm/min", current: 40, actual: 40, band: [20, 80], step: 1, changed: "15 Nov, 14:00 · maintenance", recipe: "Tool grind" },
    ],
  },
};

/** Also tighten the main forge-line “typical move” steps so UI can still step by 1 via sliderStep. */
CONFIG.fp1.settings = CONFIG.fp1.settings.map((s) =>
  s.label === "Ram stroke" ? { ...s, step: 1 } : s.label === "Cycle time" ? { ...s, step: 1 } : s.label === "Ram speed" ? { ...s, step: 1 } : s.label === "Blow energy" ? { ...s, step: 1 } : s.label === "Die temperature" ? { ...s, step: 1 } : s,
);
CONFIG.ih1.settings = CONFIG.ih1.settings.map((s) =>
  s.label === "Coil power" ? { ...s, step: 1 } : s.label === "Heat time" || s.label === "Soak time" ? { ...s, step: 1 } : s.label === "Pusher rate" ? { ...s, step: 1 } : s.label === "Frequency" ? { ...s, step: 1 } : s,
);
CONFIG.ih2.settings = CONFIG.ih2.settings.map((s) =>
  s.label === "Coil power" ? { ...s, step: 1 } : s.label === "Heat time" || s.label === "Soak time" ? { ...s, step: 1 } : s.label === "Pusher rate" ? { ...s, step: 1 } : s,
);
CONFIG.ih3.settings = CONFIG.ih3.settings.map((s) =>
  s.label === "Coil power" ? { ...s, step: 1 } : s.label === "Heat time" || s.label === "Soak time" ? { ...s, step: 1 } : s.label === "Pusher rate" ? { ...s, step: 1 } : s,
);
CONFIG.tp1.settings = CONFIG.tp1.settings.map((s) =>
  s.label === "Trim force" ? { ...s, step: 1 } : s.label === "Trim speed" ? { ...s, step: 1 } : s.label === "Blade gap" ? { ...s, step: 0.01 } : s,
);
CONFIG.ht2.settings = CONFIG.ht2.settings.map((s) =>
  s.label === "Soak time" || s.label === "Setpoint" || s.label === "Fan speed" ? { ...s, step: 1 } : s.label === "Carbon potential" ? { ...s, step: 0.01 } : s,
);
CONFIG.qt1.settings = CONFIG.qt1.settings.map((s) =>
  s.label === "Quench oil temperature" || s.label === "Dwell" || s.label === "Agitation" ? { ...s, step: 1 } : s,
);
CONFIG.cnc1.settings = CONFIG.cnc1.settings.map((s) =>
  s.label === "Spindle speed" ? { ...s, step: 1 } : s.label === "Coolant pressure" ? { ...s, step: 0.1 } : s,
);
CONFIG.cnc2.settings = CONFIG.cnc2.settings.map((s) =>
  s.label === "Spindle speed" ? { ...s, step: 1 } : s.label === "Coolant pressure" ? { ...s, step: 0.1 } : s,
);
CONFIG.vmc1.settings = CONFIG.vmc1.settings.map((s) =>
  s.label === "Spindle speed" || s.label === "Feed" ? { ...s, step: 1 } : s.label === "Peck depth" ? { ...s, step: 0.1 } : s,
);

/** Machines whose settings have been mapped. A machine outside this list has no configuration to show yet. */
export const CONFIGURED_MACHINES = Object.keys(CONFIG);

export function configForMachine(machineId: string): MachineConfig | undefined {
  return CONFIG[machineId];
}

/** Every mapped setting on one machine, in the order the plant lists them. */
export function settingsForMachine(machineId: string): MachineSetting[] {
  return CONFIG[machineId]?.settings ?? [];
}
