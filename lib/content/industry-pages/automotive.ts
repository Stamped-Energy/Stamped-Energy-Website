import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

export const automotiveIndustryPage: IndustryPageData = {
  slug: "automotive",
  path: "/industries/automotive",
  breadcrumbLabel: "Auto components",
  seo: {
    absoluteTitle: "Industrial AI for forging and auto component plants in India | Stamped",
    description:
      "AI for forging, heat treatment, casting, welding and machining plants in India. Cut scrap, press stops and energy waste using records the plant already keeps.",
    keywords: [
      "industrial AI for forging and auto component plants India",
      "forging plant software India",
      "heat treatment software India",
      "auto component manufacturing software",
    ],
  },
  hero: {
    title: "Less scrap from forging to machining.",
    desktopBreakAfter: [2, 4],
    lead:
      "Stamped uses the records from your forging, heat treatment, casting and machining lines to find where they lose scrap, stops and power, and tests each change before your team approves it.",
    imageSrc: "/industries/plant/automotive/forging-press.jpg",
    imageAlt: "Glowing steel billet between the dies of a forging press",
  },
  loss: {
    heading: "Where scrap, press stops and energy waste begin",
    intro:
      "Once a forging line meets its standard, its settings tend to stay put while dies wear and furnaces change from one part family to the next. Many of those losses show up only at final inspection.",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Billet heating (billets overheat during stops)",
          "Closed-die forging (scale and flash climb)",
          "Heat treatment (hardness goes out of spec)",
          "Final inspection (lot rejected, PPM climbs)",
        ],
      },
      {
        label: "Caught at the heater",
        stages: [
          "Billet heating (heater turned down during stop)",
          "Closed-die forging (temp back in window)",
          "Heat treatment (hardness holds)",
          "Final inspection (lot clears)",
        ],
      },
    ],
    stages: [
      {
        id: "forging",
        title: "Billet heating and closed-die forging",
        visualSrc: "/brand/v2/plant/home/forging-press-ink.webp",
        visualAlt: "Isometric architectural drawing of a closed-die forging press",
        variables: "Billet exit temp, Induction soak time, Die temp, Press tonnage, Flash weight",
        chips: ["Billet temp", "Soak time", "Press tonnage", "Flash"],
        summary:
          "When the press stops and billets stay hot in the heater, scale builds up and die wear increases after restart.",
        captureShort:
          "Tests a lower holding temperature for when the press stops and sends it to the operator for approval.",
        whatGoesWrong:
          "When a forging press pauses for a die check or trim-press jam, billets left in the heater soak past their window. Overheated billets build heavy scale, speed up die wear and enter forging with coarse grain. Cold billets spike press tonnage and cause underfill.",
        howWeCapture:
          "Stamped learns how each heater cools and recovers during stops, tests a safe setback on the world model so billets stay forgeable on restart, and sends the operator the exact holding setting to approve.",
      },
      {
        id: "heat-treatment",
        title: "Heat treatment, carburising and quenching",
        visualSrc: "/brand/v2/plant/home/bogie-furnace-ink.webp",
        visualAlt: "Isometric architectural drawing of a heat-treatment bogie furnace",
        variables:
          "Austenitising zone temps, Carbon potential, Quench delay, Quench oil temp, Tempering soak",
        chips: ["Zone temp", "Carbon potential", "Quench delay", "Case depth"],
        summary:
          "Zone drift and quench delay push case depth and hardness out of spec hours before lab tests return.",
        captureShort:
          "Flags drifting batches in process and recommends zone or soak adjustments inside signed limits.",
        whatGoesWrong:
          "Furnace zones drift between part families, and a burner left set for a heavier load overheats the next batch. Small shifts in transfer time or quench oil temperature push surface hardness, core hardness or effective case depth outside OEM specification, often caught only when destructive lab tests return hours later.",
        howWeCapture:
          "Stamped links furnace zone logs, quench bath temperatures and metallurgical lab results into one model, flags loads drifting toward hardness or case-depth limits while the batch is still in process, and recommends tested zone or soak adjustments inside signed limits.",
      },
      {
        id: "casting",
        title: "Die casting and welding",
        visualSrc: "/brand/v2/plant/agents/welding-cell-ink.webp",
        visualAlt: "Isometric architectural drawing of a robotic welding cell",
        variables: "Die thermal map, Shot velocity, Intensification pressure, Weld current and voltage, Wire feed speed, Shielding gas flow, Electrode tip wear",
        chips: ["Die thermal map", "Shot velocity", "Weld current", "Tip wear"],
        summary:
          "Swinging die temperatures cause cold shuts and porosity in castings, while worn electrode tips and drifting weld settings leave weak or porous welds.",
        captureShort:
          "Links die temperatures and weld settings to inspection results, and flags drift before porosity or weak welds build up.",
        whatGoesWrong:
          "In high-pressure die casting, die temperature swings after shift starts or short pauses drive cold shuts and soldering, while gas trapped during the shot shows up as porosity. In the weld cells, spot-weld electrode tips wear and mushroom, and arc welds drift with wire feed, gas flow and fit-up, so nuggets come out undersized and seams show porosity or lack of fusion, often found only at a teardown or peel test.",
        howWeCapture:
          "Stamped models die thermal behaviour and weld cell settings against inspection and destructive test records, recommending warmup, spray, tip dressing or weld schedule adjustments before porosity or weak welds build up across a shift.",
      },
      {
        id: "machining",
        title: "CNC machining and final inspection",
        visualSrc: "/brand/v2/plant/agents/cnc-lathe-ink.webp",
        visualAlt: "Isometric architectural drawing of a CNC turning and machining centre",
        variables: "Spindle load, Tool wear, Cycle time, Coolant temp, CMM rejection codes (PPM)",
        chips: ["Spindle load", "Tool wear", "Cycle time", "CMM PPM"],
        summary:
          "Upstream hardness variation and worn dies arrive as broken inserts, chatter and bore rejections.",
        captureShort:
          "Links CMM rejection codes and spindle spikes to likely upstream dies or furnace loads, using the traceability records your plant keeps.",
        whatGoesWrong:
          "Hardness variation from heat treatment and dimensional drift from worn forging dies arrive at CNC cells as broken inserts, chatter and bore or concentricity rejects. Because machining and forging logs sit in separate sheets, teams adjust tool offsets while the upstream cause keeps running.",
        howWeCapture:
          "Stamped links machining rejection codes and spindle-load spikes to the likely upstream forging die, billet lot or heat-treat load, using the traceability records your plant keeps.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["PLC trace", "Furnace chart", "Lab sheet", "MES log", "Energy meter", "ERP orders"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Heater soak high", fillPct: 0.86, alert: true },
      { label: "Quality margin", value: "Hardness below target", fillPct: 0.78, alert: true },
      { label: "Energy load", value: "142 kW idling", isNumeric: true, fillPct: 0.64 },
      { label: "Production plan", value: "Order 3307 waiting", isNumeric: true, fillPct: 0.52 },
    ],
    rows: [
      {
        record: "PLC / SCADA and pyrometer logs",
        shortRecord: "PLC & pyrometers",
        clockStamp: "11:40:07",
        reading: "Billet exit up 38 °C",
        signalReadout: "Billet exit temp, tonnage, quench oil",
        tellsModel: "Billet exit temperature, induction kW, press tonnage, furnace zone profiles, quench oil temperature and cycle timing",
      },
      {
        record: "Metallurgical lab and CMM / QMS sheets",
        shortRecord: "Lab & CMM sheets",
        clockStamp: "Sample 14",
        reading: "One sample reads soft",
        signalReadout: "Hardness, case depth, OEM PPM codes",
        tellsModel: "Surface and core hardness, case depth, microstructure pass/fail, dimensional drift and OEM rejection codes (PPM)",
      },
      {
        record: "MES, shift logs and downtime codes",
        shortRecord: "MES & stop logs",
        clockStamp: "11:52",
        reading: "Press stopped for a die change",
        signalReadout: "Die changes, jams, scrap by cavity",
        tellsModel: "Die changes, trim-press jams, unscheduled stops, operator notes and scrap counts by part number and cavity",
      },
      {
        record: "Sub-meters and utility logs",
        shortRecord: "Sub-meters",
        clockStamp: "11:30 to 12:00",
        reading: "Heater idling at 142 kW",
        signalReadout: "kWh per tonne across heaters and tariffs",
        tellsModel: "kWh per tonne across induction heaters, holding furnaces, compressors and cooling towers, aligned to tariff windows",
      },
      {
        record: "ERP orders and CMMS maintenance logs",
        shortRecord: "ERP & CMMS",
        clockStamp: "Order 3307",
        reading: "Order 3307 is waiting",
        signalReadout: "Dispatch dates, heat numbers, shot counts",
        tellsModel: "Dispatch due dates, steel heat numbers, die shot counts, preventive maintenance windows and bearing or hydraulic alerts",
      },
    ],
  },
  agents: {
    heading: "Recommendations across your whole plant",
    intro:
      "Energy is counted inside every recommendation, alongside hardness and dispatch dates, so your engineers can compare the tradeoffs before approving a change.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps heating, forging, heat treatment and casting inside their best window.",
        shortAction: "Tests billet, zone and changeover ramps to cut fuel and kWh per good part.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, induction heater",
            headerRight: "kWh/t contours",
            xLabel: "Billet exit temp (°C)",
            yLabel: "Soak time (s)",
            xTicks: ["1140", "1175", "1210", "1245"],
            yTicks: ["85", "65", "45"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "kWh per good tonne",
            annotation: "Chosen setting, lowest energy inside signed limits",
          },
        },
        bullets: [
          "Watches billet temperature, furnace zone profiles and press cycle time against steel grade and part weight, recommending tested settings that cut fuel and kWh per good part.",
          "Flags furnaces still held at the previous part family's temperature during changeovers and recommends the exact ramp down inside thermal limits.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Catches lots drifting toward scrap or OEM PPM rejections before parts leave the line.",
        shortAction: "Flags hardness or die drift in process and links CMM rejects to likely upstream causes.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, surface hardness",
            headerRight: "18 lots",
            unit: "HRC",
            uslLabel: "USL 63.0",
            clLabel: "CL 61.0",
            lslLabel: "LSL 59.0",
            flagLabel: "Drift flagged",
            histLabel: "Lot spread",
            annotation: "Four lots climb in a row, flagged before the upper limit",
          },
        },
        bullets: [
          "Compares furnace zone and quench records with historical passing lots to flag drifting loads, and recommends corrections for the current or next load.",
          "Traces final-inspection and machining rejection spikes back to the upstream billet heat, die cavity or furnace zone that caused them.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Balances OEM schedules, die changes, furnace loads and power tariffs together.",
        shortAction: "Groups shared furnace heats and rebuilds shift plans cleanly after a press trip.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Shift schedule, four lines",
            headerRight: "06:00 to 18:00",
            lines: ["IH‑1", "FP‑1", "FP‑2", "CNC‑4"],
            peakLabel: "Peak tariff",
            stopLabel: "Stop",
            stopTime: "09:45",
            movedJob: "Q‑142",
            otherJobs: ["Q‑138", "Q‑139", "Q‑144", "Q‑141", "Q‑146"],
            peakRange: "14:00 to 17:00",
            annotation: "Q‑142 moves from FP‑1 to FP‑2 to stay on schedule for dispatch",
          },
        },
        bullets: [
          "Tests schedule changes on the world model before committing: moving a job to another press, grouping parts that share a furnace temperature, or shifting heavy induction loads into off-peak tariff hours.",
          "Rebuilds the shift plan quickly after an unscheduled press or furnace trip so urgent OEM dispatches stay on time.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Spots wear and utility losses early so stops land in planned windows.",
        shortAction: "Tracks press tonnage, spindle load and coil cooling temperature to give early warning of wear.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, press tonnage",
            headerRight: "20-day window",
            unit: "t",
            limitLabel: "Watch limit 525 t",
            yTicks: ["550", "490", "430"],
            windowLabel: "Planned window",
            windowSub: "Sun 02:00",
            annotation: "Planned window, Sun 02:00, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Tracks rising press tonnage, spindle load, hydraulic pressure drift and induction coil cooling Delta-T to flag developing faults ahead of breakdown.",
          "Stages maintenance findings with the supporting sensor record and recommends the lowest-cost window to take the machine down.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against limits the plant sets beforehand, and candidates outside those limits are set aside. Your engineers approve the recommended change before it reaches the line.",
    headline: "The forging press has stopped. The billet heater is still running at full heat.",
    tag: "Forging · Overheated billets and wasted power",
    found:
      "The press has been stopped for a trim-die adjustment while billets remain in the heater at full power. At this soak rate, the next six billets will cross the upper temperature limit before forging resumes.",
    opportunity:
      "Holding full heat burns power that the billets cannot use, builds heavy scale and raises the risk of overheating scrap on restart.",
    capture:
      "The shift lead approves. The heater steps down to the tested holding setting and ramps back before restart. Safety and minimum-forge-temperature limits stay with the plant.",
    limits: [
      "Billet core temperature stays above minimum forge window on restart",
      "Surface temperature stays below scale and grain-growth limit",
      "Heater ramp-back stays inside rated kW demand limit",
    ],
    tested: 30,
    stopped: 19,
    passed: 11,
    gates: [{ name: "Temperature", stops: 8 }, { name: "Scale", stops: 7 }, { name: "Heater load", stops: 4 }],
    action: "Ease the billet heater to its holding setting until the press restarts.",
    signer: "the shift lead",
    card: {"agent":"Process agent","where":"billet heater 1","deadline":"Decide by 09:52","title":"Hold the heater at 1,180 °C until the press restarts","why":"The press is stopped for a trim-die change and six billets are still heating.","chartTitle":"Billet exit temperature, heater 1 (modelled)","unit":" °C","past":[1196,1199,1203,1209,1217,1226,1234],"leave":[1244,1254,1263,1270,1276,1280],"change":[1224,1208,1196,1188,1183,1180],"limit":1255,"limitLabel":"Upper limit","times":["09:40","09:50","10:02"],"metric":"Billets over limit","ifLeft":"6","withChange":"0","rows":[["Saves","Six billets from scrap and about 70 kWh this stop"],["Limits","1,150 to 1,255 °C, signed by the forge head"],["Undo","Back to full heat from the next billet"]],"approve":"Approve 1,180 °C","steps":["09:46, stop log and pyrometer","09:49, 30 options tested","Next six billets"],"chartAlt":"Billet exit temperature, heater 1. Left alone it reaches 1,280 °C; with the change it reaches 1,180 °C. Upper limit 1,255 °C."},
    bestLabel: "Best of 11 within limits",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    forgingLineNote: "On one forging line, overheating scrap fell by about 54%, from 2.8% to 1.3%.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out of where losses sit, from the records the plant already keeps. Paid pilots run 8 to 12 weeks on one line.",
  },
  faq: [
    {
      id: "scrap-ppm",
      question: "How does Stamped reduce scrap and OEM PPM in forging and heat treatment plants?",
      answer:
        "Stamped builds a world model of the forging, heating and heat-treatment stages from existing PLC, furnace, lab and inspection logs, then flags temperature, die-wear and quench drift so your team can act while the lot may still be saved. Every recommended adjustment is tested against signed limits before the team approves it.",
    },
    {
      id: "casting",
      question: "Does Stamped work for welding, rubber moulding and paint shops?",
      answer:
        "Yes. The site survey identifies which signals drive scrap and rework in each cell, such as weld current, wire feed and electrode tip wear in welding, compound batch and cure settings in rubber moulding, or booth humidity, oven temperature profile and film thickness in a paint shop, and models them the same way. Paint ovens and booths are also among the largest energy users in the plant, so their energy is counted inside every recommendation.",
    },
    {
      id: "control",
      question: "Does Stamped replace our existing PLC, furnace controller or MES?",
      answer:
        "No. Stamped works alongside the PLC, furnace controllers, SCADA and MES already running on the floor, reading their records and sending tested recommendations to the plant team, who decide.",
    },
    {
      id: "sensors",
      question: "Do we need new sensors or hardware before starting?",
      answer:
        "Most plants start with the records they already keep: pyrometer and furnace logs, PLC tags, lab hardness sheets, downtime logs and sub-meters. If one high-value signal is missing on a line, the site survey flags it plainly before any pilot starts.",
    },
    {
      id: "timeline",
      question: "How long does it take to see results on a forging or auto component line?",
      answer:
        "We start with a site survey and a written read-out from your records, then agree a baseline before the paid pilot of 8 to 12 weeks. During the pilot, we measure the change against that baseline using your own scrap register and meters.",
    },
    {
      id: "part-numbers",
      question: "Can Stamped handle plants with hundreds of part numbers and frequent die changes?",
      answer:
        "Yes. The world model takes account of the part family, steel grade, weight and die history, so its recommendations change when a press or furnace moves to the next job.",
    },
  ],
  closing: {
    heading: "See where your forging and machining plant loses time and metal.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore auto components",
};
