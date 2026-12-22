import { landingContent } from "./landing";

/** V2 editorial homepage copy (22 Dec 2026 design system). */
export const v2HomeContent = {
  hero: {
    headline: "Find and test better ways to run your plant.",
    valueProposition:
      "AI for plant operations. Stamped builds one world model from your plant's own records, recommends improvements and tests them before the line changes.",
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
      copy: "Finds tighter operating settings and recipes for each machine, and tests new materials or parts on the world model before they reach the live line.",
      href: "/solutions/process",
    },
    {
      id: "quality",
      code: "P02",
      title: "Quality",
      copy: "Watches every batch as it runs, catches process drift while readings still sit inside alarm limits, and tells the shift what to adjust before scrap is made.",
      href: "/solutions/quality",
    },
    {
      id: "planning",
      code: "P03",
      title: "Planning",
      copy: "Simulates new orders, line changes and capacity shifts on the world model so teams can check how a schedule or product mix affects the plant before committing.",
      href: "/solutions/planning",
    },
    {
      id: "maintenance",
      code: "P04",
      title: "Maintenance",
      copy: "Spots early machine wear and abnormal load signatures in existing operating data so maintenance happens on schedule before an unplanned breakdown.",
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
      "Every recommendation is tested against your plant's physics and operating constraints on the world model before it ever reaches the floor.",
    beethovenSvg: "/brand/v2/v2-01-beethoven-16band-dark.svg",
    lines: [
      {
        id: "approval",
        text: "Your team approves each change, and the ones that prove themselves keep running inside your limits.",
      },
      {
        id: "records",
        text: "Every finding shows the plant records behind it, works alongside the systems you already run, and leaves critical safety and quality holds with your team.",
      },
    ],
    sampleCheck:
      "Furnace 2 heat-up may start 45 minutes later on the next charge. Modelled load stays inside the temperature envelope your team approved last month.",
  },
  industries: {
    index: "07 / SECTORS",
    title: "Built for continuous and discrete manufacturing plants.",
    framing:
      "Works across forging, heat treatment, metals, automotive components, chemicals and other process-heavy plants where small shifts in settings drive scrap, downtime and energy use.",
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
    title: "Start with the line that costs you the most.",
    body: "Book a site survey to walk one line with our team and see what your own plant records show.",
    cta: { label: "Book a site survey", href: "/contact" },
  },
  faq: landingContent.faq,
} as const;

