import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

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
    title: "A steadier kiln and mill show up in every tonne.",
    lead:
      "Stamped finds what could run better on the kiln, the cooler and the grinding mills. Every cement engagement opens with a site survey and a written read-out from the kiln and mill records you already keep.",
    imageSrc: "/industries/plant/cement/whr-pipes.jpg",
    imageAlt: "Cement plant preheater towers and conveyor galleries",
  },
  loss: {
    heading: "Where thermal energy, clinker quality and mill power drift",
    intro:
      "Small swings in raw-meal chemistry or coal quality push operators to over-burn. Harder clinker then raises finish-mill kWh per tonne.",
    stringUnit: "tonne",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Preheater and precalciner (raw meal / fuel swing)",
          "Rotary kiln burning zone (over-burning to protect free lime)",
          "Clinker cooler (harder clinker, secondary air swings)",
          "Finish grinding mill (higher kWh/t and lower mill tph)",
        ],
      },
      {
        label: "Caught at the kiln",
        stages: [
          "Preheater and precalciner (calciner fuel trimmed early)",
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
        visualSrc: "/brand/v2/plant/platform/rotary-kiln-ink.webp",
        visualAlt: "Isometric drawing of a rotary kiln and preheater tower",
        variables: "LSF, Silica and alumina moduli, Preheater cyclone temps, Precalciner O2 and fuel split",
        chips: ["LSF", "Cyclone temps", "Calciner O2", "Fuel split"],
        summary:
          "Raw-meal and fuel swings disturb calcination before material enters the kiln, carrying heat out the stack.",
        captureShort:
          "Tests early calciner and ID-fan adjustments inside safe CO and draft limits.",
        whatGoesWrong:
          "Raw-meal chemistry and alternative-fuel or coal moisture vary between shifts, disturbing calcination degree before material even enters the kiln. Excess draft or O2 carries heat out of the preheater stack.",
        howWeCapture:
          "Stamped models the coupling between raw-meal lab samples, fuel split and preheater draft, recommending early calciner and ID-fan adjustments inside safe CO and draft limits.",
      },
      {
        id: "kiln",
        title: "Rotary kiln burning zone and clinker cooler",
        visualSrc: "/brand/v2/plant/assembly/rotary-kiln-1.webp",
        visualAlt: "Isometric drawing of a rotary kiln drum on its supports",
        variables:
          "Burning zone temp, Kiln main-drive torque, Back-end O2 / NOx, Clinker free lime, Cooler grate speed and secondary air temp",
        chips: ["Burning zone", "Kiln torque", "Free lime", "Cooler air"],
        summary:
          "When torque or free lime drifts, operators add fuel. Over-burning raises kcal per kg and hardens clinker.",
        captureShort:
          "Links DCS trends with hourly free-lime labs to recommend tested fuel and cooler steps.",
        whatGoesWrong:
          "When kiln torque or free lime starts to drift, operators naturally add fuel to stay safe. That over-burning raises kcal per kg clinker, stresses refractory coating and produces dense, hard-to-grind clinker.",
        howWeCapture:
          "Stamped links DCS trends with hourly free-lime lab results to catch burning-zone drift earlier, recommending tested fuel, feed and cooler-grate adjustments that hold free lime in band without over-burning.",
      },
      {
        id: "mill",
        title: "Finish grinding",
        visualSrc: "/brand/v2/plant/platform/pump-skid-ink.webp",
        visualAlt: "Isometric drawing of a grinding circuit auxiliary skid",
        variables: "Mill kWh per tonne, Feed rate, Separator speed, Mill differential pressure, Blaine and 45-micron residue",
        chips: ["kWh/t", "Feed tph", "Separator", "Blaine"],
        summary:
          "Harder clinker and conservative separator settings raise circulating load and power per tonne.",
        captureShort:
          "Tests feed and separator targets that hit Blaine at lower kWh per tonne.",
        whatGoesWrong:
          "Harder clinker from kiln swings, worn grinding elements or conservative separator settings cause high circulating load, over-grinding beyond target Blaine and high power per tonne.",
        howWeCapture:
          "Stamped models mill throughput and fineness against clinker grindability and separator settings, recommending feed and separator adjustments that hit target Blaine at lower kWh per tonne.",
      },
      {
        id: "cooler",
        title: "Clinker cooler and secondary air",
        visualSrc: "/brand/v2/plant/platform/cooling-tower-ink.webp",
        visualAlt: "Isometric drawing of a plant cooling circuit",
        variables: "Grate speed, Under-grate pressure, Secondary air temp, Clinker exit temp, Cooler fan power",
        chips: ["Grate speed", "Secondary air", "Exit temp", "Fan kW"],
        summary:
          "Uneven cooler beds swing secondary air into the kiln and waste fan power on over-cooled clinker.",
        captureShort:
          "Tests grate and fan steps that hold secondary air steady without over-cooling.",
        whatGoesWrong:
          "When clinker size or kiln discharge rate shifts, cooler beds run uneven. Secondary air temperature swings disturb the burning zone while fans waste power cooling clinker below what the mill needs.",
        howWeCapture:
          "Stamped models cooler heat recovery against kiln discharge and grate speed, recommending tested grate and under-grate fan adjustments that keep secondary air steady for the kiln.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Kiln DCS", "XRF lab", "Fuel log", "Mill historian", "Stoppage log", "CMMS"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Burning zone hot", fillPct: 0.88, alert: true },
      { label: "Quality margin", value: "Free lime low band", fillPct: 0.76, alert: true },
      { label: "Energy load", value: "Idle hold +42 kcal/kg", isNumeric: true, fillPct: 0.63 },
      { label: "Schedule slack", value: "Mill campaign held", isNumeric: true, fillPct: 0.5 },
    ],
    rows: [
      {
        record: "Kiln and mill DCS historian",
        shortRecord: "Kiln DCS",
        clockStamp: "11:40:07",
        reading: "Burning zone up 18 °C",
        signalReadout: "Torque, fuel, cooler air",
        laneMotif: "trace",
        laneTag: "+18 °C",
        tellsModel: "Preheater temps, kiln torque, fuel feed, cooler grate speed, secondary air temp, mill vibration and separator speed",
      },
      {
        record: "XRF and quality lab logs",
        shortRecord: "XRF lab",
        clockStamp: "Hourly 11",
        reading: "Free lime outside its band",
        signalReadout: "LSF, free lime, Blaine",
        laneMotif: "samples",
        laneTag: "High free lime",
        tellsModel: "Raw-meal LSF/SM/AM, clinker free lime, C3S trends, Blaine fineness and residue",
      },
      {
        record: "Energy and fuel logs",
        shortRecord: "Fuel & power",
        clockStamp: "11:30 to 12:00",
        reading: "Heat per kg clinker up",
        signalReadout: "kcal/kg, mill kWh/t",
        laneMotif: "energy",
        laneTag: "High kcal/kg",
        tellsModel: "Specific heat consumption, mill kWh per tonne, coal and AFR calorific values",
      },
      {
        record: "Stoppage and CMMS logs",
        shortRecord: "Stoppage log",
        clockStamp: "11:52",
        reading: "Kiln held after a cyclone block",
        signalReadout: "Kiln stops, cyclone blocks",
        laneMotif: "runs",
        laneLabels: ["Run 41", "Run 42", "Run 43", "Stop", "Run 44", "Run 45"],
        tellsModel: "Kiln stops, cyclone blockages, refractory campaigns, mill liner wear and cooler maintenance",
      },
      {
        record: "Silo stock and dispatch schedule",
        shortRecord: "Silos & ERP",
        clockStamp: "Campaign 14",
        reading: "Mill campaign 14 held",
        signalReadout: "Clinker stock, cement orders",
        laneMotif: "orders",
        laneLabels: ["C-11", "C-12", "C-14", "C-15"],
        tellsModel: "Clinker and cement silo levels, grinding campaign plans and dispatch due dates",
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
        job: "Keeps specific heat and mill kWh per tonne down by holding the burning zone steady.",
        shortAction: "Tests fuel-split, feed and cooler steps when coal or raw meal shifts.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, kiln burner",
            headerRight: "Illustrative, kcal/kg contours",
            xLabel: "Burning zone (°C)",
            yLabel: "Fuel rate (tph)",
            xTicks: ["1380", "1420", "1460", "1500"],
            yTicks: ["14", "11", "8"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "kcal per kg clinker",
            contourLevelLabels: { 490: "720", 500: "740", 510: "760", 530: "800" },
            annotation: "Chosen setting, lowest heat inside signed limits",
          },
        },
        bullets: [
          "Recommends tested fuel-split, kiln-feed and cooler-grate adjustments when coal quality or raw-meal burnability shifts.",
          "Tunes separator speed and mill feed targets inside vibration and differential-pressure limits to stop over-grinding.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Holds clinker free lime and cement fineness inside target bands with less over-burning.",
        shortAction: "Predicts free-lime drift between lab samples from kiln torque and zone trends.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, clinker free lime",
            headerRight: "Illustrative, 18 samples",
            unit: "%",
            uslLabel: "USL 1.50",
            clLabel: "CL 1.10",
            lslLabel: "LSL 0.70",
            flagLabel: "Drift flagged",
            histLabel: "Sample spread",
            annotation: "Four samples climb in a row, flagged before USL",
          },
        },
        bullets: [
          "Predicts free-lime drift between hourly lab samples from kiln torque, burning-zone and preheater trends.",
          "Connects finish-mill Blaine and residue swings back to clinker burning conditions and gypsum ratios.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Aligns kiln runs, grinding campaigns, silo stocks and power tariffs.",
        shortAction: "Shifts high-kWh grinding into off-peak windows while keeping dispatch silos full.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Shift schedule, four circuits",
            headerRight: "Illustrative, 06:00 to 18:00",
            lines: ["Kiln-1", "Mill-A", "Mill-B", "Pack-1"],
            peakLabel: "Peak tariff",
            stopLabel: "Stop",
            stopTime: "10:15",
            movedJob: "C-208",
            otherJobs: ["C-204", "C-205", "C-209", "C-206", "C-211"],
            peakRange: "14:00 to 17:00",
            annotation: "C-208 moves to Mill-B and finishes before the peak tariff",
          },
        },
        bullets: [
          "Tests finish-mill campaign schedules on the world model to shift high-kWh grinding into off-peak tariff windows while keeping dispatch silos full.",
          "Plans raw-mill and coal-mill runs around kiln feed demand and scheduled stops.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Flags developing kiln, cooler, fan and mill faults before a costly kiln stoppage.",
        shortAction: "Tracks shell hot spots, ID-fan vibration and VRM pressure into planned stops.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, ID-fan vibration",
            headerRight: "Illustrative, 20-day window",
            unit: "mm/s",
            limitLabel: "Watch limit 7.5 mm/s",
            yTicks: ["9.0", "6.5", "4.0"],
            windowLabel: "Planned window",
            windowSub: "Sat 06:00",
            annotation: "Planned window, Sat 06:00, before the forecast reaches the limit",
          },
        },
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
      "Candidate kiln and mill adjustments are tested on the world model against signed process and safety limits. Several safe options clear every limit, and Stamped presents the best safe one for approval.",
    headline: "Clinker free lime is staying well below the upper band. Kiln firing is still set for the last wet-coal shift.",
    tag: "Rotary kiln, Over-burning and extra heat per kg clinker",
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
    gates: [{ name: "Free lime", stops: 8 }, { name: "Kiln CO", stops: 7 }, { name: "Coating", stops: 4 }],
    action: "Trim kiln main-burner fuel by the tested step.",
    signer: "the control room operator",
    card: {"agent":"Process agent","where":"rotary kiln","deadline":"Decide by 07:30","title":"Trim main-burner fuel by 0.2 t/h","why":"Coal is dry again after a wet shift, and the kiln is still fired for wet coal.","chartTitle":"Clinker free lime","unit":"%","past":[1.3,1.2,1.1,1,0.9,0.82,0.74],"leave":[0.68,0.63,0.6,0.57,0.55,0.54],"change":[0.78,0.88,0.99,1.07,1.12,1.14],"limit":0.8,"limitLabel":"Lower target","times":["04:00","07:00","10:00"],"metric":"Heat, kcal/kg","ifLeft":"748","withChange":"734","rows":[["At risk","Hard clinker and more mill power next shift"],["Limits","Free lime 0.8 to 1.5%, CO below trip"],["Undo","Restore the fuel rate at any time"]],"approve":"Approve the trim","steps":["06:40, lab sample and torque","07:05, 30 fixes","Next three lab samples"],"chartAlt":"Clinker free lime. Left alone it reaches 0.54%; with the change it reaches 1.14%. Lower target 0.8%."},
    bestLabel: "Best of 11 safe",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    scrapGridCaption: "100 tonnes that used to be off-spec. The orange ones are now good.",
    energyNote: "Less fuel is burned while the kiln waits on the mills.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out from the records the plant already keeps. Paid pilots run 8 to 12 weeks on one kiln line or grinding circuit.",
    startSteps: [
      { title: "Site survey on your floor", body: "CCR and process engineers map kiln, cooler and mill records with Stamped." },
      { title: "World model on your records", body: "We connect DCS, XRF and fuel logs and check the model against how the line actually runs." },
      { title: "8 to 12 week paid pilot", body: "One kiln line or grinding circuit before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "control",
      question: "Does Stamped replace our kiln DCS or existing APC system?",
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
      question: "Can Stamped work with both ball mills and vertical roller mills?",
      answer:
        "Yes. The world model is calibrated on the specific grinding circuit's historian and Blaine or residue records, whether a ball mill with dynamic separator or a VRM.",
    },
    {
      id: "afr",
      question: "How does Stamped handle alternative fuels and variable coal quality?",
      answer:
        "By modelling precalciner and burning-zone response against recorded fuel mix, moisture and draft trends, Stamped flags thermal shifts earlier so operators do not have to rely on heavy over-burning margins.",
    },
    {
      id: "other",
      question: "Which other industries does Stamped cover?",
      answer:
        "Besides cement, Stamped pages cover auto components, steel, pharma and chemicals. Each starts the same way: a site survey on your floor and a written read-out from records you already keep.",
    },
    {
      id: "finish-mill",
      question: "Can Stamped work on the finish mill as well as the kiln?",
      answer:
        "Yes. The world model links clinker burning conditions to finish-mill power and Blaine fineness, and tests feed and separator settings that hit the fineness target at lower kWh per tonne.",
    },
  ],
  closing: {
    heading: "See where heat and mill power are lost on your line.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore cement",
};
