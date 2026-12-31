import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

export const plasticsIndustryPage: IndustryPageData = {
  slug: "plastics",
  path: "/industries/plastics",
  breadcrumbLabel: "Plastics and injection moulding",
  seo: {
    absoluteTitle: "Industrial AI for plastics and injection molding plants | Stamped",
    description:
      "AI for injection molding plant operations: less scrap from short shots, sink and flash across presses, moulds, dryers and chillers, from existing press records.",
    keywords: [
      "injection molding AI",
      "plastics molding plant software",
      "injection molding scrap reduction",
    ],
  },
  hero: {
    title: "Every press, mould and dryer run as one plant.",
    lead:
      "Stamped finds what could run better across your presses, moulds, dryers and chillers, so short shots, sink and flash are caught before a lot is boxed. Our first plants were auto component makers, and a moulding plant starts with a site survey and a written read-out from its own press and quality records.",
    imageSrc: "/industries/plant/plastics/mould-cavities.jpg",
    imageAlt: "Close-up of a steel injection mold with machined cavities",
  },
  loss: {
    heading: "Where short shots, sink, flash and press hours are lost",
    intro:
      "A defect rarely starts at the press that moulds it. Damp resin, a drifting cushion or a warm mould shows up shot by shot before inspection finds it.",
    stringUnit: "shot",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Resin drying and handling (dew point drifts, regrind ratio climbs)",
          "Press and mould, shot by shot (cushion drifts, short shots begin)",
          "Mould temperature control and chillers (mould runs warm, sink and warpage)",
          "Tool changes and mould moves (mould waits for a press, lot held)",
        ],
      },
      {
        label: "Caught at the dryer",
        stages: [
          "Resin drying and handling (dew point and regrind ratio held)",
          "Press and mould, shot by shot (drift flagged, correction recommended)",
          "Mould temperature control and chillers (mould held in its window)",
          "Tool changes and mould moves (mould ready, lot boxed on time)",
        ],
      },
    ],
    stages: [
      {
        id: "drying",
        title: "Resin drying and material handling",
        visualSrc: "/brand/v2/plant/agents/air-compressor-ink.webp",
        visualAlt: "Isometric drawing of a drying and air handling skid",
        variables: "Dryer dew point, Drying temperature, Residence time, Regrind ratio, Material lot",
        chips: ["Dew point", "Residence time", "Regrind ratio", "Material lot"],
        summary:
          "Damp hygroscopic resin and shifting regrind ratios cause splay, brittleness and short shots.",
        captureShort:
          "Links dryer dew point, residence time and regrind ratio to the defects that follow.",
        whatGoesWrong:
          "Nylon, PET, PC and other hygroscopic resins leave the dryer too wet when the dew point drifts or residence time is cut short. A higher regrind ratio changes melt flow from one lot to the next, and splay, brittleness or short shots appear downstream.",
        howWeCapture:
          "Stamped links dryer dew point, drying temperature, residence time and regrind ratio with the shot data and defects that follow, and recommends tested dryer and blending settings inside the material supplier's drying window.",
      },
      {
        id: "press",
        title: "The press and mould, shot by shot",
        visualSrc: "/brand/v2/plant/agents/injection-moulding-ink.webp",
        visualAlt: "Isometric drawing of an injection moulding machine with hopper, barrel, clamp unit and mould",
        variables: "Melt and mould temp, Injection speed and pressure, Switchover, Hold pressure and time, Cushion, Cycle time",
        chips: ["Melt temp", "Switchover", "Cushion", "Cycle time"],
        summary:
          "Small shot-to-shot drift in cushion, switchover or melt temperature turns into short shots, flash or sink.",
        captureShort:
          "Watches every shot against the process window and flags drift before bad parts pile up.",
        whatGoesWrong:
          "Barrel heater drift, a worn check ring or a change in material lot moves cushion, switchover or peak injection pressure from shot to shot. The process window narrows, and short shots, flash, sink or warpage build up before the next inspection.",
        howWeCapture:
          "Stamped reads shot-by-shot data from each press, compares every shot with the process window of past good runs on the world model, and recommends a correction an operator can apply before a lot is boxed.",
      },
      {
        id: "cooling",
        title: "Mould temperature control and chillers",
        visualSrc: "/brand/v2/plant/platform/pump-skid-ink.webp",
        visualAlt: "Isometric drawing of a pumped cooling and temperature control circuit",
        variables: "Mould temperature controller supply and return, Cooling-water flow, Chiller supply temp, Cooling time",
        chips: ["Mould temp", "Water flow", "Chiller supply", "Cooling time"],
        summary:
          "Scaled cooling channels and warm chiller water stretch cooling time and cause sink and warpage.",
        captureShort:
          "Links mould temperature and cooling flow to cycle time, sink and warpage.",
        whatGoesWrong:
          "Scaled cooling channels, low water flow or a chiller supply that warms on a hot afternoon let the mould run outside its window. Cooling time stretches, and sink, warpage or dimensional drift follow.",
        howWeCapture:
          "Stamped models mould temperature and cooling-water flow alongside chiller load, flags circuits drifting out of their window, and recommends tested controller settings and cleaning in planned stops.",
      },
      {
        id: "tool-changes",
        title: "Tool changes and moulds moving between presses",
        visualSrc: "/brand/v2/plant/agents/conveyor-ink.webp",
        visualAlt: "Isometric drawing of a conveyor line moving parts between stations",
        variables: "Mould location, Tool-change time, First-shot approval, Press availability, Order due dates",
        chips: ["Mould location", "Change time", "Press free", "Due dates"],
        summary:
          "A mould waiting for a free press, or a long tool change, holds orders and leaves presses idle.",
        captureShort:
          "Plans mould changes across presses with mould availability, shot counts and due dates.",
        whatGoesWrong:
          "Moulds move between presses, and a mould that is not ready, or a press tied up on a long run, leaves the next order waiting. Long tool changes and slow first-shot approval add idle press hours and put delivery dates at risk.",
        howWeCapture:
          "Stamped tracks each mould as an asset across presses, with its shot count, condition and location, and tests change sequences against press availability and due dates so the next mould is ready when its press is free.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Press shots", "Quality checks", "Dryer & chiller", "Mould records", "MES orders", "Hot runner"],
    eventTime: "11:40",
    modelStates: [
      { label: "Shot stability", value: "Cushion drifting", fillPct: 0.8, alert: true },
      { label: "Quality margin", value: "Short shots rising", fillPct: 0.73, alert: true },
      { label: "Cooling", value: "Mould running warm", fillPct: 0.66 },
      { label: "Mould plan", value: "Mould M-14 waiting", isNumeric: true, fillPct: 0.47 },
    ],
    rows: [
      {
        record: "Press data over Euromap 77 or 83 (OPC UA), or Euromap 63 on older presses",
        shortRecord: "Press shots",
        clockStamp: "11:40:07",
        reading: "Cushion drifting shot by shot",
        signalReadout: "Cushion, cycle, switchover",
        laneMotif: "trace",
        laneTag: "Cushion drift",
        tellsModel: "Cycle time, cushion, switchover point, injection and hold pressure, melt and mould temperatures, shot count per mould",
      },
      {
        record: "Quality inspection and defect records",
        shortRecord: "Quality checks",
        clockStamp: "Lot 214",
        reading: "Short shots found in lot 214",
        signalReadout: "Short shots, sink, flash",
        laneMotif: "samples",
        laneTag: "Short shots",
        tellsModel: "Short shots, flash, sink and warpage by cavity and lot, dimensional checks, scrap and rejections by press and mould",
      },
      {
        record: "Dryer, chiller and mould temperature controller logs",
        shortRecord: "Dryers & chillers",
        clockStamp: "11:30 to 12:00",
        reading: "Chiller supply warming",
        signalReadout: "Dew point, mould temp",
        laneMotif: "energy",
        laneTag: "Warm supply",
        tellsModel: "Dryer dew point and temperature, mould temperature controller supply and return, chiller supply temperature, power draw of presses and auxiliaries",
      },
      {
        record: "Mould records and tool-change logs",
        shortRecord: "Mould records",
        clockStamp: "11:52",
        reading: "Press 6 stopped for a mould change",
        signalReadout: "Mould moves, shot counts",
        laneMotif: "runs",
        laneLabels: ["Mould 11", "Mould 12", "Mould 13", "Change", "Mould 14", "Mould 15"],
        tellsModel: "Which mould is on which press, tool-change times, shot counts since the last mould service, screw, barrel and heater band maintenance",
      },
      {
        record: "MES or ERP orders and production plan",
        shortRecord: "MES orders",
        clockStamp: "Order 3314",
        reading: "Order 3314 waits for its mould",
        signalReadout: "Orders, presses, due dates",
        laneMotif: "orders",
        laneLabels: ["3311", "3312", "3314", "3315"],
        tellsModel: "Open orders, press assignments, material lots, downstream assembly demand and customer due dates",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro: "Barrel heaters, chillers, dryers and idle presses are counted inside every recommendation alongside scrap, cycle time and delivery.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps every shot inside the process window and cuts energy lost to long cycles and idle heaters.",
        shortAction: "Tests hold and switchover settings that hold quality on a shorter cycle.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, hold pressure and cooling",
            headerRight: "Cycle time contours",
            xLabel: "Hold pressure",
            yLabel: "Cooling time (s)",
            xTicks: ["Low", "Mid", "High", "Max"],
            yTicks: ["24", "18", "12"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "Cycle time",
            contourLevelLabels: { 490: "26 s", 500: "28 s", 510: "30 s", 530: "34 s" },
            annotation: "Chosen setting, shortest cycle inside the process window",
          },
        },
        bullets: [
          "Compares shot-by-shot cushion, switchover, hold and melt temperature with past good runs and recommends tested settings inside the process window.",
          "Finds cooling times and barrel heater settings that hold part quality with a shorter cycle and less energy.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Catches short shots, flash, sink and warpage from shot data before a lot is boxed.",
        shortAction: "Links defect drift to the shot, cavity and material lot behind it.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, part weight",
            headerRight: "18 shots",
            unit: "g",
            uslLabel: "USL",
            clLabel: "Target",
            lslLabel: "LSL",
            flagLabel: "Drift flagged",
            histLabel: "Shot spread",
            annotation: "Part weight climbs shot by shot, flagged before the upper limit",
          },
        },
        bullets: [
          "Predicts short shots, flash, sink and warpage from shot parameters while the press is still running.",
          "Traces defects back to cavity, lot, material lot or mould, so the cause is found before the next lot.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Plans mould changes and press assignments across the floor with mould availability.",
        shortAction: "Sequences tool changes so moulds and presses are ready together.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Press schedule, four presses",
            headerRight: "06:00 to 18:00",
            lines: ["Press 2", "Press 4", "Press 6", "Press 8"],
            peakLabel: "Peak tariff",
            stopLabel: "Change",
            stopTime: "08:50",
            movedJob: "M-14",
            otherJobs: ["M-09", "M-10", "M-13", "M-11", "M-15"],
            peakRange: "14:00 to 17:00",
            annotation: "Mould M-14 moves to a free press and finishes before the peak tariff",
          },
        },
        bullets: [
          "Tests mould-change sequences on the world model so a mould is ready when its press is free.",
          "Schedules presses, dryers and chillers together so auxiliaries are not left running for idle presses.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Plans mould, screw, barrel, check ring, hydraulic and heater band maintenance before it causes scrap or stops.",
        shortAction: "Tracks mould shot counts and check ring wear into planned stops.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, check ring leakage",
            headerRight: "Shot-count window",
            unit: "cushion drift",
            limitLabel: "Watch limit",
            yTicks: ["High", "Mid", "Low"],
            windowLabel: "Planned window",
            windowSub: "Next mould change",
            annotation: "Planned at the next mould change, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Tracks moulds by shot count and condition, and watches cushion drift that points to check ring, screw or barrel wear.",
          "Flags failing heater bands and hydraulic drift, and recommends service at the next mould change rather than mid-run.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against signed process and quality limits. Unsafe candidates are stopped; several safe options clear every limit, and Stamped selects the best safe one for approval.",
    headline: "Cushion is drifting down on press 6. Part weight is climbing toward the upper limit.",
    tag: "Press 6, Short shots and sink risk on mould M-14",
    found:
      "Shot data shows cushion falling shot by shot since the last material lot change, while part weight from the last checks is climbing and the mould temperature controller return is warmer than on past good runs.",
    opportunity:
      "Left alone, the drift ends in short shots or sink, and parts are found at inspection after the lot is packed.",
    capture:
      "The process engineer approves. The operator adjusts hold pressure and checks the mould cooling circuit. Process and quality limits stay with the plant.",
    limits: [
      "Part weight stays inside the quality limits",
      "Peak injection pressure stays below the press limit",
      "Mould temperature stays inside the process window",
    ],
    tested: 30,
    stopped: 18,
    passed: 12,
    gates: [{ name: "Weight", stops: 8 }, { name: "Pressure", stops: 6 }, { name: "Mould temp", stops: 4 }],
    action: "Raise hold pressure to the tested setting and check mould cooling.",
    signer: "the process engineer",
    card: {"agent":"Quality agent","where":"press 6, mould M-14","deadline":"Decide by 12:10","title":"Raise hold pressure to the tested setting","why":"Cushion has drifted down since the material lot change, and part weight is climbing.","chartTitle":"Part weight","unit":" g","past":[41.2,41.3,41.3,41.5,41.6,41.8,42.0],"leave":[42.2,42.4,42.6,42.8,43.0,43.1],"change":[41.9,41.7,41.6,41.5,41.5,41.5],"limit":43,"limitLabel":"Upper limit","times":["11:30","11:50","12:10"],"metric":"Scrap risk","ifLeft":"Rising","withChange":"Held","rows":[["At risk","Short shots or sink found at inspection"],["Limits","Part weight inside limits, mould temperature in window"],["Undo","Return to the previous hold pressure at any time"]],"approve":"Approve the change","steps":["11:46, cushion drift","11:52, 30 fixes","Next quality check"],"chartAlt":"Part weight. Left alone it climbs past the upper limit; with the change it settles back inside the limits."},
    bestLabel: "Best of 12 safe",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    scrapGridCaption: "100 parts that used to be scrapped. The orange ones are now\u00a0good.",
    energyNote: "Less heating and cooling is held while presses sit idle.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out from existing press and quality records. Paid pilots run 8 to 12 weeks on one group of presses.",
    startSteps: [
      { title: "Site survey on your floor", body: "Process, quality and maintenance teams map press, mould and utility records with Stamped." },
      { title: "World model on your records", body: "We connect press data, quality checks and utility logs and check the model against how the presses actually run." },
      { title: "8 to 12 week paid pilot", body: "One group of presses before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "data",
      question: "Can Stamped read data from our presses, including older machines?",
      answer:
        "Usually, yes. Modern presses often share shot data over Euromap 77 or Euromap 83 through OPC UA, and older presses often export files through Euromap 63. What each plant exposes varies, so the site survey checks your presses, temperature controllers, dryers and chillers before anything is connected.",
    },
    {
      id: "setpoints",
      question: "Does Stamped write setpoints to our presses?",
      answer:
        "Not at the start. Stamped begins with recommendations that an operator or process engineer reviews and applies. Bounded writes to a press come only once your plant allows them, and they go through the same signed limits and approval path as every other recommendation.",
    },
    {
      id: "moulds",
      question: "Does Stamped track moulds that move between presses?",
      answer:
        "Yes. Each mould is tracked as an asset, with the press it is mounted on, its shot count and its condition, so planning and maintenance follow the mould rather than only the press.",
    },
    {
      id: "cavities",
      question: "Can Stamped trace defects to a cavity and a lot on multi-cavity moulds?",
      answer:
        "Yes, where your quality records identify the cavity and lot. Stamped links those defects to the shot data, material lot and mould behind them, so a cavity that drifts is found before the next lot is boxed.",
    },
    {
      id: "energy",
      question: "Can Stamped help with energy use on presses, dryers and chillers?",
      answer:
        "Yes. Energy is counted inside all four agents. Stamped looks at barrel heaters, chillers, dryers and presses left idle between runs, and tests schedules and settings that cut that draw while parts stay inside quality limits.",
    },
    {
      id: "other",
      question: "Which other industries does Stamped cover?",
      answer:
        "Besides plastics moulding, Stamped pages cover auto components, steel, cement, pharma and chemicals. Each starts the same way: a site survey on your floor and a written read-out from records you already keep.",
    },
  ],
  closing: {
    heading: "See where short shots, sink and press hours are lost on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore plastics moulding",
};
