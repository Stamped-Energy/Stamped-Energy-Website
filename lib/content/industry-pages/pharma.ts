["Blend", "Dry", "Sample", "Hold", "Review", "Release"]mport type { IndustryPageData } from "../industry-page-types";
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]mport { WORLD_MODEL_RECORDS_INTRO } from "./world-model-gloss";

["Blend", "Dry", "Sample", "Hold", "Review", "Release"]xport const pharmaIndustryPage: IndustryPageData = {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] slug: "pharma",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] path: "/industries/pharma",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] breadcrumbLabel: "Pharma",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] seo: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   absoluteTitle: "Industrial AI for pharmaceutical manufacturing plants | Stamped",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   description:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "AI for pharma batch plants: right-first-time batches, CPP and CQA tracking, faster deviation review and lower utility energy. QA keeps every release decision.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   keywords: ["pharmaceutical manufacturing AI", "CPP CQA batch optimisation", "GMP plant operations"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] hero: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   title: "Batches made right the first time, with QA on every release.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   lead:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Stamped finds what could run better across granulation, drying and compression, while QA keeps every release decision. In pharma the first step is a site survey and a written read-out on your own batch records.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   imageSrc: "/industries/plant/pharma/filling-line.jpg",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   imageAlt: "Vial filling line in a pharmaceutical manufacturing hall",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] loss: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   heading: "Where batch-to-batch drift, rejections and utility waste begin",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   intro:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "A small shift in granule moisture rarely trips an alarm alone. It shows up as hardness drift, a held batch, or HVAC running hard around the clock.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   stringUnit: "batch",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   tracks: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       label: "If nobody acts",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       stages: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Wet granulation (binder rate / moisture variance)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Fluid-bed drying (fixed drying time over-dries granules)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Tablet compression (weight and hardness drift)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "QA review (deviation opened, batch release delayed)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       label: "Caught early",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       stages: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Wet granulation (endpoint drift flagged against golden batches)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Fluid-bed drying (tested exhaust-temp endpoint inside validated range)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Tablet compression (hardness and friability hold)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "QA review (clean batch record ready for review)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   stages: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "granulation",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Granulation and fluid-bed drying",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualSrc: "/brand/v2/plant/platform/heat-exchanger-ink.webp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualAlt: "Isometric drawing of a thermal process skid for drying",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       variables: "Impeller torque, Binder addition rate, Inlet air temp, Exhaust air temp, Loss on drying",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chips: ["Impeller torque", "Inlet air", "Exhaust temp", "LOD"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       summary:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Fixed granulation and drying times across vendor lots leave some batches over-dried and others under-dried.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       captureShort:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Flags CPP drift against golden batches and tests adjustments inside the validated range.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       whatGoesWrong:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Excipient moisture and API bulk density vary between vendor lots. Running fixed granulation and drying times across every lot leaves some batches over-dried and others under-dried, causing capping, sticking or flow issues.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       howWeCapture:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Stamped compares live critical process parameters against past passing batches on the world model, flagging drift early and recommending adjustments inside the validated operating range.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "compression",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Blending, compression and coating",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualSrc: "/brand/v2/plant/agents/injection-moulding-ink.webp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualAlt: "Isometric drawing of a compression and forming press",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       variables: "Blend uniformity, Main compression force, Turret speed, Tablet hardness and friability, Coating bed temp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chips: ["Blend CU", "Press force", "Hardness", "Bed temp"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       summary:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Upstream granule-size shifts force higher compression force, risking dissolution drift and press wear.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       captureShort:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Correlates granulation trends with in-process QC so engineers see what shifted without rebuilding logs by hand.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       whatGoesWrong:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Upstream granule-size shifts force operators to raise compression force to hold hardness, which can slow dissolution or increase press wear. Deviations are investigated manually across disconnected eBMR, SCADA and LIMS logs.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       howWeCapture:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Stamped correlates upstream granulation and drying trends with compression and in-process QC checks, and assembles the evidence trail so engineers and QA can see what shifted.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "cleaning",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Cleaning validation and changeover",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualSrc: "/brand/v2/plant/platform/pump-skid-ink.webp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualAlt: "Isometric drawing of a wash and utility skid",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       variables: "Wash cycles, Rinse conductivity, Swab recoveries, Changeover time, Suite release status",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chips: ["Wash cycles", "Conductivity", "Swab", "Changeover"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       summary:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Conservative wash recipes and missing rinse endpoints stretch changeovers between products.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       captureShort:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Tests wash and rinse endpoints inside validated cleaning limits to cut idle suite time.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       whatGoesWrong:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Product changeovers often run the longest validated wash recipe even when rinse conductivity cleared earlier, tying up suites while the next campaign waits.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       howWeCapture:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Stamped models cleaning cycle behaviour against past validated clearances, recommending tested rinse endpoints inside signed cleaning limits so suites release sooner without risking residue.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "utilities",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Cleanroom HVAC, chillers and plant utilities",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualSrc: "/brand/v2/plant/platform/cooling-tower-ink.webp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       visualAlt: "Isometric drawing of a cooling tower and HVAC plant",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       variables: "Room differential pressure, Temp and RH, AHU fan power, Chiller kW/TR, Steam and compressed-air load",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chips: ["Room dP", "Temp / RH", "AHU kW", "Chiller kW/TR"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       summary:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "HVAC and chillers carry wide buffers during idle windows, burning power while still risking RH excursions.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       captureShort:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Tests chiller and AHU staging that holds every GMP room spec at lower energy cost.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       whatGoesWrong:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "HVAC and chiller systems carry wide safety buffers even during idle or changeover windows, consuming a large share of plant electricity while still risking RH excursions during monsoon or peak ambient swings.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       howWeCapture:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Stamped models cleanroom thermal and humidity loads against ambient conditions and room status, recommending tested chiller and AHU staging adjustments that hold every GMP room specification at lower energy cost.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] records: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   heading: "One world model built from the records on the floor",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   intro: WORLD_MODEL_RECORDS_INTRO,
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   sheetLabels: ["Batch SCADA", "eBMR steps", "LIMS results", "Deviation log", "BMS trends", "ERP schedule"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   eventTime: "11:40",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   modelStates: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { label: "Thermal balance", value: "Exhaust warming early", fillPct: 0.83, alert: true },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { label: "Quality margin", value: "LOD near lower limit", fillPct: 0.79, alert: true },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { label: "Energy load", value: "186 kW air handling", isNumeric: true, fillPct: 0.66 },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { label: "Schedule slack", value: "Batch 17B held", isNumeric: true, fillPct: 0.47 },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   rows: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       record: "Batch SCADA / historian and eBMR / MES",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortRecord: "Batch SCADA",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       clockStamp: "11:40:07",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       reading: "Exhaust air up 4 °C",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       signalReadout: "Torque, inlet/exhaust, force",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneMotif: "trace",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneTag: "+4 °C",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       tellsModel: "Step-by-step CPPs: impeller torque, inlet and exhaust air temps, compression force, coating bed temp and batch timing",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       record: "LIMS and in-process QC records",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortRecord: "LIMS & IPC",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       clockStamp: "Sample 09",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       reading: "Tablets reading soft",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       signalReadout: "LOD, hardness, friability",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneMotif: "samples",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneTag: "Soft tablets",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       tellsModel: "CQAs: LOD moisture, granule size, blend uniformity, tablet weight, hardness, friability and dissolution",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       record: "QMS deviation and CAPA logs",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortRecord: "QMS / CAPA",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       clockStamp: "11:52",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       reading: "A batch put on hold",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       signalReadout: "Out-of-trend patterns",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneMotif: "runs",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneLabels: ["Check", "Sample", "Review", "Hold", "QA", "Release"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       tellsModel: "Recurring out-of-trend patterns, vendor-lot sensitivity and root causes across past investigations",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       record: "BMS and utility meters",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortRecord: "BMS meters",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       clockStamp: "11:30 to 12:00",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       reading: "Chiller at its peak",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       signalReadout: "Room dP, RH, chiller kW",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneMotif: "energy",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneTag: "Chiller peak",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       tellsModel: "Cleanroom differential pressure, temp and RH compliance, chiller kW/TR, AHU loads and steam demand",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       record: "ERP campaign schedule and CMMS",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortRecord: "ERP & CMMS",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       clockStamp: "Batch 17B",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       reading: "Batch 17B is waiting",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       signalReadout: "Changeovers, calibration windows",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneMotif: "orders",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       laneLabels: ["B-16A", "B-17A", "B-17B", "B-18A"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       tellsModel: "Product changeover sequences, cleaning windows, equipment qualification and calibration schedules",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] agents: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   heading: "Four agents working on the same model",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   intro:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Every recommendation respects validated operating ranges and QA authority, with utility energy counted alongside batch yield.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   cells: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "process",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Process",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       job: "Keeps batches tracking the plant's best validated runs and cuts utility waste.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortAction: "Compares live CPPs to golden batches and tests chiller staging inside GMP bands.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chartConfig: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         kind: "process",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         data: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerLeft: "Setting space, fluid-bed dryer",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerRight: "kWh/batch contours",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           xLabel: "Exhaust endpoint (°C)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           yLabel: "Inlet air (°C)",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           xTicks: ["38", "42", "46", "50"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           yTicks: ["70", "60", "50"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           limitLabel: "Validated limits",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           nowLabel: "Current",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           chosenLabel: "Chosen",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           contourLabel: "kWh per good batch",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           contourLevelLabels: { 490: "42", 500: "46", 510: "50", 530: "58" },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           annotation: "Chosen setting, lowest energy inside validated limits",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       bullets: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Compares live granulation, drying and coating CPPs against past golden batches to recommend tested adjustments inside validated limits.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Finds chiller, AHU and steam staging improvements across cleanrooms while holding temperature, RH and differential pressure inside GMP bands.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "quality",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Quality",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       job: "Improves right-first-time batches and cuts deviation-investigation time while QA keeps release.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortAction: "Flags out-of-trend CPP and CQA drift early and assembles the evidence trail.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chartConfig: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         kind: "quality",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         data: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerLeft: "SPC trend, tablet hardness",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerRight: "18 lots",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           unit: "N",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           uslLabel: "USL 90",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           clLabel: "CL 75",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           lslLabel: "LSL 60",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           flagLabel: "Drift flagged",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           histLabel: "Lot spread",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           annotation: "Four lots climb in a row, flagged before USL",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       bullets: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Flags out-of-trend CPP and CQA drift early in the batch before a formal deviation occurs.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Pulls together the aligned historian, eBMR and lab evidence trail for faster review by QA and technical services.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "planning",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Planning",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       job: "Improves campaign sequencing, changeover timing and equipment utilisation across suites.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortAction: "Tests campaign order and rebuilds suite plans after a batch hold.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chartConfig: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         kind: "planning",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         data: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerLeft: "Shift schedule, four suites",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerRight: "06:00 to 18:00",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           lines: ["Gran-1", "Press-A", "Press-B", "Coat-1"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           peakLabel: "Peak tariff",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           stopLabel: "Hold",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           stopTime: "09:20",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           movedJob: "B-17B",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           otherJobs: ["B-16A", "B-16B", "B-18A", "B-17A", "B-19A"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           peakRange: "14:00 to 17:00",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           annotation: "B-17B moves to sister press and clears before the peak tariff",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       bullets: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Tests campaign order and product-family grouping on the world model to cut changeover and cleaning downtime between batches.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Re-plans suite schedules cleanly when a batch hold, raw-material delay or equipment maintenance window shifts the week.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       id: "maintenance",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       title: "Maintenance",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       job: "Protects validated equipment uptime and utility reliability before a fault stops a batch.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       shortAction: "Tracks press force variation, blower vibration and chiller approach into campaign gaps.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       chartConfig: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         kind: "maintenance",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         data: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerLeft: "Wear trend, press force CV",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           headerRight: "20-day window",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           unit: "%",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           limitLabel: "Watch limit 4.5 %",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           yTicks: ["6.0", "4.0", "2.0"],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           windowLabel: "Planned window",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           windowSub: "Sun 04:00",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]           annotation: "Planned window, Sun 04:00, before the forecast reaches the limit",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       bullets: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Monitors tablet-press force variation, fluid-bed blower vibration, chiller approach temperatures and AHU filter pressure drop.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]         "Recommends maintenance inside planned campaign gaps so batches are not interrupted mid-run.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] worked: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   sectionHeading: "Tested on the model before the line changes",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   sectionIntro:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Every candidate recommendation is tested on the world model against signed validated ranges and GMP limits. Several safe options pass every limit, and Stamped selects the best safe one for review.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   headline: "This lot is drying faster than the golden batches. The fluid-bed dryer is still on the fixed timer from the last vendor lot.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   tag: "Fluid-bed drying, Over-dried granules and compression risk",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   found:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Exhaust air temperature is climbing earlier than in passing batches of the same product, matching the lower initial moisture of this excipient lot.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   opportunity:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Running the full fixed timer will over-dry the granules, raising the risk of low tablet hardness, capping at compression and a batch deviation.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   capture:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Production and QA review the evidence and approve stopping drying at the validated exhaust-temperature endpoint. Release, disposition and validated range boundaries stay with QA.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   limits: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Predicted LOD moisture stays inside validated CQA window",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Exhaust air temperature stays inside validated CPP band",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Every change stays inside approved batch record limits",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   tested: 30,
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   stopped: 21,
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   passed: 9,
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   gates: [{ name: "Moisture", stops: 8 }, { name: "Exhaust heat", stops: 8 }, { name: "Batch record", stops: 5 }],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   action: "Stop drying at the validated exhaust temperature.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   signer: "Production and QA",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   card: {"agent":"Process agent","where":"fluid-bed dryer 2","deadline":"Decide by 11:05","title":"Stop drying at the validated exhaust temperature","why":"This excipient lot arrived drier, and the dryer is still on the fixed timer.","chartTitle":"Granule moisture, loss on drying","unit":"%","past":[6.8,6,5.2,4.5,3.8,3.2,2.6],"leave":[2.1,1.7,1.4,1.2,1.05,0.95],"change":[2.3,2.15,2.08,2.05,2.04,2.04],"limit":1.5,"limitLabel":"Lower limit","times":["10:35","11:00","11:25"],"metric":"Drying time","ifLeft":"52 min","withChange":"38 min","rows":[["At risk","Soft or capping tablets and a deviation"],["Limits","Moisture 1.5 to 2.5%, inside the validated range"],["Undo","Restart drying if the sample reads high"]],"approve":"Approve the endpoint","steps":["10:52, exhaust temperature","10:58, 30 fixes","Moisture sample and hardness"],"chartAlt":"Granule moisture, loss on drying. Left alone it reaches 0.95%; with the change it reaches 2.04%. Lower limit 1.5%."},
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   bestLabel: "Best of 9 safe",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] results: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   heading: "Seen across plants using Stamped",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   showFloorFigures: true,
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   scrapGridCaption: "100 batches that used to be rejected. The orange ones are now good.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   energyNote: "Less heating and cooling is held while batches wait.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   howWeStart:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     "Every engagement starts with a site survey and a written read-out from existing batch and utility records. Paid pilots run 8 to 12 weeks, scoped with production, engineering and QA.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   startSteps: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { title: "Site survey on your floor", body: "Production, engineering and QA map batch and utility records with Stamped." },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { title: "World model on your records", body: "We connect historian, eBMR and LIMS logs and check the model against how the suite actually runs." },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     { title: "8 to 12 week paid pilot", body: "One suite or train, scoped with QA before plant-wide rollout." },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] faq: [
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "gmp",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Does Stamped make release or GMP decisions in pharma?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "No. Release, disposition and any change outside validated ranges stay with your QA team. Stamped gathers the records, flags unusual CPP and CQA drift early and tests recommendations inside signed limits so your team can decide faster.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "validated",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Does Stamped modify our validated PLC, SCADA or eBMR systems?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "No. Stamped reads from existing historians, eBMR, LIMS and BMS records and gives your team recommendations with full supporting evidence. Any change to a validated system goes through your own change control and approval.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "deployed",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Has Stamped deployed in pharmaceutical plants yet?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "Stamped's first deployments are with auto component makers. In pharma we begin with a site survey on your floor and a written read-out on your own batch and utility logs before any paid pilot begins.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "hvac",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Can Stamped help with cleanroom HVAC and utilities as well as batch manufacturing?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "Yes. Energy is counted inside all four agents, so Stamped models cleanroom HVAC, chillers and steam alongside batch suites, keeping every room inside its temperature, RH and pressure limits while reducing energy waste.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "other",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Which other industries does Stamped cover?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "Besides pharma, Stamped pages cover auto components, steel, cement and chemicals. Each starts the same way: a site survey on your floor and a written read-out from records you already keep.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     id: "changeovers",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     question: "Can Stamped help with product changeovers and cleaning between batches?",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]     answer:
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]       "Yes. Stamped models each cleaning cycle against past validated clearances and recommends tested rinse endpoints inside your signed cleaning limits, so suites can be ready sooner. QA keeps the release decision.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] ],
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] closing: {
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   heading: "See where batch drift and utility waste sit on your floor.",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"]   ctaLabel: "Book a site survey",
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] },
["Blend", "Dry", "Sample", "Hold", "Review", "Release"] exploreLabel: "Explore pharma",
};
