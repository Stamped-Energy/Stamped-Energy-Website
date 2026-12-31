import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

export const pharmaIndustryPage: IndustryPageData = {
  slug: "pharma",
  path: "/industries/pharma",
  breadcrumbLabel: "Pharma",
  seo: {
    absoluteTitle: "Industrial AI for pharmaceutical manufacturing plants | Stamped",
    description:
      "AI for pharma batch plants: right-first-time batches, CPP and CQA tracking, faster deviation review and lower utility energy. QA keeps every release decision.",
    keywords: ["pharmaceutical manufacturing AI", "CPP CQA batch optimisation", "GMP plant operations"],
  },
  hero: {
    title: "Batches made right the first time, with QA on every release.",
    lead:
      "Stamped finds what could run better across granulation, drying and compression, while QA keeps every release decision. In pharma the first step is a site survey and a written read-out on your own batch records.",
    imageSrc: "/industries/plant/pharma/filling-line.jpg",
    imageAlt: "Vial filling line in a pharmaceutical manufacturing hall",
  },
  loss: {
    heading: "Where batch-to-batch drift, rejections and utility waste begin",
    intro:
      "A small shift in granule moisture rarely trips an alarm alone. It shows up as hardness drift, a held batch, or HVAC running hard around the clock.",
    stringUnit: "batch",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Wet granulation (binder rate / moisture variance)",
          "Fluid-bed drying (fixed drying time over-dries granules)",
          "Tablet compression (weight and hardness drift)",
          "QA review (deviation opened, batch release delayed)",
        ],
      },
      {
        label: "Caught inside validated range",
        stages: [
          "Wet granulation (endpoint drift flagged against golden batches)",
          "Fluid-bed drying (tested exhaust-temp endpoint inside validated range)",
          "Tablet compression (hardness and friability hold)",
          "QA review (clean batch record ready for review)",
        ],
      },
    ],
    stages: [
      {
        id: "granulation",
        title: "Granulation and fluid-bed drying",
        visualSrc: "/brand/v2/plant/platform/heat-exchanger-ink.webp",
        visualAlt: "Isometric drawing of a thermal process skid for drying",
        variables: "Impeller torque, Binder addition rate, Inlet air temp, Exhaust air temp, Loss on drying",
        chips: ["Impeller torque", "Inlet air", "Exhaust temp", "LOD"],
        summary:
          "Fixed granulation and drying times across vendor lots leave some batches over-dried and others under-dried.",
        captureShort:
          "Flags CPP drift against golden batches and tests adjustments inside the validated range.",
        whatGoesWrong:
          "Excipient moisture and API bulk density vary between vendor lots. Running fixed granulation and drying times across every lot leaves some batches over-dried and others under-dried, causing capping, sticking or flow issues.",
        howWeCapture:
          "Stamped compares live critical process parameters against past passing batches on the world model, flagging drift early and recommending adjustments inside the validated operating range.",
      },
      {
        id: "compression",
        title: "Blending, compression and coating",
        visualSrc: "/brand/v2/plant/agents/injection-moulding-ink.webp",
        visualAlt: "Isometric drawing of a compression and forming press",
        variables: "Blend uniformity, Main compression force, Turret speed, Tablet hardness and friability, Coating bed temp",
        chips: ["Blend CU", "Press force", "Hardness", "Bed temp"],
        summary:
          "Upstream granule-size shifts force higher compression force, risking dissolution drift and press wear.",
        captureShort:
          "Correlates granulation trends with in-process QC so engineers see what shifted without rebuilding logs by hand.",
        whatGoesWrong:
          "Upstream granule-size shifts force operators to raise compression force to hold hardness, which can slow dissolution or increase press wear. Deviations are investigated manually across disconnected eBMR, SCADA and LIMS logs.",
        howWeCapture:
          "Stamped correlates upstream granulation and drying trends with compression and in-process QC checks, and assembles the evidence trail so engineers and QA can see what shifted.",
      },
      {
        id: "cleaning",
        title: "Cleaning validation and changeover",
        visualSrc: "/brand/v2/plant/platform/pump-skid-ink.webp",
        visualAlt: "Isometric drawing of a wash and utility skid",
        variables: "Wash cycles, Rinse conductivity, Swab recoveries, Changeover time, Suite release status",
        chips: ["Wash cycles", "Conductivity", "Swab", "Changeover"],
        summary:
          "Conservative wash recipes and missing rinse endpoints stretch changeovers between products.",
        captureShort:
          "Tests wash and rinse endpoints inside validated cleaning limits to cut idle suite time.",
        whatGoesWrong:
          "Product changeovers often run the longest validated wash recipe even when rinse conductivity cleared earlier, tying up suites while the next campaign waits.",
        howWeCapture:
          "Stamped models cleaning cycle behaviour against past validated clearances, recommending tested rinse endpoints inside signed cleaning limits so suites release sooner without risking residue.",
      },
      {
        id: "utilities",
        title: "Cleanroom HVAC, chillers and plant utilities",
        visualSrc: "/brand/v2/plant/platform/cooling-tower-ink.webp",
        visualAlt: "Isometric drawing of a cooling tower and HVAC plant",
        variables: "Room differential pressure, Temp and RH, AHU fan power, Chiller kW/TR, Steam and compressed-air load",
        chips: ["Room dP", "Temp / RH", "AHU kW", "Chiller kW/TR"],
        summary:
          "HVAC and chillers carry wide buffers during idle windows, burning power while still risking RH excursions.",
        captureShort:
          "Tests chiller and AHU staging that holds every GMP room spec at lower energy cost.",
        whatGoesWrong:
          "HVAC and chiller systems carry wide safety buffers even during idle or changeover windows, consuming a large share of plant electricity while still risking RH excursions during monsoon or peak ambient swings.",
        howWeCapture:
          "Stamped models cleanroom thermal and humidity loads against ambient conditions and room status, recommending tested chiller and AHU staging adjustments that hold every GMP room specification at lower energy cost.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Batch SCADA", "eBMR steps", "LIMS results", "Deviation log", "BMS trends", "ERP schedule"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Exhaust climb early", fillPct: 0.83, alert: true },
      { label: "Quality margin", value: "LOD near lower limit", fillPct: 0.79, alert: true },
      { label: "Energy load", value: "AHU hold 186 kW", isNumeric: true, fillPct: 0.66 },
      { label: "Schedule slack", value: "Batch 17B held", isNumeric: true, fillPct: 0.47 },
    ],
    rows: [
      {
        record: "Batch SCADA / historian and eBMR / MES",
        shortRecord: "Batch SCADA",
        clockStamp: "11:40:07",
        reading: "Exhaust air up 4 °C",
        signalReadout: "Torque, inlet/exhaust, force",
        laneMotif: "trace",
        laneTag: "+4 °C",
        tellsModel: "Step-by-step CPPs: impeller torque, inlet and exhaust air temps, compression force, coating bed temp and batch timing",
      },
      {
        record: "LIMS and in-process QC records",
        shortRecord: "LIMS & IPC",
        clockStamp: "Sample 09",
        reading: "Tablets reading soft",
        signalReadout: "LOD, hardness, friability",
        laneMotif: "samples",
        laneTag: "Soft tablets",
        tellsModel: "CQAs: LOD moisture, granule size, blend uniformity, tablet weight, hardness, friability and dissolution",
      },
      {
        record: "QMS deviation and CAPA logs",
        shortRecord: "QMS / CAPA",
        clockStamp: "11:52",
        reading: "A batch put on hold",
        signalReadout: "Out-of-trend patterns",
        laneMotif: "runs",
        laneLabels: ["Dev 11", "Dev 12", "Dev 13", "Hold", "Dev 14", "Dev 15"],
        tellsModel: "Recurring out-of-trend patterns, vendor-lot sensitivity and root causes across past investigations",
      },
      {
        record: "BMS and utility meters",
        shortRecord: "BMS meters",
        clockStamp: "11:30 to 12:00",
        reading: "Chiller at its peak",
        signalReadout: "Room dP, RH, chiller kW",
        laneMotif: "energy",
        laneTag: "Chiller peak",
        tellsModel: "Cleanroom differential pressure, temp and RH compliance, chiller kW/TR, AHU loads and steam demand",
      },
      {
        record: "ERP campaign schedule and CMMS",
        shortRecord: "ERP & CMMS",
        clockStamp: "Batch 17B",
        reading: "Batch 17B is waiting",
        signalReadout: "Changeovers, calibration windows",
        laneMotif: "orders",
        laneLabels: ["B-16A", "B-17A", "B-17B", "B-18A"],
        tellsModel: "Product changeover sequences, cleaning windows, equipment qualification and calibration schedules",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro:
      "Every recommendation respects validated operating ranges and QA authority, with utility energy counted alongside batch yield.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps batches tracking the plant's best validated runs and cuts utility waste.",
        shortAction: "Compares live CPPs to golden batches and tests chiller staging inside GMP bands.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, fluid-bed dryer",
            headerRight: "Illustrative, kWh/batch contours",
            xLabel: "Exhaust endpoint (°C)",
            yLabel: "Inlet air (°C)",
            xTicks: ["38", "42", "46", "50"],
            yTicks: ["70", "60", "50"],
            limitLabel: "Validated limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "kWh per good batch",
            contourLevelLabels: { 490: "42", 500: "46", 510: "50", 530: "58" },
            annotation: "Chosen setting, lowest energy inside validated limits",
          },
        },
        bullets: [
          "Compares live granulation, drying and coating CPPs against past golden batches to recommend tested adjustments inside validated limits.",
          "Finds chiller, AHU and steam staging improvements across cleanrooms while holding temperature, RH and differential pressure inside GMP bands.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Improves right-first-time batches and cuts deviation-investigation time while QA keeps release.",
        shortAction: "Flags out-of-trend CPP and CQA drift early and assembles the evidence trail.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, tablet hardness",
            headerRight: "Illustrative, 18 lots",
            unit: "N",
            uslLabel: "USL 90",
            clLabel: "CL 75",
            lslLabel: "LSL 60",
            flagLabel: "Drift flagged",
            histLabel: "Lot spread",
            annotation: "Four lots climb in a row, flagged before USL",
          },
        },
        bullets: [
          "Flags out-of-trend CPP and CQA drift early in the batch before a formal deviation occurs.",
          "Pulls together the aligned historian, eBMR and lab evidence trail for faster review by QA and technical services.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Improves campaign sequencing, changeover timing and equipment utilisation across suites.",
        shortAction: "Tests campaign order and rebuilds suite plans after a batch hold.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Shift schedule, four suites",
            headerRight: "Illustrative, 06:00 to 18:00",
            lines: ["Gran-1", "Press-A", "Press-B", "Coat-1"],
            peakLabel: "Peak tariff",
            stopLabel: "Hold",
            stopTime: "09:20",
            movedJob: "B-17B",
            otherJobs: ["B-16A", "B-16B", "B-18A", "B-17A", "B-19A"],
            peakRange: "14:00 to 17:00",
            annotation: "B-17B moves to sister press and clears before the peak tariff",
          },
        },
        bullets: [
          "Tests campaign order and product-family grouping on the world model to cut changeover and cleaning downtime between batches.",
          "Re-plans suite schedules cleanly when a batch hold, raw-material delay or equipment maintenance window shifts the week.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Protects validated equipment uptime and utility reliability before a fault stops a batch.",
        shortAction: "Tracks press force variation, blower vibration and chiller approach into campaign gaps.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, press force CV",
            headerRight: "Illustrative, 20-day window",
            unit: "%",
            limitLabel: "Watch limit 4.5 %",
            yTicks: ["6.0", "4.0", "2.0"],
            windowLabel: "Planned window",
            windowSub: "Sun 04:00",
            annotation: "Planned window, Sun 04:00, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Monitors tablet-press force variation, fluid-bed blower vibration, chiller approach temperatures and AHU filter pressure drop.",
          "Recommends maintenance inside planned campaign gaps so batches are not interrupted mid-run.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every candidate recommendation is tested on the world model against signed validated ranges and GMP limits. Several safe options pass every limit, and Stamped selects the best safe one for review.",
    headline: "This lot is drying faster than the golden batches. The fluid-bed dryer is still on the fixed timer from the last vendor lot.",
    tag: "Fluid-bed drying, Over-dried granules and compression risk",
    found:
      "Exhaust air temperature is climbing earlier than in passing batches of the same product, matching the lower initial moisture of this excipient lot.",
    opportunity:
      "Running the full fixed timer will over-dry the granules, raising the risk of low tablet hardness, capping at compression and a batch deviation.",
    capture:
      "Production and QA review the evidence and approve stopping drying at the validated exhaust-temperature endpoint. Release, disposition and validated range boundaries stay with QA.",
    limits: [
      "Predicted LOD moisture stays inside validated CQA window",
      "Exhaust air temperature stays inside validated CPP band",
      "Every change stays inside approved batch record limits",
    ],
    tested: 30,
    stopped: 21,
    passed: 9,
    gates: [{ name: "Moisture", stops: 8 }, { name: "Exhaust heat", stops: 8 }, { name: "Batch record", stops: 5 }],
    action: "Stop drying at the validated exhaust temperature.",
    signer: "Production and QA",
    card: {"agent":"Process agent","where":"fluid-bed dryer 2","deadline":"Decide by 11:05","title":"Stop drying at the validated exhaust temperature","why":"This excipient lot arrived drier, and the dryer is still on the fixed timer.","chartTitle":"Granule moisture, loss on drying","unit":"%","past":[6.8,6,5.2,4.5,3.8,3.2,2.6],"leave":[2.1,1.7,1.4,1.2,1.05,0.95],"change":[2.3,2.15,2.08,2.05,2.04,2.04],"limit":1.5,"limitLabel":"Lower limit","times":["10:35","11:00","11:25"],"metric":"Drying time","ifLeft":"52 min","withChange":"38 min","rows":[["At risk","Soft or capping tablets and a deviation"],["Limits","Moisture 1.5 to 2.5%, inside the validated range"],["Undo","Restart drying if the sample reads high"]],"approve":"Approve the endpoint","steps":["10:52, exhaust temperature","10:58, 30 fixes","Moisture sample and hardness"],"chartAlt":"Granule moisture, loss on drying. Left alone it reaches 0.95%; with the change it reaches 2.04%. Lower limit 1.5%."},
    bestLabel: "Best of 9 safe",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    scrapGridCaption: "100 batches that used to be rejected. The orange ones are now good.",
    energyNote: "Less heating and cooling is held while batches wait.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out from existing batch and utility records. Paid pilots run 8 to 12 weeks, scoped with production, engineering and QA.",
    startSteps: [
      { title: "Site survey on your floor", body: "Production, engineering and QA map batch and utility records with Stamped." },
      { title: "World model on your records", body: "We connect historian, eBMR and LIMS logs and check the model against how the suite actually runs." },
      { title: "8 to 12 week paid pilot", body: "One suite or train, scoped with QA before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "gmp",
      question: "Does Stamped make release or GMP decisions in pharma?",
      answer:
        "No. Release, disposition and any change outside validated ranges stay with your QA team. Stamped gathers the records, flags unusual CPP and CQA drift early and tests recommendations inside signed limits so your team can decide faster.",
    },
    {
      id: "validated",
      question: "Does Stamped modify our validated PLC, SCADA or eBMR systems?",
      answer:
        "No. Stamped reads from existing historians, eBMR, LIMS and BMS records and gives your team recommendations with full supporting evidence. Any change to a validated system goes through your own change control and approval.",
    },
    {
      id: "deployed",
      question: "Has Stamped deployed in pharmaceutical plants yet?",
      answer:
        "Stamped's first deployments are with auto component makers. In pharma we begin with a site survey on your floor and a written read-out on your own batch and utility logs before any paid pilot begins.",
    },
    {
      id: "hvac",
      question: "Can Stamped help with cleanroom HVAC and utilities as well as batch manufacturing?",
      answer:
        "Yes. Energy is counted inside all four agents, so Stamped models cleanroom HVAC, chillers and steam alongside batch suites, keeping every room inside its temperature, RH and pressure limits while reducing energy waste.",
    },
    {
      id: "other",
      question: "Which other industries does Stamped cover?",
      answer:
        "Besides pharma, Stamped pages cover auto components, steel, cement and chemicals. Each starts the same way: a site survey on your floor and a written read-out from records you already keep.",
    },
    {
      id: "changeovers",
      question: "Can Stamped help with product changeovers and cleaning between batches?",
      answer:
        "Yes. Stamped models each cleaning cycle against past validated clearances and recommends tested rinse endpoints inside your signed cleaning limits, so suites can be ready sooner. QA keeps the release decision.",
    },
  ],
  closing: {
    heading: "See where batch drift and utility waste sit on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore pharma",
};
