---
name: "Stamped Industrial Workbench"
description: "Calm, dense, precise industrial workbench design system for Stamped, built on warm stone and gunmetal-slate neutrals with three active hues: Orange (#F75440), Cobalt Blue (#1D4ED8), and Green (#25774F)."
---

> **Superseded 26 Dec 2026.** This 7 Dec 2026 workbench document is history only. It names Spline Sans Mono, warm-stone neutrals and uppercase labels, which are retired for website work. Do not build from it. Use [`../../DESIGN.md`](../../DESIGN.md) and [`../../docs/design/brand-tokens.md`](../../docs/design/brand-tokens.md): Hanken Grotesk, DM Sans, Azeret Mono, white ground.

# Stamped Visual Design System

**Historical text, superseded 26 Dec 2026 (it said: Canonical as of 7 Dec 2026).** This file was the design system for new work in this repo at that date. `operational-ui-design.md` and `stamped-design-system.md` stay so older references still resolve. Machine-readable tokens: [`stamped-tokens.yaml`](stamped-tokens.yaml). The architecture site implements the colours and fonts in `site/src/styles/tokens.css`.

**Scope:** Stamped product UI and marketing pages on `stamped.work`  
**Personality:** Calm, dense, engineering-grade industrial workbench. Normal operation is neutral ink and grey; colour is reserved strictly for model output, proposed actions, constraints, proved outcomes, and hard stops.

## Changes from v0

- Scope is Stamped product UI and `stamped.work` only.
- Fonts are **DM Sans** and **Spline Sans Mono**, replacing Geist and Space Grotesk. Migration is in progress.
- Accent: primary and Approve buttons use brand coral `#F75440` with white text, by Vinayak's call (7 Dec 2026). White on `#F75440` is 3.33:1, below the 4.5:1 AA target for small text, so button labels are 14px weight 600 or larger to keep them readable. Small coral text (proposed numbers under 18px) uses `--accent-text` `#C2361F`. Kickers and step numbers move to ink or secondary, so orange means proposed or waiting on you.
- Feature CTA band: a full box in solid `#F75440` with large white text (24px and above), at most once per page, on marketing pages and rare product moments. Any button inside that band is white with ink text.
- `--on-surface-muted` is `#71716B`, lighter than secondary `#5F5F5C`. Computed contrast (WCAG 2.1, sRGB): 4.91:1 on `#FFFFFF`, 4.70:1 on `#FAFAF9`. A lighter trial value `#75756F` fails on the canvas (4.44:1) and was not used.
- The Stamped mascot is part of the system (see §7). The ban on robot clip-art and generic AI icons stays. The older blanket ban on avatars is lifted only for this mascot.
- Constraint stays cobalt. Clay isometric twin drawings keep their style, but follow this colour grammar: constraint cobalt, flows and normal ink or grey, proposed orange, faults red, green only for `Improved`. This replaces the older mapping of coral bottleneck, amber constraint, green flow, and oxblood proposal. No amber in the product or on the twin.
- `label-sm` is now 11px, medium, uppercase, 0.4px tracking, for overlines and compact field labels. `label-md` stays 12px, medium, sentence case, 16px line-height. In v0 the two tokens were the same size and differed only by tracking.

---

## 1. Core Principles

| Principle | Rule |
| --- | --- |
| **Light product UI, dark marketing bands** | The product workspace stays strictly on warm stone (`#FAFAF9`) and crisp white (`#FFFFFF`) cards with `1px` hairlines, never heavy dark-blue or gunmetal-slate blocks inside the product UI (simulated or modelled frames use light cool-grey `slate-tint` `#F1F5F9`). Deep gunmetal-slate (`#0F1419` / `#161D24`) is reserved for high-contrast marketing anchor bands on `stamped.work`. |
| **Normal & caution are neutral** | Running machines, passed checks, due dates, and stale or out-of-date notes use neutral ink and grey with plain words. **No yellow or amber hues.** |
| **Three active semantic hues** | **Orange** (`#F75440`) for primary actions, proposed or tested changes and anything waiting on a person; **Cobalt Blue** (`#1D4ED8` / `#60A5FA`) for the line's constraint; **Green** (`#25774F` / `#5CCB97`) for the verified `Improved` verdict only. |
| **White text only on orange** | Text on `#F75440` buttons and bands is always white (`#FFFFFF`), never black or dark. Button labels are 14px weight 600 or larger. |
| **Red for hard stops only** | Red (`#D0312D` / `#B0241F`) is strictly reserved for stopped or faulted equipment, refused writes, `Worse` verdicts, and `Stop trial` / `Plant stop` controls. |
| **Zero visual noise** | No gradients, glows, pulsing live dots, frosted-glass blur over data, or decorative illustrations. No robot clip-art or generic AI icons. The Stamped mascot is allowed under §7. |
| **Words carry meaning** | Every coloured state pairs colour with a plain word and, where space is tight, a distinct mark. |

