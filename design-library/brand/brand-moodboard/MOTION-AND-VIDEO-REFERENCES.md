# Motion and video references: Board 07 guide

Agent guide to moodboard Board 07, "B1+ in Motion: Launch Films, Product Demos & Social Cuts" ([PNG](https://github.com/Stamped-Energy/stamped-external/releases/download/design-assets-2026-12-21/07-motion-video-and-kinetic-system.png), Figma [01 Brief & Moodboard](https://www.figma.com/design/aJM33Oss85AWqtaUQ27hvB/01-Stamped-Brand---Foundations?node-id=15-2)). Board subtitle: "Three-register time-based grammar: obsidian real-plant cinematography, bold flat Stamped orange kinetic chapter slams, and calm warm-stone UI proof overlays."

Header meta on the board: Motion feel "Mechanical Precision, Zero Bounce"; frame rates "24fps Film, 60fps UI Demos"; forbidden "Neon HUDs, Holograms, Springs".

Written sources: board HTML `boards/07-motion-video-and-kinetic-system.html` (not in git), [`design-systems-and-sections-research.md`](design-systems-and-sections-research.md) section 5, [`agency-craft-teardown.md`](agency-craft-teardown.md) section 2F, and Brand Book Volume 04 ([`../brand-book/volume-04-video-print-decks-social.html`](../brand-book/volume-04-video-print-decks-social.html)) and [`../brand-book/DESIGN.md`](../brand-book/DESIGN.md) section 8.

Note: Board 07 still says "warm-stone" for UI proof. The Brand Book now uses pure white `#FFFFFF` for UI proof overlays.

## The three registers

1. **Obsidian live-action footage (`#0B0E11`, 16:9).** Steady locked-off or slow dolly industrial cinematography. Cool-neutral grade, `1px` corner registration, mono timecode and station labels (board example "CAM 01, LINE A / HEAT TREAT"). Practical lighting toned down so Stamped orange stays the only warm signal. Zero sci-fi HUD.
2. **Flat orange chapter slam (`#F75440`, hold 1.2s to 1.8s).** Board example "CHAPTER 01 / 04, PLANT PHYSICS FIRST." with "The AI proposes. Your plant's own physics decides." Hard cut on a mechanical audio transient, or a 160ms wipe. B2's Swiss poster energy at 24fps. Type on orange is pure white.
3. **UI-in-motion proof.** Board example: the IMP-215 heat treat one-shift trial card with CONSTRAINT and PHYSICS VERIFIED pills, signed operating limits "90 MIN -> 100 MIN (BOUNDS 80-110)", "Auto-restore at shift end, Plant Head sign-off", "APPROVE IN COMMIT". The card slides 20px up over darkened floor footage and holds 4 to 6 seconds.

## Motion physics

The core mechanical easing is `cubic-bezier(0.16, 1, 0.3, 1)`: fast out, crisp settle, zero overshoot.

| Motion role | Curve | Duration | Rule |
| :--- | :--- | :--- | :--- |
| UI card / overlay enter | `cubic-bezier(0.16, 1, 0.3, 1)` | 240ms to 320ms | Zero spring bounce. Moves 16px to 24px at most |
| Chapter slam / mask wipe | `cubic-bezier(0.76, 0, 0.24, 1)` or 0-frame hard cut | 140ms to 180ms | Sync to real percussive floor audio |
| Telemetry and operating-limit bar | `cubic-bezier(0.25, 0.1, 0.25, 1)` | 450ms to 650ms | `tabular-nums` so digits never jitter |
| Title / lower-third reveal | Masked line-by-line baseline slide, `(0.16, 1, 0.3, 1)` | 260ms + 60ms stagger | Clip-path reveal from a `1px` rule; no typewriter effects |
| Exit / clear | `cubic-bezier(0.7, 0, 0.84, 0)` | 160ms to 200ms | Exits about 30% faster than entrances |
| Web headline and photo reveals | Clip-path mask, `(0.16, 1, 0.3, 1)` | 420ms to 680ms (teardown); 480ms (Volume 04) | `clip-path: inset(0 0 100% 0)` to `inset(0)` |

Cross-surface spec on the board: web scroll section reveal with 16px Y translate, 280ms; product UI Commit drawer and state pill transitions, 200ms; launch film orange chapter slam with 0-frame audio cut, 160ms; social 9:16 first-frame orange hook with crisp caption lock, 1.2s.

Web scroll: Lenis smooth inertia, `lerp: 0.08`. Optional photo parallax at 0.85x scroll speed against 1.0x type (agency teardown).

Product UI motion in the 7 Dec system (from `audit.md`): 120ms state change, 180ms surface enter, reduced motion to 0ms.

## Signature motion: Cadence Arc spin-up and phase-lock

From Brand Book Volume 04 and `DESIGN.md` section 8. Reserved strictly for launch film intros, chapter bumpers and end-slate idents. Never spinning behind web sections or product UI.

| Time | Frame | What happens |
| :--- | :--- | :--- |
| 0.0s | Dispersed | 6 harmonic bands of segmented concentric arcs start offset at uncalibrated angular phases |
| 0.4s | Staggered spin-up | Inner rings spin fast (+180 deg/s); heavy outer rings lag with inertia (+72 deg/s) |
| 0.9s | Mechanical brake | Deceleration along `cubic-bezier(0.16, 1, 0.3, 1)`, zero spring bounce |
| 1.3s | Calibrated phase-lock | All 6 bands lock into Swiss grid alignment as the Stamped wordmark or chapter title snaps in |

## Film and video pacing

- Establishing plant shots: 2.2s to 3.5s, locked-off or slow dolly, never shaky handheld.
- Problem / tension montage: 0.8s to 1.4s cuts anchored by real floor audio.
- UI proof / Commit beats: 4.0s to 6.0s hold so a plant head or CEO can read the check.
- Launch film rhythm template on the board: floor establish 2.8s, tension 1.1s, orange slam 1.5s, Commit UI proof hold 5.0s, end slate 2.5s.
- 24fps mechanical, audio-locked hard cuts, quiet plant ambient sound.
- Lower thirds on Board 07: bottom-left safe zone 96px / 72px at 1080p, `2px` vertical `#F75440` bar, mono index, Inter Tight 24px name, DM Sans 14px muted role. Volume 04 instead shows a whisper-thin `1px` hairline rule with mono index and DM Sans caption; prefer the later Volume 04 version.
- End slate: Board 07 and the research describe a 12-frame flat orange flash, then a hard cut to an obsidian lockup with mark, wordmark, "AI for plant operations." and stamped.work. Volume 04 shows a clean obsidian end slate.

## Motion and film references

| Reference | What to take | Where cited |
| :--- | :--- | :--- |
| Anduril (https://anduril.com) | Documentary industrial weight, stark typography, zero hype | Board 07, research |
| Forgis (https://www.forgis.com) | Full-bleed signal chapter slams that reset pace | Board 07, research |
| Linear (https://linear.app) | Crisp zero-bounce UI-in-motion with surgical focus states | Board 07, research |
| Hadrian (https://hadrian.co) | Real factory floor cinematography | Board 07 |
| Stripe (https://stripe.com) | Single-card UI choreography; only the active metric animates | Research |
| NASA 1976 and Swiss documentary titles | Modular grid rules, tabular telemetry indices, calm authority | Research |
| Emil Kowalski motion skill (`emil-design-eng`) | Crisp deceleration, purposeful durations, zero gratuitous bounce | Research, citing X posts by @alex_atoms and @marcthecreatorr |

## Always do / never do (Board 07)

Always: cut on real mechanical floor sound; hold UI proof 4 to 6 seconds; use `1px` ticks and tabular mono.

Never: glowing cyan sci-fi HUD rings; bouncy spring easing or slow fades; zoomed-out whole-app pans.

Banned motion in the Brand Book: bouncy SaaS springs, elastic overshoots, glowing holographic HUDs, particle trails, frantic kinetic zooms. Also no decorative arcs behind UI proof cards.
