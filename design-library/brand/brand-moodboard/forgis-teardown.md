# Forgis teardown (forgis.com), for the Stamped moodboard

Captured 21 Dec 2026, 01:23 to 01:37 IST, headless Chrome at 1440x900 CSS px, 2x (2880x1800 PNG). Note: the bare domain forgis.com timed out from the box; www.forgis.com loaded.

**Coverage.** Full homepage, top to bottom (12 frames, every distinct section). Full /product page (19 frames). Only the hero of /technology and /deployments: the scroll capture of the remaining subpages stalled on this box and was stopped on instruction. /masterplan, /news, /careers, /papers/saturn and the deployment essays were read as text earlier by Stamped Technical (research report 18 Dec 2026, /workspace/stamped-research/reports/2026-12-18-forgis-world-model-positioning.md), not screenshotted here.

Nav: Product, Technology, Deployments, Masterplan, News, Career, plus a "Get started" booking button. A thin scrolling ticker of announcements sits above the nav on the homepage.

## 1. Homepage, section by section
| # | Scroll y (CSS px) | Section | Look |
| --- | --- | --- | --- |
| 1 | 0 | Hero. Full-bleed dusk photo/video of a refinery ("running forge" poster). H1 "Forging The Next Industrial Revolution" split across the frame and bridged by a long thin white arrow. Small subline bottom left, "SCROLL TO DISCOVER" bottom right. | Dark photo, white type, 144px light-weight display |
| 2 | ~850 | "THE BRAIN OF FACTORIES". Wireframe globe with inputs (Time-series, Images, Texts) feeding up to outputs (Quality, Uptime, Throughput, Energy, Robot). Line-art only, mono labels. | Dark blue-black |
| 3 | ~1700 | "THE END OF DATA CHAOS". Dozens of overlapping alarm cards (orange and grey) pile over the headline: "Production complexity manifests in painful inefficiencies. Forgis addresses the causes with one AI model." | Off-white, orange alarm cards |
| 4 | ~2550 | "HYPERION: THE FIRST FOUNDATION MODEL FOR MANUFACTURING", huge centred caps, tiny mono telemetry in the corners (T - 30 °C, RH - 48 %...). | Yellow to orange gradient |
| 5 | ~3400 | Orange gradient field with thin orbit lines labelled CAD, HMI, PDM, SCADA, PLC, MES, ROBOT, CAM, HISTORIAN. | Orange gradient, decorative |
| 6 | ~4250 to 5900 | Three stacked cards: Multi-modality P01, Transferability P02, Explainability P03. Line-drawn geometric glyph left, 80px title, short text, grey "read more" tile right. | White cards on orange, then light grey |
| 7 | ~5950 | "WHERE INSIGHTS BECOME CONTROL". Faint technical line drawing left, statement right: "Hyperion informs specialized agents that optimize factories in real time, from IT to OT." | Gunmetal grey #BDC3C7-ish |
| 8 | ~6800 to 8000 | News: one large featured story plus a smaller one, then a 4-up carousel with "03 / 19" counter. | Off-white |
| 9 | ~8500 | Two photo CTA cards: Technology ("Hyperion understands factory states...") and Product ("Fabrica orchestrates agents..."), with video backgrounds. | Dark photos |
| 10 | ~8500 to 9000 | Footer: "Forgis builds the world model that brings physical intelligence into hardware.", link columns, Slack and call tiles. | Light grey |
| 11 | ~9044 | Giant Forgis mark with mono readouts "FORGE TEMPERATURE: 1500°C", "STATUS: ACTIVE". | Light grey |

Homepage height about 9,944 px.

