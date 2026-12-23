export type ExplodedLayerSpec = {
  id: string;
  label: string;
  role: string;
  /** Translation in SVG viewBox units when fully exploded (progress = 1), along true 30° isometric vectors */
  dx: number;
  dy: number;
  /** Assembled origin anchor point inside SVG coordinates, used for thin dashed assembly datum lines */
  anchor: { x: number; y: number };
  /** Opacity when fully exploded (progress = 1). Keep high so CAD inkwork reads sharp, not ghostly. */
  opacity: number;
  /** Normalized stagger window [start, end] inside the explode phase (0..1) for assembly-order travel */
  order: readonly [number, number];
  /** Highlight as the target fault/sensor assembly when exploded */
  isFaultTarget?: boolean;
};

export type ExplodedMachineSpec = {
  id: "rotary-kiln" | "control-cabinet" | "heat-exchanger";
  plate: string;
  machine: string;
  title: string;
  subtitle: string;
  svgPath: string;
  fallbackImg: string;
  /** Tight viewBox optically centered around full exploded extent with balanced padding */
  scrollViewBox: string;
  scrollAspectClass: string;
  faultTag: string;
  faultTitle: string;
  faultDetail: string;
  calloutAnchor: { x: number; y: number };
  calloutBox: { x: number; y: number; align: "left" | "right" };
  layers: ExplodedLayerSpec[];
};

