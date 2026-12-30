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
};

export type IndustryRecordRow = {
  record: string;
  tellsModel: string;
};

export type IndustryAgentCell = {
  id: "process" | "quality" | "planning" | "maintenance";
  title: string;
  job: string;
  bullets: readonly string[];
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