---

## 2. Colour Tokens

```yaml
colors:
  accent: "#F75440"
  accent-hover: "#E23F2B"
  accent-fill: "#F75440"
  on-accent: "#FFFFFF"
  on-accent-fill: "#FFFFFF"
  accent-fill-hover: "#E23F2B"
  focus-ring: "#F75440"
  light:
    canvas: "#FAFAF9"
    surface: "#FFFFFF"
    surface-subtle: "#F5F5F4"
    surface-sunken: "#EFEFED"
    border: "#E4E4E2"
    border-strong: "#D4D4D1"
    primary: "#202020"
    on-primary: "#FFFFFF"
    on-surface: "#202020"
    on-surface-secondary: "#5F5F5C"
    on-surface-muted: "#71716B"
    chart-muted: "#C4C4C2"
    accent-text: "#C2361F"   # small coral text (<18px); #F75440 only for marks, ticks and large text
    accent-tint: "#FFF2F0"
    accent-border: "#FBB4AB"
    slate-text: "#334155"
    slate-stroke: "#475569"
    slate-border: "#CBD5E1"
    slate-tint: "#F1F5F9"
    slate-subtle: "#F8FAFC"
    bottleneck: "#1D4ED8"
    bottleneck-tint: "#EFF6FF"
    bottleneck-border: "#93C5FD"
    critical: "#D0312D"
    critical-text: "#B0241F"
    critical-tint: "#FCECEB"
    success: "#28865A"
    success-text: "#25774F"
    success-tint: "#E8F5EE"
  dark:
    canvas: "#0F1419"
    surface: "#161D24"
    surface-subtle: "#1D2630"
    surface-sunken: "#0B0F13"
    border: "#26313D"
    border-strong: "#354352"
    primary: "#EDEBE9"
    on-primary: "#0F1419"
    on-surface: "#F1F5F9"
    on-surface-secondary: "#B8C2CC"
    on-surface-muted: "#8C98A4"
    chart-muted: "#3F4D5C"
    accent-text: "#FF8B7A"
    accent-tint: "#2B1816"
    accent-border: "#7F2A1E"
    slate-text: "#CBD5E1"
    slate-stroke: "#94A3B8"
    slate-border: "#475569"
    slate-tint: "#1A222B"
    slate-subtle: "#131920"
    bottleneck: "#60A5FA"
    bottleneck-tint: "#172554"
    bottleneck-border: "#1E40AF"
    critical: "#F27470"
    critical-text: "#F27470"
    critical-tint: "#311716"
    success: "#5CCB97"
    success-text: "#5CCB97"
    success-tint: "#14281F"
```

### 2.1 Colour Grammar

| Role | Colour | Applied to |
| --- | --- | --- |
| **What happened / Normal & Stale** | **Ink & Grey** (`#202020`, `#5F5F5C`, `#71716B`) | Measured readings, setpoints, read-back values, running machines, passed checks, due dates, `Out of date` / `Q-1 stale` notes, `Not recorded`, section kickers, step numbers (`01`–`04`) |
| **What the model says** | **Slate** (`#334155` / `#CBD5E1`) | Predicted lines, modelled ranges, simulated values, scenario and notional frames |
| **Proposed, tested, or waiting on you** | **Orange** (`#F75440`) | Proposed values (`4.2 s -> 4.5 s`), `Tested` / `Live actions` labels, active cards (`#FFF2F0` tint + `#FBB4AB` border), the current stage in a tracker |
| **Primary CTA / Approve fill** | **Orange** (`#F75440`) with `#FFFFFF` text | Primary and Approve buttons (`hover: #E23F2B`). Always names action + object (`Approve dwell 4.5 s on IH-2`). Focus rings also use `#F75440`. |
| **The line's constraint** | **Cobalt Blue** (`#1D4ED8` light / `#60A5FA` dark) | Constraint badge or mark (`Constraint P-01`), bottleneck lane, capacity constraint bar. In clay isometric twin drawings, the constraint machine or lane uses this cobalt, never coral or amber. |
| **Proved improvement** | **Green** (`#25774F` light / `#5CCB97` dark) | The verified `Improved` verdict badge and nothing else. Not for flow arrows or "good" machines on the twin. |
| **Stop or fault** | **Red** (`#D0312D` / `#B0241F`) | Stopped or faulted machine, refused write, outside signed limits, `Worse` verdict, `Stop trial` / `Plant stop` controls |

### 2.2 Lifecycle Colour Shift

