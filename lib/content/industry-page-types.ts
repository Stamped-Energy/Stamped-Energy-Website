import type { IndustryFaqItem } from "./types";

export type ProcessStringsTrack = {
  label: string;
  stages: readonly string[];
};

export type IndustryLossStage = {
  id: string;
  title: string;
  variables: string;
  whatGoesWrong: string;
  howWeCapture: string;
  /** High-resolution isometric machine drawing or process photograph for the stage plate. */
  visualSrc?: string;
  visualAlt?: string;
  /** Concise one-sentence summary (~12-16 words) for the visual-led stage plate. */
  summary?: string;
  /** Concise one-line action (~10-14 words) showing how Stamped catches this stage. */
  captureShort?: string;
  /** 3-4 quiet data chips for the watched variables. */
  chips?: readonly string[];
};

export type IndustryRecordRow = {
  record: string;
  tellsModel: string;
  /** Compact source label for the shift-clock visual. */
  shortRecord?: string;
  /** Example native clock format on the floor (e.g. "11:40:07", "Sample 14"). */
  clockStamp?: string;
  /** Short readout (~4-6 words) shown beside the aligned signal strip. */
  signalReadout?: string;
};

/** World-model sidebar readout on the records clock visual. */
export type IndustryModelState = {
  label: string;
  value: string;
  fillPct: number;
  alert?: boolean;
  isNumeric?: boolean;
};


export type ProcessChartConfig = {
  headerLeft: string;
  headerRight: string;
  xLabel: string;
  yLabel: string;
  xTicks: readonly [string, string, string, string];
  yTicks: readonly [string, string, string];
  limitLabel: string;
  nowLabel: string;
  chosenLabel: string;
  /** What the contour values count. */
  contourLabel?: string;
  pastLabel?: string;
  testedLabel?: string;
  outsideLabel?: string;
  annotation?: string;
};

export type QualityChartConfig = {
  headerLeft: string;
  headerRight: string;
  unit: string;
  /** Name then value, e.g. "USL 63.0". The value labels the axis, the name labels the line. */
  uslLabel: string;
  clLabel: string;
  lslLabel: string;
  /** The band that the lots before the drift stayed inside. */
  rangeLabel?: string;
  flagLabel: string;
  histLabel: string;
  annotation?: string;
};

export type PlanningChartConfig = {
  headerLeft: string;
  headerRight: string;
  lines: readonly [string, string, string, string];
  peakLabel: string;
  stopLabel: string;
  stopTime?: string;
  movedJob: string;
  otherJobs: readonly [string, string, string, string, string];
  peakRange?: string;
  annotation?: string;
};

export type MaintenanceChartConfig = {
  headerLeft: string;
  headerRight: string;
  unit: string;
  limitLabel: string;
  yTicks: readonly [string, string, string];
  windowLabel: string;
  windowSub: string;
  annotation?: string;
};

export type AgentChartConfig =
  | { kind: "process"; data: ProcessChartConfig }
  | { kind: "quality"; data: QualityChartConfig }
  | { kind: "planning"; data: PlanningChartConfig }
  | { kind: "maintenance"; data: MaintenanceChartConfig };

export type IndustryAgentCell = {
  id: "process" | "quality" | "planning" | "maintenance";
  title: string;
  job: string;
  bullets: readonly string[];
  /** Concise single-line action replacing multi-bullet walls on the card. */
  shortAction?: string;
  /** Optional industry-specific axes, units and labels for the instrument chart. */
  chartConfig?: AgentChartConfig;
};

export type IndustryWorkedDecision = {
  sectionHeading: string;
  sectionIntro: string;
  headline: string;
  tag: string;
  found: string;
  opportunity: string;
  capture: string;
  limits: readonly string[];
  tested: number;
  stopped: number;
  passed: number;
  bestLabel: string;
};

export type IndustryStartStep = {
  title: string;
  body: string;
};

export type IndustryPageData = {
  slug: string;
  path: string;
  breadcrumbLabel: string;
  seo: {
    absoluteTitle: string;
    description: string;
    keywords?: readonly string[];
  };
  hero: {
    title: string;
    lead: string;
    imageSrc: string;
    imageAlt: string;
  };
  loss: {
    heading: string;
    intro: string;
    tracks: readonly [ProcessStringsTrack, ProcessStringsTrack];
    stages: readonly IndustryLossStage[];
  };
  records: {
    heading: string;
    intro: string;
    rows: readonly IndustryRecordRow[];
    sheetLabels: readonly string[];
    /** Shared event mark on the shift clock (e.g. "11:40"). */
    eventTime?: string;
    /** Four sidebar states shown in the world-model plate. */
    modelStates?: readonly IndustryModelState[];
  };
  agents: {
    heading: string;
    intro: string;
    cells: readonly IndustryAgentCell[];
  };
  worked: IndustryWorkedDecision;
  results: {
    heading: string;
    showFloorFigures: boolean;
    forgingLineNote?: string;
    howWeStart?: string;
    startSteps?: readonly IndustryStartStep[];
  };
  faq: readonly IndustryFaqItem[];
  closing: {
    heading: string;
    ctaLabel: string;
  };
  exploreLabel: string;
};