## 2. Product page (/product), section by section
| # | Section | Look |
| --- | --- | --- |
| 1 | Hero: laptop in a cool blue factory, behaviour-tree diagram on screen, "FABRICA", "Brings AI into the shopfloor", "powered by Hyperion World Model". | Dark photo |
| 2 | Scroll reveal of a white, semi-transparent isometric factory on a pale floor, orange flow lines on the floor. | Near-white |
| 3 | Agent chapters, each a camera move into one part of the isometric factory, the active machines tinted: Uptime Agent (coral), Quality Agent (coral), Robot Agent (coral), Throughput Agent (yellow). Each has a small agent task card (alert, current step, next step), CONTEXT / SOLUTION columns and an "up to X%" figure. | Near-white, one accent per agent |
| 4 | Factory overview with "+" hotspots and agent tabs (Uptime, Quality, Robot, Throughput, Energy). | Near-white |
| 5 | Agent detail sections: Uptime (vibrations, load balance bars), Quality (OEE and FPY rings), Robot (chat to code), Throughput ("BOTTLENECK DETECTED" yellow tag), Energy (line status 87 %, 750 kW, 2 %). Side rail "CLICK TO SWITCH". | White cards, light grey ground |
| 6 | Dark technology band and footer with the Forgis mark. | Dark / light grey |

## 3. Light vs dark rhythm, palette, accent discipline
- Rhythm: dark photo hero, dark diagram, light chaos section, saturated yellow/orange model statement, light pillar cards, grey control statement, light news, photo CTAs, light footer. Dark is used for photography and atmosphere, light for explanation.
- Palette seen: near-black blue, off-white, light grey, gunmetal grey, Forgis orange (alarm cards, floor flow lines, active machines), yellow (Hyperion band, throughput agent, bottleneck tag).
- Accent discipline is loose compared with Stamped: orange marks both alarms and the agent's focus, and yellow marks throughput and bottlenecks. Stamped bans amber/yellow and keeps orange for proposed or waiting-on-a-person.

## 4. Typography
- Display: Helvetica Now Display, very large (hero H1 144px), light weight (350), sentence case on the hero.
- Big section titles: At Hauss, light (350), e.g. 118px "HYPERION..." and 80px pillar titles.
- Technical labels: PP Fraktion Mono, 12px bold uppercase for eyebrows ("THE END OF DATA CHAOS", "WHERE INSIGHTS BECOME CONTROL"), telemetry and captions.
- Body: small, 16 to 18px, set in short columns.
- Takeaway: one quiet light-weight grotesk at very large sizes, plus a mono layer for all technical labelling. Stamped's DM Sans + Spline Sans Mono can do the same jobs.

## 5. How Forgis shows its AI, agents, machines and plant
- **Model:** abstract line diagrams (wireframe globe "brain of factories", orbit of data sources) and a monumental type statement. No real model internals.
- **Agents:** named agents (Uptime, Quality, Robot, Throughput, Energy) shown as task cards with a current step and next step, laid over the isometric factory.
- **Machines and plant:** a translucent white isometric factory with orange floor traces; machines tinted when an agent acts on them. Photography is cool, blue-graded factory and laptop shots, plus dusk industrial exteriors.
- **UI crops:** small chart tiles (vibrations, load balance, OEE/FPY rings, line status numbers), rounded white cards.
- **Motion:** scroll-driven camera moves through the isometric factory, stacked alarm cards, orbit lines, video backgrounds, announcement ticker.

## 6. What translates to Stamped
Worth taking:
- The split hero headline bridged by a thin arrow over a full-bleed industrial photograph (already tried in the dark new-website hero).
- A mono eyebrow and telemetry layer for technical credibility.
- Showing the plant as an isometric model and moving the camera from the whole line to one machine as each capability is explained. Stamped already owns a stronger, data-bearing version of this: the 2.5D clay twin.
- Agent task cards with "what was found, what is proposed next" over the plant view.
- Light explanation sections after a dark photographic opening.

Must stay distinctly Stamped:
- Stamped orange #F75440 as the only warm accent; no yellow/amber (Forgis uses yellow for bottlenecks and its model band).
- Industrial Workbench colour grammar: constraint cobalt, proposed orange, fault red, green only for "Improved", normal ink and grey.
- The plant-calibrated world model of the reader's own line, shown with real product screens and the twin, not abstract globes.
- The human Commit gate: the plant team approves each change. Avoid Forgis's "autonomous", "closed loop" and manifesto tone, and its "up to X%" figures unless they are Stamped's approved, attributed figures.
- Copy: category line "AI for plant operations"; confirm the headline with Positioning (see audit.md, conflict 1).