Values change colour as they move from simulation to verification:
1. **Simulated** (model prediction): **Slate**
2. **Proposed / Tested** (waiting on a person): **Orange**
3. **Written & read back** (confirmed on the controller): **Ink**
4. **Verified** (after the verification window): **Green** (`Improved`), **Red** (`Worse`), or **Grey/Ink** (`No change`, `Inconclusive`)

### 2.3 Twin drawings

The clay isometric plant drawing is unchanged as a style. Its colours follow the grammar above, not the older twin palette:

| On the twin | Colour |
| --- | --- |
| Constraint machine or lane | Cobalt (`#1D4ED8` / `#60A5FA`) |
| Flows, running, normal plates | Ink and grey |
| Proposed change | Orange (`#F75440`) |
| Fault or stop | Red |
| `Improved` after verification | Green, and only then |

Do not use amber, and do not use coral for the bottleneck or green for flow.

---

## 3. Typography

```yaml
typography:
  display-lg:
    fontFamily: "DM Sans"
    fontSize: 64px
    fontWeight: 400
    lineHeight: 66px
    letterSpacing: -1.8px
  display-lg-mobile:
    fontFamily: "DM Sans"
    fontSize: 38px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: -1.0px
  headline-lg:
    fontFamily: "DM Sans"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.8px
  headline-md:
    fontFamily: "DM Sans"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
    textTransform: uppercase
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
```

