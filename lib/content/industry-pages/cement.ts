import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_DIGITAL_TWIN_GLOSS } from "./world-model-gloss";

export const cementIndustryPage: IndustryPageData = {
  slug: "cement",
  path: "/industries/cement",
  breadcrumbLabel: "Cement",
  seo: {
    absoluteTitle: "Industrial AI for cement kilns and grinding mills | Stamped",
    description:
      "AI for cement plant operations: steadier kiln burning zones, tighter free lime and lower heat and mill power per tonne, from records the plant already keeps.",
    keywords: ["cement kiln AI", "cement plant optimisation India", "free lime kiln control"],
  },
  hero: {
    title: "A steadier kiln shows up in every tonne.",
    lead:
      "Stamped finds what could run better in your plant, recommends improvements and tests them before the line changes. Our first deployments are in auto components; in cement plants we start with a site survey on your floor and a written read-out of where we would begin.",
    imageSrc: "/industries/plant/cement/ash-grove.jpg",
    imageAlt: "Cement plant preheater tower and rotary kiln",
  },
  loss: {
    heading: "Where thermal energy, clinker quality and mill power drift",
    intro:
      "Cement operations live on stability. Small swings in raw-meal chemistry or coal calorific value disturb the precalciner and burning zone, pushing operators to over-burn clinker as a safety margin. Over-burned clinker raises specific heat consumption in the kiln and makes the clinker harder to grind downstream, adding kWh per tonne at the finish mill.",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Preheater & precalciner (raw meal / fuel swing)",
          "Rotary kiln burning zone (over-burning to protect free lime)",
          "Clinker cooler (harder clinker, secondary air swings)",
          "Finish grinding mill (higher kWh/t and lower mill tph)",
        ],
      },
      {
        label: "Caught at the kiln",
        stages: [
          "Preheater & precalciner (calciner fuel trimmed early)",
          "Rotary kiln burning zone (steady torque and free lime)",
          "Clinker cooler (steady secondary air temp)",
          "Finish grinding mill (lower kWh/t at target Blaine)",
        ],
      },
    ],
    stages: [
      {
        id: "preheater",
        title: "Raw meal, preheater and precalciner",
        variables: "Lime saturation factor (LSF) · Silica and alumina moduli · Preheater cyclone temps and draft · Precalciner O2 and fuel split",
        whatGoesWrong:
          "Raw-meal chemistry and alternative-fuel or coal moisture vary between shifts, disturbing calcination degree before material even enters the kiln. Excess draft or O2 carries heat out of the preheater stack.",
        howWeCapture:
          "Stamped models the coupling between raw-meal lab samples, fuel split and preheater draft, recommending early calciner and ID-fan adjustments inside safe CO and draft limits.",
      },
      {
        id: "kiln",
        title: "Rotary kiln burning zone and clinker cooler",
        variables:
          "Burning zone temp · Kiln main-drive torque · Back-end O2 / NOx · Clinker free lime (%) · Cooler grate speed and secondary air temp",
        whatGoesWrong:
          "When kiln torque or free lime starts to drift, operators naturally add fuel to stay safe. That over-burning raises kcal per kg clinker, stresses refractory coating and produces dense, hard-to-grind clinker.",
        howWeCapture:
          "Stamped links DCS trends with hourly free-lime lab results to catch burning-zone drift earlier, recommending tested fuel, feed and cooler-grate adjustments that hold free lime in band without over-burning.",
      },
      {
        id: "mill",
        title: "Finish grinding (VRM and ball mills)",
        variables: "Mill kWh per tonne · Feed rate (tph) · Separator speed · Mill differential pressure / vibration · Blaine fineness and 45-micron residue",
        whatGoesWrong:
          "Harder clinker from kiln swings, worn grinding elements or conservative separator settings cause high circulating load, over-grinding beyond target Blaine and high power per tonne.",
        howWeCapture:
          "Stamped models mill throughput and fineness against clinker grindability and separator settings, recommending feed and separator adjustments that hit target Blaine at lower kWh per tonne.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro:
      `Cement plants run rich DCS historians alongside hourly XRF and free-lime lab sheets. Stamped joins those streams onto one timeline to build a world model from pyro-processing and grinding physics calibrated on the plant's own runs.${WORLD_MODEL_DIGITAL_TWIN_GLOSS}`,
    sheetLabels: ["Kiln DCS", "XRF lab", "Fuel log", "Mill historian", "Stoppage log", "CMMS"],
    rows: [
      {
        record: "Kiln and mill DCS historian",
        tellsModel: "Preheater temps, kiln torque, fuel feed, cooler grate speed, secondary air temp, mill vibration and separator speed",
      },
      {
        record: "XRF and quality lab logs",
        tellsModel: "Raw-meal LSF/SM/AM, clinker free lime, C3S/alite trends, Blaine fineness and residue",
      },
      {
        record: "Energy and fuel logs",
        tellsModel: "Specific heat consumption (kcal/kg clinker), mill kWh/tonne, coal and AFR calorific values",
      },
      {
        record: "Stoppage and CMMS logs",
        tellsModel: "Kiln stops, cyclone blockages, refractory campaigns, mill liner wear and ID-fan or cooler maintenance",
      },
    ],
  },
  agents: {
    heading: "Four agents working on the same model",
    intro: "Thermal and electrical energy are counted inside all four agents alongside clinker quality and kiln availability.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Keeps specific heat consumption and mill kWh per tonne down by holding the burning zone and grinding circuit steady.",
        bullets: [
          "Recommends tested fuel-split, kiln-feed and cooler-grate adjustments when coal quality or raw-meal burnability shifts.",
          "Tunes separator speed and mill feed targets inside vibration and differential-pressure limits to stop over-grinding.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Holds clinker free lime and cement fineness inside target bands with less over-burning.",
        bullets: [
          "Predicts free-lime drift between hourly lab samples from kiln torque, burning-zone and preheater trends.",
          "Connects finish-mill Blaine and residue swings back to clinker burning conditions and gypsum/additive ratios.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Aligns kiln runs, grinding campaigns, silo stocks and power tariffs across the plant.",
        bullets: [
          "Tests finish-mill campaign schedules on the world model to shift high-kWh grinding into off-peak tariff windows while keeping dispatch silos full.",
          "Plans raw-mill and coal-mill runs around kiln feed demand and scheduled stops.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Flags developing kiln, cooler, fan and mill faults before they force a costly kiln stoppage.",
        bullets: [
          "Watches kiln shell hot spots, ID-fan vibration, cooler hydraulic pressure and VRM roller pressure trends to surface early wear.",
          "Stages maintenance findings with the supporting historian trace so work fits planned shutdown windows.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Candidate kiln and mill adjustments are tested on the world model against signed process and safety limits. Multiple safe adjustments clear every limit, and Stamped presents the best safe one for the CCR operator to approve.",
    headline: "Clinker free lime is staying well below the upper band. Kiln firing is still set for the last wet-coal shift.",
    tag: "Rotary kiln · Over-burning and extra heat per kg clinker",
    found:
      "Coal moisture has returned to normal after the previous shift, and kiln torque plus recent lab samples show clinker is running over-burned with free lime near the lower edge.",
    opportunity:
      "Holding excess kiln fuel burns extra kcal per kg clinker and produces harder clinker that will raise finish-mill power per tonne over the next shift.",
    capture:
      "The CCR operator approves. Kiln main-burner fuel trims inside the tested step while cooler grate speed holds secondary air steady. Free-lime, CO and kiln-torque limits stay with the plant.",
    limits: [
      "Predicted free lime stays inside target band",
      "Back-end CO stays below trip limit",
      "Kiln torque and burning-zone temperature stay inside stable coating envelope",
    ],
    tested: 30,
    stopped: 19,
    passed: 11,
    bestLabel: "Best of 11 safe",
  },
  results: {
    heading: "Start with a site survey on your floor",
    showFloorFigures: false,
    howWeStart:
      "Stamped's first deployments are in auto component plants. In cement plants we start with a site survey on your floor, a written read-out on your own DCS and lab records, and an 8 to 12 week paid pilot on one kiln line or grinding circuit before scaling across the whole plant.",
    startSteps: [
      { title: "Site survey on your floor", body: "CCR and process engineers map kiln, cooler and mill records with Stamped." },
      { title: "Written read-out", body: "Where thermal drift, free-lime swings and mill power losses show up in your historian and lab data." },
      { title: "8 to 12 week paid pilot", body: "One kiln line or grinding circuit before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "control",
      question: "Does Stamped replace our kiln DCS or existing APC / expert system?",
      answer:
        "No. Stamped works alongside the DCS and any control loops already running in the central control room, reading historian and lab records and sending tested recommendations to your operators, who decide.",
    },
    {
      id: "deployed",
      question: "Has Stamped deployed in cement plants yet?",
      answer:
        "Stamped's first deployments are in auto component plants. In cement we begin with a site survey on your floor and a written read-out built from your own DCS and quality lab logs before any paid pilot begins.",
    },
    {
      id: "vrm-ball",
      question: "Can Stamped work with both ball mills and vertical roller mills (VRMs)?",
      answer:
        "Yes. The world model is calibrated on the specific grinding circuit's historian and Blaine/residue records, whether a ball mill with dynamic separator or a VRM.",
    },
    {
      id: "afr",
      question: "How does Stamped handle alternative fuels (AFR) and variable coal quality?",
      answer:
        "By modelling precalciner and burning-zone response against recorded fuel mix, moisture and draft trends, Stamped flags thermal shifts earlier so operators do not have to rely on heavy over-burning margins.",
    },
  ],
  closing: {
    heading: "See where heat and mill power are lost on your line.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore cement",
};