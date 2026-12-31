import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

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
    title: "Save power and steel from melt shop to rolling mill.",
    lead:
      "Stamped recommends changes that cut power per tonne, alloy use and rolling losses from the melt shop to the mill, and tests each one before your engineers approve it. Our first plants were auto component makers, so in steel we begin with a site survey of your records.",
    imageSrc: "/brand/v2/story-hot-bar.jpg",
    imageAlt: "Glowing heated steel bar moving along a roller line out of a reheating furnace",
  },
  loss: {
    heading: "Where a steel plant loses power, alloy and yield",
    intro:
      "Melt shop and mill crews can each meet their own targets while the steel gets colder between them. A billet left to cool in the yard then needs extra fuel in the reheat furnace and may reach the stands at the wrong temperature.",
    stringUnit: "billet",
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
          "Rolling mill (steady rolling temperature, less scale and fewer cobbles)",
        ],
      },
    ],
    stages: [
      {
        id: "melt",
        title: "Charge mix and melting",
        visualSrc: "/brand/v2/plant/home/arc-furnace-bay-ink.webp",
        visualAlt: "Isometric drawing of an electric arc furnace with three electrodes, a receiving ladle and a transformer",
        variables:
          "Scrap / DRI / pig iron charge mix, Power-on time, Tap-to-tap time, kWh per tonne, Oxygen and carbon injection, Tap temperature",
        chips: ["Charge mix", "kWh/t", "Tap temp", "Tap-to-tap"],
        summary:
          "Variable scrap and DRI force extra power-on minutes and hotter taps than the caster needs.",
        captureShort:
          "Tests charge mixes and melting power so each heat reaches its tap temperature with only the margin your melters set.",
        whatGoesWrong:
          "Incoming scrap density and DRI metallisation vary from heap to heap, so melters add extra power-on minutes and tap hotter than the caster needs just to avoid a cold heat. That extra superheat raises specific power, electrode and refractory wear, and slag iron loss.",
        howWeCapture:
          "Stamped models melting energy and tap temperature against charge mix and furnace condition from past heats, recommending charge and power profiles that hit target tap temperature while keeping the margin your melters set.",
      },
      {
        id: "ladle",
        title: "Ladle metallurgy and chemistry trimming",
        visualSrc: "/brand/v2/plant/home/ladle-furnace-ink.webp",
        visualAlt: "Isometric drawing of a ladle refining furnace: a ladle on its car under a lid with three electrodes, with an alloy feed",
        variables:
          "Bath chemistry (C, Mn, Si, S, P), Ferro-alloy additions, Argon purging, Ladle residence time, Superheat at caster",
        chips: ["Bath chemistry", "Alloy trim", "Argon purge", "Superheat"],
        summary:
          "Alloy additions aim high inside the grade band, and ladles lose heat while waiting on the caster.",
        captureShort:
          "Recommends tighter trim additions and paces tap times to real caster speed.",
        whatGoesWrong:
          "Alloy additions often aim high inside the grade band to avoid extra ladle treatment or a downgraded heat, increasing ferro-alloy spend per tonne. When melt-shop pacing drifts from the continuous caster, ladles sit waiting, losing temperature and needing extra reheating.",
        howWeCapture:
          "Stamped uses past spectrometer results and alloy recovery rates to recommend tighter, tested trim additions inside grade limits, while pacing furnace tap times to real caster speed.",
      },
      {
        id: "reheat",
        title: "Reheat furnace and hot charging",
        visualSrc: "/brand/v2/plant/home/billet-in-ink.webp",
        visualAlt: "Isometric drawing of billets entering a reheating furnace",
        variables:
          "Billet entry temp, Heating and soaking zone temps, Air-fuel ratio, Discharge temp, Scale loss",
        chips: ["Entry temp", "Zone temps", "Air-fuel", "Scale loss"],
        summary:
          "Billets that cool in the yard need longer heating and more fuel, and long stays at high temperature build up scale.",
        captureShort:
          "Tests zone and air-fuel targets that cut fuel while holding uniform discharge temperature.",
        whatGoesWrong:
          "Billets cool in the yard when mill and caster schedules drift apart, forcing the reheat furnace to burn extra fuel and soak longer. Running zones too hot or with excess air increases scale loss, while uneven heating leaves skid marks and temperature differences across the billet.",
        howWeCapture:
          "Stamped models furnace zone heat transfer against billet entry temperature, steel grade and mill pace, recommending zone temperatures and air-fuel targets that cut specific fuel while delivering uniform discharge temperature.",
      },
      {
        id: "mill",
        title: "Rolling mill stands and cooling bed",
        visualSrc: "/brand/v2/plant/agents/conveyor-ink.webp",
        visualAlt: "Isometric drawing of a rolling-mill transfer line",
        variables: "Entry and finishing temps, Mill motor amps, Roll-pass wear, Cobble logs, Yield and section tolerances",
        chips: ["Stand temp", "Motor amps", "Roll wear", "Yield %"],
        summary:
          "A billet arriving cold or unevenly soaked spikes stand current and triggers cobbles that stop the mill.",
        captureShort:
          "Links reheat discharge, stand load and cobble logs to flag conditions that raise the risk of a miss-roll.",
        whatGoesWrong:
          "A billet arriving slightly cold or unevenly soaked spikes stand current, accelerates roll wear and triggers cobbles that stop the entire mill while upstream billets sit cooking in the reheat furnace.",
        howWeCapture:
          "Stamped links reheat discharge temperatures, mill motor loads and cobble logs to flag conditions that raise the risk of stand overload or a miss-roll.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Furnace SCADA", "Spectrometer", "Caster log", "Mill PLC", "Power meters", "CMMS"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Reheat soak high", fillPct: 0.84, alert: true },
      { label: "Quality margin", value: "Scale loss rising", fillPct: 0.72, alert: true },
      { label: "Energy load", value: "2.1 GJ/h idling", isNumeric: true, fillPct: 0.61 },
      { label: "Production plan", value: "Heat 441 waiting to roll", isNumeric: true, fillPct: 0.48 },
    ],
    rows: [
      {
        record: "EAF / induction furnace SCADA and Level 2 logs",
        shortRecord: "Furnace SCADA",
        clockStamp: "11:40:07",
        reading: "Tap temperature above target",
        signalReadout: "Charge mix, kWh/t, tap temp",
        laneMotif: "trace",
        laneTag: "+38 °C",
        tellsModel: "Charge weights, power-on minutes, kWh per heat, oxygen and fuel flow, tap temperature and tap-to-tap delays",
      },
      {
        record: "Spectrometer and LIMS chemistry sheets",
        shortRecord: "Spectrometer",
        clockStamp: "Sample 7",
        reading: "One heat off grade",
        signalReadout: "C Mn Si, alloy recovery",
        laneMotif: "samples",
        laneTag: "Off grade",
        tellsModel: "Bath samples before and after ladle trimming, ferro-alloy additions, alloy recovery and downgraded heats",
      },
      {
        record: "Caster and reheat furnace historian",
        shortRecord: "Caster & reheat",
        clockStamp: "11:52",
        reading: "Mill stopped, furnace still firing",
        signalReadout: "Hot-charge share, zone temps",
        laneMotif: "runs",
        laneLabels: ["Heat 41", "Heat 42", "Heat 43", "Stop", "Heat 44", "Heat 45"],
        tellsModel: "Casting speed, billet hot-charge share, furnace zone temperatures, fuel flow and air-fuel ratio",
      },
      {
        record: "Rolling mill PLC and downtime logs",
        shortRecord: "Mill PLC",
        clockStamp: "11:30 to 12:00",
        reading: "Stand motors idling",
        signalReadout: "Stand amps, cobbles, yield",
        laneMotif: "runs",
        laneLabels: ["Billet 41", "Billet 42", "Billet 43", "Stop", "Billet 44", "Billet 45"],
        tellsModel: "Stand motor amps, finishing temperatures, roll changes, cobble counts and yield per shift",
      },
      {
        record: "Power meters, tariff schedules and CMMS",
        shortRecord: "Power & CMMS",
        clockStamp: "11:40",
        reading: "Demand near its peak",
        signalReadout: "Peak demand, refractory wear",
        laneMotif: "energy",
        laneTag: "Peak demand",
        tellsModel: "Peak demand, kWh per tonne across melt shop and mill, transformer and refractory wear logs",
      },
    ],
  },
  agents: {
    heading: "Recommendations across your whole plant",
    intro:
      "Energy is counted inside every recommendation, alongside chemistry and mill yield, so your engineers can compare the tradeoffs before approving a change.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Tightens specific power and reheat fuel across the melt shop and furnace.",
        shortAction: "Tests charge, tap and zone settings to cut kWh and fuel per tonne inside signed limits.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, reheat furnace",
            headerRight: "GJ/t contours",
            xLabel: "Discharge temp (°C)",
            yLabel: "Soak time (min)",
            xTicks: ["1120", "1150", "1180", "1210"],
            yTicks: ["55", "40", "25"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "GJ per rolled tonne",
            contourLevelLabels: { 490: "1.2", 500: "1.3", 510: "1.4", 530: "1.6" },
            annotation: "Chosen setting, lowest fuel inside signed limits",
          },
        },
        bullets: [
          "Models kWh per tonne and fuel per tonne by charge mix, billet size and grade, recommending tested power and zone-temperature settings inside thermal limits.",
          "Flags reheat zones holding excess temperature during rolling delays and recommends tested setback profiles that protect billet discharge quality on restart.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Keeps heat chemistry, superheat and rolling dimensions inside grade limits.",
        shortAction: "Flags rising scale loss and chemistry drift, and traces rolling defects back to their source.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, reheat scale loss",
            headerRight: "18 heats",
            unit: "%",
            uslLabel: "USL 1.20",
            clLabel: "CL 0.85",
            lslLabel: "LSL 0.50",
            flagLabel: "Drift flagged",
            histLabel: "Heat spread",
            annotation: "Four heats climb in a row, flagged before the upper limit",
          },
        },
        bullets: [
          "Tracks ferro-alloy recovery across recent heats to recommend tighter trim additions that hold grade chemistry without over-alloying.",
          "Connects rolling section defects and surface scale back to reheat soak time, air-fuel ratio and billet entry temperature.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Synchronises melt shop, ladle, caster and mill so hot metal does not wait.",
        shortAction: "Tests heat sequences and hot-charge plans after a mill or furnace stop.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Shift schedule, four shops",
            headerRight: "06:00 to 18:00",
            lines: ["EAF-2", "RF-1", "RF-2", "Mill-A"],
            peakLabel: "Peak tariff",
            stopLabel: "Stop",
            stopTime: "09:45",
            movedJob: "H-441",
            otherJobs: ["H-438", "H-439", "H-442", "H-440", "H-444"],
            peakRange: "14:00 to 17:00",
            annotation: "H-441 moves from RF-1 to RF-2 during the delay and reaches the mill at rolling temperature",
          },
        },
        bullets: [
          "Tests heat sequences, grade transitions and hot-charging schedules on the world model to cut ladle waiting time and cold-yard reheating.",
          "Aligns heavy melt-shop power draws with utility demand windows and planned roll changes without missing dispatch dates.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Flags refractory, roll and hydraulic wear early so your team can plan repairs.",
        shortAction: "Tracks furnace shell hot spots, stand current and hydraulic pressure so repairs can go into planned stops.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, stand motor load",
            headerRight: "20-day window",
            unit: "A",
            limitLabel: "Watch limit 1850 A",
            yTicks: ["1950", "1750", "1550"],
            windowLabel: "Planned window",
            windowSub: "Sun 02:00",
            annotation: "Planned window, Sun 02:00, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Watches furnace cooling-water Delta-T, electrode consumption anomalies, hydraulic pressure and mill stand motor currents to flag developing faults early.",
          "Recommends maintenance windows aligned with scheduled roll changes or grade changes so unplanned mill stops drop.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against limits the plant sets beforehand, and candidates outside those limits are set aside. Your engineers approve the recommended change before it reaches the line.",
    headline: "The rolling mill is down for a stand roll change. The reheat furnace soaking zone is still at rolling temperature.",
    tag: "Reheat furnace, Excess fuel and scale loss",
    found:
      "The rolling mill has paused for a planned stand change while the reheat furnace soaking and heating zones remain at full discharge temperature. Billets in the soaking zone will accumulate heavy scale if held at this firing rate.",
    opportunity:
      "Stepping down zone temperatures and trimming excess air during the stop cuts fuel and scale loss without letting billets cool below rolling entry temperature.",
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
    gates: [{ name: "Rolling spread", stops: 7 }, { name: "Discharge heat", stops: 7 }, { name: "Combustion", stops: 4 }],
    action: "Step the reheat furnace down to its holding profile until the mill restarts.",
    signer: "the furnace engineer",
    card: {"agent":"Process agent","where":"reheat furnace","deadline":"Decide by 14:20","title":"Step the soaking zone down to 1,150 °C","why":"A roll change has stopped the mill for 40 minutes. The furnace is still at rolling temperature.","chartTitle":"Billet surface temperature, soaking zone (modelled)","unit":" °C","past":[1198,1200,1203,1207,1212,1218,1223],"leave":[1231,1238,1244,1249,1252,1254],"change":[1212,1190,1170,1158,1152,1150],"limit":1240,"limitLabel":"Scale limit","times":["14:00","14:15","14:45"],"metric":"Fuel this stop","ifLeft":"610 Nm³","withChange":"470 Nm³","rows":[["At risk","Scale on every billet in the soaking zone"],["Limits","Discharge at 1,150 °C or above on restart"],["Undo","Ramp back at any time before the mill restarts"]],"approve":"Approve 1,150 °C","steps":["14:08, mill stop log","14:12, 30 options tested","Fuel and scale at restart"],"chartAlt":"Billet surface temperature, soaking zone. Left alone it reaches 1,254 °C; with the change it reaches 1,150 °C. Scale limit 1,240 °C."},
    bestLabel: "Best of 12 within limits",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    sourceNote: "These results come from the auto component plants where Stamped started. A site survey and paid pilot in your steel plant measure the change against your own baseline.",
    scrapGridCaption: "100 billets that used to be scrapped. The orange ones are now good.",
    energyNote: "Less fuel is burned on billets that are still waiting.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out from the records the plant already keeps. Paid pilots run 8 to 12 weeks on one shop or furnace-to-mill link.",
    startSteps: [
      { title: "Site survey on your floor", body: "Melt-shop and mill engineers walk the line with Stamped and map which records already exist." },
      { title: "Plan for the world model", body: "We agree with your engineers which furnace, spectrometer, reheat and mill records the pilot will use and how the model will be checked against your shops." },
      { title: "8 to 12 week paid pilot", body: "Your team approves tested recommendations for one shop or for the line from reheat furnace to mill, and decides afterwards whether to expand." },
    ],
  },
  faq: [
    {
      id: "deployed",
      question: "Has Stamped deployed in steel plants yet?",
      answer:
        "No. Stamped has not yet deployed in a steel plant, and its first deployments are with auto component makers. In steel plants we start with a site survey on your floor and a written read-out showing where losses sit in your own melt-shop and rolling records before any paid pilot begins.",
    },
    {
      id: "eaf-induction",
      question: "Does Stamped work with both induction furnaces and electric arc furnaces?",
      answer:
        "Yes. The world model is built from the physics and historical heat logs of the specific furnace on site, whether an induction melt shop, an EAF with ladle refining, or a reheat furnace feeding a bar, wire-rod or structural mill.",
    },
    {
      id: "control",
      question: "Does Stamped replace our Level 2 furnace or rolling mill control system?",
      answer:
        "No. Stamped runs alongside existing PLC, SCADA and Level 2 systems, reading their logs and sending tested recommendations to melt-shop and mill engineers, who approve every change.",
    },
    {
      id: "records",
      question: "What records do we need for a steel plant site survey?",
      answer:
        "A site survey can start with the heat sheets, furnace and mill logs, spectrometer results, downtime sheets and power or fuel records you keep. Excel files and paper registers are fine. The written read-out says which losses those records show and where additional records would help.",
    },
    {
      id: "scrap-dri",
      question: "How does Stamped handle variable scrap and DRI quality?",
      answer:
        "The world model uses recorded charge mixes, heap or supplier tags where available, and how power draw behaves during each heat, so recommendations adapt to actual melt conditions instead of assuming uniform scrap.",
    },
    {
      id: "hot-charging",
      question: "Can Stamped help with hot charging between the caster and the reheat furnace?",
      answer:
        "Yes. The world model tests heat sequences and hot-charging plans against billet entry temperature, reheat fuel and mill pace, so fewer billets cool in the yard and the reheat furnace burns less fuel bringing them back up to rolling temperature.",
    },
  ],
  closing: {
    heading: "See where power and yield are lost on your floor.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore steel",
};
