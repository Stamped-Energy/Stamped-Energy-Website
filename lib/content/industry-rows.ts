import type { IndustryFaqItem } from "@/lib/content/types";

/** /industries copy, one row per industry. */
export const industryRows = [
  {
    id: "automotive",
    name: "Auto components",
    line: "Forging, heat treatment, casting and machining. Where a short press stop can show up as a rejected lot two days later.",
    href: "/industries/automotive",
    exploreLabel: "Explore auto components",
    imageSrc: "/industries/forging.jpg",
    imageAlt: "Forging press line",
  },
  {
    id: "steel",
    name: "Steel",
    line: "Charge mix, tap temperature and rolling. The melt shop and the mill planned as one.",
    href: "/industries/steel",
    exploreLabel: "Explore steel",
    imageSrc: "/industries/plant/steel/melt.jpg",
    imageAlt: "Molten steel in a melt shop",
  },
  {
    id: "cement",
    name: "Cement",
    line: "Kiln stability, free lime and mill power. A steadier kiln shows up in every tonne.",
    href: "/industries/cement",
    exploreLabel: "Explore cement",
    imageSrc: "/industries/plant/cement/ash-grove.jpg",
    imageAlt: "A cement works with its preheater tower and rotary kiln",
  },
  {
    id: "pharma",
    name: "Pharma",
    line: "Batches made right the first time, with the record ready for review. QA keeps every release decision.",
    href: "/industries/pharma",
    exploreLabel: "Explore pharma",
    imageSrc: "/industries/plant/pharma/cleanroom.jpg",
    imageAlt: "Pharmaceutical cleanroom",
  },
  {
    id: "chemicals",
    name: "Chemicals",
    line: "Reactor yield, cycle time, steam and cooling. Each batch run closer to the best one.",
    href: "/industries/chemicals",
    exploreLabel: "Explore chemicals",
    imageSrc: "/industries/plant/chemical/refinery.jpg",
    imageAlt: "Distillation columns and pipework at a chemical works",
  },
  {
    id: "plastics",
    name: "Plastics moulding",
    line: "Presses, moulds, dryers and chillers. Short shots, sink and flash caught before a lot is boxed.",
    href: "/industries/plastics",
    exploreLabel: "Explore plastics moulding",
    imageSrc: "/industries/plant/plastics/mould-cavities.jpg",
    imageAlt: "Close-up of a steel injection mold with machined cavities",
  },
] as const;

/** Hub-level FAQs (industry-specific FAQs live on each /industries/<slug> page). */
export const industriesFaq: readonly IndustryFaqItem[] = [
  {
    id: "which",
    question: "Which industries does Stamped work with?",
    answer:
      "Stamped starts with auto component makers: forging, heat treatment, casting and machining plants that supply vehicle makers. The same approach applies in steel, cement, pharma, chemical and plastics moulding plants that record their process.",
  },
  {
    id: "experience",
    question: "Has Stamped worked with steel, cement, pharma, chemical or plastics moulding plants?",
    answer:
      "Our first deployments are with auto component makers. In the other industries we start the same way, with a site survey on your floor and a written read-out of where we would begin.",
  },
  {
    id: "survey",
    question: "How does a site survey work?",
    answer:
      "Stamped spends a few days on your floor with operations, quality and maintenance, reads the records you already keep, and delivers a written read-out of where losses sit and what a paid pilot would cover. No new hardware is required to begin.",
  },
];