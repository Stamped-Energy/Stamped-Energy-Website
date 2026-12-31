import { ENGAGEMENT_STEPS } from "./engagement";
import type {
  CtaLink,
  HiwCapability,
  HiwDeploymentPhase,
  IndustryFaqItem,
  PlatformProseSection,
} from "./types";

/** /platform ("How it works") copy. Canon: Stamped copy v3 (3 Oct 2026), sections 3 and 4. */

export const platformContent = {
  hero: {
    eyebrow: "How it works",
    title: "AI for plant operations that works alongside existing SCADA, MES and ERP.",
    description:
      "Stamped builds models of your plant from the data it already records in SCADA, MES, ERP, meters and quality registers, without new sensors or a hardware retrofit. It finds where efficiency is lost across process, quality, planning and maintenance, and recommends actions your team can take. Stamped recommends and your team decides.",
    primaryCta: { label: "Book a site survey", href: "/contact" } satisfies CtaLink,
    secondaryCta: { label: "What we improve", href: "/solutions" } satisfies CtaLink,
  },

  /** Approved long outcomes-and-how text (Vinayak, 3 Oct 2026). Word for word. */
  whatWeDo: {
    eyebrow: "What we do",
    title: "What Stamped achieves, and how.",
    paragraphs: [
      "Stamped helps manufacturing plants run more efficiently: less scrap, more output from the lines and shifts you already have, and less energy and material going into every good part. We measure all of it against your own plant's baseline, in the units your team already tracks, so nobody has to take our word for it.",
      "Most plants already record far more than they use. The machines, control systems, meters, ERP and quality registers each hold a piece of the picture, but they sit in separate places and rarely get looked at together. Stamped brings that data into one view and models it to understand how your plant actually runs and where efficiency is quietly being lost.",
      "Stamped then turns that understanding into specific actions and sends each one to the person who can act on it, whether it is a setting that has drifted over a few weeks, a batch that looks like last month's scrap, or a plan that needs to change because a machine went down mid-shift. Stamped recommends and your team decides. Once a change is made, we check whether it worked, and if a gain starts slipping later, it goes back to the person who owns it.",
    ],
  },

  /** How it works (copy v3 section 4) with the Plant data → Models → Actions → Results diagram. */
  flow: {
    eyebrow: "The loop",
    title: "From plant data to a checked result, and back again.",
    description:
      "Every recommendation follows the same four steps, and each result makes the next recommendation better.",
    steps: [
      {
        id: "plant-data",
        label: "Plant data",
        description:
          "Stamped connects to the machines, control systems, meters, ERP and quality registers your plant already runs. There is nothing new to install.",
      },
      {
        id: "models",
        label: "Models",
        description:
          "Trained on your plant's own history, they learn what normal looks like and which conditions tend to come before a rejection, a stoppage or wasted energy.",
      },
      {
        id: "actions",
        label: "Actions",
        description:
          "Each goes to the person best placed to act, ranked by what it is costing you and explained well enough to judge for themselves.",
      },
      {
        id: "results",
        label: "Results",
        description: "Once your team makes a change, Stamped checks the result against your own baseline.",
      },
    ],
    feedback: "What each result shows goes back into the models, so the next recommendation is better.",
    controlLine: "Stamped recommends and your team decides.",
  },

  surfaces: {
    eyebrow: "Your working view",
    title: "One picture of the plant, a ranked list of next actions, and a place to ask.",
    description:
      "What changed, what matters and who should act sit side by side, so the right action reaches the floor.",
    items: [
      {
        id: "plant-graph",
        title: "One picture of the plant",
        description:
          "Machines, lots, shifts, plans and meters sit on one view, so you can follow a rejection or a stoppage back to the conditions and the shift that came before it.",
      },
      {
        id: "alarms-prescriptions",
        title: "Alarms and actions",
        description:
          "Alarms show what changed. Actions add what to do, who owns it, and why, and they reach the floor on WhatsApp or on screen.",
      },
      {
        id: "agents",
        title: "Your team's answer",
        description:
          "Your team can accept a recommendation, adjust it or turn it down, and Stamped learns from each answer.",
      },
      {
        id: "ask",
        title: "Ask your plant",
        description:
          "Ask what is drifting, where good parts are being lost or who owns an action, and Stamped answers from your plant's own data, checking every number against the records before it replies.",
      },
    ],
  } satisfies PlatformProseSection,

  improve: {
    badge: "Self-improving",
    heading: "A system that gets better every week.",
    paragraph:
      "Stamped is a self-improving agentic system. It learns from every decision it sends and every one it holds back, retrains its models on your plant's data as it runs, and tests each improvement before your team approves it.",
    steps: [
      {
        title: "Learns from every decision",
        text: "What your team accepted, what worked, what held, and the actions it chose to hold back.",
      },
      {
        title: "Retrained on your data",
        text: "Line models are refitted as the plant runs, new parts learn before they recommend, and a die, coil or recipe change triggers a fresh check.",
      },
      {
        title: "Tested before it changes",
        text: "Each improvement is replayed on past shifts and run alongside the live version, then your team approves it, and it can be rolled back in one step.",
      },
      {
        title: "A record you can read",
        text: "Every lesson it keeps shows how often it helped and how often it hurt.",
      },
    ],
  },

  models: {
    eyebrow: "Models",
    title: "Models built around the way your plant runs",
    description:
      "Stamped's world model holds an abstract understanding of the dynamics of machines and processes, how heat, load, wear and flow move through a plant, and it learns your plant from its own history, from sensor and lab data to the physics of each process, so normal means normal for your machines, products and shifts, and energy is counted inside each of them.",
    items: [
      {
        id: "process",
        title: "Process and control",
        description:
          "Builds a digital twin of each line and uses mathematical models of the process, reinforcement learning and machine learning to test better control policies, then recommends the improved setting, control rule or restart routine to the process engineer.",
      },
      {
        id: "quality",
        title: "Quality and lot checks",
        description:
          "Links process data to each lot and batch, learns which conditions came before past scrap, and raises a real-time alarm while a lot can still be saved, such as a basket overstaying in ageing or quench water out of its band.",
      },
      {
        id: "planning",
        title: "Planning and scheduling",
        description:
          "Keeps track of what every machine, furnace and dispatch is doing, so when a die change runs long or a furnace trips it proposes the sequence that works best for the whole plant and shows what each option would do to output, energy and delivery.",
      },
      {
        id: "maintenance",
        title: "Maintenance",
        description:
          "Prescriptive maintenance: ranks stops by what they cost, watches specific energy consumption and other drift that comes before a failure, and prescribes the fix and the best window for it given production constraints, saying plainly when a machine has no sensor that would show the problem.",
      },
    ],
  } satisfies PlatformProseSection,

  capabilities: {
    eyebrow: "Under the hood",
    title: "What happens to your data before an action reaches the floor",
    description:
      "Four steps sit between the systems your plant already runs and an action your team can take, and there is nothing new to install to start.",
    items: [
      {
        id: "ingestion",
        title: "Connect and clean up",
        description:
          "Stamped reads from your machines, control systems, meters, ERP, quality registers and what operators enter, then lines up the clocks, units and names, because each system records them its own way.",
        mediaSrc: null,
        mediaAlt: "Records from plant systems lined up to one clock and one set of names",
      },
      {
        id: "repository",
        title: "One timeline for the whole plant",
        description:
          "Machines, furnaces, lots, shifts and plans go onto one timeline. When a lot is rejected you can see what that press, that furnace and that shift were doing when it was made, and every re-plan starts from where the whole plant actually is.",
        mediaSrc: null,
        mediaAlt: "A rejected lot traced across press, furnace and shift on one timeline",
      },
      {
        id: "intelligence",
        title: "Model the plant and rank the losses",
        description:
          "Stamped builds models of each line from its own history, including digital twins where the process allows, to learn what normal looks like and spot where efficiency is lost. It also sweeps the whole plant once a shift, so it finds losses even when nothing has broken. Each possible fix is checked against the day's plan and production constraints, and what is left is ranked by what it is costing you.",
        mediaSrc: null,
        mediaAlt: "Losses checked against the plan and ranked by cost",
      },
      {
        id: "governance",
        title: "Send, follow up and check",
        description:
          "Each action goes to its owner on WhatsApp or on screen, with what to do, by when and why, and your team decides. It stays open until it is closed, the result is checked against your own baseline, and every decision and result is kept on record.",
        mediaSrc: null,
        mediaAlt: "An action moving from sent to accepted, checked and closed",
      },
    ] satisfies HiwCapability[],
  },

  beforeAfter: {
    eyebrow: "What changes",
    title: "Keep what runs the plant, and add what turns its data into action.",
    description:
      "Stamped works alongside the automation, factory systems and operating knowledge already in your plant, and brings MES, ERP and SCADA data onto one timeline.",
    before: {
      title: "What you already have",
      items: [
        "Machines and control systems that record how each run went",
        "Meters that show where energy goes",
        "ERP plans, shifts, batches and dispatch commitments",
        "Quality registers, lot records and inspection results",
        "SOPs and people who know the plant",
      ],
    },
    after: {
      title: "What Stamped adds",
      items: [
        "One view that brings that data together on a common timeline",
        "Baselines built from your own plant's history",
        "Actions ranked by what each loss is costing you",
        "A named owner and the reasoning behind every action",
        "A check against your own baseline once a change is made",
      ],
    },
  },

  deployment: {
    eyebrow: "How we start",
    title: "Start with one line, and decide on the annual price after the pilot.",
    description:
      "We start with a site survey, which is a few days on your floor followed by a written read-out of where you're losing efficiency and what we would do first. You only commit to the next step once you have seen it.",
    phases: ENGAGEMENT_STEPS.map((step) => ({
      id: step.id,
      week: step.label,
      title: step.title,
      description: step.description,
    })) satisfies HiwDeploymentPhase[],
  },

  /** Answer-first questions for the page FAQ and FAQPage JSON-LD. Built from approved copy only. */
  faq: [
    {
      id: "alongside-scada",
      question: "Does Stamped work alongside existing SCADA, MES and ERP?",
      answer:
        "Yes. Stamped works alongside existing SCADA, MES and ERP rather than replacing them. It reads what those systems already record, lines up their clocks, units and names, and puts machines, lots, shifts and plans on one timeline. Your SCADA, MES and ERP keep running the plant, and Stamped recommends changes for your team to decide on.",
    },
    {
      id: "no-sensors",
      question: "Can Stamped optimize factory processes without new sensors?",
      answer:
        "Yes. Stamped models your plant from the data it already records: controller and SCADA exports, MES and ERP records, meters, quality registers, and Excel or paper registers. There is no new sensor and no hardware retrofit to start. Where a machine has no signal that would show a problem, Stamped says so plainly, and the site survey tells you whether what you record today is enough for one line.",
    },
    {
      id: "vs-dashboard",
      question: "How is Stamped different from a dashboard?",
      answer:
        "A dashboard shows you what happened. Stamped names the likely cause, tries the fix on a model of your plant, and brings your engineer a change to approve, with what to do, by when and why. Afterwards it checks the result against your own baseline.",
    },
    {
      id: "team-decides",
      question: "Does the AI change anything on the line by itself?",
      answer:
        "No. Stamped recommends and your team decides. Your plant head sets the limits, an engineer approves each change with the records behind it, and every change is logged. Once a change is made, Stamped checks the result against matched batches from the same line.",
    },
    {
      id: "data",
      question: "What data does Stamped need to start?",
      answer:
        "Whatever your plant records now: controller and SCADA exports, meters, load cards, lab sheets, ERP, Excel and paper registers. Stamped lines up the clocks, units and names, and flags gaps instead of guessing.",
    },
    {
      id: "ranked",
      question: "How does Stamped decide which problem to fix first?",
      answer:
        "Each possible fix is tried on the model and checked against the day's plan. What is left is ranked by what the loss is costing you.",
    },
    {
      id: "reach",
      question: "How do recommendations reach the shop floor?",
      answer:
        "Each recommendation goes to the person who owns that work, on WhatsApp or on screen, with what to do, by when and why. Their decision and the result stay on record.",
    },
    {
      id: "checked",
      question: "How do you prove that a change worked?",
      answer:
        "The result is compared with matched batches from the same line, in the units your team already tracks. What it shows goes back into the model.",
    },
  ] satisfies IndustryFaqItem[],
} as const;

/** @deprecated Prefer platformContent */
export const howItWorksContent = platformContent;
