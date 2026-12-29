# Stamped Energy - Agent Instructions

## Project

**Decks, documents, films, posts, print, email and stand-alone pages: read [`design-library/START_HERE.md`](design-library/START_HERE.md) only. It names the two or three files you need.** The library is for design; words come from the copy sources below. The rest of this section is for the website.

**Anything a visitor to the website will see is held to [`docs/design/QUALITY_BAR.md`](docs/design/QUALITY_BAR.md).** Read it first, then [`docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md`](docs/design/STATIC_CANVAS_AND_VISUAL_WEIGHT.md) for visual-weight primitives, static decks/one-pagers, neutral bar rules, and medium translation, and [`docs/design/SCENE_GUIDE.md`](docs/design/SCENE_GUIDE.md) if the work moves. The current site is the reference for look and finish. Start new scenes from [`design-library/kit/`](design-library/kit/README.md), which has approved frames, starter files, editable drawings and preview tools.

Main website for Stamped Energy. Read [`docs/design/INSPIRATION.md`](docs/design/INSPIRATION.md) before design work, and add an entry when a new reference is used. **Editorial design system (locked 22 Dec 2026):** [`DESIGN.md`](DESIGN.md), [`docs/design/brand-tokens.md`](docs/design/brand-tokens.md), and handoff assets in [`docs/design/v2-handoff/`](docs/design/v2-handoff/) (`STAMPED_WEBSITE_DESIGN_SYSTEM.md`, `FORGIS_MOTION_STUDY.md`, SVGs, motion prototype).

## Copy SSOT

Public homepage, solutions, and About copy live in `lib/content/` (`landing.ts`, `solutions.ts`, `about.ts`, `site.ts`). Transcript: `docs/website-copy.md`. Distilled canon: `docs/openmontage-brand/context/STAMPED_CONTEXT.md` + `VOICE_AND_CLAIMS.md`. Portable twin for other repos: `external/brand/`.

When writing customer-facing copy: use that voice (or close paraphrases). Do not restore superseded About hero *Your plant has the data. It lacks the decision layer.* Write **rupee-scored** / **rupee-ranked**, never `₹-scored` / `₹-ranked`. Keep `₹` on amounts.

## Before you build

Designing anything (a page, a screen, a deck or a client document)? Start at [design-library/START_HERE.md](design-library/START_HERE.md). It says which one file to read and what to copy.

Non-trivial work: read [docs/THINKING_SKILLS_INSTALL.md](docs/THINKING_SKILLS_INSTALL.md). Skills in `.cursor/skills/`: **`think-before-ship`** (size + design note), **`briefing-and-planning`** (cloud/subagent brief), **`product-architecture-context`** (`PRODUCT.md`, `DESIGN.md`, copy SSOT). Formal verification is optional and rare here.

## Workflow Orchestration

Before any task:

1. Follow `planning.mdc` - analyze requirements, create a plan, get approval.
2. Follow `communication.mdc` - surface uncertainty, risks, and tradeoffs explicitly.
3. Follow `documentation.mdc` - keep project docs at the repo root in sync.

During implementation:

4. Apply `execution.mdc` - phase-based work only; preserve architecture.

Before completion:

5. Apply `quality-gates.mdc` - validate, report, update progress.

## Documentation (repo root)

| File | Purpose |
|------|---------|
| `PROJECT_OVERVIEW.md` | Purpose, architecture, constraints |
| `IMPLEMENTATION_PLAN.md` | Approved plan and phases |
| `DECISIONS.md` | Architecture decision log |
| `PROGRESS.md` | Current status and blockers |
| `SEO_GEO_AEO.md` | SEO, GEO, and AEO implementation log and remaining checklist |
| `docs/openmontage-brand/references/homepage-animation-backlog.md` | **Homepage MotionSlots** — A00–A12 + B01 shipped. Twin: OpenMontage `brand/stamped/references/…` |
| `external/brand/` | Portable public copy canon for agents in the platform pack |

## Homepage scenes

The homepage is built from the scroll scenes in `components/v2/home/`. The older MotionSlot backlog is kept for history only.

## Rule Activation

| Rule | When |
|------|------|
| design-quality | Always, for anything a visitor sees |
| rule-awareness | Always - load all rules before acting |
| think-before-code, briefing | Always - route to thinking skills before non-trivial build |
| planning, communication, documentation | Always |
| execution | Implementation phases |
| quality-gates | Validation and completion |

If a rule is not auto-loaded, reference it with `@execution` or `@quality-gates` in chat.

Thinking skills install: [docs/THINKING_SKILLS_INSTALL.md](docs/THINKING_SKILLS_INSTALL.md).

## Design Library

Check [`design-library/`](design-library/README.md) (`index.json`) first for machines, split parts, twin-kit icons, mascot, motion references, boards, and tokens, and add new shared assets there; keep `design-library/` strictly out of `public/` and the site bundle.
