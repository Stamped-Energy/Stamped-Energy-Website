import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_DIGITAL_TWIN_GLOSS } from "./world-model-gloss";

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
    title: "Batches made right the first time, with QA keeping every release decision.",
    lead:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes. Our first deployments are in auto components; in pharmaceutical plants we start with a site survey on your floor and a written read-out of where we would begin.",
    imageSrc: "/industries/plant/pharma/cleanroom.jpg",
    imageAlt: "Pharmaceutical manufacturing cleanroom",
  },
  loss: {
    heading: "Where batch-to-batch drift, deviations and utility waste begin",
    intro:
      "In pharmaceutical manufacturing, a small shift in raw-material moisture or upstream granulation behaviour rarely trips an alarm on its own. It travels through drying and compression, showing up as tablet hardness or dissolution drift, an out-of-trend investigation, or a batch held in QA review while production waits. Meanwhile, cleanroom HVAC, chillers and purified-water systems run hard around the clock to protect compliance margins.",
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
        variables: "Impeller speed and torque · Binder addition rate · Inlet air temp and airflow · Exhaust air temp · Loss on drying (LOD) / moisture",
        whatGoesWrong:
          "Excipient moisture and API bulk density vary between vendor lots. Running fixed granulation and drying times across every lot leaves some batches over-dried (causing poor compressibility and capping) and others under-dried (causing sticking and flow issues).",
        howWeCapture:
          "Stamped compares live critical process parameters (CPPs) against past passing (\"golden\") batches on the world model, flagging drift early and recommending adjustments inside the validated operating range.",
      },
      {
        id: "compression",
        title: "Blending, compression and coating",
        variables: "Blend uniformity · Main compression force · Turret speed · Tablet weight, thickness, hardness and friability · Spray rate and bed temp",
        whatGoesWrong:
          "Upstream granule-size shifts force operators to raise compression force to hold hardness, which can slow dissolution or increase press wear. Deviations are investigated manually across paper or disconnected eBMR, SCADA and LIMS logs.",
        howWeCapture:
          "Stamped correlates upstream granulation and drying trends with compression and in-process QC checks, and assembles the evidence trail so engineers and QA can see what shifted without rebuilding it by hand across separate logs.",
      },
      {
        id: "utilities",
        title: "Cleanroom HVAC, chillers and plant utilities",
        variables: "Room differential pressure · Temp and relative humidity (RH) · AHU fan power · Chiller kW/TR · Steam and compressed-air load",
        whatGoesWrong:
          "HVAC and chiller systems carry wide safety buffers even during idle or changeover windows, consuming a large share of plant electricity while still risking RH excursions during monsoon or peak ambient swings.",
        howWeCapture:
          "Stamped models cleanroom thermal and humidity loads against ambient conditions and room status, recommending tested chiller and AHU staging adjustments that hold every GMP room specification at lower energy cost.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro:
      `Pharma plants keep thorough, audited records across SCADA/historians, eBMR/MES, LIMS, QMS and Building Management Systems (BMS). Stamped reads those records and builds a world model of batch and utility behaviour, while changes to validated systems stay with the plant's own change control.${WORLD_MODEL_DIGITAL_TWIN_GLOSS}`,
    sheetLabels: ["Batch SCADA", "eBMR steps", "LIMS results", "Deviation log", "BMS trends", "ERP schedule"],
    rows: [
      {
        record: "Batch SCADA / historian and eBMR / MES",
        tellsModel: "Step-by-step CPPs: impeller torque, inlet/exhaust air temps, compression force, coating bed temp and batch timing",
      },
      {
        record: "LIMS and in-process QC records",
        tellsModel: "CQAs: LOD moisture, granule size, blend uniformity, tablet weight, hardness, friability and dissolution",
      },
      {
        record: "QMS deviation and CAPA logs",
        tellsModel: "Recurring out-of-trend patterns, vendor-lot sensitivity and root causes across past investigations",
      },
      {
        record: "BMS and utility meters",
        tellsModel: "Cleanroom differential pressure, temp/RH compliance, chiller kW/TR, AHU loads and steam demand",
      },
      {
        record: "ERP campaign schedule and CMMS",
        tellsModel: "Product changeover sequences, cleaning windows, equipment qualification and calibration schedules",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro:
      "Every recommendation respects validated operating ranges and QA authority, with utility energy counted alongside batch yield and schedule adherence.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps batches tracking the plant's best validated runs and cuts utility waste without risking compliance.",
        bullets: [
          "Compares live granulation, drying and coating CPPs against past golden batches to recommend tested adjustments inside validated limits.",
          "Finds chiller, AHU and steam staging improvements across cleanrooms and utility plants while holding temperature, RH and differential pressure inside GMP bands.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Improves right-first-time batch performance and cuts deviation-investigation time while QA keeps every release decision.",
        bullets: [
          "Flags out-of-trend CPP/CQA drift early in the batch before a formal deviation occurs.",
          "Pulls together the aligned historian, eBMR and lab evidence trail for faster review by QA and technical services.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Improves campaign sequencing, changeover timing and equipment utilisation across suites.",
        bullets: [
          "Tests campaign order and product-family grouping on the world model to cut changeover and cleaning downtime between batches.",
          "Re-plans suite schedules cleanly when a batch hold, raw-material delay or equipment maintenance window shifts the week.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Protects validated equipment uptime and utility reliability before a fault stops a batch.",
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
      "Every candidate recommendation is tested on the world model against signed validated ranges and GMP limits. Multiple safe options pass every limit, and Stamped selects the best safe one for the plant team to review and approve.",
    headline: "This lot is drying faster than the golden batches. The fluid-bed dryer is still on the fixed timer from the last vendor lot.",
    tag: "Fluid-bed drying · Over-dried granules and compression risk",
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
    bestLabel: "Best of 9 safe",
  },
  results: {
    heading: "Start with a site survey on your floor",
    showFloorFigures: false,
    howWeStart:
      "Stamped's first deployments are in auto component plants. In pharmaceutical plants we start with a site survey on your floor, a written read-out using your existing batch and utility records, and an 8 to 12 week paid pilot scoped with production, engineering and QA.",
    startSteps: [
      { title: "Site survey on your floor", body: "Production, engineering and QA map batch and utility records with Stamped." },
      { title: "Written read-out", body: "Where CPP drift and utility waste show up in your historian, eBMR and LIMS data." },
      { title: "8 to 12 week paid pilot", body: "One suite or train, scoped with QA before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "gmp",
      question: "Does Stamped make release or GMP decisions in pharma?",
      answer:
        "No. Release, disposition and any change outside validated ranges stay with your QA team. Stamped gathers the records, flags unusual CPP/CQA drift early and tests recommendations inside signed limits so your team can decide faster.",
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
  ],
  closing: {
    heading: "See where batch drift and utility waste sit on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore pharma",
};