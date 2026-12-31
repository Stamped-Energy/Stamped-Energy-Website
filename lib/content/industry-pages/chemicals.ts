import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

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
    title: "Raise reactor yield and cut steam use per batch.",
    lead:
      "Stamped recommends changes to reactions, distillation and steam use that raise yield and shorten batch cycles, and tests each one before your engineers approve it. Our first plants were auto component makers, so we begin with a site survey of your records.",
    imageSrc: "/industries/plant/chemical/refinery.jpg",
    imageAlt: "Distillation columns and pipework at a chemical plant",
  },
  loss: {
    heading: "Where reactor yield, cycle time and steam are lost",
    intro:
      "Once a recipe runs within spec, operators tend to keep the same reflux and temperature settings, even as jackets foul or cooling water warms up. The batches then take longer and burn extra steam.",
    stringUnit: "batch",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Reactor heating and addition (slower heat transfer stretches cycle)",
          "Reaction hold (side-product formation lowers selectivity)",
          "Distillation column (high reflux to rescue purity)",
          "Utilities and dispatch (extra steam, missed batch slot)",
        ],
      },
      {
        label: "Caught at the reactor",
        stages: [
          "Reactor heating and addition (jacket profile adjusted for fouling and ambient cooling)",
          "Reaction hold (temperature stays on golden-batch curve)",
          "Distillation column (tested reflux ratio holds purity on less steam)",
          "Utilities and dispatch (on-spec yield, shorter cycle)",
        ],
      },
    ],
    stages: [
      {
        id: "reactor",
        title: "Reactor charging, heating and reaction control",
        visualSrc: "/brand/v2/plant/platform/steam-boiler-ink.webp",
        visualAlt: "Isometric drawing of a steam-heated process vessel circuit",
        variables: "Batch temp, Jacket inlet-outlet temp, Addition rate, Agitator amps, Pressure, Cycle time",
        chips: ["Batch temp", "Jacket Delta-T", "Addition rate", "Cycle time"],
        summary:
          "Jacket fouling slows heating and cooling, and warm summer cooling water makes exotherms harder to control.",
        captureShort:
          "Flags fouling or off-curve behaviour early and tests temperature and addition profiles inside safety limits.",
        whatGoesWrong:
          "Gradual jacket fouling and shifting cooling-water temperatures slow heating and exotherm removal. Temperature overshoots reduce selectivity and create side-products; conservative addition rates stretch batch cycle time.",
        howWeCapture:
          "Stamped models reactor heat transfer and reaction behaviour from past batches, flags fouling or off-curve behaviour early, and recommends temperature and addition profiles within your approved operating ranges. Changes outside those ranges go through your management-of-change process.",
      },
      {
        id: "distillation",
        title: "Workup and batch or continuous distillation",
        visualSrc: "/brand/v2/plant/platform/heat-exchanger-ink.webp",
        visualAlt: "Isometric drawing of a distillation heat-exchange circuit",
        variables: "Reboiler steam flow, Overhead temps, Reflux ratio, Vacuum or pressure, Overhead and bottoms assay",
        chips: ["Steam flow", "Overhead temp", "Reflux", "Assay"],
        summary:
          "Columns often run higher reflux than the current feed needs, burning steam and holding capacity.",
        captureShort:
          "Tests cut-point and reflux changes aimed at using less steam within purity limits.",
        whatGoesWrong:
          "To avoid off-spec cuts or re-distillation, columns are often run at higher reflux ratios and reboiler steam rates than needed for the current feed composition, wasting steam and cooling water while extending distillation hours.",
        howWeCapture:
          "Stamped links column historian data with lab assays to model separation against reflux and steam load, recommending tested cut-point and reflux adjustments that hold purity spec on less steam.",
      },
      {
        id: "batch-yield",
        title: "Batch yield, isolation and rework",
        visualSrc: "/brand/v2/plant/home/quench-tank-ink.webp",
        visualAlt: "Isometric drawing of a quench and isolation vessel",
        variables: "Conversion checks, Isolation yield, Mother-liquor assay, Rework counts, Solvent recovery",
        chips: ["Conversion", "Isolation yield", "Mother liquor", "Rework"],
        summary:
          "Late cut-points and crystallisers held too warm leave product in mother liquor and add solvent recovery.",
        captureShort:
          "Links reactor records to isolation yield and recommends cut-points that keep purity within your signed limits.",
        whatGoesWrong:
          "When reaction conversion or crystalliser temperature drifts, product stays in mother liquor. Teams recover it with extra solvent cycles that burn steam and stretch the batch slot.",
        howWeCapture:
          "Stamped connects in-process conversion checks with isolation yields and mother-liquor assays, recommending tested cut-points and crystalliser profiles inside purity and safety limits.",
      },
      {
        id: "utilities",
        title: "Steam boilers, chillers and cooling towers",
        visualSrc: "/brand/v2/plant/platform/cooling-tower-ink.webp",
        visualAlt: "Isometric drawing of a cooling tower and utility plant",
        variables: "Boiler steam-to-fuel ratio, Header pressure, Cooling-water supply temp, Chiller load, Vacuum pump kW",
        chips: ["Steam/fuel", "Header P", "CW supply", "Chiller load"],
        summary:
          "Several reactors drawing steam or chilled brine together can strain the boilers and chillers and slow the batches that depend on them.",
        captureShort:
          "Recommends staggered reactor starts to reduce steam and cooling peaks on boilers and chillers.",
        whatGoesWrong:
          "Multiple batch reactors calling for steam or chilled brine at the same time create header pressure drops and utility peaks that slow every batch on the floor.",
        howWeCapture:
          "Stamped models utility demand alongside the batch schedule, recommending staggered reactor starts so boilers and chillers run steadier and batch cycle times stay predictable.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Batch log", "Column DCS", "LIMS assay", "Boiler log", "CMMS", "Batch report"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Weak jacket cooling", fillPct: 0.81, alert: true },
      { label: "Quality margin", value: "Reflux still high", fillPct: 0.74, alert: true },
      { label: "Energy load", value: "1.8 t/h idle steam", isNumeric: true, fillPct: 0.67 },
      { label: "Production plan", value: "Batch R-12 queued", isNumeric: true, fillPct: 0.49 },
    ],
    rows: [
      {
        record: "DCS / SCADA historian and batch logs",
        shortRecord: "Batch DCS",
        clockStamp: "11:40:07",
        reading: "Jacket temperature up 6 °C",
        signalReadout: "Temp curves, reflux, vacuum",
        laneMotif: "trace",
        laneTag: "+6 °C",
        tellsModel: "Reactor temperature curves, jacket flows, addition rates, column temps, reflux ratios, vacuum and cycle times",
      },
      {
        record: "LIMS / QC assay sheets",
        shortRecord: "LIMS assay",
        clockStamp: "GC 14",
        reading: "One assay off spec",
        signalReadout: "Purity, conversion, rework",
        laneMotif: "samples",
        laneTag: "Off spec",
        tellsModel: "Raw-material purity, in-process conversion checks, GC or HPLC purity, off-spec and rework batches",
      },
      {
        record: "Boiler and utility logs",
        shortRecord: "Boiler & utilities",
        clockStamp: "11:30 to 12:00",
        reading: "Steam at its peak",
        signalReadout: "Steam tonnes, CW temps",
        laneMotif: "energy",
        laneTag: "Steam peak",
        tellsModel: "Reboiler steam tonnes, boiler fuel use, chilled-brine and cooling-water temps, power sub-meters",
      },
      {
        record: "Maintenance and CMMS logs",
        shortRecord: "CMMS",
        clockStamp: "11:52",
        reading: "Reactor stopped for a seal",
        signalReadout: "Jacket cleans, pump seals",
        laneMotif: "runs",
        laneLabels: ["WO 41", "WO 42", "WO 43", "Stop", "WO 44", "WO 45"],
        tellsModel: "Heat-exchanger and jacket cleaning dates, seal and pump maintenance, agitator and vacuum-pump faults",
      },
      {
        record: "Batch report and ERP campaign plan",
        shortRecord: "ERP campaign",
        clockStamp: "Batch R-12",
        reading: "Batch R-12 is queued",
        signalReadout: "Slots, washouts, dispatch",
        laneMotif: "orders",
        laneLabels: ["R-10", "R-11", "R-12", "R-13"],
        tellsModel: "Campaign sequences, vessel washouts, intermediate inventory and customer dispatch dates",
      },
    ],
  },
  agents: {
    heading: "Recommendations across your whole plant",
    intro: "Steam, cooling water and power are counted inside every recommendation alongside yield, purity and cycle time.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Brings every batch closer to the plant's best runs and cuts reboiler steam waste.",
        shortAction: "Tests jacket and reflux settings for lower steam use within the plant's purity limits.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, distillation reflux",
            headerRight: "t steam/t contours",
            xLabel: "Reflux ratio",
            yLabel: "Steam (t/h)",
            xTicks: ["1.2", "1.6", "2.0", "2.4"],
            yTicks: ["3.5", "2.5", "1.5"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "Steam per on-spec tonne",
            contourLevelLabels: { 490: "0.8", 500: "0.9", 510: "1.0", 530: "1.2" },
            annotation: "Chosen setting, lowest steam inside signed limits",
          },
        },
        bullets: [
          "Tracks reactor heat-transfer performance and recommends tested jacket-temperature and feed-addition profiles inside thermal safety limits.",
          "Recommends tested reflux and reboiler-steam targets on distillation columns to hold purity spec with less energy and shorter run time.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Cuts off-spec batches and rework by catching selectivity and separation drift early.",
        shortAction: "Compares live reactor and column curves to high-yield batches while action is still possible.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, overhead impurity",
            headerRight: "18 cuts",
            unit: "%",
            uslLabel: "USL 1.0",
            clLabel: "CL 0.6",
            lslLabel: "LSL 0.2",
            flagLabel: "Drift flagged",
            histLabel: "Cut spread",
            annotation: "Four overhead samples rise in a row, flagged before the upper limit",
          },
        },
        bullets: [
          "Compares live reactor and column curves against past high-yield, on-spec batches to flag drift while corrective action is still possible.",
          "Connects impurity spikes back to feedstock lot, temperature overshoot or cut-point timing.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Smooths batch schedules across reactors, columns and shared steam or cooling utilities.",
        shortAction: "Staggers reactor starts so steam and brine peaks do not starve the headers.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Shift schedule, four trains",
            headerRight: "06:00 to 18:00",
            lines: ["R-3", "R-5", "R-7", "C-4"],
            peakLabel: "Peak tariff",
            stopLabel: "Stop",
            stopTime: "08:50",
            movedJob: "R-12",
            otherJobs: ["R-09", "R-10", "R-13", "R-11", "R-14"],
            peakRange: "14:00 to 17:00",
            annotation: "R-12 moves to another compatible reactor and keeps its distillation slot",
          },
        },
        bullets: [
          "Tests reactor start staggering on the world model so simultaneous heating or cooling peaks do not starve the steam header or chillers.",
          "Sequences product campaigns to cut vessel changeovers, washouts and idle column hours.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Spots jacket fouling, exchanger scaling and rotating-equipment wear before they stretch cycle times.",
        shortAction: "Tracks jacket fouling and pump current so cleaning fits a planned campaign window.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, jacket fouling",
            headerRight: "20-day window",
            unit: "m²K/kW",
            limitLabel: "Watch limit 0.35",
            yTicks: ["0.50", "0.30", "0.10"],
            windowLabel: "Planned window",
            windowSub: "Sat 22:00",
            annotation: "Planned window, Sat 22:00, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Tracks rising jacket fouling, rising pump amps and vacuum-pump drift across batches.",
          "Recommends cleaning and seal maintenance in planned campaign windows rather than mid-batch.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against the process, purity and safety limits the plant sets beforehand, and candidates outside those limits are set aside. Your engineers approve the recommended change.",
    headline: "Feed purity is higher on this batch. The distillation column is still on the high reflux ratio from the last lot.",
    tag: "Distillation, Excess reboiler steam and longer batch time",
    found:
      "Upstream conversion and in-process GC samples show lower light-impurity load in this batch, while the column remains on the conservative reflux ratio used for the previous lower-purity lot.",
    opportunity:
      "Keeping excess reflux burns extra reboiler steam and cooling water and holds the column longer than needed before the next reactor batch is ready to transfer.",
    capture:
      "The process engineer approves. Reflux ratio and reboiler steam step down to the tested profile while overhead temperature and purity margins are monitored. Safety, pressure and purity limits stay with the plant.",
    limits: [
      "Modelled overhead purity stays inside customer spec",
      "Column pressure drop stays below flooding limit",
      "Reboiler temperature stays below thermal-degradation limit",
    ],
    tested: 30,
    stopped: 17,
    passed: 13,
    gates: [{ name: "Purity", stops: 7 }, { name: "Flooding", stops: 6 }, { name: "Degradation", stops: 4 }],
    action: "Step reflux and reboiler steam down to the tested profile.",
    signer: "the process engineer",
    card: {"agent":"Process agent","where":"distillation column 1","deadline":"Decide by 16:40","title":"Lower the reflux ratio from 3.2 to 2.7","why":"This batch has fewer light impurities, and the column is still set for the last lot.","chartTitle":"Reboiler steam (modelled)","unit":" t/h","past":[4.18,4.21,4.19,4.2,4.22,4.2,4.2],"leave":[4.21,4.19,4.2,4.21,4.2,4.2],"change":[3.98,3.8,3.69,3.63,3.61,3.6],"times":["15:30","16:30","18:00"],"metric":"Batch time","ifLeft":"6 h 40","withChange":"6 h 15","rows":[["Purity","99.3% with the change, above the 99% customer spec"],["Limits","Purity 99.0% or above, pressure below flooding"],["Undo","Return to 3.2 at any time"]],"approve":"Approve 2.7","steps":["16:12, in-process sample","16:25, 30 options tested","Next three samples"],"chartAlt":"Reboiler steam. Left alone it stays at 4.2 t/h; with the change it falls to 3.6 t/h."},
    bestLabel: "Best of 13 within limits",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    sourceNote: "These results come from the auto component plants where Stamped started. A site survey and paid pilot in your chemical plant measure the change against your own baseline.",
    scrapGridCaption: "100 batches that used to be off-spec. The orange ones are now good.",
    energyNote: "Less steam is held while batches wait on the next unit.",
    howWeStart:
      "Every engagement starts with a site survey and a written read-out from existing DCS and lab records. Paid pilots run 8 to 12 weeks on one reactor-and-column train.",
    startSteps: [
      { title: "Site survey on your floor", body: "Process engineers map reactor, column and utility records with Stamped." },
      { title: "Plan for the world model", body: "We agree with your engineers which DCS, LIMS and boiler records the pilot will use and how the model will be checked against your train." },
      { title: "8 to 12 week paid pilot", body: "One reactor-and-column train before plant-wide rollout." },
    ],
  },
  faq: [
    {
      id: "sis",
      question: "Does Stamped replace our DCS, PLC or safety instrumented system?",
      answer:
        "No. Stamped works alongside your existing DCS, PLC and SIS, reading historian and lab records and sending tested recommendations to your engineers and operators, who decide. Safety interlocks stay with your plant's own safety systems.",
    },
    {
      id: "deployed",
      question: "Has Stamped deployed in chemical plants yet?",
      answer:
        "No. Stamped has not yet deployed in a chemical plant, and its first deployments are with auto component makers. In chemical plants we start with a site survey on your floor and a written read-out on your own batch and utility logs before any paid pilot begins.",
    },
    {
      id: "multi-product",
      question: "Does Stamped work for multi-product batch reactors as well as continuous distillation?",
      answer:
        "Yes. The world model takes into account the product recipe, feedstock analysis and equipment condition, such as jacket fouling, for both multi-product batch reactors and continuous columns.",
    },
    {
      id: "ambient",
      question: "How does Stamped account for summer cooling-water and ambient shifts?",
      answer:
        "Ambient and cooling-water temperatures are inputs to the world model, so heating, cooling and utility-staggering recommendations adjust as seasonal conditions change.",
    },
    {
      id: "other",
      question: "How will we know whether the pilot improved yield or saved steam?",
      answer:
        "Before the paid pilot starts, we agree a baseline with your team using your batch records, lab results and steam meters, and at the end we compare the later batches with that baseline.",
    },
    {
      id: "utilities",
      question: "Can Stamped help with steam and cooling utilities as well as the reactors?",
      answer:
        "Yes. Steam, cooling water and power are counted inside every recommendation, and the world model tests staggered reactor starts so that simultaneous steam or brine peaks do not drop header pressure and slow the batches on the floor.",
    },
  ],
  closing: {
    heading: "See where your reactors and columns lose yield and steam.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore chemicals",
};
