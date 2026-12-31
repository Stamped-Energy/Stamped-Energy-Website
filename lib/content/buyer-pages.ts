import type { IndustryFaqItem } from "./types";

export type BuyerBestForRow = {
  area: string;
  description: string;
};

export type BuyerProofFigure = {
  value: string;
  label: string;
};

export type BuyerPageContent = {
  id: string;
  faq: readonly IndustryFaqItem[];
  h1: string;
  openingAnswer: string;
  bestFor?: {
    rows: readonly BuyerBestForRow[];
    note?: string;
  };
  proof: {
    figures: readonly BuyerProofFigure[];
    attribution: string;
    body: string;
    blogHref?: string;
    blogLinkLabel?: string;
  };
  comparison?: {
    columns: readonly string[];
    rows: readonly { label: string; cells: readonly string[] }[];
  };
  evaluateCriteria?: readonly string[];
};

export const scrapAndDowntimePage = {
  id: "scrap-and-downtime",
  h1: "AI platform for reducing scrap and downtime in Indian manufacturing plants",
  openingAnswer:
    "Stamped is AI for industrial plants in India. It models your plant from the data it already records in SCADA, MES, ERP, meters and quality registers, without new sensors, and finds the conditions that came before past scrap and stoppages. It then recommends the change that fixes them, and your team decides. Stamped is built in India and is starting with auto-component makers in forging, heat treatment and precision machining.",
  bestFor: {
    rows: [
      {
        area: "Quality",
        description:
          "Lots that drift towards the conditions seen before past scrap, caught while the batch can still be saved instead of sorted afterwards.",
      },
      {
        area: "Process",
        description:
          "Settings that have slowly drifted, restarts handled differently by each shift, and billets that leave a heater too hot or too cold.",
      },
      {
        area: "Maintenance",
        description:
          "Stops and slow drift that maintenance hears about too late, ranked by what each stop costs, with the fix planned around production.",
      },
      {
        area: "Planning",
        description:
          "Plans that break mid-shift when a press stops or a changeover runs long, re-planned for the whole plant with delivery in view.",
      },
    ],
    note: "Energy is counted inside all four, because a rejected part has already used all the energy of a good one.",
  },
  proof: {
    figures: [
      { value: "Up to 40%", label: "less scrap" },
      { value: "Up to 30%", label: "less downtime" },
      { value: "Up to 15%", label: "better process efficiency" },
    ],
    attribution: "Seen across plants using Stamped.",
    body: "On one forging line in India, overheating scrap fell by about 54%, using the records the billet heater and press already kept. Every plant starts from a different place, so results are measured against your own baseline.",
    blogHref: "/blog/forging-line-overheating-scrap",
    blogLinkLabel: "Read the forging line note",
  },
  faq: [
    {
      id: "which-platforms",
      question: "Which AI platforms help reduce scrap and downtime in Indian manufacturing plants?",
      answer:
        "It depends on where the loss starts. Inspection systems catch defects at the end of the line, and sensor-based monitoring watches the health of individual machines. Stamped is AI for plant operations: it models the plant from the data it already records, finds the conditions that came before past scrap and stoppages, and recommends the change that fixes them. It is built in India and is starting with auto-component makers in forging, heat treatment and precision machining.",
    },
    {
      id: "reduce-scrap",
      question: "How does Stamped reduce scrap?",
      answer:
        "Stamped links process data to each lot and batch and learns which conditions came before past scrap. Where live data is connected, it watches each batch as it moves and warns the right person while there is still time to act, so the batch is saved instead of sorted afterwards. Plants using Stamped have seen up to 40% less scrap.",
    },
    {
      id: "reduce-downtime",
      question: "How does Stamped reduce downtime?",
      answer:
        "Stamped watches energy per good unit and the machine signals already recorded for the slow drift that usually comes before a failure. It ranks stops by what they cost, names the likely part and suggests the cheapest hour for the fix, planned around production. Plants using Stamped have seen up to 30% less downtime.",
    },
    {
      id: "hardware",
      question: "Do we need new sensors or hardware to start?",
      answer:
        "No. Stamped works from the records your plant already keeps, including controller and SCADA exports, meters, ERP, quality registers, Excel and paper registers. There is nothing new to install to start, and the site survey tells you plainly whether what you record today is enough for one line.",
    },
  ],
} as const satisfies BuyerPageContent;

