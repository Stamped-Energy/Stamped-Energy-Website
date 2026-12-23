# Site audit and polish pass (23 Dec 2026)

Every main page was captured at 1440x900, and the homepage at 390x844, then compared with `INSPIRATION.md`,
the Forgis motion study and the agency craft teardown.

## What already works

The palette, type pairing, exploded kiln, stacking agent cards, retracting navbar and engraved footer. These stay.

## What was wrong

1. **The homepage describes its story and never shows it.** "Turn the records into a working model" was eight equal
   cards settling into a grid. Nothing became a model. The next scene explained the model with four stock photos.
2. **No thread between scenes.** Records, model, limits and answers each used unrelated examples.
3. **Headlines never arrive.** The masked line reveal in our motion spec was not on any page. The hero was static.
4. **Every scene has the same volume.** Similar heading sizes, two columns and a bordered panel, again and again.
5. **Verification is a dense dashboard.** A bar, four rows, nine status pills, a counter and a thumbnail arc
   repeat one fact, in greens that are not our tokens.
6. **The page ends quietly.** The closing call to action was a card floating in white space.
7. **Faults.** The `/solutions` heading prints over the kiln drawing. Several inner stages still sit on retired
   warm off-white grounds. `/contact` and `/industries` open on the same photo, as do `/platform` and
   `/solutions/process`.

## Direction

**One example lot, followed all the way down the homepage.** Lot 3307 on the forge line already appears in Ask AI.

| Scene | What the visitor sees |
| --- | --- |
| Records | Six loose shop-floor records straighten into rows on one clock, and one moment lines up across all six |
| World model | One drawing builds up: past runs, the modelled band, candidate settings, then the measured result |
| Limits | The proposed change moves inside four limits, then waits for the team |
| Ask AI | The same lot, answered with its records (unchanged) |
| Close | Full-width signal orange with display-size type |

## Rules for this pass

- Headings use `RevealHeading`: masked, line by line, once. Text is only hidden by script and only below the fold,
  so it stays readable without JavaScript and with reduced motion.
- Scroll drives the scenes. No tabs, timers or instructions.
- Example data is labelled as example data. No customer names, savings or results are added.
- The 16-band arc still appears once, in the limits scene.

## Result and checks (23 Dec 2026)

- Checked 16 pages on the production build at 390px and 1440px wide, and again at 1440px with reduced motion: no sideways scroll, no broken images, one `h1` per page, and every heading appears when it is in view.
- `seo:check` and `seo:metadata-verify` pass.
- A React hydration error (#418) appeared once in the desktop app's browser pane on an earlier build. It did not recur in the 48 page checks. Cause not confirmed.

### Open

- The two fallback field notes on the homepage link to posts that return 404 when the CMS is not connected. Check them against the live CMS.
- `/platform` and `/solutions/process` share one hero photo.
- The press date on the site and the year in the India Today link do not match.
- Not checked: tablet widths, short laptop screens, Safari and real phones.
