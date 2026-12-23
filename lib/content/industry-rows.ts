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
