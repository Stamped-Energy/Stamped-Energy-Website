import { landingContent } from "./landing";

/** V2 editorial homepage copy (23 Dec 2026 scroll-driven rebuild). */
export const v2HomeContent = {
  hero: {
    headline: "Find and test better ways to run your plant.",
    valueProposition:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes.",
    primaryCta: { label: "Book a site survey", href: "/contact" },
    secondaryCta: { label: "See how it works", href: "/platform" },
    poster: "/brand/v2/hero-film-poster.jpg",
    video: "/brand/v2/hero-film-1080.webm",
    videoSmall: "/brand/v2/hero-film-540.webm",
  },
  thesis: {
    index: "THE GAP",
    title: "Your plant already keeps the records. Turn them into a working model.",
    body:
      "Process, quality, planning and maintenance each keep their own logs. Energy shows up in every one. When one area chases a local win without the full picture, scrap, downtime and power loss land somewhere else.",
    link: { label: "Our plant-floor story", href: "/about" },
  },
  worldModel: {
    index: "WORLD MODEL",
    title: "One world model of your plant.",
    intro:
      "Stamped reads the records your plant already keeps, builds a physics-grounded model of how it runs, and tests every recommendation inside limits your team sets beforehand.",
    steps: [
      {
        id: "sense",
        num: "01",
        label: "Sense",
        title: "Read what you already log.",
        body: "SCADA exports, load cards, lab sheets and energy meters feed one timeline.",
      },
      {
        id: "model",
        num: "02",
        label: "Model",
        title: "Calibrate the whole plant.",
        body: "A world model ties machines, recipes and shifts together so cross-department tradeoffs stay visible.",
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
        body: "Constraint, modelled, verified and fault states stay human-readable. Every decision carries the plant records behind it.",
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
      copy: "Finds the setting each machine runs best at, and tries it on the model before it reaches the line.",
      href: "/solutions#process",
    },
    {
      id: "quality",
      code: "P02",
      title: "Quality",
      copy: "Catches a batch drifting while the readings still look normal, and says what to adjust before it is scrap.",
      href: "/solutions#quality",
    },
    {
      id: "planning",
      code: "P03",
      title: "Planning",
      copy: "Rebuilds the order of work when a machine stops or a rush order lands, and shows what each option costs.",
      href: "/solutions#planning",
    },
    {
      id: "maintenance",
      code: "P04",
      title: "Maintenance",
      copy: "Notices a machine wearing from the signals it already gives, and finds the cheapest hour to fix it.",
      href: "/solutions#maintenance",
    },
  ],
  anatomy: {
    index: "ANATOMY",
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
      "Changes that prove themselves keep running inside your limits. Safety and quality holds stay with your team.",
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
      "Example: hold heater H1 cooler whenever the press stops. On the model, the next lot stays inside the temperature band your team already approved.",
  },
  fieldNotes: {
    index: "FIELD NOTES",
    title: "In the news and on the floor",
    press: {
      date: "2 December 2026",
      title: "IIT Roorkee duo is using AI to cut factory waste, power bills and production losses",
      outlet: "India Today",
      href: "https://www.indiatoday.in/education-today/news/story/iit-roorkees-stamped-wants-to-help-factories-reduce-scrap-and-electricity-bills-using-ai-3052243-2026-12-02",
    },
  },
  /** Approved figures. The wording and the source line travel together. `target` marks a figure we aim for and have not measured. */
  figures: {
    source: "Seen across plants using Stamped.",
    targetSource: "Our target for the planning agent.",
    items: [
      { value: "40%", label: "less scrap", note: "Drifting lots are caught while they can still be saved.", machine: "cmm" },
      { value: "30%", label: "less downtime", note: "Wear is seen early and fixed at a planned stop.", machine: "forging-press" },
      { value: "15%", label: "better process efficiency", note: "Each machine runs nearer its own best setting.", machine: "induction-heater" },
      { value: "10%", label: "lower energy costs", note: "Less heat is held for parts that are still waiting.", machine: "bogie-furnace" },
      { value: "20%", label: "more orders on time", note: "Our target. The plan is rebuilt the moment the shift changes.", machine: "dispatch", target: true },
    ],
  },
  closing: {
    title: "Start with the line that costs you the most.",
    body: "We walk it with you and show you what your own records say.",
    cta: { label: "Book a site survey", href: "/contact" },
  },
  faq: landingContent.faq,
} as const;
