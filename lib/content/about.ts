import { platformContent } from "./platform";

/** /about copy. Canon: Stamped copy v3 (3 Oct 2026), sections 3 (long version) and 7. */

/** Reuse on later pages and pitches. Plant decisions named in the guide's voice section. */
export const plantDecisionMoves = [
  "Run harder or hold back",
  "Adjust a process",
  "Delay maintenance",
  "Change the sequence",
] as const;

export const aboutContent = {
  hero: {
    eyebrow: "About Stamped",
    title: "Helping plants run better.",
    description:
      "Stamped is a team from IIT Roorkee building AI for plant operations.",
    heroImageSrc: "/brand/v2/about-film-poster.jpg",
    heroImageAlt: "A steel plant and its yards seen from the air",
    heroFilm: { wide: "/brand/v2/about-film-1440.mp4", phone: "/brand/v2/about-film-phone.mp4" },
  },

  story: {
    eyebrow: "Our story",
    title: "How Stamped started",
    chapters: [
      {
        line: "We started with energy.",
        body: "The more time we spent on plant floors in India, the clearer it became that energy was only a symptom.",
        imageSrc: "/images/stock/substation-wide.jpg",
        imageAlt: "Overhead lines and steelwork at an electrical substation",
      },
      {
        line: "The answer was one step back.",
        body: "A furnace holds heat because the press has stopped. The press has stopped because the plan has changed. Most of that is already written down in the plant, and nobody has the time to join it up.",
        imageSrc: "/images/stock/factory-hall.jpg",
        imageAlt: "A quiet machine hall with its overhead crane parked",
      },
      {
        line: "So we build what joins it up.",
        body: "A plant can now try a decision before it has to live with it.",
        imageSrc: "/brand/v2/story-line.jpg",
        imageAlt: "Metal plates moving along an automated line",
      },
    ],
    whatWeDo: {
      title: "What we do",
      /** Approved long outcomes-and-how text. Word for word, shared with /platform. */
      paragraphs: platformContent.whatWeDo.paragraphs,
    },
  },

  team: {
    eyebrow: "Leadership",
    title: "Founded at IIT Roorkee.",
    description: "IIT Roorkee engineers building for plant teams who have to get it right every shift.",
    members: [
      {
        id: "vinayak",
        name: "Vinayak Raizada",
        role: "Co-Founder",
        imageSrc: "/team/vinayak.png",
        imageAlt: "Vinayak Raizada, Co-Founder of Stamped, IIT Roorkee Electrical Engineering",
        linkedIn: "https://www.linkedin.com/in/vinayak-rz/",
        bio: "Leads the technical work and strategy. Shapes the models behind Stamped, and checks with plant engineers that they hold up on the floor. Electrical Engineering, IIT Roorkee.",
      },
      {
        id: "utso",
        name: "Utso Sarkar",
        role: "Co-Founder",
        imageSrc: "/team/utso.jpg",
        imageAlt: "Utso Sarkar, Co-Founder of Stamped",
        linkedIn: "https://www.linkedin.com/in/utso/",
        bio: "Leads software and customer work. Builds the product and takes it into plants, from the first survey to the pilot. IIT Roorkee.",
      },
    ],
  },

  values: {
    eyebrow: "What we value",
    title: "How we build and serve",
    description: "What you can hold us to in every plant we work with.",
    items: [
      {
        id: "integrity",
        title: "Honest numbers",
        description:
          "We say what we found and how sure we are, and measure every result against your own baseline.",
      },
      {
        id: "floor",
        title: "On your floor",
        description:
          "We learn a plant by standing in it, with the people who run it.",
      },
      {
        id: "customers",
        title: "Here after the pilot",
        description:
          "The same team stays with you through the pilot and after it.",
      },
    ],
  },
} as const;
