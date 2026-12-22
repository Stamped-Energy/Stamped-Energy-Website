export type ExplodedLayerSpec = {
  id: string;
  label: string;
  role: string;
  /** Translation in SVG viewBox units when fully exploded (progress = 1), along true 30° isometric vectors */
  dx: number;
  dy: number;
  /** Opacity when fully exploded (progress = 1). Outer housings ghost subtly to expose internals. */
  opacity: number;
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
  faultTag: string;
  faultTitle: string;
  faultDetail: string;
  /** Target anchor point inside the SVG's expanded viewBox (-120 -110 1000 740) at progress = 1 */
  calloutAnchor: { x: number; y: number };
  calloutBox: { x: number; y: number; align: "left" | "right" };
  layers: ExplodedLayerSpec[];
};

export const EXPLODED_MACHINES: ExplodedMachineSpec[] = [
  {
    id: "rotary-kiln",
    plate: "PLATE 01 · THERMAL PROCESSING",
    machine: "ROTARY KILN",
    title: "Rotary kiln",
    subtitle: "Refractory shell thermal drift isolated before energy loss compounds",
    svgPath: "/brand/v2/machines/exploded/rotary-kiln.svg",
    fallbackImg: "/brand/v2/machines/rotary-kiln-light.svg",
    faultTag: "Illustrative",
    faultTitle: "Rotary kiln",
    faultDetail:
      "Tracks firing-hood heat, shell load and girth-gear drive behaviour together so thermal drift is caught before clinker or product quality slips.",
    // sensor center ~ (461, 262) + (48, -96) = (509, 166)
    calloutAnchor: { x: 509, y: 162 },
    calloutBox: { x: 590, y: 46, align: "left" },
    layers: [
      { id: "base", label: "Plinth & foundation", role: "Anchored floor reference", dx: 0, dy: 28, opacity: 0.72 },
      { id: "structure", label: "Support piers", role: "Roller cradles and steel frame", dx: -34, dy: 20, opacity: 0.36 },
      { id: "drive", label: "Girth gear drive", role: "Motor, pinion and trunnion load", dx: -82, dy: 46, opacity: 0.92 },
      { id: "process", label: "Rotary shell", role: "Cylindrical drum and firing hood", dx: -8, dy: -66, opacity: 0.74 },
      { id: "controls", label: "Control tie-in", role: "Burner loop and speed setpoints", dx: 48, dy: -42, opacity: 0.92 },
      { id: "load", label: "Discharge chute", role: "Output transfer to cooler", dx: 68, dy: 40, opacity: 0.88 },
      { id: "utilities", label: "Fuel & air lines", role: "Auxiliary piping and exhaust", dx: 84, dy: 50, opacity: 0.82 },
      {
        id: "sensor",
        label: "Zone pyrometer",
        role: "Live shell temperature watch",
        dx: 48,
        dy: -96,
        opacity: 1,
        isFaultTarget: true,
      },
    ],
  },
  {
    id: "control-cabinet",
    plate: "PLATE 02 · SIGNAL CONTINUITY",
    machine: "CONTROL CABINET",
    title: "Control cabinet",
    subtitle: "Interlock jitter and stalled PLC signals separated from normal load",
    svgPath: "/brand/v2/machines/exploded/control-cabinet.svg",
    fallbackImg: "/brand/v2/machines/control-cabinet-light.svg",
    faultTag: "Illustrative",
    faultTitle: "Control cabinet",
    faultDetail:
      "Reads controller tags, interlocks and edge-gateway signals alongside process behaviour to trace which setpoint or loop change caused a downstream deviation.",
    // sensor center ~ (453, 238) + (-8, -56) = (445, 182)
    calloutAnchor: { x: 445, y: 175 },
    calloutBox: { x: 185, y: 40, align: "right" },
    layers: [
      { id: "base", label: "Cable plinth", role: "Cabinet floor mount", dx: 0, dy: 30, opacity: 0.7 },
      { id: "structure", label: "Outer enclosure", role: "Sheet steel frame and side walls", dx: -36, dy: -20, opacity: 0.28 },
      { id: "door-devices", label: "Front door & HMI", role: "Operator meters and switches", dx: -94, dy: 52, opacity: 0.84 },
      { id: "power", label: "Power rail", role: "Breakers, busbar and PSU supply", dx: 6, dy: -74, opacity: 0.92 },
      { id: "plc", label: "PLC rack", role: "I/O cards and logic processor", dx: 92, dy: -18, opacity: 0.95 },
      { id: "terminals", label: "Terminal blocks", role: "Field wire landing strips", dx: 76, dy: 44, opacity: 0.9 },
      { id: "wiring", label: "Harness trunking", role: "Internal signal routing", dx: -14, dy: 28, opacity: 0.65 },
      { id: "network", label: "Fieldbus switch", role: "Plant SCADA telemetry uplink", dx: -52, dy: 54, opacity: 0.9 },
      {
        id: "sensor",
        label: "Signal tap",
        role: "Read-only drift monitor",
        dx: -8,
        dy: -56,
        opacity: 1,
        isFaultTarget: true,
      },
    ],
  },
  {
    id: "heat-exchanger",
    plate: "PLATE 03 · HEAT DUTY",
    machine: "HEAT EXCHANGER",
    title: "Heat exchanger",
    subtitle: "Tube-side fouling and flow imbalance uncovered inside the shell",
    svgPath: "/brand/v2/machines/exploded/heat-exchanger.svg",
    fallbackImg: "/brand/v2/machines/heat-exchanger-light.svg",
    faultTag: "Illustrative",
    faultTitle: "Heat exchanger",
    faultDetail:
      "Connects valve-manifold positions, flow rates and temperature deltas across tubes to spot fouling and heat loss before energy waste compounds.",
    // sensor center ~ (410, 239) + (38, -94) = (448, 145)
    calloutAnchor: { x: 448, y: 148 },
    calloutBox: { x: 560, y: 42, align: "left" },
    layers: [
      { id: "base", label: "Skid base", role: "Anchored floor frame", dx: 0, dy: 30, opacity: 0.72 },
      { id: "structure", label: "Saddle supports", role: "Steel mounting brackets", dx: 0, dy: 12, opacity: 0.34 },
      { id: "shell-side", label: "Shell bundle", role: "Outer containment and baffles", dx: -84, dy: -46, opacity: 0.68 },
      { id: "tube-side", label: "Tube sheet", role: "Inner pass tubes and end cap", dx: 82, dy: 46, opacity: 0.94 },
      { id: "manifold", label: "Header manifold", role: "Inlet and outlet nozzle routing", dx: 10, dy: -70, opacity: 0.85 },
      { id: "controls", label: "Bypass valve", role: "Differential flow trim", dx: -68, dy: 40, opacity: 0.9 },
      {
        id: "sensor",
        label: "Delta-T probe",
        role: "Differential thermal check",
        dx: 38,
        dy: -94,
        opacity: 1,
        isFaultTarget: true,
      },
    ],
  },
];
