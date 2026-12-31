import type { IndustryPageData } from "../industry-page-types";
import { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

export const plasticsIndustryPage: IndustryPageData = {
  slug: "plastics",
  path: "/industries/plastics",
  breadcrumbLabel: "Plastics and injection moulding",
  seo: {
    absoluteTitle: "Industrial AI for plastics and injection molding plants | Stamped",
    description:
      "AI for injection molding plants: less scrap, shorter waits at mold changes and lower energy use across molding machines, molds, dryers and chillers.",
    keywords: ["injection molding plant AI", "injection molding scrap reduction", "mold change scheduling", "plastics molding"],
  },
  hero: {
    title: "Fewer short shots, sink and flash, mould after mould.",
    lead: "Stamped uses your moulding machine, mould and quality records to spot short shots, sink marks and flash early, and tests each correction before your operator approves it. Our first plants were auto component makers, so we begin with a site survey.",
    imageSrc: "/industries/plant/plastics/mould-cavities.jpg",
    imageAlt: "Close-up of a steel injection mold with machined cavities",
  },
  loss: {
    heading: "Where scrap, production time and energy are lost",
    intro:
      "A moulding machine that meets its standard is often left alone, so a change in the resin or the cooling water tends to go unnoticed until scrapped parts pile up.",
    stringUnit: "shot",
    tracks: [
      {
        label: "If nobody acts",
        stages: [
          "Drying and material handling (dryer dew point climbs, resin moisture rises)",
          "Moulding machine and mould (fill time and injection pressure vary between shots)",
          "Cooling (weak flow in one circuit leaves warped and marked parts)",
          "Mould change (moved mould starts on settings from its previous machine)",
        ],
      },
      {
        label: "Caught at the dryer",
        stages: [
          "Drying and material handling (dew point flagged, dryer timed to the schedule)",
          "Moulding machine and mould (operator corrects settings on the first drifting shots)",
          "Cooling (restricted circuit found before warpage spreads)",
          "Mould change (past runs on that machine guide the starting settings)",
        ],
      },
    ],
    stages: [
      {
        id: "drying",
        title: "Resin drying and material handling",
        visualSrc: "/brand/v2/plant/agents/air-compressor-ink.webp",
        visualAlt: "Isometric drawing of a drying and air handling skid",
        variables: "Resin moisture, Dryer dew point, Dryer temperature, Drying time, Resin lot, Regrind ratio, Dryer kWh",
        chips: ["Resin moisture", "Dew point", "Drying time", "Dryer kWh"],
        summary:
          "Wet resin leaves silver streaks on parts, while dryers keep using power between jobs.",
        captureShort:
          "Links dryer dew point, temperature and drying time to part defects, and recommends dryer start times for hygroscopic resins.",
        whatGoesWrong:
          "When the dew point of a dryer rises or hygroscopic resin reaches the hopper before it is dry, the moisture shows up as silver streaks and weaker parts. Dryers also start too early or keep running after a moulding machine stops, and switching resin or colour adds purging and startup scrap.",
        howWeCapture:
          "Stamped links dryer temperature, dew point and power draw to each resin lot and to the defects found on the parts, then recommends when to start and stop drying to match the production schedule.",
      },
      {
        id: "press",
        title: "Filling, holding and heating on the moulding machine",
        visualSrc: "/brand/v2/plant/agents/injection-moulding-ink.webp",
        visualAlt: "Isometric drawing of an injection moulding machine with hopper, barrel, clamp unit and mould",
        variables: "Injection speed, Peak injection pressure, Fill time, Holding pressure, Holding time, Cushion, Melt temperature, Barrel and hot runner zones, Cycle time",
        chips: ["Injection pressure", "Holding time", "Melt temp", "Cycle time"],
        summary:
          "Small changes from shot to shot build into short shots, flash and sink marks.",
        captureShort:
          "Compares each shot with good runs of the same mould and flags deviations early.",
        whatGoesWrong:
          "A new resin lot, a worn non-return valve or a failing heater band changes how the melt behaves, even when the moulding machine settings stay the same. If the melt fills too slowly or the holding pressure is too low, parts come out short or with sink marks; too much pressure or melt that is too hot can cause flash.",
        howWeCapture:
          "Stamped compares injection speed, pressure, holding, melt temperature and cycle time for every shot against good runs of that mould on that moulding machine. When the shots start to move away from those runs, the operator gets a tested correction along with the readings behind it.",
      },
      {
        id: "cooling",
        title: "Mould cooling, temperature controllers and chillers",
        visualSrc: "/brand/v2/plant/platform/pump-skid-ink.webp",
        visualAlt: "Isometric drawing of a pumped cooling and temperature control circuit",
        variables: "Mould temperature, Coolant supply and return temp, Coolant flow, Hot runner zone temps, Cooling time, Chiller load",
        chips: ["Mould temp", "Coolant Delta-T", "Cooling time", "Chiller load"],
        summary:
          "Uneven cooling warps parts, and adding cooling time to compensate slows every cycle.",
        captureShort:
          "Recommends cooling checks and chiller settings from the flow and temperature readings your plant records.",
        whatGoesWrong:
          "Scale and blocked passages reduce coolant flow through part of a mould, so one side of the part cools and shrinks differently from the other. Teams often add cooling time to hold dimensions, which lengthens every cycle, while chillers may keep running at full load when several moulding machines are idle.",
        howWeCapture:
          "Stamped models heat removal from mould temperature controller and chiller readings, links the resulting temperature differences to warpage and shrinkage, and recommends a cooling change or a circuit clean. It also shows how much chiller capacity the moulding machines need for the jobs ahead.",
      },
      {
        id: "mould-changes",
        title: "Mould changes and moulds shared across machines",
        visualSrc: "/brand/v2/plant/agents/conveyor-ink.webp",
        visualAlt: "Isometric drawing of a conveyor line moving parts between stations",
        variables: "Mould location, Mould shot count, Moulding machine compatibility, Changeover time, Startup scrap, Purge material, Maintenance status",
        chips: ["Mould location", "Shot count", "Changeover time", "Startup scrap"],
        summary:
          "Moulding machines wait for moulds that are in use elsewhere or still need maintenance.",
        captureShort:
          "Sequences jobs around mould availability and groups resins and colours to save purging.",
        whatGoesWrong:
          "The same mould can move between several compatible moulding machines, and a settings sheet from one moulding machine rarely gives the same fill on another. When two orders need the same mould, or the mould is away for repair, a moulding machine sits idle with its barrel still heated, and the first shots after mounting often go to scrap.",
        howWeCapture:
          "Stamped tracks each mould as an asset across every moulding machine it runs on, keeping its shot count, condition and the settings that made good parts on each moulding machine. Planners get a proposed sequence that accounts for mould availability, resin and colour changes, and the power drawn while moulding machines wait.",
      },
    ],
  },
  records: {
    heading: "One world model built from the records on the floor",
    intro: WORLD_MODEL_RECORDS_INTRO,
    sheetLabels: ["Shot data", "Temperature log", "CMM report", "Dryer log", "CMMS", "ERP orders"],
    eventTime: "11:40",
    modelStates: [
      { label: "Thermal balance", value: "Uneven mould temperature", fillPct: 0.81, alert: true },
      { label: "Quality margin", value: "Part weight falling", fillPct: 0.74, alert: true },
      { label: "Energy load", value: "Dryer running on idle machine", fillPct: 0.67 },
      { label: "Production plan", value: "M-14 due for next job", fillPct: 0.49 },
    ],
    rows: [
      {
        record: "Machine controller shot data (Euromap 77/83 or Euromap 63)",
        shortRecord: "Machine shots",
        clockStamp: "Shot 48210",
        reading: "Fill time rising",
        signalReadout: "Injection, holding, melt temp, cycle",
        laneMotif: "trace",
        laneTag: "Fill time up",
        tellsModel: "Per-shot injection speed and pressure, fill time, holding pressure and time, cushion, screw recovery, melt and barrel temperatures, cycle time and alarms",
      },
      {
        record: "CMM and vision inspection records",
        shortRecord: "CMM & vision",
        clockStamp: "Sample 14",
        reading: "Cavity 3 part warped",
        signalReadout: "Dimensions, warpage, defect type",
        laneMotif: "samples",
        laneTag: "Cavity 3",
        tellsModel: "Measured dimensions, flatness, short shots, flash, sink marks and warpage, linked to cavity and lot where the inspection record identifies them",
      },
      {
        record: "Dryers, mould temperature controllers, hot runners and chillers",
        shortRecord: "Heat & cooling",
        clockStamp: "11:30 to 12:00",
        reading: "Coolant return running warm",
        signalReadout: "Zone temps, coolant flow, kWh",
        laneMotif: "energy",
        laneTag: "Warm return",
        tellsModel: "Dryer dew point and temperature, mould coolant supply and return temperatures and flow, hot runner zones, chiller load and sub-metered power, wherever the plant measures them",
      },
      {
        record: "Mould register and CMMS maintenance logs",
        shortRecord: "Mould & CMMS",
        clockStamp: "11:52",
        reading: "M-14 returned from repair",
        signalReadout: "Shot counts, mould location, repairs",
        laneMotif: "runs",
        laneLabels: ["WO 41", "WO 42", "WO 43", "Stop", "WO 44", "WO 45"],
        tellsModel: "Mould location and shot count, vent and cooling channel cleaning, screw and barrel checks, hydraulic faults and heater band replacements",
      },
      {
        record: "MES production records and ERP orders",
        shortRecord: "MES & ERP",
        clockStamp: "Order 3307",
        reading: "Order 3307 is queued",
        signalReadout: "Orders, resin lots, due dates",
        laneMotif: "orders",
        laneLabels: ["J-10", "J-11", "J-12", "J-13"],
        tellsModel: "Production orders, assigned moulding machines and moulds, resin and colour lots, mould change durations and customer dispatch dates",
      },
    ],
  },
  agents: {
    heading: "Recommendations across your whole plant",
    intro:
      "Energy used by barrel heaters, dryers, chillers and idle moulding machines is counted inside every recommendation, alongside scrap, cycle time and delivery dates.",
    cells: [
      {
        id: "process",
        title: "Process",
        job: "Recommends holding, heating and cooling settings that keep shots consistent while using less energy.",
        shortAction: "Tests setting changes for holding, heating and cooling against signed quality limits.",
        chartConfig: {
          kind: "process",
          data: {
            headerLeft: "Setting space, cooling and melt",
            headerRight: "kWh/kg contours",
            xLabel: "Cooling time (s)",
            yLabel: "Melt temp (°C)",
            xTicks: ["10", "14", "18", "22"],
            yTicks: ["250", "240", "230"],
            limitLabel: "Signed limits",
            nowLabel: "Current",
            chosenLabel: "Chosen",
            contourLabel: "kWh per good kg",
            contourLevelLabels: { 490: "0.8", 500: "0.9", 510: "1.0", 530: "1.2" },
            annotation: "Chosen setting, lowest energy inside signed limits",
          },
        },
        bullets: [
          "Recommends tested changes to injection, holding, melt and mould temperatures when shots move away from the good runs for that mould and moulding machine.",
          "Recommends start times for barrel heaters, dryers and chillers to cut the power drawn by idle machines, and later tests shorter cooling times that keep parts within tolerance.",
        ],
      },
      {
        id: "quality",
        title: "Quality",
        job: "Flags shot changes linked to defects so your team can check parts before more scrap is made.",
        shortAction: "Flags defect risk from shot data and traces faulty parts to their mould and lot, and to the cavity where inspection records it.",
        chartConfig: {
          kind: "quality",
          data: {
            headerLeft: "SPC trend, part weight",
            headerRight: "18 samples",
            unit: "g",
            uslLabel: "USL 42.4",
            clLabel: "CL 42.0",
            lslLabel: "LSL 41.6",
            flagLabel: "Drift flagged",
            histLabel: "Weight spread",
            annotation: "Four samples climb in a row, flagged before the upper limit",
          },
        },
        bullets: [
          "Learns from past shots and CMM or vision results which combinations of fill time, pressure and temperature precede short shots, flash, sink marks and warpage.",
          "Traces defects to the mould and resin lot, and to the cavity where parts carry a cavity number or inspection records it, and tells the team which parts to check, saving the resin and energy that would go into more scrap.",
        ],
      },
      {
        id: "planning",
        title: "Planning",
        job: "Schedules moulding machines and shared moulds so orders finish on time with fewer changeovers.",
        shortAction: "Plans mould changes to reduce waiting at the machines and the resin wasted on purging.",
        chartConfig: {
          kind: "planning",
          data: {
            headerLeft: "Production schedule, four moulding machines",
            headerRight: "06:00 to 18:00",
            lines: ["IM-1", "IM-2", "IM-3", "IM-4"],
            peakLabel: "Peak tariff",
            stopLabel: "Stop",
            stopTime: "08:50",
            movedJob: "J-12",
            otherJobs: ["J-09", "J-10", "J-11", "J-13", "J-14"],
            peakRange: "14:00 to 17:00",
            annotation: "J-12 moves to compatible machine IM-3 once its mould is free",
          },
        },
        bullets: [
          "Assigns orders to compatible moulding machines based on where each mould is and when it will be free, and proposes a new schedule when a moulding machine or mould goes down.",
          "Groups jobs by resin and colour to reduce purging and startup scrap, and staggers dryer starts and mould heating to limit peaks in power demand.",
        ],
      },
      {
        id: "maintenance",
        title: "Maintenance",
        job: "Plans servicing for moulds and moulding machines before wear turns into scrap or a stoppage.",
        shortAction: "Combines mould shot counts with condition readings to propose maintenance windows.",
        chartConfig: {
          kind: "maintenance",
          data: {
            headerLeft: "Wear trend, heater band duty",
            headerRight: "20-day window",
            unit: "%",
            limitLabel: "Watch limit 90%",
            yTicks: ["100", "75", "50"],
            windowLabel: "Planned window",
            windowSub: "Sat 22:00",
            annotation: "Planned window, Sat 22:00, before the forecast reaches the limit",
          },
        },
        bullets: [
          "Adds up the shots on each mould across all moulding machines and combines that count with signs of condition, such as rising flash or falling coolant flow, to propose cleaning and repair dates.",
          "Watches screw recovery time, heater band output and hydraulic oil temperature and pressure where the moulding machine reports them, flagging wear that raises cycle time or power use.",
        ],
      },
    ],
  },
  worked: {
    sectionHeading: "Tested on the model before the line changes",
    sectionIntro:
      "Every recommendation is tested on the world model against the process, quality and safety limits the plant sets beforehand, and candidates outside those limits are set aside. Your operator approves the recommended change.",
    headline: "Part weight is falling on mould M-14. The holding pressure is still set for the last resin lot.",
    tag: "Holding pressure, Sink marks and falling part weight",
    found:
      "Part weight on M-14 has dropped over recent shots, and inspection has started to find sink marks. The resin lot changed this morning, and the holding pressure has stayed the same.",
    opportunity:
      "If holding pressure stays low, more parts leave the mould with sink marks and go to scrap or rework.",
    capture:
      "The operator approves and raises holding pressure to the tested setting. Stamped compares part weight and the shots that follow, and the quality limits for the part stay with the plant.",
    limits: [
      "Part weight stays inside the tolerance for the part",
      "Holding pressure stays below the level where flash starts",
      "Holding time stays inside the cycle time the order needs",
    ],
    tested: 30,
    stopped: 17,
    passed: 13,
    gates: [{ name: "Part weight", stops: 7 }, { name: "Flash", stops: 6 }, { name: "Cycle time", stops: 4 }],
    action: "Raise holding pressure on mould M-14 to the tested setting.",
    signer: "the operator",
    card: {"agent":"Process agent","where":"moulding machine IM-2, mould M-14","deadline":"Decide by 12:40","title":"Increase holding pressure on mould M-14","why":"Part weight has fallen on recent shots, and sink marks have started to appear.","chartTitle":"Part weight, mould M-14 (modelled)","unit":" g","past":[42.12,42.1,42.06,42.01,41.95,41.88,41.82],"leave":[41.76,41.7,41.64,41.59,41.55,41.52],"change":[41.9,41.97,42.02,42.05,42.06,42.07],"limit":41.6,"limitLabel":"Lower limit","times":["11:50","12:30","13:10"],"metric":"Part weight","ifLeft":"41.5 g","withChange":"42.1 g","rows":[["At risk","Sink marks on more parts from M-14"],["Limits","Part weight 41.6 to 42.4 g, flash checked on the first shots"],["Undo","Return to the previous holding pressure"]],"approve":"Approve the new holding pressure","steps":["12:24, part weight check","12:31, 30 options tested","Next part weight checks"],"chartAlt":"Part weight, mould M-14. Left alone it falls to 41.5 g; with the change it returns to 42.1 g. Lower limit 41.6 g."},
    bestLabel: "Best of 13 within limits",
  },
  results: {
    heading: "Seen across plants using Stamped",
    showFloorFigures: true,
    sourceNote: "These results come from the auto component plants where Stamped started. A site survey and paid pilot in your moulding plant measure the change against your own baseline.",
    scrapGridCaption: "100 moulded parts that used to be scrapped. The orange ones are now\u00a0good.",
    energyNote: "Less power goes to heaters, dryers and chillers while moulding machines wait.",
    howWeStart:
      "A moulding plant starts with a site survey and a written read‑out of the losses found in its existing machine, utility and inspection records. A paid pilot then runs 8 to 12 weeks on a set of moulding machines agreed with your team.",
    startSteps: [
      { title: "Site survey on your floor", body: "Process, quality and maintenance engineers map which data each moulding machine, mould temperature controller and utility exposes." },
      { title: "Plan for the world model", body: "We agree with your engineers which machine, temperature, inspection and MES records the pilot will use and how the model will be checked against your plant." },
      { title: "8 to 12 week paid pilot", body: "An agreed set of moulding machines, usually starting with flagging shot changes that lead to scrap, before expanding plant-wide." },
    ],
  },
  faq: [
    {
      id: "deployed",
      question: "Has Stamped deployed in injection moulding plants yet?",
      answer:
        "We haven't deployed Stamped in an injection moulding plant yet. Our first plants were auto component makers, and work in a moulding plant starts with a site survey and a written read‑out showing where scrap, waiting time and energy are lost in that plant's own records.",
    },
    {
      id: "data",
      question: "Which moulding machines and plant systems can Stamped read data from?",
      answer:
        "The planned setup is to read data through the interfaces your machines already have, such as Euromap 77 or Euromap 63, together with temperature controller, production and inspection records. The site survey will confirm what each machine provides.",
    },
    {
      id: "control",
      question: "Does Stamped change settings on our injection moulding machines?",
      answer:
        "Stamped works alongside the machine controllers, dryers and plant systems already on the floor. It sends recommendations to your operator, who decides whether to apply them on the machine. Each recommendation is tested beforehand within limits your team sets, and a change that proves itself can keep running within those same limits.",
    },
    {
      id: "start",
      question: "Where does a moulding plant usually start with Stamped?",
      answer:
        "A moulding plant can start on scrap, catching changes in shot data before short shots, flash, sink marks or warpage build up. From there the work can widen to scheduling shared moulds and moulding machine changes, planning mould maintenance by shot count and condition, and running chillers, dryers and heaters to the production schedule. Once quality is steady, Stamped can test shorter cycle times that keep parts within tolerance.",
    },
    {
      id: "shared-moulds",
      question: "How does Stamped handle moulds that move between moulding machines?",
      answer:
        "Using the plant's mould change records, Stamped keeps one history for each mould, covering every moulding machine it has run on, its total shot count, its maintenance and the defects found on its parts. Because filling and heating differ between moulding machines, the world model also keeps what it learned for each mould and moulding machine combination, which planners use when they choose where the next order should run.",
    },
    {
      id: "plant-wide",
      question: "Does Stamped cover the whole moulding plant, including utilities?",
      answer:
        "Yes. The world model covers moulding machines, moulds, dryers and chillers along with the production schedule. If an order moves to another machine, Stamped checks whether the resin will be dry, whether the chillers can take the load and whether the mould is due for maintenance.",
    },
  ],
  closing: {
    heading: "See where scrap, time and energy are lost in your plant.",
    ctaLabel: "Book a site survey",
  },
  exploreLabel: "Explore plastics and injection moulding",
};
