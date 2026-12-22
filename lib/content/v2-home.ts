import { landingContent } from "./landing";

/** V2 editorial homepage copy (22 Dec 2026 design system). */
export const v2HomeContent = {
  hero: {
    headline: "Find and test better ways to run your plant",
    valueProposition:
      "AI for plant operations. Stamped recommends improvements and tests them on your plant's physics before the line changes.",
    scrollLabel: "Scroll to explore",
    primaryCta: { label: "Book a site survey", href: "/contact" },
    secondaryCta: { label: "See how it works", href: "/platform" },
    poster: "/brand/v2/hero-reheat-billet.jpg",
  },
  thesis: {
    index: "02 / THE GAP",
    title: "Optimising one department in isolation still costs the rest of the plant.",
    body:
      "Process, quality, planning and maintenance each keep their own reports. Energy shows up in every one. When one area chases a local win without the full picture, scrap, downtime and power loss land somewhere else.",
    link: { label: "Our plant-floor story", href: "/about" },
  },
  worldModel: {
    index: "03 / WORLD MODEL",
    title: "One world model of the whole plant. Four specialised agents on every shift.",
    intro:
      "Stamped reads the records your plant already keeps, builds a physics-grounded model of how it runs, and tests every recommendation inside limits your team sets beforehand.",
    steps: [
      {
        id: "sense",
        num: "01",
        label: "Sense",
        title: "Read what you already log.",
        body: "SCADA exports, load cards, lab sheets and energy meters feed one timeline. No new hardware to get started.",
      },
      {
        id: "model",
        num: "02",
        label: "Model",
        title: "Calibrate the whole plant.",
        body: "A live world model ties machines, recipes and shifts together so cross-department tradeoffs stay visible.",
      },
      {
        id: "simulate",
        num: "03",
        label: "Simulate",
        title: "Test before the line moves.",
        body: "Every proposed change runs against the model and your safety limits. Fault paths surface before they reach the floor.",
      },
      {
        id: "verify",
        num: "04",
        label: "Verify",
        title: "Your team approves inside limits.",
        body: "Constraint, modelled, verified and fault states stay human-readable. Nothing runs without a named owner.",
      },
    ],
    signalSvg: "/brand/v2/v2-04-signal-path-world-model.svg",
    platformCta: { label: "Explore the platform", href: "/platform" },
  },
  improvementAreas: [
    {
      id: "process",
      code: "P01",
      title: "Process",
      copy: "Heat, load and recipe drift traced across shifts. Energy counted in every action.",
      href: "/solutions/process",
    },
    {
      id: "quality",
      code: "P02",
      title: "Quality",
      copy: "Scrap risk spotted while lots can still be saved, not after heat treatment.",
      href: "/solutions/quality",
    },
    {
      id: "planning",
      code: "P03",
      title: "Planning",
      copy: "Bottlenecks, re-plans and handovers ranked by what they cost the plant today.",
      href: "/solutions/planning",
    },
    {
      id: "maintenance",
      code: "P04",
      title: "Maintenance",
      copy: "Wear and drift flagged from baselines your plant already trusts.",
      href: "/solutions/maintenance",
    },
  ],
  anatomy: {
    index: "05 / ANATOMY",
    title: "Built for the machines your plant already runs",
    body:
      "Equipment models tune to your lines. Sensor callouts highlight where Stamped watches thermal drift, signal continuity and energy per tonne.",
    plates: [
      {
        id: "rotary-kiln",
        plate: "PLATE 01 · THERMAL PROCESSING",
        machine: "ROTARY KILN",
        title: "Rotary kiln",
        caption: "Heat profile and energy per tonne",
        callout: "Zone thermal drift check",
        src: "/brand/v2/machines/rotary-kiln-light.svg",
      },
      {
        id: "control-cabinet",
        plate: "PLATE 02 · SIGNAL CONTINUITY",
        machine: "CONTROL CABINET",
        title: "Control cabinet",
        caption: "PLC signal continuity and uptime flags",
        callout: "Baseline fault attribution",
        src: "/brand/v2/machines/control-cabinet-light.svg",
      },
      {
        id: "heat-exchanger",
        plate: "PLATE 03 · HEAT DUTY",
        machine: "HEAT EXCHANGER",
        title: "Heat exchanger",
        caption: "Duty imbalance and fouling watch",
        callout: "Thermal duty check",
        src: "/brand/v2/machines/heat-exchanger-light.svg",
      },
      {
        id: "cooling-tower",
        plate: "PLATE 04 · UTILITY LOAD",
        machine: "COOLING TOWER",
        title: "Cooling tower",
        caption: "Utility load tied to process demand",
        callout: "Load profile watch",
        src: "/brand/v2/machines/cooling-tower-light.svg",
      },
    ],
  },
  verification: {
    index: "VERIFICATION & LIMITS",
    title: "The AI proposes. Your plant's own physics decides.",
    body:
      "Stamped writes a check for every recommendation. Your plant head sets the limits. Supervisors approve, reject or comment with the full record in view.",
    beethovenSvg: "/brand/v2/v2-01-beethoven-16band-dark.svg",
    keyNumbers: [
      { id: "hardware", title: "0 hardware retrofits", detail: "to start from records you already keep." },
      { id: "functions", title: "4 plant functions linked", detail: "process, quality, planning and maintenance on one timeline." },
      { id: "baseline", title: "Every change checked against plant baseline", detail: "before it is offered to your team." },
      { id: "limits", title: "Works inside limits set beforehand.", detail: "Human approval on every run recommendation." },
    ],
    sampleCheck:
      "Furnace 2 heat-up may start 45 minutes later on the next charge. Modelled load stays inside the temperature envelope your team approved last month.",
  },
  industries: {
    index: "07 / SECTORS",
    title: "Five sectors we build for today",
    rows: [
      {
        id: "automotive",
        label: "Auto components & forging",
        href: "/industries/automotive",
        image: "/industries/forging.jpg",
        focus: "PRIMARY FOCUS",
      },
      { id: "steel", label: "Steel", href: "/industries/steel", image: "/industries/steel.png" },
      { id: "cement", label: "Cement", href: "/industries/cement", image: "/industries/cement.png" },
      { id: "pharma", label: "Pharma", href: "/industries/pharma", image: "/industries/pharma.png" },
      { id: "chemical", label: "Chemicals", href: "/industries/chemical", image: "/industries/chemical.png" },
    ],
    hub: { label: "All industries", href: "/industries" },
  },
  fieldNotes: {
    index: "08 / FIELD NOTES",
    title: "Notes from the plant floor",
    press: {
      date: "02 DEC 2026",
      title: "India Today on Stamped's plant-floor approach",
      href: "https://www.indiatoday.in/technology/news/story/stamped-energy-ai-manufacturing-india-2825565-2025-12-02",
    },
  },
  closing: {
    title: "See Stamped on your own plant data.",
    body: "Start with a site survey. We show where efficiency leaks before your team changes the line.",
    cta: { label: "Book a walkthrough", href: "/contact" },
  },
  faq: landingContent.faq,
} as const;

export type V2KeyNumber = (typeof v2HomeContent.verification.keyNumbers)[number];