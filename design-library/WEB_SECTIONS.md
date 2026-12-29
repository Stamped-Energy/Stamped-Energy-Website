# Website sections: what exists and when to use it

The live site is React, in `components/v2/`. Use a live section before you build one. Pictures are in [`kit/reference/`](kit/reference/), at desktop and phone size. For a page that stands alone, use `stamped.mjs new landing` instead.

Looks are judged by [`QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md). Values come from `styles/theme.css`.

| It says | Component | Picture | Good for | Watch out |
|---|---|---|---|---|
| This is about real plants | `home/V2HomeHero` | [hero](kit/reference/home-hero-desktop.jpg) | A page about the whole company | Needs a real photograph or film |
| This page is about one topic | `pages/EditorialPageHero` | | Inside pages | One short headline |
| Your records are scattered, and we join them | `home/V2RecordsToModel` | [records](kit/reference/home-records-desktop.jpg) | Problem, how it works | Tall; uses scroll |
| Every record keeps its own time | `platform/PlugInScene` | | Technical pages | The reader moves it |
| A small fault grows down the line | `platform/DriftScene` | | Problem | |
| The model sits above the plant | `home/V2WorldModelScroll` | [world model](kit/reference/home-world-model-desktop.jpg) | Explaining the world model | Once on the site |
| Four agents, four kinds of work | `home/V2AgentsScene` | [quality](kit/reference/home-agent-quality-desktop.jpg), [maintenance](kit/reference/home-agent-maintenance-desktop.jpg), [process](kit/reference/home-agent-process-desktop.jpg), [planning](kit/reference/home-agent-planning-desktop.jpg) | Agents | Each has its own drawing; do not swap them |
| One agent and its machine | `agents/AgentsHeroScene`, `agents/AgentMachine` | | Agent pages | |
| Every fix is tried against your limits | `home/V2VerificationBand` | [limits](kit/reference/home-limits-desktop.jpg) | Trust | The picture is an old one: do not copy its orange on black |
| Bigger decisions, tried first | `home/V2PlanScene` | [furnace runs](kit/reference/home-furnace-runs-desktop.jpg), [investment](kit/reference/home-investment-stacks-desktop.jpg), [orders](kit/reference/home-order-schedule-desktop.jpg) | Planning, investment | |
| What plants gained | `home/FloorFigures` | [scrap](kit/reference/home-result-scrap-desktop.jpg) | Results | Check figures with the copy guide; the energy picture shows a retired number |
| Ask it anything | `shared/AskAiShowcase`, `platform/TryList` | | Product | Real questions only |
| What we are learning | `home/V2FieldNotesBento` | | Blog | |
| Their doubts | `home/V2HomeFaq` | | Near the end | |
| Now talk to us | `home/V2ClosingBand` | | The end, once | |

Helpers: `shared/RevealHeading` for headings, `shared/ScenePlayer` for scenes with chapters, `shared/ScrollMotion` for scroll, `shared/LoopingFilm` for silent film, `mascot/StampedMascot`, `plant/*` for the drawn plant.

## Putting a page together

- Order: what this is and for whom, their problem, how it works, the product, proof, doubts, one action.
- Five to eight sections. No two alike in a row. One full-width moment on black or orange, not both next to each other.
- Every moving section needs a still version for reduced motion, and a phone version that is designed rather than squeezed.
- Need something new? Find the message in [`IDEAS.md`](IDEAS.md), look at the pattern, then build it as a component with the site's own tokens. The site may use blue for a constraint and green for a verified result; patterns do not.
- Check at 1440 and 390 wide, with the keyboard, and with reduced motion on.
