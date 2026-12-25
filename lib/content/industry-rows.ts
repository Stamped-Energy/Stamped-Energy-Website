import type { IndustryFaqItem } from "@/lib/content/types";

/** /industries copy, one row per industry. */
export const industryRows = [
  {
    id: "automotive",
    name: "Auto components",
    line: "Forging, heat treatment, casting and machining. Where a short press stop can show up as a rejected lot two days later.",
    imageSrc: "/industries/forging.jpg",
    imageAlt: "Forging press line",
  },
  {
    id: "steel",
    name: "Steel",
    line: "Charge mix, tap temperature and rolling. The melt shop and the mill planned as one.",
    imageSrc: "/industries/plant/steel/melt.jpg",
    imageAlt: "Molten steel in a melt shop",
  },
  {
    id: "cement",
    name: "Cement",
    line: "Kiln stability, free lime and mill power. A steadier kiln shows up in every tonne.",
    imageSrc: "/industries/plant/chemical/pipes.jpg",
    imageAlt: "A cement works with its preheater tower and stacks below green hills",
  },
  {
    id: "pharma",
    name: "Pharma",
    line: "Batches made right the first time, with the record ready for review. QA keeps every release decision.",
    imageSrc: "/industries/plant/pharma/cleanroom.jpg",
    imageAlt: "Pharmaceutical cleanroom",
  },
  {
    id: "chemical",
    name: "Chemicals",
    line: "Reactor yield, cycle time, steam and cooling. Each batch run closer to the best one.",
    imageSrc: "/industries/plant/chemical/refinery.jpg",
    imageAlt: "Distillation columns and pipework at a chemical works",
  },
] as const;

/** The questions shown on /industries and in its FAQPage JSON-LD. Taken from the approved industry pages. */
export const industriesFaq: readonly IndustryFaqItem[] = [
  {
    id: "which",
    question: "Which industries does Stamped work with?",
    answer:
      "Stamped starts with auto component makers: forging, heat treatment, casting and machining plants that supply vehicle makers. The same approach applies in steel, cement, pharma and chemical plants that record their process.",
  },
  {
    id: "experience",
    question: "Has Stamped worked with steel, cement, pharma or chemical plants?",
    answer:
      "Our first deployments are with auto component makers. In the other industries we start the same way, with a site survey on your floor and a written read-out of where we would begin.",
  },
  {
    id: "casting",
    question: "Does Stamped work for die casting and rubber moulding?",
    answer:
      "Yes. The site survey tells us which signals matter on your cells, such as die temperature and shot profile in die casting, or compound batch and cure settings in rubber moulding.",
  },
  {
    id: "control",
    question: "Does Stamped replace our kiln, furnace or batch control system?",
    answer:
      "No. Stamped works alongside the control system you already run and sends its recommendations to your team, who decide.",
  },
  {
    id: "gmp",
    question: "Does Stamped make release or GMP decisions in pharma?",
    answer:
      "No. Release and disposition stay with your QA team. Stamped gathers the records and flags what looks unusual, so they can decide faster.",
  },
];