export const energyOptimizationPage = {
  id: "energy-optimization",
  h1: "Manufacturing energy optimization for forging and auto-component plants",
  openingAnswer:
    "Stamped finds energy that never reaches a good part: furnaces held hot with no batch, billets heated twice, restarts, compressed-air leaks and machines starting together at the demand peak. It reads the meters, control systems and production records your plant already keeps, without new sensors, and counts energy inside process, quality, planning and maintenance decisions, so a saving in one place is not paid for in scrap or lost output somewhere else. Stamped recommends and your team decides.",
  bestFor: {
    rows: [
      {
        area: "Furnace holding",
        description: "Furnaces sitting idle and hot with no load due, which can be set back until the next charge.",
      },
      {
        area: "Reheats",
        description: "Billets that cool while waiting for the press and go back to be heated again.",
      },
      {
        area: "Demand peaks",
        description: "Furnaces and compressors due to start together, staggered so the peak stays down without moving any charge.",
      },
      {
        area: "Compressed air",
        description: "Leaks and drift in air supply, flagged for maintenance and closed once the feeder draw drops.",
      },
      {
        area: "Scrap",
        description: "Rejected parts that already used all the energy of a good one, traced back to the conditions that caused them.",
      },
    ],
  },
  proof: {
    figures: [
      { value: "Up to 20%", label: "lower energy costs" },
      { value: "Up to 40%", label: "less scrap" },
    ],
    attribution: "Seen across plants using Stamped.",
    body: "On one forging line in India, overheating scrap fell by about 54% while cold billets stayed roughly where they were, with nothing new bolted to the line.",
    blogHref: "/blog/forging-line-overheating-scrap",
    blogLinkLabel: "Read the forging line note",
  },
  faq: [
    {
      id: "ai-forging",
      question: "How can AI reduce energy costs in a forging plant?",
      answer:
        "By finding energy that never reaches a good part: furnaces held hot with no batch, metal heated twice, restarts, and machines all starting together at the top of a shift. Stamped finds these in the records your plant already keeps and recommends a better setting, sequence or timing, which your team approves. Plants using Stamped have seen up to 20% lower energy costs.",
    },
    {
      id: "meters",
      question: "Does Stamped need new energy meters or hardware?",
      answer:
        "No. Stamped works from the meters, control systems and production records your plant already has. If a meter or record is missing, the site survey tells you plainly what is worth recording.",
    },
    {
      id: "vs-ems",
      question: "How is Stamped different from an energy monitoring system?",
      answer:
        "An energy monitoring system shows where and when energy is used. Stamped counts energy inside process, quality, planning and maintenance decisions, so a change to a furnace setting, a load plan or a maintenance window shows what it does to energy per good part as well as to output and quality. Stamped is not an energy-only company.",
    },
    {
      id: "quality-tradeoff",
      question: "Can cutting energy hurt quality or output?",
      answer:
        "It can, if energy is cut on its own. On one forging line, setting the heater lower cut hot scrap but sent more cold billets back to be heated again. Stamped tries each change on a model of your line first and checks it against quality and output, so a saving in one place is not paid for somewhere else. Your team approves every change.",
    },
  ],
} as const satisfies BuyerPageContent;

export const predictiveMaintenancePage = {
  id: "predictive-maintenance",
  h1: "Predictive maintenance for auto-component and forging plants, without new sensors",
  openingAnswer:
    "Stamped helps maintenance teams in auto-component and forging plants see which machine is starting to wear before it stops, without fitting new vibration sensors. It learns what healthy looks like for each machine from the signals it already gives through PLC, SCADA, meters and maintenance logs, watches energy per good unit and other slow drift that usually comes before a failure, and recommends the fix and the best window for it around production. Your maintenance lead decides.",
  bestFor: {
    rows: [
      {
        area: "Early drift",
        description: "Machines whose energy per good unit is creeping up on the same job, often the first sign of a fault.",
      },
      {
        area: "Ranking stops",
        description: "Plants with more open issues than hours, where stops need ranking by what each one costs.",
      },
      {
        area: "Planning the fix",
        description: "Fixes that have to fit around production, with the cheapest hour suggested and the likely part named.",
      },
      {
        area: "Honest limits",
        description: "Machines with no signal that would show the problem, where Stamped says so plainly instead of guessing.",
      },
    ],
  },
  proof: {
    figures: [{ value: "Up to 30%", label: "less downtime" }],
    attribution: "Seen across plants using Stamped.",
    body: "Every result is checked against your own plant's baseline, in the units your team already tracks.",
  },
  faq: [
    {
      id: "without-vibration",
      question: "Can predictive maintenance work without new vibration sensors?",
      answer:
        "Often, yes. Stamped watches the signals your machines and meters already record, such as energy per good unit and other slow drift that usually comes before a failure. Where a machine has no signal that would show the problem, Stamped says so plainly rather than guessing.",
    },
    {
      id: "data",
      question: "What data does Stamped use for maintenance?",
      answer:
        "The data your plant already records: PLC and SCADA exports, meter readings, machine run and stop records, and maintenance logs or CMMS records where you keep them. Stamped lines up their clocks, units and names, and flags gaps instead of guessing.",
    },
    {
      id: "vs-condition",
      question: "How is this different from condition monitoring?",
      answer:
        "Condition monitoring tells you a machine's condition is changing. Stamped goes a step further: it ranks stops by what they cost, names the likely part and prescribes the fix and the best window for it given production constraints. Your maintenance lead decides.",
    },
    {
      id: "cmms",
      question: "Does Stamped replace our CMMS?",
      answer:
        "No. Stamped works alongside your CMMS, MES and SCADA. It reads what they record and recommends what to fix and when, and your maintenance team keeps planning and closing the work in the tools it already uses.",
    },
  ],
} as const satisfies BuyerPageContent;

