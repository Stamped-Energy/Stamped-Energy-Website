# Website sections: what exists and when to use it

The live site is React, in `components/v2/`. Use a live section before you build one. Pictures are in [`kit/reference/`](kit/reference/), at desktop and phone size. For a page that stands alone, use `stamped.mjs new landing` instead.

Looks are judged by [`QUALITY_BAR.md`](../docs/design/QUALITY_BAR.md). Values come from `styles/theme.css`.

| It says | Component | Picture | Good for | Watch out |
|---|---|---|---|---|
| This is about real plants | `home/V2HomeHero` | [hero](kit/reference/home-hero-desktop.jpg) | A page about the whole company | Needs a real photograph or film |
| This page is about one topic | `pages/EditorialPageHero` | | Inside pages | One short headline |
| Your records are scattered, and we join them | `home/V2RecordsToModel` | [records](kit/reference/home-records-desktop.jpg) | Problem, how it works | Tall; uses scroll |
| Every record keeps its own time | `platform/PlugInScene` | | Technical pages | The reader moves it |
| A small fault grows down the line | `platform/DriftScene` | [as a still](collateral/previews/web-section.jpg) | Problem | One string is one part. An owner favourite: also a chart (`strands`), a deck slide, a post and a film (`film-strings`) |
| The model sits above the plant | `home/V2WorldModelScroll` | [world model](kit/reference/home-world-model-desktop.jpg) | Explaining the world model | Once on the site |
| Four agents, four kinds of work | `home/V2AgentsScene` | [quality](kit/reference/home-agent-quality-desktop.jpg), [maintenance](kit/reference/home-agent-maintenance-desktop.jpg), [process](kit/reference/home-agent-process-desktop.jpg), [planning](kit/reference/home-agent-planning-desktop.jpg) | Agents | Each has its own drawing; do not swap them |
| One agent and its machine | `agents/AgentsHeroScene`, `agents/AgentMachine` | | Agent pages | |
| Every fix is tried against your limits | `home/V2VerificationBand` | | Trust | Look at it on the live site. White on black, never orange on black |
| Bigger decisions, tried first | `home/V2PlanScene` | [furnace runs](kit/reference/home-furnace-runs-desktop.jpg), [investment](kit/reference/home-investment-stacks-desktop.jpg), [orders](kit/reference/home-order-schedule-desktop.jpg) | Planning, investment | |
| What plants gained | `home/FloorFigures` | [scrap](kit/reference/home-result-scrap-desktop.jpg) | Results | Check figures with the copy guide |
| Ask it anything | `shared/AskAiShowcase`, `platform/TryList` | | Product | Real questions only |
| What we are learning | `home/V2FieldNotesBento` | | Blog | |
| Their doubts | `home/V2HomeFaq` | | Near the end | |
| Now talk to us | `home/V2ClosingBand` | | The end, once | |

Helpers: `shared/RevealHeading` for headings, `shared/ScenePlayer` for scenes with chapters, `shared/ScrollMotion` for scroll, `shared/LoopingFilm` for silent film, `mascot/StampedMascot`, `plant/*` for the drawn plant.

## A still section, without React

`node design-library/collateral/stamped.mjs new web-section my-page.html` gives you the menu bar, the results section and the strings section in plain HTML, at the live sizes ([picture](collateral/previews/web-section.jpg)). The build checks it at 1440 and 390 wide.

| Part | Desktop | Phone |
|---|---|---|
| Content width | 1400px at most, 40px each side | 20px each side |
| Section padding | 112px above, 40 to 56px below | 80px above, 20 to 24px below |
| Section headline | 73.6px at most (`clamp(2.1rem, 5vw, 4.6rem)`), line height 1, spacing -0.04em | 33.6px |
| Hero headline | 80px at most (`clamp(2.7rem, 6vw, 5rem)`), line height 0.99, 22 characters wide | 43.2px |
| Text | DM Sans 16 to 18px, `#475569`; first line in `#0B0E11` | 15 to 16px |
| Menu bar | 62px tall, 1216px at most, full radius, 1px line `rgba(11,14,17,.11)`, white at 84% with blur. After 120px of scroll it becomes a 64px disc | 56px tall, then a 48px disc |
| Main button | 48px tall, full radius, orange, Hanken Grotesk 500 | Same |
| Counted marks | 20 by 5. Mark is 70% of its cell, bore 34% of the mark, inner line at 66% | 10 by 10 |
| Hero film | Black fade, bottom to top: 92%, 30%, 22%. Left to right: 62%, 16%, 0 | Same |

**Turning a moving scene into a still:** draw its finished moment, keep the headline that belongs to that moment, and show the controls as plain labels. If the scene has a before and an after, use two stills. Do not freeze it half way.

## Putting a page together

- Order: what this is and for whom, their problem, how it works, the product, proof, doubts, one action.
- Five to eight sections. No two alike in a row. One full-width moment on black or orange, not both next to each other.
- Every moving section needs a still version for reduced motion, and a phone version that is designed rather than squeezed.
- Need something new? Find the message in [`IDEAS.md`](IDEAS.md), look at the pattern, then build it as a component with the site's own tokens. The site may use blue for a constraint and green for a verified result; patterns do not.
- Check at 1440 and 390 wide, with the keyboard, and with reduced motion on.
