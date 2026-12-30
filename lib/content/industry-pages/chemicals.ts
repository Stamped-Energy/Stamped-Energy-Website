import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_DIGITAL_TWIN_GLOSS } from "./world-model-gloss";

export const chemicalsIndustryPage: IndustryPageData = {
  slug: "chemicals",
  path: "/industries/chemicals",
  breadcrumbLabel: "Chemicals",
  seo: {
    absoluteTitle: "Industrial AI for batch and specialty chemical plants | Stamped",
    description:
      "AI for chemical plant operations: higher reactor yield, shorter batch cycle times and lower distillation steam and cooling water use from existing plant logs.",
    keywords: ["chemical plant AI", "batch reactor optimisation", "distillation energy savings"],
  },
  hero: {
    title: "Every batch run closer to your best one.",
    lead:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes. Our first deployments are in auto components; in chemical plants we start with a site survey on your floor and a written read-out of where we would begin.",
    imageSrc: "/industries/plant/chemical/refinery.jpg",
    imageAlt: "Distillation columns and pipework at a chemical plant",
  },
  loss: {
    heading: "Where reactor yield, cycle time and steam are lost",
    intro:
      "In batch and specialty chemical plants, two batches of the same product rarely run identically. Feedstock purity shifts, reactor jackets foul gradually, and cooling-water temperatures climb in summer, stretching heating and reaction times. Downstream, distillation columns run with conservative reflux ratios to protect purity, burning extra reboiler steam and tying up column capacity.",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Reactor heating & addition (slower heat transfer stretches cycle)",
          "Reaction hold (side-product formation lowers selectivity)",
          "Distillation column (high reflux to rescue purity)",
          "Utilities & dispatch (extra steam, missed batch slot)",
        ],
      },
      {
        label: "Caught at the reactor",
        stages: [
          "Reactor heating & addition (jacket profile adjusted for fouling and ambient cooling)",
          "Reaction hold (temperature stays on golden-batch curve)",
          "Distillation column (tested reflux ratio holds purity on less steam)",
          "Utilities & dispatch (on-spec yield, shorter cycle)",
        ],
      },
    ],
    stages: [
      {
        id: "reactor",
        title: "Reactor charging, heating and reaction control",
        variables: "Reactor batch temp · Jacket / coil inlet-outlet temp · Addition rate · Agitator amps · Pressure · Batch cycle time",
        whatGoesWrong:
          "Gradual jacket fouling and shifting cooling-water temperatures slow heating and exotherm removal. Temperature overshoots reduce selectivity and create side-products; conservative addition rates stretch batch cycle time and cap plant capacity.",
        howWeCapture:
          "Stamped models reactor heat transfer and reaction trajectory from past batches, flagging fouling or off-curve behaviour early and recommending tested temperature and addition profiles inside safety limits.",
      },
      {
        id: "distillation",
        title: "Workup and batch or continuous distillation",
        variables: "Reboiler steam flow · Column tray / overhead temps · Reflux ratio · Vacuum / pressure · Overhead and bottoms assay (GC/HPLC)",
        whatGoesWrong:
          "To avoid off-spec cuts or re-distillation, columns are often run at higher reflux ratios and reboiler steam rates than needed for the current feed composition, wasting steam and cooling water while extending distillation hours.",
        howWeCapture:
          "Stamped links column historian data with lab assays to model separation against reflux and steam load, recommending tested cut-point and reflux adjustments that hold purity spec on less steam.",
      },
      {
        id: "utilities",
        title: "Steam boilers, chillers and cooling towers",
        variables: "Boiler steam-to-fuel ratio · Header pressure · Cooling-water supply/return temp · Chiller load · Compressed air and vacuum pump kW",
        whatGoesWrong:
          "Multiple batch reactors calling for steam or chilled brine at the same time create header pressure drops and utility peaks that slow every batch on the floor.",
        howWeCapture:
          "Stamped models utility demand alongside the batch schedule, smoothing simultaneous steam and cooling spikes so boilers and chillers run steadier and batch cycle times stay predictable.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro:
      `Batch and specialty chemical plants already log temperatures, pressures, flows and lab assays across DCS/SCADA historians, batch reports and LIMS. Stamped aligns those records onto one timeline to build a world model from reaction, heat-transfer and separation physics calibrated on the plant's own batches.${WORLD_MODEL_DIGITAL_TWIN_GLOSS}`,
    sheetLabels: ["Batch log", "Column DCS", "LIMS assay", "Boiler log", "CMMS", "Batch report"],
    rows: [
      {
        record: "DCS / SCADA historian and batch logs",
        tellsModel: "Reactor temperature curves, jacket flows, addition rates, column temps, reflux ratios, vacuum and cycle times",
      },
      {
        record: "LIMS / QC assay sheets",
        tellsModel: "Raw-material purity, in-process conversion checks, GC/HPLC purity, off-spec and rework batches",
      },
      {
        record: "Boiler and utility logs",
        tellsModel: "Reboiler steam tonnes, boiler fuel use, chilled-brine and cooling-water temps, power sub-meters",
      },
      {
        record: "Maintenance and CMMS logs",
        tellsModel: "Heat-exchanger and jacket cleaning dates, seal and pump maintenance, agitator and vacuum-pump faults",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro: "Steam, cooling water and power are counted inside every recommendation across all four agents alongside yield, purity and cycle time.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Brings every batch closer to the plant's best runs and cuts reboiler steam and cooling waste.",
        bullets: [
          "Tracks reactor heat-transfer performance and recommends tested jacket-temperature and feed-addition profiles inside thermal safety limits.",
          "Recommends tested reflux and reboiler-steam targets on distillation columns to hold purity spec with less energy and shorter run time.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Cuts off-spec batches and rework by catching selectivity and separation drift before the batch finishes.",
        bullets: [
          "Compares live reactor and column curves against past high-yield, on-spec batches to flag drift while corrective action is still possible.",
          "Connects impurity spikes back to feedstock lot, temperature overshoot or cut-point timing.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Smooths batch schedules across reactors, distillation columns and shared steam/cooling utilities.",
        bullets: [
          "Tests reactor start staggering on the world model so simultaneous heating or cooling peaks do not starve the steam header or chillers.",
          "Sequences product campaigns to cut vessel changeovers, washouts and idle column hours.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Spots jacket fouling, exchanger scaling and rotating-equipment wear before they stretch cycle times or trip a batch.",
        bullets: [
          "Tracks declining jacket heat-transfer coefficients, rising pump amps and vacuum-pump drift across batches.",
          "Recommends cleaning and seal maintenance in planned campaign windows rather than mid-batch.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against signed process, purity and safety limits. Unsafe candidates are stopped by those limits; several safe options clear every limit, and Stamped selects the best safe one for the plant engineer to approve.",
    headline: "Feed purity is higher on this batch. The distillation column is still on the high reflux ratio from the last lot.",
    tag: "Distillation · Excess reboiler steam and longer batch time",
    found:
      "Upstream conversion and in-process GC samples show lower light-impurity load in this batch, while the column remains on the conservative reflux ratio used for the previous lower-purity lot.",
    opportunity:
      "Keeping excess reflux burns extra reboiler steam and cooling water and holds the column longer than needed before the next reactor batch is ready to transfer.",
    capture:
      "The process engineer approves. Reflux ratio and reboiler steam step down to the tested profile while overhead temperature and purity margins are monitored. Safety, pressure and purity limits stay with the plant.",
    limits: [
      "Predicted overhead purity stays inside customer spec",
      "Column pressure drop stays below flooding limit",
      "Reboiler temperature stays below thermal-degradation limit",
    ],
    tested: 30,
    stopped: 17,
    passed: 13,
    bestLabel: "Best of 13 safe",
  },
  results: {
    heading: "Start with a site survey on your floor",
    showFloorFigures: false,
    howWeStart:
      "Stamped's first deployments are in auto component plants. In chemical plants we start with a site survey on your floor, a written read-out using your existing DCS and lab records, and an 8 to 12 week paid pilot on one reactor-and-column train before scaling across the whole plant.",
    startSteps: [
      { title: "Site survey on your floor", body: "Process engineers map reactor, column and utility records with Stamped." },
      { title: "Written read-out", body: "Where yield, cycle time and steam losses show up in your batch and historian data." },
      { title: "8 to 12 week paid pilot", body: "One reactor-and-column train before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "sis",
      question: "Does Stamped replace our DCS, PLC or safety instrumented system (SIS)?",
      answer:
        "No. Stamped works alongside your existing DCS, PLC and SIS, reading historian and lab records and sending tested recommendations to your engineers and operators, who decide. Safety interlocks stay with your plant's own safety systems.",
    },
    {
      id: "deployed",
      question: "Has Stamped deployed in chemical plants yet?",
      answer:
        "Stamped's first deployments are with auto component makers. In chemical plants we start with a site survey on your floor and a written read-out on your own batch and utility logs before any paid pilot begins.",
    },
    {
      id: "multi-product",
      question: "Does Stamped work for multi-product batch reactors as well as continuous distillation?",
      answer:
        "Yes. The world model conditions on product recipe, feedstock assay and equipment state (such as jacket fouling), so it handles multi-product batch trains as well as continuous columns.",
    },
    {
      id: "ambient",
      question: "How does Stamped account for summer cooling-water and ambient shifts?",
      answer:
        "Ambient and cooling-water temperatures are inputs to the world model, so heating, cooling and utility-staggering recommendations adjust automatically as seasonal conditions change.",
    },
  ],
  closing: {
    heading: "See where yield, cycle time and steam are lost on your train.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore chemicals",
};