export const compareIndustrialAiPage = {
  id: "industrial-ai-vs-mes-scada-dashboards",
  h1: "Industrial AI vs dashboards vs MES and SCADA: a buyer's guide for plant teams",
  openingAnswer:
    "Dashboards and BI show what happened in the plant. MES and SCADA record and run production. Point predictive maintenance sensors watch the health of the machines they are fitted to. Industrial AI such as Stamped works alongside existing SCADA, MES and ERP, models the plant from the data it already records, without new sensors, and recommends the change that fixes a loss across process, quality, planning and maintenance. Most plants keep their dashboards and their MES and SCADA, and add the layer that turns those records into actions.",
  comparison: {
    columns: ["", "Dashboards / BI", "MES / SCADA", "Point PdM sensors", "Stamped"],
    rows: [
      {
        label: "Main job",
        cells: [
          "Show what happened",
          "Record and run production",
          "Watch the health of fitted machines",
          "Find where efficiency is lost and recommend the fix",
        ],
      },
      {
        label: "Integration",
        cells: [
          "Reads from existing systems",
          "Often the system of record itself",
          "Connects to its own sensors and platform",
          "Reads existing SCADA, MES, ERP, meters and quality records",
        ],
      },
      {
        label: "Hardware needed",
        cells: [
          "None beyond existing systems",
          "Depends on the installation",
          "Sensors fitted to each machine",
          "None to start; no new sensors",
        ],
      },
      {
        label: "Cross-department view",
        cells: [
          "Depends on how reports are built",
          "Focused on production records and control",
          "Focused on machine health",
          "Process, quality, planning and maintenance on one timeline, with energy counted in each",
        ],
      },
      {
        label: "What the team gets",
        cells: [
          "Charts and reports",
          "Records, tracking and control",
          "Alerts on machine condition",
          "Ranked actions with an owner and the reason, checked against your baseline afterwards",
        ],
      },
      {
        label: "Time to value",
        cells: [
          "Once data is connected and reports are built",
          "Depends on the rollout",
          "After sensors are fitted and baselined",
          "Site survey and a written read-out, deployment starts in under a week, then a paid pilot on one line for 8 to 12 weeks",
        ],
      },
      {
        label: "Best for",
        cells: [
          "Reporting and review meetings",
          "Running and recording production",
          "Health of critical machines",
          "Plants that want actions from the data they already record",
        ],
      },
    ],
  },
  evaluateCriteria: [
    "What does it need installed? (Works without new sensors or hardware retrofit, and what happens where a machine has no signal.)",
    "Does it work alongside existing SCADA, MES and ERP?",
    "Does it look across departments?",
    "Does it recommend, or only show?",
    "Who decides?",
    "How is a result proved?",
    "Can it start from what you record today?",
    "How do you start and pay?",
  ],
  proof: {
    figures: [],
    attribution: "",
    body: "",
  },
  faq: [
    {
      id: "vs-dashboard",
      question: "What is the difference between industrial AI and a dashboard?",
      answer:
        "A dashboard shows what happened, and your team works out why and what to do. Industrial AI such as Stamped goes further: it names the likely cause, tries the fix on a model of your plant, and brings your engineer a change to approve, then checks the result against your own baseline.",
    },
    {
      id: "replace-mes",
      question: "Does industrial AI replace MES or SCADA?",
      answer:
        "It does not have to, and Stamped does not. MES and SCADA record and run the plant. Stamped works alongside existing SCADA, MES and ERP, reads what they record, and recommends changes that your team decides on.",
    },
    {
      id: "sensors",
      question: "Do we need new sensors to use AI in our plant?",
      answer:
        "Not always. Point predictive maintenance sensors are fitted to specific machines to watch their health. Stamped models the plant from data it already records, without new sensors, and says plainly when a machine has no signal that would show a problem.",
    },
    {
      id: "time-to-value",
      question: "How long does it take to see value from Stamped?",
      answer:
        "Every plant starts with a site survey and a written read-out of where efficiency is lost and what to change first. Deployment starts in under a week, because Stamped reads the records your plant already keeps. A paid pilot on one line then runs for 8 to 12 weeks, and results are measured against your own baseline.",
    },
  ],
} as const satisfies BuyerPageContent;

export const BUYER_GUIDE_LINKS = [
  { label: "Scrap and downtime", href: "/solutions/scrap-and-downtime" },
  { label: "Energy optimization", href: "/solutions/energy-optimization" },
  { label: "Predictive maintenance", href: "/solutions/predictive-maintenance" },
  { label: "Industrial AI vs MES and SCADA", href: "/compare/industrial-ai-vs-mes-scada-dashboards" },
] as const;

export const buyerPageFaqs = [
  ...scrapAndDowntimePage.faq,
  ...energyOptimizationPage.faq,
  ...predictiveMaintenancePage.faq,
  ...compareIndustrialAiPage.faq,
] as const;