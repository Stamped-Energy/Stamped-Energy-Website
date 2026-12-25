import type { CtaLink, HomeFaqItem, HomeProblemPoint, IndustryItem } from "./types";

/**
 * Homepage copy. Source: Stamped copy v3 (3 Oct 2026), section 9 "Full homepage, top to bottom".
 * Rules: STAMPED_COPY_GUIDE.md (approved lines word for word, method wording by placement per
 * copy v3 section 1, no hard-stop lists, no unbacked % or rupee figures).
 */

export type HomeImpactItem = {
  id: string;
  /** Bold lead-in, ends with a comma so it reads into the detail. */
  title: string;
  detail: string;
};

export type HomeActionCard = {
  id: string;
  area: string;
  role: string;
  copy: string;
};

export const landingContent = {
  hero: {
    badge: "Industrial AI",
    headline: "From monitoring your plant to improving it.",
    supportingLine:
      "Stamped models your processes and equipment from the data you already log, then its AI agents learn from that model to watch every run, find where output, quality and energy are being lost, and recommend the change that fixes it, inside limits set beforehand.",
    primaryCta: { label: "Book a site survey", href: "/contact" } satisfies CtaLink,
    secondaryCta: { label: "See how it works", href: "#hiw" } satisfies CtaLink,
    actionPanel: {
      title: "Example actions",
      subtitle: "Every action says who should act, by when, and why.",
    },
    /** Ticker cards, labelled "Example actions". Bracketed values are placeholders by design (copy v3). */
    actionCards: [
      {
        id: "inspector",
        area: "Quality",
        role: "For the inspector",
        copy: "Bin 14 was made after a long stop with the die running cold, so check it before heat treatment.",
      },
      {
        id: "shift-lead",
        area: "Process",
        role: "For the shift lead",
        copy: "Keep the heater warm during stops shorter than 10 minutes, starting from A shift.",
      },
      {
        id: "planner",
        area: "Planning",
        role: "For the planner",
        copy: "Press 3 is down for about 3 hours, and a re-plan is ready for your review.",
      },
      {
        id: "maintenance-lead",
        area: "Maintenance",
        role: "For the maintenance lead",
        copy: "Gas per kilo on Furnace 1 is creeping up on the same recipe, so check the burners and door seals.",
      },
      {
        id: "ht-heatup",
        area: "Energy",
        role: "For the heat-treatment lead",
        copy: "Furnace 2 is hot, but the next charge is not ready for another 2 hours, so heat-up can start later.",
      },
      {
        id: "ht-load",
        area: "Planning",
        role: "For the heat-treatment lead",
        copy: "The next basket is well below a normal load, and a lot on the same recipe is ready to join it.",
      },
      {
        id: "process-engineer",
        area: "Process",
        role: "For the process engineer",
        copy: "The heater aim has drifted, and a new aim is ready for your review.",
      },
      {
        id: "setter",
        area: "Maintenance",
        role: "For the setter",
        copy: "The repeating micro-stop looks like a clamping issue, so close the card once the machine runs cleanly.",
      },
    ] satisfies HomeActionCard[],
    /** Short, true reassurance points shown under the hero CTAs. */
    features: [
      { id: "systems", title: "Nothing new to install to start" },
      { id: "actions", title: "Actions reach your team on WhatsApp or on screen" },
    ],
  },

  homeProblem: {
    badge: "Problem",
    title: "Every plant has data. Very few turn it into action.",
    items: [
      {
        id: "priorities",
        title: "Data is abundant. Clear priorities are not.",
        description:
          "The signals are already sitting in your machines, control systems, meters and registers, but turning them into a clear next action takes more time than anyone on the floor has.",
      },
      {
        id: "dashboards",
        title: "Dashboards tell you what happened.",
        description:
          "When scrap goes up, the dashboard shows the number, but it rarely tells you whether the cause was the night-shift restarts, a die running cold or a batch that waited too long for heat treatment, and working that out is the hard part.",
      },
      {
        id: "after-the-decision",
        title: "The loss shows up after the decision.",
        description:
          "Choices like running harder, delaying maintenance or changing the sequence all affect output, quality and cost, yet the rejection, the breakdown or the extra energy tends to surface days later, when it is too late to rethink the call.",
      },
    ] satisfies HomeProblemPoint[],
  },

  whatIs: {
    badge: "What Stamped does",
    title: "Less scrap, more output, less energy in every good part.",
    /** Homepage cut of the approved outcomes-and-how text (ADR-036). Full version: platform.ts. The last item renders as the kicker. */
    paragraphs: [
      "Stamped helps plants cut scrap, get more output from the lines they already have, and use less energy in every good part. It brings data from separate systems into one view, builds a model of how your plant actually runs and turns hidden losses into specific actions for the person who can fix them. It learns from every result, so its advice gets sharper the longer it runs.",
      "Your plant head sets the limits Stamped works within, and every change is checked against your own baseline.",
    ],
    motionSlotLabel: "Product visual",
  },

  /** Three-step capability ladder (plan PR #16, section 15.3, item 4). Rendered by HomeLadder after HomeWhatIs. */
  ladder: {
    badge: "Three steps",
    title: "From watching your plant to running it better.",
    authorityLine: "Stamped works inside limits set beforehand.",
    steps: [
      {
        id: "monitoring",
        step: 1,
        label: "Monitoring",
        title: "See every process as it runs.",
        description: "A live model of your plant spots drift while there is still time to act.",
      },
      {
        id: "decision",
        step: 2,
        label: "Decision making",
        title: "The next best move, with its evidence.",
        description:
          "Every recommendation is tested on the model first, and the result is measured in your own numbers.",
      },
      {
        id: "execution",
        step: 3,
        label: "Approved execution",
        title: "Proven changes stay inside limits.",
        description:
          "Your team approves each change, and the ones that prove themselves keep running inside your limits.",
      },
    ],
    /** Labels inside the pipeline visual. No numbers by design. */
    visual: {
      sources: ["Machine logs", "Quality records", "Production plan"],
      modelLabel: "Plant model",
      driftLabel: "Drift spotted",
      card: {
        title: "Recommendation",
        rows: [
          { label: "What changed", text: "This run is drifting away from your best runs." },
          { label: "Suggested move", text: "Bring the setting back to where the best runs held it." },
          { label: "Evidence", text: "Matched past runs from this line." },
        ],
        check: "Tested on the model",
      },
      bandLabel: "Limits set beforehand",
      appliedLabel: "Change applied",
      logLine: "Inside limits · logged",
    },
  },

  /** Homepage agents picker. Copy lives in lib/content/agents.ts. Set `enabled: false` to drop it. */
  agents: {
    enabled: true,
  },


  homeHowItWorks: {
    badge: "How it works",
    title: "From plant data to operator actions.",
    /** Scroll-pinned steps; order matches hiwStageVisuals. */
    steps: [
      {
        id: "data",
        step: 1,
        label: "Data",
        title: "Connects to what you already run.",
        description:
          "Stamped works with the systems your plant already runs.",
        bullets: ["Machines, control systems and meters", "ERP plans and quality records"],
      },
      {
        id: "models",
        step: 2,
        label: "Models",
        title: "Learns what normal looks like.",
        description:
          "Models trained on your plant's own history learn how it runs, where its control can improve and which conditions come before a rejection, a stoppage or wasted energy.",
        bullets: ["Compared with your own plant, not an industry average", "Patterns across shifts, lines and lots"],
      },
      {
        id: "actions",
        step: 3,
        label: "Actions",
        title: "Sends the action to the right person.",
        description:
          "On WhatsApp or on screen, ranked by what it is costing you and explained well enough to judge.",
        bullets: ["Who should act, by when, and why", "Rupee-ranked, so the biggest loss comes first"],
      },
      {
        id: "results",
        step: 4,
        label: "Results",
        title: "Checks what actually worked.",
        description:
          "Every change is measured against your own baseline, and the models retrain on what it shows, so Stamped keeps getting better.",
        bullets: ["Every change visible to your team", "Catch it early if a gain starts to slip"],
      },
    ],
  },

  impact: {
    badge: "Impact",
    title: "What changes in the plant.",
    items: [
      {
        id: "rejections",
        title: "Less scrap reaches the customer,",
        detail: "because lots at risk are caught in real time, while they can still be saved.",
      },
      {
        id: "output",
        title: "More output from the same lines,",
        detail: "with bottlenecks, idle time and restarts found and fixed, and control improved beyond your best runs.",
      },
      {
        id: "breakdowns",
        title: "Fewer surprise breakdowns,",
        detail: "since slow drift shows up in data you already collect.",
      },
      {
        id: "energy",
        title: "Less energy for every good part,",
        detail: "once idle heat, reheats and scrap are counted and brought down.",
      },
    ] satisfies HomeImpactItem[],
    footnote:
      "Results are measured against your own baseline and published only with your permission.",
  },

  solutionsSection: {
    badge: "What we improve",
    title: "Across the plant, not one machine.",
    footnote: "Energy is counted in all four.",
    ctaLabel: "Learn more",
    comingSoonLabel: "Coming soon",
  },

  resourcesSection: {
    badge: "Resources",
    title: "Notes from the plant floor.",
    viewAllLabel: "View all",
    viewAllHref: "/case-studies",
  },

  industries: {
    badge: "Industries",
    eyebrow: "Industries",
    title: "Different plants, the same four places to improve.",
    description:
      "A forge, a melt shop and a kiln look nothing alike, but each one loses efficiency in process, quality, planning and maintenance. Stamped learns the signals that matter in each plant from its own history.",
    cta: { label: "See all industries", href: "/industries" } satisfies CtaLink,
    moreLabel: "The same four areas apply in",
    more: [
      { label: "Pharma", href: "/industries#pharma" },
      { label: "Chemicals", href: "/industries#chemical" },
    ] satisfies CtaLink[],
    items: [
      {
        id: "automotive",
        name: "Auto components",
        focus: "Forging, heat treatment and machining: scrap, audits and on-time delivery.",
        description: "Forging, heat treatment and machining: scrap, audits and on-time delivery.",
        href: "/industries#automotive",
        imageSrc: "/industries/forging.jpg",
        imageAlt: "Forging press line on an auto-component plant floor",
      },
      {
        id: "steel",
        name: "Steel",
        focus: "Power per tonne, heat chemistry, yield and cobbles.",
        description: "Power per tonne, heat chemistry, yield and cobbles.",
        href: "/industries#steel",
        imageSrc: "/industries/steel.png",
        imageAlt: "Hot steel billets on a rolling mill line",
      },
      {
        id: "cement",
        name: "Cement",
        focus: "Kiln stability, free lime, and heat and power per tonne.",
        description: "Kiln stability, free lime, and heat and power per tonne.",
        href: "/industries#cement",
        imageSrc: "/industries/cement.png",
        imageAlt: "Cement plant with silos and kiln at twilight",
      },
    ] satisfies IndustryItem[],
  },

  faq: {
    eyebrow: "FAQ",
    title: "Before you ask us in",
    items: [
      {
        id: "what-is-stamped",
        question: "What is Stamped?",
        answer:
          "Stamped is industrial AI for factories. It builds a working model of your plant from the records you already keep. Four AI agents use that model to find where you are losing good parts, time or energy, test the fix on the model, and bring your team the changes that hold up.",
      },
      {
        id: "results",
        question: "What results can a plant expect from Stamped?",
        answer:
          "Plants using Stamped have seen up to 40% less scrap, up to 30% less downtime, up to 15% better process efficiency, up to 20% lower energy costs and up to 20% more orders on time. Every plant starts from a different place, so your results are measured against your own baseline.",
      },
      {
        id: "deployment-time",
        question: "How long does it take to deploy Stamped?",
        answer:
          "Deployment takes under a week, because Stamped reads the records your plant already keeps. A site survey of a few days comes first, and a paid pilot on one line then runs for 8 to 12 weeks.",
      },
      {
        id: "hardware",
        question: "Do we need new sensors or hardware?",
        answer:
          "Not to start. Stamped is software that reads from the machines, meters, SCADA, MES and ERP you already run. It sits beside them and does not replace them.",
      },
      {
        id: "paper-records",
        question: "Half our records are on paper or in Excel. Is that enough?",
        answer:
          "Often, yes. Stamped can start from paper registers, Excel sheets and machine exports. The site survey tells you plainly whether what you record today is enough for one line, and what is worth recording if it is not.",
      },
      {
        id: "who-decides",
        question: "Does the AI change anything on the line by itself?",
        answer:
          "Not without your approval. Your plant head sets the limits, and an engineer approves each change with the records behind it in front of them. Every change is logged.",
      },
      {
        id: "data",
        question: "Is our plant data safe with Stamped?",
        answer:
          "We sign an NDA before the site survey, and we work only with the data your team agrees to share.",
      },
      {
        id: "cost",
        question: "What does Stamped cost, and how do we start?",
        answer:
          "You start with a site survey: a few days on your floor and a written read-out. If it makes sense, a paid pilot follows on one line, with deployment in under a week. Only the pilot price is agreed up front. The annual price is set after you have seen the results.",
      },
    ] satisfies HomeFaqItem[],
  },

  closingCta: {
    title: "Every batch should make the next one better.",
    description:
      "Spend a few days with us on your floor, and we'll give you a written read-out of where efficiency is being lost and what we would do first.",
    primaryCta: { label: "Book a site survey", href: "/contact" } satisfies CtaLink,
    whatsappLabel: "WhatsApp us",
    /** Shown when no WhatsApp link is configured. */
    secondaryCta: { label: "See how it works", href: "/platform" } satisfies CtaLink,
  },
} as const;
