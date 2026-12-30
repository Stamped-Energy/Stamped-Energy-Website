import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_DIGITAL_TWIN_GLOSS } from "./world-model-gloss";

export const steelIndustryPage: IndustryPageData = {
  slug: "steel",
  path: "/industries/steel",
  breadcrumbLabel: "Steel",
  seo: {
    absoluteTitle: "Industrial AI for steel melt shops and rolling mills | Stamped",
    description:
      "AI for steel plants: EAF and induction melt shops, ladle refining and rolling mills, with charge mix, tap temperature and yield modelled from plant records.",
    keywords: ["steel plant AI India", "EAF melt shop software", "rolling mill optimisation"],
  },
  hero: {
    title: "Melt shop, ladle and rolling mill, planned as one.",
    lead:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes. Our first deployments are in auto components; in steel plants we start with a site survey on your floor and a written read-out of where we would begin.",
    imageSrc: "/industries/plant/steel/melt.jpg",
    imageAlt: "Molten steel in a melt shop",
  },
  loss: {
    heading: "Where power per tonne, alloy cost and mill yield are lost",
    intro:
      "A steel plant loses money in the handoffs between shops. A scrap-and-DRI charge mix that varies by heat forces extra power and oxygen in the furnace; a ladle held waiting for the caster loses superheat and burns electrodes; a billet charged cold into the reheat furnace burns extra fuel, builds scale and enters the rolling stands outside its temperature window.",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Melt shop (superheat raised as a safety buffer)",
          "Ladle refining (extra holding time while caster catches up)",
          "Reheat furnace (cold-charged billets soak unevenly)",
          "Rolling mill (temperature drop causes stand overload and a cobble)",
        ],
      },
      {
        label: "Caught at the melt shop",
        stages: [
          "Melt shop (tap temp timed to caster arrival)",
          "Ladle refining (chemistry and superheat hit on schedule)",
          "Reheat furnace (hot-charging share raised inside skid-mark limits)",
          "Rolling mill (steady rolling temp, full mill yield)",
        ],
      },
    ],
    stages: [
      {
        id: "melt",
        title: "Charge mix and melting (EAF and induction furnaces)",
        variables:
          "Scrap / DRI / pig iron charge mix · Power-on time · Tap-to-tap time · kWh per tonne · Oxygen and carbon injection · Tap temperature",
        whatGoesWrong:
          "Incoming scrap density and DRI metallisation vary from heap to heap, so melters add extra power-on minutes and tap hotter than the caster needs just to avoid a cold heat. That extra superheat raises specific power consumption, electrode and refractory wear, and slag iron loss.",
        howWeCapture:
          "Stamped models melting energy and tap temperature against charge mix and furnace condition from past heats, recommending charge and power profiles that hit target tap temperature without carrying unnecessary thermal margin.",
      },
      {
        id: "ladle",
        title: "Ladle metallurgy and chemistry trimming",
        variables:
          "Spectrometer bath chemistry (C, Mn, Si, S, P) · Ferro-alloy and aluminium additions · Argon purging · Ladle residence time · Superheat at caster",
        whatGoesWrong:
          "Alloy additions often aim high inside the grade band to avoid a re-blow or downgraded heat, increasing ferro-alloy spend per tonne. When melt-shop pacing drifts from the continuous caster, ladles sit waiting, losing temperature and needing extra reheating at the ladle furnace.",
        howWeCapture:
          "Stamped uses past spectrometer results and alloy recovery rates to recommend tighter, tested trim additions inside grade limits, while pacing furnace tap times to real caster speed.",
      },
      {
        id: "reheat",
        title: "Reheat furnace and hot charging",
        variables:
          "Billet entry temp (hot vs cold charge) · Preheating, heating and soaking zone temps · Air-fuel ratio · Discharge temp · Scale loss",
        whatGoesWrong:
          "Billets cool in the yard when mill and caster schedules drift apart, forcing the reheat furnace to burn extra fuel and soak longer. Running zones too hot or with excess air increases scale loss and creates skid marks that disturb rolling.",
        howWeCapture:
          "Stamped models furnace zone heat transfer against billet entry temperature, steel grade and mill rolling pace, recommending zone temperatures and air-fuel targets that cut specific fuel consumption while delivering uniform discharge temperature.",
      },
      {
        id: "mill",
        title: "Rolling mill stands and cooling bed",
        variables: "Entry and finishing stand temps · Mill motor amps · Roll-pass wear · Cobble and miss-roll logs · Yield (%) and section tolerances",
        whatGoesWrong:
          "A billet arriving slightly cold or unevenly soaked spikes stand current, accelerates roll wear and triggers cobbles that stop the entire mill while upstream billets sit cooking in the reheat furnace.",
        howWeCapture:
          "Stamped links reheat discharge temperatures, mill motor loads and cobble logs to flag stand overload and roll-wear drift before a miss-roll occurs. Once the team has approved the setback, it keeps running it during later mill stops, inside the limits the team signed.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro:
      `Steel melt shops and rolling mills already log every heat, chemistry sample and stand current across SCADA, Level 2 historians, spectrometer systems and energy meters. Stamped aligns those logs onto one plant clock to build a world model from process physics and the plant's own heats.${WORLD_MODEL_DIGITAL_TWIN_GLOSS}`,
    sheetLabels: ["Furnace SCADA", "Spectrometer", "Caster log", "Mill PLC", "Power meters", "CMMS"],
    rows: [
      {
        record: "EAF / induction furnace SCADA and Level 2 logs",
        tellsModel: "Charge weights, power-on minutes, kWh per heat, oxygen/fuel flow, tap temperature and tap-to-tap delays",
      },
      {
        record: "Spectrometer and LIMS chemistry sheets",
        tellsModel: "Bath samples before and after ladle trimming, ferro-alloy additions, alloy recovery and downgraded heats",
      },
      {
        record: "Caster and reheat furnace historian",
        tellsModel: "Casting speed, billet hot-charge share, furnace zone temperatures, fuel flow and air-fuel ratio",
      },
      {
        record: "Rolling mill PLC and downtime logs",
        tellsModel: "Stand motor amps, finishing temperatures, roll changes, cobble counts and yield per shift",
      },
      {
        record: "Power meters, tariff schedules and CMMS",
        tellsModel: "Peak demand, kWh per tonne across melt shop and mill, transformer and refractory wear logs",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro:
      "Energy is counted inside every recommendation across all four agents, tying power per tonne and reheat fuel directly to yield, chemistry and caster pacing.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Tightens specific power, fuel and tap-to-tap discipline across the melt shop and reheat furnace.",
        bullets: [
          "Models kWh per tonne and fuel per tonne by charge mix, billet size and grade, recommending tested power and zone-temperature settings inside thermal limits.",
          "Flags reheat zones holding excess temperature during rolling delays and recommends tested setback profiles that protect billet discharge quality on restart.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Keeps heat chemistry, superheat and rolling dimensions inside grade limits with less alloy and scale loss.",
        bullets: [
          "Tracks ferro-alloy recovery across recent heats to recommend tighter trim additions that hold grade chemistry without over-alloying.",
          "Connects rolling section defects and surface scale back to reheat soak time, air-fuel ratio and billet entry temperature.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Synchronises melt shop, ladle furnace, caster and rolling mill so hot metal does not wait.",
        bullets: [
          "Tests heat sequences, grade transitions and hot-charging schedules on the world model to cut ladle waiting time and cold-yard reheating.",
          "Aligns heavy melt-shop power draws with utility demand windows and planned roll changes without missing dispatch dates.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Catches refractory, transformer, roll and hydraulic degradation before a mid-heat or mid-bar stop.",
        bullets: [
          "Watches furnace cooling-water Delta-T, electrode consumption anomalies, hydraulic pressure and mill stand motor currents to flag developing faults early.",
          "Recommends maintenance windows aligned with scheduled roll passes or grade changes so unplanned mill stops drop.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Before any change touches a furnace or rolling schedule, Stamped tests candidate settings on the world model against limits signed by the plant team. Unsafe options are blocked; multiple safe options clear every limit, and Stamped brings the best safe one for approval.",
    headline: "The rolling mill is down for a stand roll change. The reheat furnace soaking zone is still at rolling temperature.",
    tag: "Reheat furnace · Excess fuel and scale loss",
    found:
      "The rolling mill has paused for a planned stand change while the reheat furnace soaking and heating zones remain at full discharge temperature. Billets in the soaking zone will accumulate heavy scale if held at this firing rate.",
    opportunity:
      "Stepping down zone temperatures and trimming excess air during the stop cuts fuel consumption and scale loss without letting billets cool below rolling entry temperature.",
    capture:
      "The furnace engineer approves. Zone temperatures step down to the tested holding profile and ramp back ahead of mill restart. Minimum discharge temperature and furnace pressure limits stay with the plant.",
    limits: [
      "Billet core-to-surface temperature difference stays within rolling stand limit",
      "Discharge temperature stays above minimum rolling window on restart",
      "Air-fuel ratio stays inside safe combustion and low-scale band",
    ],
    tested: 30,
    stopped: 18,
    passed: 12,
    bestLabel: "Best of 12 safe",
  },
  results: {
    heading: "Start with a site survey on your floor",
    showFloorFigures: false,
    howWeStart:
      "Stamped's first deployments are in auto component plants. In steel plants we start the same way: a site survey on your floor, a written read-out using your own melt-shop and mill records, and an 8 to 12 week paid pilot on one shop or furnace-to-mill link before scaling across the whole plant.",
    startSteps: [
      { title: "Site survey on your floor", body: "Melt-shop and mill engineers walk the line with Stamped and map which records already exist." },
      { title: "Written read-out", body: "A plain-language report on where power, alloy and yield losses sit in your own heat and mill logs." },
      { title: "8 to 12 week paid pilot", body: "One furnace-to-mill link or shop, scoped with your team before expanding plant-wide." },
    ],
  },
  faq: [
    {
      id: "deployed",
      question: "Has Stamped deployed in steel plants yet?",
      answer:
        "Stamped's first deployments are with auto component makers. In steel plants we start with a site survey on your floor and deliver a written read-out showing where losses sit in your own melt-shop and rolling records before any paid pilot begins.",
    },
    {
      id: "eaf-induction",
      question: "Does Stamped work with both induction furnaces and electric arc furnaces (EAF)?",
      answer:
        "Yes. The world model is built from the physics and historical heat logs of the specific furnace on site, whether an induction furnace melt shop, an EAF with ladle refining, or a reheat furnace feeding a bar, wire-rod or structural rolling mill.",
    },
    {
      id: "control",
      question: "Does Stamped replace our Level 2 furnace or rolling mill control system?",
      answer:
        "No. Stamped runs alongside existing PLC, SCADA and Level 2 automation systems, reading their logs and sending tested recommendations to melt-shop and mill engineers, who approve every change.",
    },
    {
      id: "records",
      question: "What records do we need for a steel plant site survey?",
      answer:
        "Existing heat sheets, furnace SCADA or PLC logs, spectrometer chemistry records, reheat furnace zone logs, mill cobble/downtime sheets and power/fuel meters are enough to assess where the largest energy and yield losses sit.",
    },
    {
      id: "scrap-dri",
      question: "How does Stamped handle variable scrap and DRI quality in Indian steel plants?",
      answer:
        "The world model uses recorded charge mixes, heap or supplier tags where available, and how power draw behaves during each heat, so recommendations adapt to actual melt conditions instead of assuming uniform scrap.",
    },
  ],
  closing: {
    heading: "See where power and yield are lost on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore steel",
};