/**
 * Rich scenario options for the Scenarios co-pilot canvas.
 * Each study owns named options with deltas and impact copy; URL `option` keys into this list.
 */
import { studyById, type Study } from "@/lib/twin/data";

export type ScenarioVerdict = "Preferred" | "Viable" | "Risk" | "Refuse" | "Pending";

export interface ScenarioOption {
  id: string;
  letter: string;
  title: string;
  assumption: string;
  dateWindow: string;
  loadDelta: string;
  costDelta: string;
  verdict: ScenarioVerdict;
  explanation: string;
  affected: string;
  evidence: string;
  /** Orders highlighted when this option is the draft. */
  orderIds?: string[];
  changeId?: string;
}

const OPTIONS: Record<string, ScenarioOption[]> = {
  "st-139": [
    {
      id: "keep",
      letter: "A",
      title: "Keep accepted order (Q-139 then Q-142)",
      assumption: "FP-1 stays on the accepted day plan with a 10 min changeover.",
      dateWindow: "Q-142 lands 10–11 Dec · Q-139 12–14 Dec",
      loadDelta: "FP-1 util ~88% · no Saturday hours",
      costDelta: "No overtime · Q-142 stays on the later slot",
      verdict: "Viable",
      explanation:
        "The current plan still meets both due dates across the modelled band, but Q-142 sits later than it needs to. Shot blast is history-only and does not decide.",
      affected: "Q-142, Q-139 on FP-1 · IH-1 and TP-1 follow the same sequence",
      evidence: "Modelled · twin run 04:48",
      orderIds: ["Q-142", "Q-139"],
    },
    {
      id: "swap",
      letter: "B",
      title: "Run Q-142 before Q-139 on FP-1",
      assumption: "Swap run order on FP-1 only; other bays keep their Monday plan.",
      dateWindow: "Q-142 9–10 Dec · Q-139 11–13 Dec",
      loadDelta: "FP-1 util unchanged · Saturday still free",
      costDelta: "No overtime · earlier slot for the tighter due date",
      verdict: "Preferred",
      explanation:
        "Both orders stay inside their dates. Q-142 takes the earlier press window; Q-139 still finishes before 14 Dec across p05–p95. This is the staged move behind change package CP-15.",
      affected: "Q-142 and Q-139 on FP-1; schedule overlay shows the swap on Mon",
      evidence: "Modelled · twin run 04:48",
      orderIds: ["Q-142", "Q-139"],
      changeId: "cp-15",
    },
  ],
  "st-145": [
    {
      id: "narrow",
      letter: "A",
      title: "Narrow to inspection finish only",
      assumption: "Ignore the washer; answer only through inspection.",
      dateWindow: "Inspection 11–22 Dec (p05–p95)",
      loadDelta: "No schedule change · washer still unknown",
      costDelta: "No cost claim · dispatch date still refused",
      verdict: "Viable",
      explanation:
        "The twin can date inspection. Dispatch still depends on the washer, which has no model, so the full leave-dispatch question stays refused.",
      affected: "Q-145 through inspection · washer and dispatch untouched",
      evidence: "Estimated for inspection · Unknown for washer",
      orderIds: ["Q-145"],
    },
    {
      id: "refuse",
      letter: "B",
      title: "Keep the refusal (no dispatch date)",
      assumption: "Washer remains unmodelled; do not invent a leave date.",
      dateWindow: "Dispatch: not known",
      loadDelta: "No change to the week plan",
      costDelta: "No overtime claimed",
      verdict: "Refuse",
      explanation:
        "The washer decides when Q-145 can leave and has no model. The honest answer is no date until cycle time and four weeks of washer records exist.",
      affected: "Q-145 dispatch promise stays Cannot check",
      evidence: "Unknown · deciding step missing",
      orderIds: ["Q-145"],
    },
  ],
  "st-150": [
    {
      id: "confirm",
      letter: "A",
      title: "Confirm Saturday shift request",
      assumption: "One Saturday shift 06:00–14:00 each week in December; current roster.",
      dateWindow: "Pending run · HT-2 will recalibrate first",
      loadDelta: "+8 h / week on Forge line when confirmed",
      costDelta: "Weekend staffing cost not yet priced",
      verdict: "Pending",
      explanation:
        "The twin has read the question back. Confirm to run. HT-2 is stale and deciding, so it is recalibrated before the band is returned.",
      affected: "December orders on the accepted plan · FP-1 and IH-1 take the Saturday overlay",
      evidence: "Not run yet",
      orderIds: ["Q-147", "Q-142"],
    },
    {
      id: "no-sat",
      letter: "B",
      title: "Stay on five-day weeks",
      assumption: "No Saturday overtime; recover inside weekday hours or accept risk.",
      dateWindow: "Baseline week plan · Q-147 still at risk",
      loadDelta: "FP-1 stays near the hours available",
      costDelta: "No weekend premium",
      verdict: "Viable",
      explanation:
        "Without a Saturday shift the twin keeps the accepted weekday plan. Q-147 remains at risk until FP-1 cycle time recovers or another recovery study is run.",
      affected: "Q-147 stays At risk · no Saturday blocks on the schedule",
      evidence: "Baseline · no new run",
      orderIds: ["Q-147"],
    },
  ],
  "st-131": [
    {
      id: "keep-heat",
      letter: "A",
      title: "Keep heat time at 46 s",
      assumption: "Current IH-1 heat time and coil power.",
      dateWindow: "No schedule move · process setting only",
      loadDelta: "Energy and rate unchanged",
      costDelta: "No change",
      verdict: "Viable",
      explanation: "Today's heat time keeps billet exit temperature inside band. No schedule move.",
      affected: "IH-1 heat time only",
      evidence: "Measured",
      changeId: "cp-14",
    },
    {
      id: "heat-41",
      letter: "B",
      title: "Cut heat time to 41 s",
      assumption: "Hold pusher rate and coil power; flange family F-80.",
      dateWindow: "No schedule move · process setting only",
      loadDelta: "Slightly shorter IH-1 heat time · line rate not reclaimed yet",
      costDelta: "Less energized time per billet if the cut is live",
      verdict: "Preferred",
      explanation:
        "Heat time can come down to 41 s and billet exit temperature stays inside band across p05 to p95. 38 s crosses the lower exit limit at p95. Staged as CP-14.",
      affected: "IH-1 heat time · downstream inherits shorter heat window",
      evidence: "Modelled · twin run 05:12",
      changeId: "cp-14",
    },
  ],
};

export const SCENARIO_STUDY_IDS = ["st-139", "st-145", "st-150"] as const;

export function optionsForStudy(studyId: string): ScenarioOption[] {
  return OPTIONS[studyId] ?? [];
}

export function optionById(studyId: string, optionId?: string | null): ScenarioOption | undefined {
  const list = optionsForStudy(studyId);
  if (!list.length) return undefined;
  if (optionId) {
    const hit = list.find((o) => o.id === optionId);
    if (hit) return hit;
  }
  return list.find((o) => o.verdict === "Preferred") ?? list[0];
}

export function optionLetter(opt: ScenarioOption): string {
  return `Option ${opt.letter}`;
}

export function draftLabel(study: Study, opt?: ScenarioOption): string {
  if (!opt) return study.question.slice(0, 48) + (study.question.length > 48 ? "…" : "");
  return `${study.agent} · ${optionLetter(opt)}`;
}

export function impactQuery(studyId: string, optionId: string): string {
  return `study=${encodeURIComponent(studyId)}&option=${encodeURIComponent(optionId)}`;
}

export function resolveScenarioStudy(studyId?: string | null): Study {
  return studyById(studyId) ?? studyById(SCENARIO_STUDY_IDS[0])!;
}
