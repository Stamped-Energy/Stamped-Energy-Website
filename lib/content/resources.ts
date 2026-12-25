import type { ResourceCard } from "./types";

/** Homepage resources fallback (used when the CMS is unavailable). Copy v3: "Notes from the plant floor." */
export const resourcesContent = {
  eyebrow: "Resources",
  title: "Notes from the plant floor.",
  description:
    "Field notes and write-ups from Indian plant floors, on process, quality, planning, maintenance and energy.",
  items: [
    {
      id: "forging-line-blog",
      type: "blog",
      title: "How a forging line cut overheating scrap by 54%",
      description: "Hot billets caught early, fewer reheats, and each defect traced back to its cause.",
      href: "/blog/forging-line-overheating-scrap",
      tag: "Blog",
      imageSrc: "/blog/forging-note/cover.webp",
      imageAlt: "A glowing bar in a dark forging machine",
      readMoreLabel: "Read the note →",
    },
    {
      id: "precision-floor-blog",
      type: "blog",
      title: "The expensive hours look like a normal shift",
      description:
        "Furnaces held hot for no batch, crowded shift starts, and five checks for this week. From one precision plant in Faridabad.",
      href: "/blog/faridabad-precision-plant-floor-lessons",
      tag: "Blog",
      imageSrc: "/blog/floor-note/machine-hall.webp",
      imageAlt: "A machining hall with parts waiting in crates",
      readMoreLabel: "Read the note →",
    },
  ] satisfies ResourceCard[],
} as const;