export const EXPLODED_MACHINES: ExplodedMachineSpec[] = [
  {
    id: "rotary-kiln",
    plate: "Thermal processing",
    machine: "Rotary kiln",
    title: "Rotary kiln",
    subtitle: "Refractory shell thermal drift isolated before energy loss compounds",
    svgPath: "/brand/v2/machines/exploded/rotary-kiln.svg",
    fallbackImg: "/brand/v2/machines/rotary-kiln-light.svg",
    // Optical center around exploded X [100..730] (mid 415), Y [-28..545] (mid 259)
    scrollViewBox: "76 -48 678 614",
    scrollAspectClass: "aspect-[678/614]",
    faultTag: "Example",
    faultTitle: "Rotary kiln",
    faultDetail:
      "Tracks firing-hood heat, shell load and girth-gear drive behaviour together so thermal drift is caught before clinker or product quality slips.",
    calloutAnchor: { x: 539, y: 88 },
    calloutBox: { x: 590, y: 36, align: "left" },
    layers: [
      { id: "sensor", label: "Zone pyrometer", role: "Live shell temperature watch", dx: 78, dy: -136, anchor: { x: 461, y: 213 }, opacity: 1, order: [0, 0.55], isFaultTarget: true },
      { id: "controls", label: "Control tie-in", role: "Burner loop and speed setpoints", dx: 88, dy: -74, anchor: { x: 295, y: 256 }, opacity: 1, order: [0.08, 0.65] },
      { id: "process", label: "Rotary shell", role: "Cylindrical drum and firing hood", dx: -12, dy: -96, anchor: { x: 453, y: 263 }, opacity: 0.96, order: [0.14, 0.78] },
      { id: "drive", label: "Girth gear drive", role: "Motor, pinion and trunnion load", dx: -118, dy: 66, anchor: { x: 338, y: 294 }, opacity: 1, order: [0.22, 0.88] },
      { id: "load", label: "Discharge chute", role: "Output transfer to cooler", dx: 108, dy: 52, anchor: { x: 540, y: 378 }, opacity: 0.98, order: [0.26, 0.9] },
      { id: "utilities", label: "Fuel & air lines", role: "Auxiliary piping and exhaust", dx: 132, dy: 74, anchor: { x: 579, y: 387 }, opacity: 0.94, order: [0.3, 0.95] },
      { id: "structure", label: "Support piers", role: "Roller cradles and steel frame", dx: -46, dy: 38, anchor: { x: 362, y: 269 }, opacity: 0.86, order: [0.36, 0.98] },
      { id: "base", label: "Plinth & foundation", role: "Anchored floor reference", dx: 0, dy: 82, anchor: { x: 411, y: 367 }, opacity: 0.95, order: [0.42, 1] },
    ],
  },
  {
    id: "control-cabinet",
    plate: "Signal continuity",
    machine: "Control cabinet",
    title: "Control cabinet",
    subtitle: "Interlock jitter and stalled PLC signals separated from normal load",
    svgPath: "/brand/v2/machines/exploded/control-cabinet.svg",
    fallbackImg: "/brand/v2/machines/control-cabinet-light.svg",
    scrollViewBox: "-60 -80 860 640",
    scrollAspectClass: "aspect-[860/640]",
    faultTag: "Example",
    faultTitle: "Control cabinet",
    faultDetail:
      "Reads controller tags, interlocks and edge-gateway signals alongside process behaviour to trace which setpoint or loop change caused a downstream deviation.",
    calloutAnchor: { x: 445, y: 165 },
    calloutBox: { x: 185, y: 40, align: "right" },
    layers: [
      { id: "sensor", label: "Signal tap", role: "Read-only drift monitor", dx: -8, dy: -88, anchor: { x: 453, y: 238 }, opacity: 1, order: [0, 0.55], isFaultTarget: true },
      { id: "power", label: "Power rail", role: "Breakers, busbar and PSU supply", dx: 10, dy: -98, anchor: { x: 380, y: 190 }, opacity: 0.96, order: [0.1, 0.68] },
      { id: "plc", label: "PLC rack", role: "I/O cards and logic processor", dx: 118, dy: -26, anchor: { x: 440, y: 250 }, opacity: 0.98, order: [0.18, 0.78] },
      { id: "door-devices", label: "Front door & HMI", role: "Operator meters and switches", dx: -116, dy: 64, anchor: { x: 240, y: 270 }, opacity: 0.92, order: [0.22, 0.85] },
      { id: "terminals", label: "Terminal blocks", role: "Field wire landing strips", dx: 96, dy: 58, anchor: { x: 490, y: 310 }, opacity: 0.94, order: [0.28, 0.9] },
      { id: "network", label: "Fieldbus switch", role: "Plant SCADA telemetry uplink", dx: -68, dy: 68, anchor: { x: 320, y: 320 }, opacity: 0.94, order: [0.34, 0.94] },
      { id: "wiring", label: "Harness trunking", role: "Internal signal routing", dx: -18, dy: 34, anchor: { x: 370, y: 280 }, opacity: 0.82, order: [0.38, 0.96] },
      { id: "structure", label: "Outer enclosure", role: "Sheet steel frame and side walls", dx: -44, dy: -26, anchor: { x: 370, y: 250 }, opacity: 0.68, order: [0.4, 0.98] },
      { id: "base", label: "Cable plinth", role: "Cabinet floor mount", dx: 0, dy: 48, anchor: { x: 520, y: 400 }, opacity: 0.92, order: [0.45, 1] },
    ],
  },
  {
    id: "heat-exchanger",
    plate: "Heat duty",
    machine: "Heat exchanger",
    title: "Heat exchanger",
    subtitle: "Tube-side fouling and flow imbalance uncovered inside the shell",
    svgPath: "/brand/v2/machines/exploded/heat-exchanger.svg",
    fallbackImg: "/brand/v2/machines/heat-exchanger-light.svg",
    scrollViewBox: "-20 -80 800 620",
    scrollAspectClass: "aspect-[800/620]",
    faultTag: "Example",
    faultTitle: "Heat exchanger",
    faultDetail:
      "Connects valve-manifold positions, flow rates and temperature deltas across tubes to spot fouling and heat loss before energy waste compounds.",
    calloutAnchor: { x: 454, y: 120 },
    calloutBox: { x: 560, y: 42, align: "left" },
    layers: [
      { id: "sensor", label: "Delta-T probe", role: "Differential thermal check", dx: 48, dy: -116, anchor: { x: 410, y: 239 }, opacity: 1, order: [0, 0.55], isFaultTarget: true },
      { id: "manifold", label: "Header manifold", role: "Inlet and outlet nozzle routing", dx: 14, dy: -88, anchor: { x: 380, y: 180 }, opacity: 0.94, order: [0.12, 0.7] },
      { id: "shell-side", label: "Shell bundle", role: "Outer containment and baffles", dx: -108, dy: -56, anchor: { x: 340, y: 230 }, opacity: 0.84, order: [0.2, 0.82] },
      { id: "tube-side", label: "Tube sheet", role: "Inner pass tubes and end cap", dx: 108, dy: 58, anchor: { x: 460, y: 280 }, opacity: 0.98, order: [0.26, 0.88] },
      { id: "controls", label: "Bypass valve", role: "Differential flow trim", dx: -84, dy: 52, anchor: { x: 300, y: 310 }, opacity: 0.94, order: [0.32, 0.94] },
      { id: "structure", label: "Saddle supports", role: "Steel mounting brackets", dx: 0, dy: 28, anchor: { x: 380, y: 340 }, opacity: 0.76, order: [0.38, 0.98] },
      { id: "base", label: "Skid base", role: "Anchored floor frame", dx: 0, dy: 56, anchor: { x: 380, y: 390 }, opacity: 0.94, order: [0.44, 1] },
    ],
  },
];
