/**
 * Demo productivity snapshot for a machine hub / map inspector.
 *
 * Values are curated per machine (not a live KPI feed) and kept inside ranges
 * that show up in forging / heat-treat / machining practice:
 * - Hot-forge scrap / reject often ~1–3% on a controlled automotive line.
 * - Captive HT furnace loaded-hot utilisation often ~55–85% (commercial shops lower).
 * - Multi-station forge press cycle ~20–40 s/pc; FP-1 is the line constraint at 34 s.
 * - Induction billet heaters push tens of parts/min; HT pusher trays take minutes.
 * - CNC turning OEE commonly sits in the 50–75% band outside world-class cells.
 * - Utilities report load / supply, not part scrap.
 */
import type { TwinMachine } from "@/lib/twin/data";

export type MachineProductivity = {
  output: string;
  utilisation: string;
  scrap: string;
  pace: string;
  note: string;
};

/** Stable, distinct 7-day snapshot per bay. */
const BY_ID: Record<string, MachineProductivity> = {
  // -- Forge line ------------------------------------------------
  in: {
    output: "18.4 t stock",
    utilisation: "n/a",
    scrap: "n/a",
    pace: "Buffer",
    note: "Billet store holds bar for the saw and heaters; not a paced station.",
  },
  out: {
    output: "16.1 t shipped",
    utilisation: "n/a",
    scrap: "n/a",
    pace: "Buffer",
    note: "Dispatch buffer after inspection; not a paced station.",
  },
  ih1: {
    output: "6,420 billets",
    utilisation: "78%",
    scrap: "1.0% divert",
    pace: "24 parts/min",
    note: "Primary induction heater. Diverts are out-of-band exit temperature, not forge scrap.",
  },
  fp1: {
    output: "4,180 pcs",
    utilisation: "71%",
    scrap: "1.8%",
    pace: "34 s / pc",
    note: "Constraint bay: line pace tracks this press. Scrap is press + early trim rejects.",
  },
  tp1: {
    output: "4,120 pcs",
    utilisation: "68%",
    scrap: "0.9%",
    pace: "12 s / pc",
    note: "Trim flash off FP-1. Scrap is incomplete trim / flash left on; flash itself is not scrap.",
  },
  ht2: {
    output: "38 loads",
    utilisation: "54%",
    scrap: "2.1%",
    pace: "95 min / load",
    note: "Stale model. Utilisation is loaded-hot hours; commercial HT shops often sit 45–65%.",
  },
  qt1: {
    output: "36 loads",
    utilisation: "61%",
    scrap: "0.6%",
    pace: "24 s dwell",
    note: "Oil quench after HT-2. Soft spots from oil-temp drift show up as hardness scrap later.",
  },
  sp1: {
    output: "3,860 pcs",
    utilisation: "64%",
    scrap: "0.4%",
    pace: "90 s / batch",
    note: "Shot blast before inspection. Low scrap; media and wheel wear drive util more than rejects.",
  },
  cnc1: {
    output: "1,240 pcs",
    utilisation: "58%",
    scrap: "1.2%",
    pace: "22 s / pc",
    note: "Turning cell on Shaft 4140. Utilisation mid-pack for CNC turning benchmarks.",
  },
  cnc2: {
    output: "1,080 pcs",
    utilisation: "52%",
    scrap: "1.5%",
    pace: "26 s / pc",
    note: "Sister turning cell, slightly slower recipe and more changeovers this week.",
  },
  vmc1: {
    output: "920 pcs",
    utilisation: "55%",
    scrap: "0.8%",
    pace: "48 s / pc",
    note: "Drill / mill station. Peck cycles dominate pace more than spindle load.",
  },
  cmm1: {
    output: "210 checks",
    utilisation: "47%",
    scrap: "3.2% fail",
    pace: "6.5 min / check",
    note: "CMM sample checks. Fail rate is dimensional hold - not melt scrap.",
  },
  ws1: {
    output: "n/a",
    utilisation: "n/a",
    scrap: "n/a",
    pace: "Not modelled",
    note: "Washer has no model yet; no productivity feed until records land.",
  },

  // -- Estate forging ----------------------------------------------
  saw1: {
    output: "5,860 billets",
    utilisation: "66%",
    scrap: "0.7%",
    pace: "38 s / cut",
    note: "Billet saw ahead of the heaters. Scrap is length-out-of-tolerance bar ends.",
  },
  ih2: {
    output: "5,100 billets",
    utilisation: "72%",
    scrap: "1.3% divert",
    pace: "22 parts/min",
    note: "Secondary induction heater. Slightly cooler coil recipe than IH-1 this week.",
  },
  ih3: {
    output: "4,640 billets",
    utilisation: "69%",
    scrap: "1.6% divert",
    pace: "20 parts/min",
    note: "Third heater, covering overflow and the heavier billet family.",
  },
  scr1: {
    output: "2,740 pcs",
    utilisation: "63%",
    scrap: "2.4%",
    pace: "38 s / pc",
    note: "Screw press on a parallel flange family. Energy and die temp drive scrap more than FP-1.",
  },
  hm1: {
    output: "1,920 pcs",
    utilisation: "58%",
    scrap: "2.8%",
    pace: "52 s / pc",
    note: "Hammer bay. Pace is blows + handling; scrap includes underfill and fold.",
  },
  tp2: {
    output: "2,680 pcs",
    utilisation: "60%",
    scrap: "1.1%",
    pace: "14 s / pc",
    note: "Trim for the screw-press stream.",
  },
  tp3: {
    output: "1,860 pcs",
    utilisation: "57%",
    scrap: "1.4%",
    pace: "16 s / pc",
    note: "Trim for the hammer stream; lower volume than TP-1 / TP-2.",
  },

  // -- Die store ---------------------------------------------------
  die1: {
    output: "11 jobs",
    utilisation: "48%",
    scrap: "1.8% rework",
    pace: "95 min / job",
    note: "Die prep and preheat. Rework is clamp / preheat redo, not forging scrap.",
  },
  die2: {
    output: "24 moves",
    utilisation: "34%",
    scrap: "n/a",
    pace: "12 min / move",
    note: "Die rack traffic. Utilisation is occupied slots and crane time, not strokes.",
  },

  // -- Heat treatment estate ---------------------------------------
  ht1: {
    output: "62 loads",
    utilisation: "81%",
    scrap: "1.4%",
    pace: "72 min / load",
    note: "Continuous belt furnace. Captive line util sits high when the forge feeds steadily.",
  },
  ht3: {
    output: "29 loads",
    utilisation: "49%",
    scrap: "1.9%",
    pace: "110 min / load",
    note: "Batch furnace. Lower util from recipe changeovers and cool-downs.",
  },
  ht4: {
    output: "44 loads",
    utilisation: "74%",
    scrap: "1.6%",
    pace: "102 min / load",
    note: "Pusher furnace into the quench line. Push interval sets tray residence time.",
  },
  qt2: {
    output: "41 loads",
    utilisation: "70%",
    scrap: "0.5%",
    pace: "22 s dwell",
    note: "Second quench tank for the pusher / continuous stream.",
  },

  // -- Inspection / lab --------------------------------------------
  lab1: {
    output: "86 hardness",
    utilisation: "41%",
    scrap: "2.6% fail",
    pace: "4 min / piece",
    note: "Lab bench HB checks. Failures feed back into HT scrap attribution.",
  },

  // -- Utilities ---------------------------------------------------
  ac1: {
    output: "82% load",
    utilisation: "82%",
    scrap: "n/a",
    pace: "7.2 bar",
    note: "Lead screw compressor. Plant air target is typically 6–8 bar.",
  },
  ac2: {
    output: "38% load",
    utilisation: "38%",
    scrap: "n/a",
    pace: "7.0 bar",
    note: "Lag compressor. Low load is normal when AC-1 carries the base demand.",
  },
  dr1: {
    output: "On stream",
    utilisation: "91%",
    scrap: "n/a",
    pace: "−20 °C dew",
    note: "Refrigerated dryer. Dew point around −20 °C is typical; desiccant runs colder.",
  },
  cw1: {
    output: "45 m³/h",
    utilisation: "72%",
    scrap: "n/a",
    pace: "28 °C supply",
    note: "Cooling water to induction coils and furnace jackets.",
  },
  gr1: {
    output: "14 tools",
    utilisation: "36%",
    scrap: "n/a",
    pace: "42 min / tool",
    note: "Toolroom grinder. Throughput is tools dressed, not plant pieces.",
  },
};

const FALLBACK: MachineProductivity = {
  output: "-",
  utilisation: "-",
  scrap: "-",
  pace: "-",
  note: "No productivity snapshot mapped for this bay yet.",
};

export function productivityFor(m: TwinMachine): MachineProductivity {
  if (m.buffer && !BY_ID[m.id]) {
    return {
      output: "Buffer",
      utilisation: "n/a",
      scrap: "n/a",
      pace: "Holding",
      note: "In-process buffer; not a paced production station.",
    };
  }
  return BY_ID[m.id] ?? FALLBACK;
}
