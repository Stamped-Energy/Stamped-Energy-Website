import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_DIGITAL_TWIN_GLOSS } from "./world-model-gloss";

export const automotiveIndustryPage: IndustryPageData = {
  slug: "automotive",
  path: "/industries/automotive",
  breadcrumbLabel: "Auto components",
  seo: {
    absoluteTitle: "Industrial AI for forging and auto component plants in India | Stamped",
    description:
      "AI for forging, heat treatment, casting and machining plants in India. Cut scrap, press stops and energy waste using records the plant already keeps.",
    keywords: [
      "industrial AI for forging and auto component plants India",
      "forging plant software India",
      "heat treatment software India",
      "auto component manufacturing software",
    ],
  },
  hero: {
    title: "Forging, heat treatment, casting and machining, run as one plant.",
    lead:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes. Built first for auto component makers supplying OEMs, where a short press stop or furnace drift can turn into a rejected lot two days later.",
    imageSrc: "/industries/forging.jpg",
    imageAlt: "Forging press line in an auto component plant",
  },
  loss: {
    heading: "Where scrap, press stops and energy waste begin",
    intro:
      "In an auto component plant, a defect rarely starts where it is found. A billet heated too hot during a press stoppage, a die wearing past its window, or a quench delay that stretches by seconds shows up only after heat treatment or final inspection, when the metal, fuel and machine hours are already spent.",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Billet heating (press stop holds billets hot)",
          "Closed-die forging (scale and flash climb)",
          "Heat treatment & quench (grain growth and uneven hardness)",
          "Final inspection (lot rejected, OEM PPM climbs)",
        ],
      },
      {
        label: "Caught at the heater",
        stages: [
          "Billet heating (burner setback tested and approved for the stop)",
          "Closed-die forging (billet temp back in window on restart)",
          "Heat treatment & quench (hardness and case depth hold)",
          "Final inspection (lot clears)",
        ],
      },
    ],
    stages: [
      {
        id: "forging",
        title: "Billet heating and closed-die forging",
        variables: "Billet exit temp · Induction / furnace soak time · Die temp · Press tonnage · Flash weight",
        whatGoesWrong:
          "When a forging press pauses for a die check or trim-press jam, billets left in the heater soak past their window. Overheated billets build heavy scale, speed up die wear and enter forging with coarse grain. Cold billets spike press tonnage and cause underfill.",
        howWeCapture:
          "Stamped learns how each heater cools and recovers during stops, tests a safe setback on the world model so billets stay forgeable on restart, and sends the operator the exact holding setting to approve.",
      },
      {
        id: "heat-treatment",
        title: "Heat treatment, carburising and quenching",
        variables:
          "Austenitising zone temps · Furnace atmosphere / carbon potential · Transfer and quench delay · Quench oil temp and agitation · Tempering soak",
        whatGoesWrong:
          "Furnace zones drift between part families, and a burner left set for a heavier load overheats the next batch. Small shifts in transfer time or quench oil temperature push surface hardness, core hardness or effective case depth outside OEM specification, often caught only when destructive lab tests return hours later.",
        howWeCapture:
          "Stamped links furnace zone logs, quench bath temperatures and metallurgical lab results into one model, flags loads drifting toward hardness or case-depth limits while the batch is still in process, and recommends tested zone or soak adjustments inside signed limits.",
      },
      {
        id: "casting",
        title: "Die casting and rubber moulding",
        variables: "Melt / holding furnace temp · Die thermal map · Shot velocity and intensification pressure · Compound batch and cure profile",
        whatGoesWrong:
          "In high-pressure die casting, die temperature swings after shift starts or short pauses drive cold shuts and soldering, while gas trapped during the shot shows up as porosity. In rubber moulding, compound viscosity varies by batch while press cure time stays fixed, producing under-cured rejects or wasted press time.",
        howWeCapture:
          "Stamped models die thermal behaviour and cure response from cell logs and inspection records, recommending warmup, spray or cure adjustments before porosity or cure defects build up across a shift.",
      },
      {
        id: "machining",
        title: "CNC machining and final inspection",
        variables: "Spindle load · Tool wear / insert count · Cycle time · Coolant temp · CMM and gauge rejection codes (PPM)",
        whatGoesWrong:
          "Hardness variation from heat treatment and dimensional drift from worn forging dies arrive at CNC cells as broken inserts, chatter and bore or concentricity rejects. Because machining and forging logs sit in separate sheets, teams adjust tool offsets while the upstream cause keeps running.",
        howWeCapture:
          "Stamped traces machining rejection codes and spindle-load spikes back to the upstream forging die, billet lot or heat-treat load that produced them, so the fix happens where the variation starts.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro:
      `Auto component plants already log almost everything needed to catch drift early, spread across PLC historians, furnace charts, lab sheets, MES terminals and energy meters. Stamped joins those records onto one shift clock and builds a world model of the whole plant from the physics of each process and the plant's own runs.${WORLD_MODEL_DIGITAL_TWIN_GLOSS}`,
    sheetLabels: ["PLC trace", "Furnace chart", "Lab sheet", "MES log", "Energy meter", "ERP orders"],
    rows: [
      {
        record: "PLC / SCADA and pyrometer logs",
        tellsModel: "Billet exit temperature, induction kW, press tonnage, furnace zone profiles, quench oil temperature and cycle timing",
      },
      {
        record: "Metallurgical lab and CMM / QMS sheets",
        tellsModel: "Surface and core hardness, case depth, microstructure pass/fail, dimensional drift and OEM rejection codes (PPM)",
      },
      {
        record: "MES, shift logs and downtime codes",
        tellsModel: "Die changes, trim-press jams, unscheduled stops, operator notes and scrap counts by part number and cavity",
      },
      {
        record: "Sub-meters and utility logs",
        tellsModel: "kWh per tonne across induction heaters, holding furnaces, compressors and cooling towers, aligned to tariff windows",
      },
      {
        record: "ERP orders and CMMS maintenance logs",
        tellsModel: "Dispatch due dates, steel heat numbers, die shot counts, preventive maintenance windows and bearing or hydraulic alerts",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro:
      "Energy is counted inside every recommendation across all four agents, so a change that saves fuel never pushes hardness out of spec or delays an OEM dispatch.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps heating, forging, heat treatment and casting runs inside their best operating window.",
        bullets: [
          "Watches billet temperature, furnace zone profiles and press cycle time against steel grade and part weight, recommending tested settings that cut fuel and kWh per good part.",
          "Flags furnaces still held at the previous part family's temperature during changeovers and recommends the exact ramp down inside thermal limits.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Catches lots drifting toward scrap or OEM PPM rejections before parts leave the line.",
        bullets: [
          "Tracks die-wear trends, quench cooling rates and post-heat-treat hardness against historical passing lots to flag drift while the load is still in the furnace or quench tank.",
          "Traces final-inspection and machining rejection spikes back to the upstream billet heat, die cavity or furnace zone that caused them.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Balances OEM schedules, die changeovers, furnace loads and power tariffs across the whole plant.",
        bullets: [
          "Tests schedule changes on the world model before committing: moving a job to another press, grouping parts that share a furnace temperature, or shifting heavy induction loads into off-peak tariff hours.",
          "Rebuilds the shift plan quickly after an unscheduled press or furnace trip so urgent OEM dispatches stay on time.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Spots wear and utility losses early so stops happen in planned windows, not mid-shift.",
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
      "Every recommendation is tested on the world model against limits the plant signs beforehand. Unsafe candidates are stopped by those limits; several pass every limit, and Stamped selects the best safe option for the shift team to approve.",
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
    bestLabel: "Best of 11 safe",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    forgingLineNote: "On one forging line, overheating scrap fell by about 54%, from 2.8% to 1.3%.",
    howWeStart:
      "Every engagement starts with a site survey on the floor and a written read-out of where losses sit, using the records the plant already keeps. Paid pilots run 8 to 12 weeks on one line or shop before expanding across the whole plant.",
  },
  faq: [
    {
      id: "scrap-ppm",
      question: "How does Stamped reduce scrap and OEM PPM in forging and heat treatment plants?",
      answer:
        "Stamped builds a world model of the forging, heating and heat-treatment stages from existing PLC, furnace, lab and inspection logs, then catches temperature, die-wear and quench drift before a lot fails. Every recommended adjustment is tested against signed limits before the team approves it.",
    },
    {
      id: "casting",
      question: "Does Stamped work for die casting and rubber moulding?",
      answer:
        "Yes. The site survey identifies which signals drive scrap and cycle time on those cells, such as die temperature and shot profile in die casting, or compound batch and cure settings in rubber moulding, and models them the same way.",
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
        "A paid pilot runs 8 to 12 weeks, starting from a site survey and a written read-out on the plant's own records so the team sees the first tested recommendations inside that window.",
    },
    {
      id: "part-numbers",
      question: "Can Stamped handle plants with hundreds of part numbers and frequent die changes?",
      answer:
        "Yes. The world model conditions on part family, steel grade, weight and die history rather than assuming one fixed recipe, so recommendations adjust when a press or furnace changes over to the next job.",
    },
  ],
  closing: {
    heading: "See where losses sit on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore auto components",
};