- **DM Sans** handles all display titles, headings, body copy, buttons, and labels. **Spline Sans Mono** handles machine codes (`IH-2`, `P-01`), tag names, timestamps, signed limits, and numeric deltas, always with `tabular-nums`. These two families replace Geist and Space Grotesk; migration is in progress.
- Load both from [Google Fonts](https://fonts.google.com): `DM Sans` (weights 400, 500, 600) and `Spline Sans Mono` (weights 400, 600).
- **Numeric rules:** Right-align numbers in table columns; units follow the number in regular weight (`400`) and secondary ink; missing values read `Not recorded` in muted ink (never `-` or `0`).
- **Editorial voice:** British spelling (`colour`, `modelled`, `optimise`, `centre`), plain operational language, no exclamation marks, no em dashes in UI copy.

---

## 4. Space, Shape, Motion & Shell

### 4.1 Spacing & Shape

```yaml
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 24px
  space-6: 32px
  space-7: 48px
  space-8: 64px
  space-9: 96px

rounded:
  sm: 4px
  DEFAULT: 4px
  md: 6px
  lg: 8px
  full: 9999px

motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

- **Borders & elevation:** `1px` solid hairlines (`--border`) on cards, tables, and panels. Zero drop shadows on static cards; `--elevation-1` is reserved for floating popovers, dialogs, and drawers.
- **Selection:** Use `--accent-tint` (`#FFF2F0`) with `--accent-border` (`#FBB4AB`), never side coral stripes (`border-l-2`).

### 4.2 Application Shell

```
+----+----------------------------------------------------------------------------------+
| R  | Plant selector  Shift window            [ Search Ctrl+K ]   Ask  (3)   Account   |  Top bar (44px)
| A  +----------------------------------------------------------------------------------+
| I  | Page title, inline summary                          [Window v]  [Primary action] |  Page header
| L  |                                                                 +--------------+ |
| 56 |  Main workspace (full width; 760 px reading measure on prose)   | Inspector    | |
| px |                                                                 | (when open)  | |
+----+----------------------------------------------------------------------------------+
```

- **Top bar (`44px`):** Single row containing plant selector, shift window, `Search Ctrl+K`, `Ask`, `Needs a person` count, and account. No secondary status strip underneath. A `Demo, example data` chip, when needed, appears once, in the top bar beside the plant selector.
- **Left rail (`56px` collapsed / `208px` expanded):** Group dividers (`1px --border`), current item highlighted in orange tint and border, absent plant capabilities omitted rather than greyed out.
- **Inspector (`340–380px`) & Ask drawer (`420px`):** Closed when nothing is selected; Ask never contains Simulate, Approve, or write actions. The mascot may sit with the Ask entry or in the Ask drawer (see §7), not on the data.

---

## 5. Component Patterns

### 5.1 Buttons & Badges

| Element | Treatment |
| --- | --- |
| **Primary CTA / Approve** | Solid `#F75440` (`bg-accent-fill`), `#FFFFFF` text at 14px weight 600 or larger, `hover:bg-accent-fill-hover` (`#E23F2B`). Always names action + object (`Approve dwell 4.5 s on IH-2`). |
| **Primary (ink)** | `#202020` (`bg-light-primary`) with `#FFFFFF` text for secondary workbench actions (`Review change`, `Run simulation`). |
| **Quiet / secondary** | White surface, `1px solid --border-strong`, ink text (`Open in Plan`, `Compare options`). |
| **Stop / destructive** | White surface, `1px solid --critical`, `--critical-text` (`Stop trial`, `Plant stop`). Never orange. |
| **Constraint badge** | `--bottleneck-tint` (`#EFF6FF`) fill, `1px solid --bottleneck-border`, `--bottleneck` (`#1D4ED8`) text, paired with `Constraint`. |
| **Improved verdict badge** | `--success-tint` (`#E8F5EE`) fill, `--success-text` (`#25774F`), leading green dot, strictly for `Improved`. |
| **Neutral / stale / caution tags** | `--surface-subtle` fill, `1px solid --border`, `--text-secondary` text (`Running`, `Q-1 out of date`, `Due 21 Dec`, `Tested`). |
| **Feature CTA band** | A rare marketing (and occasional product) band: the whole box is solid `#F75440` with white text, only when type is 24px or larger (large-text AA, 3:1). At most once per page. Any button inside it is white fill with ink text. Do not use this treatment for ordinary Approve or workbench buttons. |

### 5.2 Value Cells, Limits Bands & Charts

- **Value cells:** Measured/Setpoint/Estimated in **Ink** (filled/half-filled circle or square); Modelled in **Slate** (hollow slate circle); Proposed in **Orange** (hollow orange circle + `->` arrow); `Not recorded` in muted ink.
- **Limits band:** `6–8px` track (`--surface-sunken`), `2px` **Slate** underline for the model's checked range, `2px` **Ink** tick for current value, `2px` **Orange** tick for proposed value. Values outside signed limits turn **Red** and disable Propose.
- **Charts:** Solid `1.5px` ink line for measured history; dashed `1.5px` slate centre line + translucent slate range band for model predictions; orange ring/tick for proposed values; explicit `Not recorded` gaps (never interpolated); one-line plain-text summary below every chart.

### 5.3 Stage Tracker & Commit Card

- **Stage tracker** (`Proposed > Re-checked > Awaiting approval > Written > Read back > Verifying > Verified`): Past stages in **Ink**, current stage in **Orange**, future stages in muted grey; refused or stopped endings in **Red**.
- **Commit card:** Plain white surface (`--surface`), large mono change line (`4.2 s -> 4.5 s`), limits band, destination, mode (`Trial` with restore value or `Stay`), collapsed neutral `Passed` re-checks (failed re-checks auto-expand in **Red**), and the Approve button in `#F75440`.

---

## 6. Accessibility

- **Contrast:** Body text meets `>= 4.5:1`. Muted text uses `--on-surface-muted` (`#71716B`: 4.91:1 on white, 4.70:1 on canvas). Green text uses `--success-text` (`#25774F`, 5.48:1), never `#2F9E6A`. Small coral text uses `--accent-text` `#C2361F`. Known exception: white on `#F75440` buttons is 3.33:1, accepted for brand; keep labels 14px weight 600 or larger.
- **Keyboard & touch:** Every interactive element supports logical tab order with visible `#F75440` focus rings (3.19:1 on canvas, meets the 3:1 rule for focus indicators); line-screen controls meet `48 x 48 px` (`44 x 44 px` on phone).
- **Reduced motion:** All transitions drop to `0ms` under `@media (prefers-reduced-motion: reduce)`. The mascot also respects this, as in §7.

---

## 7. Mascot

The Stamped mascot is used throughout the product and on `stamped.work`: empty states, onboarding, Ask drawer identity, loading and working states, notifications, and marketing sections.

It is rendered in code by `ui/app/src/lib/mascot/engine.ts` in the `Stamped-Energy/stamped` repository. Frozen frames used in design work live at `/workspace/design/stamped/product-shape/iter-3/assets/mascot/`.

Rules:

- **One per view.** Do not repeat it in the rail, the page, and the drawer at once.
- **Never covers or sits inside data.** Keep it off charts, tables, limits bands, and Commit card values.
- **Never stands in for a verdict or state colour.** A pose does not replace `Improved`, `Worse`, a constraint badge, or a fault. Colour grammar still carries those meanings, with a plain word.
- **Stays in its own brand colours.** Do not recolour it to cobalt, green, or red to signal a state.
- **Respects reduced motion.** Animated frames drop to a still pose when `prefers-reduced-motion: reduce` is set.
- **No substitutes.** Do not use robot clip-art, sparkles, or generic AI icons in its place.

A natural product placement is the Ask entry in the top bar, or a single empty or working state, not the inspector's data column.

---

## Components

Component sticker sheets are not in this repo yet. When they land, read each file before use:

- **Badge** → `@components/badge.html`: `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html`: `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html`: `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html`: `typography-display`, `typography-body`, `typography-label`
