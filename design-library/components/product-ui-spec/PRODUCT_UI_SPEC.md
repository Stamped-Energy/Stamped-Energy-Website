# Stamped product UI: information architecture, design system and confidence

Date: 20 Oct 2026. Status: proposal, not yet accepted by Vinayak. Revisions 3, 4 and 5 applied.

For: the experience-integration build (Proto Bot builds it). Diagrams: `diagrams/` (mermaid sources `.mmd` and rendered PNGs). Screenshots of the old showcase are kept off-repo because they carry its sample names and figures.

## Revision 5 (7 Dec 2026)

Visual basis is the Industrial Workbench, [`../design-system.md`](../design-system.md). DM Sans and Spline Sans Mono replace Geist and Space Grotesk. There is no amber. Coral is the primary action and anything proposed or waiting. Cobalt is the constraint. Green is the Improved verdict only. Slate is modelled output. See §12.

## Revision 4 (20 Oct 2026, Vinayak's answers)
- **Fonts:** superseded by Revision 5. DM Sans and Spline Sans Mono. See §12.
- **Demo plant:** one batch line and one discrete line.
- **Menu names:** "Process" and "Quality" for now, replaced by product names once those exist.
- Questions 2 to 4 resolved. All leftover Proof-area references removed from text and diagrams; all diagrams re-rendered.

## Revision 3 (20 Oct 2026, Vinayak's decision)
- Proof is no longer a separate area. "Proof and value" is removed from the icon rail and the area list.
- Proof records and the four-question staircase detail appear as evidence on demand inside Process (run and line views) and Quality (lot and investigation views).
- Measurement plans and the holding check move into Process, beside trials.
- Value at the plant's prices moves to the Home owner view: Verified and Indicative shown side by side, never added.
- Open question 1 is resolved. Design system, fonts, grid and all other sections are unchanged.

## Revision 2 (20 Oct 2026, from Vinayak's answers)

1. **Authority line:** "Stamped works inside limits set beforehand." This is Vinayak's call on D3. **Sync needed, not done here:** the live website still says "Stamped recommends and your team decides", and `stamped.md` and the positioning decision log still list D3 as under review. I changed none of them.
2. **Operators can accept proposals.** Permissions are now an RBAC matrix (roles × actions × scope), configured per plant. Who signs what is set per plant beforehand; no signer is hard-coded. Dropped the "who signs when the plant head is away" question.
3. **Owner mainly views.** Owner Home shows value being driven, what happened recently and plant-wide context. In production operators get a slimmer interface and owners extra views; the showcase is **one UI with all views and a role switcher**.
4. **Illustrative rupees allowed in the showcase**, always labelled "Illustrative".
5. **Maintenance hidden. Planning shown as "Coming soon".**
6. **WhatsApp approvals exist in the product but are not shown** in the showcase UI or on the website.
7. **Confidence on everything** (recommendations, proposals, predictions, lot links, proof verdicts, Ask answers), not yes/no. One component, §7, built only from what stamped-external documents.
8. **Old showcase re-read** with headless Chrome screenshots of all 20 routes and its code (navigation, RBAC route map, assignments matrix). Keep and map list in §13.
9. **Visual basis changed:** the technical architecture site's design system (operations design system v1.0) is now primary, the old showcase second, the website third. §12.
10. **Added:** product-thinking method applied (§2), seven diagram sets, essential doubts only (§15).

---

## 0. Summary

- One product used daily by the plant. The showcase is the same product on a fictional demo plant with illustrative data, all views on, and a role switcher.
- **Areas:** Home, Inbox, Process, Quality, Plant, Ask, Settings, Activity (Proof is folded into Process, Quality and Home; see Revision 3). Planning appears as "Coming soon". Maintenance is hidden.
- **Human loop:** every agent output is one shared card with a confidence component, the signed limits, the mode (trial or stay) and what Stop does, and only the actions the person's role allows.
- **Industry-general:** built from configurable plant objects and line packs.
- **Look:** the Industrial Workbench: warm off-white canvas, 1px lines, DM Sans, colour only for a proposal, the constraint, Improved, or a stop.

---

## 1. Facts the design must respect (stamped-external main `c58fe3d`)

| Topic | Fact | Source |
|---|---|---|
| Two products, each installable alone | Process proposes a parameter set for the next run inside the signed window; Quality watches whether a lot will meet spec and never releases a hold | technical/products/process.md, quality.md |
| Who computes | The optimiser computes the number; the agent explains and asks | D42 |
| Limits | Plant head named in the install manifest signs the window; Stamped may narrow, never widen | D44 (Revision 2: the signer role is configured per plant; the manifest names it) |
| Offline | Signed lease on the Plant Box: at most 4 h box-measured offline, never more than 8; then recommend-only; revocable on site | D43 |
| Stop | Trial restores the checked prior configuration (if restore fails, recommend-only); stay writes nothing new | D52 |
| Cross-product | Quality owns the lot join with a confidence on every link; products send each other recommendations, never writes | D45 |
| Proof | Four questions; five verdicts; rungs R0 to R4; only R3/R4 called Verified; value at the plant's prices outside the record; method per measure, display not decided | design/proof.md, D50 |
| Evidence labels | Measured, Estimated, Modelled, Assumed, Unknown; a claim is as strong as its weakest input; abstain is a normal output | design/evidence.md |
| Ask | Read-only; cards from an allow-list; uncited numbers removed before render | plugins/ask.md, D54 |
| Planning, maintenance | Named, not designed; may only recommend | products/later.md |
| Hard stops | No hold release, conformance sign-off, maintenance authorisation, lockout bypass, silent safety control, silent change to priority, dates, routing, master data or full dispatch | process.md, quality.md |
| Design system | Operations UI design system v1.0 shared by the architecture site and L6 product | site/DESIGN.md, design/operational-ui-design.md |

---

## 2. Product thinking applied (method in the skill draft)

### 2.1 Jobs to be done, per role (judgement)
| Role | Job story |
|---|---|
| Operator | When a new setting is proposed for my machine, I want to see quickly that it is safe and why, so I can accept it or say no without calling anyone. |
| Shift lead | When I take over a shift, I want to see what changed and what is waiting, so I can run the shift without surprises. |
| Process engineer | When a line drifts from its best runs, I want a tested change with its expected effect, so I can try it without risking the line. |
| Quality head | When a lot may miss spec, I want to know early and how sure we are, so I can save it or hold it in time. |
| Plant head | When Stamped wants to change how a line runs, I want to set the limits once and see every change against them, so I stay in control without approving everything. |
| Owner | When I open the app, I want to see whether this is making money and what happened, so I can decide whether to expand it. |
| Industrial visitor (showcase) | When I see this product for the first time, I want to understand in a minute what it does, how and who stays in charge, so I can judge if it fits my plant. |

### 2.2 Journeys
```mermaid
flowchart LR
  A[Open My line now] --> B[Read current setting inside signed band]
  B --> C{New proposal?}
  C -- yes --> D[Read reason, confidence, what Stop does]
  D --> E{Decide}
  E -- Accept --> F[Writer sends, run proceeds]
  E -- Adjust in band --> F
  E -- Decline with reason --> G[Recorded, agent learns]
  C -- no --> H[Run continues]
  F --> I{Something wrong?}
  I -- yes --> J[Stop: trial restores prior, stay keeps value]
  I -- no --> H
```
PNG: `diagrams/3a-operator.png`

```mermaid
flowchart LR
  A[Process: Lines] --> B[Line detail and last runs]
  B --> C[Model fit card]
  C --> D[Proposal and test on the model]
  D --> E{Worth a trial?}
  E -- yes --> F[Draft trial: plan, restore target, schedule]
  F --> G[Request signature from the plant's signer]
  E -- no --> H[Decline or adjust]
  G --> I[Trial detail: switches, skips]
  I --> J[Evidence on demand: proof record in the run view]
  F --> K[Measurement plan locked in Process]
```
PNG: `diagrams/3b-engineer.png`

```mermaid
flowchart LR
  A[Quality: Lots at risk] --> B[Lot detail: join and property band]
  B --> C{Links confident?}
  C -- no --> D[Link confirmations task]
  D --> B
  C -- yes --> E[Investigation and evidence]
  E --> E2[Evidence on demand: proof record on the lot]
  E --> F[Send correction to process as recommendation]
  E --> G[Hold or release in the plant's own quality system]
  F --> H[See what process did with it]
```
PNG: `diagrams/3c-quality.png`

```mermaid
flowchart LR
  A[Home: Plant view] --> B[Inbox: waiting for my signature]
  B --> C[Sign limits or trial order]
  A --> D[Owner and plant value: Verified and Indicative, never added]
  D --> E[Tap: evidence on demand in Process or Quality]
  A --> F[Activity: who approved, overrode, stopped]
  C --> G[Settings: standing approvals review]
```
PNG: `diagrams/3d-planthead.png`

```mermaid
flowchart LR
  A[Home: Owner view on phone] --> B[Value being driven, Verified and Indicative, never added]
  A --> C[What happened recently]
  A --> D[Plant-wide context: lines, modes, lots caught]
  B --> E[Tap: evidence on demand in Process or Quality]
  E --> F[Tap: evidence]
  C --> G[Tap: card detail]
```
PNG: `diagrams/3e-owner.png`


### 2.3 Heuristics check of the proposed design (and of the old showcase)
| Check | Old showcase | Proposed |
|---|---|---|
| Visibility of status (Nielsen 1) | Telemetry freshness tag exists; no write mode or lease | Connection and lease tag in the breadcrumb bar; card state strip |
| Match the user's world (2) | Energy words (MD, CMD, TOD) for every visitor | Labels from the line pack; plant's own words |
| User control (3) | Review / Show proof; no stop | Accept, adjust in band, decline with reason, Stop with stated effect |
| Error prevention (5) | None visible | Signed band drawn; disabled actions name who can; confirm dialog on irreversible actions (design system §11) |
| Recognition over recall (6) | 15 nav items in groups | 8 areas, same order for all roles |
| HAX G2 "how well it can do" | Uncomputed "79% confidence", "86% confidence" | Confidence in the method's own terms (§7) |
| HAX G11 "why" | "View the investigation" link | Context inset with evidence ids on every card |
| HAX G9 "efficient correction" | Not visible | Adjust within band; decline reason feeds learning |
| PAIR "trust calibration" | Savings headlines | Verdicts on demand in Process and Quality, incl. no change and inconclusive |
| ISA-101 / High Performance HMI | Colourful load dials and gauges | Grey by default, colour only for abnormal and for the decision |
| Words with colour (design system R9) | Mostly | Enforced |

---

## 3. Roles and RBAC

**Model (judgement):** permission = role × action × scope (plant, area, line, asset, product). Roles are templates; each plant edits them in Settings → People and roles. A person can hold several roles with different scopes. Signing authority is a permission like any other, granted per plant beforehand, and the install manifest records it (D44). Stamped staff roles can never hold "sign limits" (D44: Stamped cannot sign alone).

The old showcase already has route-level RBAC in code (`demo/src/lib/navigation.ts`, `ROLE_ROUTES` per role and `canAccessRoute`), and a people roster with areas, assets, skills and primary and backup routing (`fixtures/assignments.ts`, `/settings/assignments`). Both carry over and are extended from routes to actions and scopes.

### Default matrix (template; ✓ allowed, ○ view only, blank hidden)
| Action | Operator | Shift lead | Process eng. | Quality head | Plant head | Owner | Stamped eng. | Viewer |
|---|---|---|---|---|---|---|---|---|
| See own line / area | ✓ | ✓ | ✓ | ✓ | ✓ | ○ | ○ | ○ |
| See plant-wide context and value | | ○ | ○ | ○ | ✓ | ✓ | ○ | ○ |
| Accept / adjust / decline per-run proposal (in scope) | ✓ | ✓ | ✓ | | ✓ | | | |
| Press Stop on an asset in scope | ✓ | ✓ | ✓ | | ✓ | | | |
| Revoke offline lease on site (D43) | | ✓ | | | ✓ | | | |
| Draft a trial | | | ✓ | | ✓ | | ✓ | |
| Sign a trial order | | | | | ✓* | | | |
| Sign limits (window) | | | | | ✓* | | | |
| Narrow a limit | | | ✓ | | ✓ | | ✓ | |
| Grant standing approval | | | | | ✓* | | | |
| Confirm a lot link | | | | ✓ | | | | |
| Send correction to process | | | | ✓ | | | | |
| Accept a correction into a proposal | | | ✓ | | ✓ | | | |
| Use Ask | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Manage people, roles, routing | | | | | ✓ | | ✓ | |
| Integrations, API keys | | | | | ✓ | | ✓ | |
| Export reports | | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ |
| Audit log | | ○ | ○ | ○ | ✓ | ✓ | ○ | ✓ |

\* default holder; a plant can assign signing to another named role beforehand. "Release a hold" does not exist as an action in any role (hard stop).

**Slim vs full interface:** in production the role decides what the rail shows (operator sees Home, Inbox, their product area, Ask). In the showcase the role switcher changes the lens, but every area stays reachable.

---

## 4. Navigation and layout
```mermaid
flowchart LR
  subgraph Window[Canvas]
    Rail[Icon rail 56px: Home, Inbox, Process, Quality, Plant, Ask, Planning soon, Settings, Activity]
    subgraph Workspace[Workspace panel]
      Crumb[Breadcrumb bar 44px: Plant / Area / Line / Asset, search, role switcher, connection and lease tag]
      Content[Content column: eyebrow, title, sections]
      Context[Context column 4 of 12 at 1440px and up]
    end
    AskPanel[Ask side panel, opens from any screen]
  end
  Rail --> Crumb
  Crumb --> Content
  Content --> Context
  Content -. opens .-> AskPanel
```
PNG: `diagrams/2-layout.png`

- Shell from the design system §8.1: 56 px icon rail, 44 px breadcrumb bar, one workspace panel, optional right context column at 1440 px and up. Under 768 px the rail becomes a bottom bar of five icons.
- Breadcrumb bar holds: Plant / Area / Line / Asset, search, role switcher (showcase), the connection and lease tag ("Connected", "Offline · [time] of 4 h", "Recommend-only").
- Ask opens as a side panel from any screen and starts from the object on screen; it is also its own area.
- Kept from the old showcase: collapsible groups, pinning and a mobile dock (`navigation.ts`), and the global "Ask Stamped" button top right.

---

## 5. Sitemap
```mermaid
flowchart LR
  H[Home] --> H1[Plant view]
  H --> H2[Shift view]
  H --> H3[My line now]
  H --> H4[Owner view]
  H4 --> H41[Value at your prices: Verified and Indicative, never added]
  I[Inbox] --> I1[Waiting for me]
  I --> I2[Tasks]
  I --> I3[Decided]
  I --> I4[Card detail]
  P[Process] --> P1[Lines]
  P --> P2[Line detail]
  P2 --> P21[Runs]
  P2 --> P22[Run detail]
  P22 --> P23[Evidence on demand: four questions, verdict, rung]
  P --> P3[Proposals]
  P3 --> P31[Proposal and test]
  P --> P4[Trials and stops]
  P4 --> P41[Trial detail]
  P --> P8[Measurement plans and holding check]
  P --> P5[Running settings]
  P --> P6[Model fit]
  Q[Quality] --> Q1[Lots at risk]
  Q --> Q2[Lot detail and join]
  Q2 --> Q21[Evidence on demand: four questions, verdict, rung]
  Q --> Q3[Drift]
  Q --> Q4[Investigations]
  Q --> Q5[Link confirmations]
  Q --> Q6[Specs and grades]
  Q --> Q7[Corrections to process]
  L[Plant] --> L1[Plant map]
  L --> L2[Asset detail]
  L --> L3[Data health]
  L --> L4[Plant Box and lease]
  L --> L5[Line packs]
  A[Ask] --> A1[Conversation]
  A --> A2[Saved answers]
  A --> A3[Handover and weekly note]
  N[Planning: Coming soon]
  S[Settings] --> S1[Signed limits]
  S --> S2[Standing approvals]
  S --> S3[People and roles RBAC]
  S --> S4[Routing and notifications]
  S --> S5[Integrations]
  S --> S6[Plant setup and prices]
  X[Activity] --> X1[Audit log]
  X --> X2[Reports and exports]
```
PNG: `diagrams/1-sitemap.png`


---

## 6. Screens

Templates from the design system §8.4: T1 decision feed, T2 investigation, T3 table workspace, T4 settings.

**Home (T1), four lenses, one page.**
- *Plant view* (plant head, engineers): line strip with each line's mode (watching, proposing, standing approval, trial, recommend-only), "Needs a decision", "Stamped did this shift", lots at risk, proof updates.
- *Shift view* (shift lead): shift timeline, handover as cards, open items.
- *My line now* (operator, slim): current approved settings inside their signed band, next proposal with confidence and the three actions, Stop with its stated effect.
- *Owner view* (owner): value being driven (Verified at the plant's prices, plus Indicative shown separately and never added; in the showcase "Illustrative ₹"), what happened recently, plant-wide context (lines, modes, lots caught, proof ladder). Every figure taps through to its proof record.

**Inbox (T1/T3):** Waiting for me, Tasks (lot links, data gaps), Decided, Card detail. Kept from the old Overview: "the action that has an owner, a due window, and proof one click away".

**Process (installed):** Lines (T3); Line detail (T2) with Runs and Run detail; Proposals and Proposal and test (T2: optimiser number, reason, model prediction band, signed band, safety filter, fit card; withheld when fit is poor); Trials and stops (restore target, switchback schedule, skipped switches, Stop); Running settings (every value written, mode, signer, expiry); Model fit.

**Quality (installed):** Lots at risk; Lot detail and join (link scores and labels, property band, anchored or not); Drift (with alarm budget note); Investigations; Link confirmations; Specs and grades; Corrections to process. No release button; a line says release happens in the plant's quality system.

**Evidence on demand (not an area, per Revision 3):** Proof records and the detail view (four-question staircase, verdict, rung, interval, diagnostics) open as evidence on demand inside Process run and line views and Quality lot and investigation views. Measurement plans (locked, hashed, versioned) and the Holding check sit in Process, next to trials. Value at your prices (Verified and Indicative, never added) sits on the Home owner view.

**Plant:** Plant map (kept from old Plant Map: sections drawn with key readings and "Explore"); Asset detail (kept from Machine Health, without gauges); Data health; Plant Box and lease; Line packs.

**Ask:** Conversation with cards (kept: history list, suggested questions, "3 sources" chip, made into evidence ids); Saved answers; Handover and weekly note.

**Settings (T4):** Signed limits; Standing approvals; People and roles (RBAC); Routing and notifications (kept: assignment matrix); Integrations (kept: API keys, webhooks, Microsoft sign-in); Plant setup and prices.

**Activity:** Audit log (kept: "Recent audit events"); Reports and exports (kept: approval queue, CSV/HTML/DOCX exports).

**Planning: Coming soon.** One page saying what it will do, no data.

---

## 7. Shared card and the confidence component
```mermaid
flowchart TB
  Card[Shared card]
  Card --> H[Header: source agent, area, asset, time, status tag]
  Card --> O[Observation: what happened, key figures at 600]
  Card --> C[Context: evidence ids and labels, inset]
  Card --> R[Recommendation block: one action, expected impact as estimate]
  Card --> CF[Confidence component]
  CF --> CF1[Value in the item's own measure]
  CF --> CF2[Band or interval drawn]
  CF --> CF3[Word label: Measured, Estimated, Modelled, Assumed, Unknown]
  CF --> CF4[What drives it: top parts]
  CF --> CF5[Tap for why: method, version, calibration]
  Card --> L[Limits: signed band, signer role, Stamped narrowing]
  Card --> M[Mode: recommendation, proposal, trial, stay, and what Stop does]
  Card --> A[Actions allowed by RBAC; disabled ones name who can]
  Card --> S[State strip and outcome line]
```
PNG: `diagrams/6-card-anatomy.png`


### 7.1 Confidence component (design)
- **Line 1:** value in the item's own measure, word label first (design system R9): e.g. `ESTIMATED · 90% interval 412 to 431` or `LINK 0.91 · suggested`.
- **Line 2:** a thin band drawn against the limit or spec, the point and interval marked.
- **Line 3:** "Driven by": the top two or three parts the method produces.
- **Tap for why:** method, model version, calibration state, data window, evidence ids.
- **No single invented percentage.** Where a source defines no score, the component shows the label and the band only. The old showcase's "79% confidence" and "86% confidence" have no documented method and are dropped.
- Low confidence never hides the item; it changes what it may support (evidence.md table) and may abstain.

### 7.2 How it is computed, per item (only what is documented)
| Item | What the component shows | Source |
|---|---|---|
| Lot link | `link_confidence` 0 to 1; status suggested, approved, rejected, superseded; parts: time proximity, recipe match, sequence consistency, scanned-identifier agreement, minus a penalty when several candidates fit; weights fitted on a verification sample; join label verified, estimated or unverified; below the pack threshold it becomes a task and never gates an action | design/lot-join.md |
| Anything resting on links | The weakest join label among its links | lot-join.md, evidence.md |
| Prediction (model of the machine) | State and outcome with an uncertainty band; "fit accepted" only after four checks incl. nominal 90% intervals covering 85 to 95% of held-out points | design/twin.md, D14 |
| Property band (quality) | Band, anchored to a lab result or shown "unanchored, cannot support a decision" | products/quality.md |
| Any value or claim | Evidence label: Measured, Estimated, Modelled, Assumed, Unknown, plus calibrated flag; weakest load-bearing input sets the claim | design/evidence.md |
| Proposal | The predicted result's band from the model, the fit card state, the weakest evidence label, and the safety filter result. **No single proposal score is documented** | process.md, twin.md, evidence.md |
| Proof verdict | Verdict, effect with its interval, rung R0 to R4, diagnostics passed, or "withheld: needs [n] more batches" | design/proof.md |
| Ask answer | Evidence id and label on every claim; abstain names the missing input. **No answer score is documented** | plugins/ask.md, evidence.md |
| Recommendation from Quality to Process | Carries the label and band of the estimate behind it | D45, evidence.md |

### 7.3 Card states
```mermaid
stateDiagram-v2
  [*] --> Noticed
  Noticed --> Abstained: evidence missing
  Noticed --> Proposed
  Proposed --> Withheld: fit or filter fails
  Proposed --> Waiting
  Waiting --> Declined
  Waiting --> Expired
  Waiting --> RunningStay: accepted, stay order
  Waiting --> RunningTrial: signed trial order
  RunningTrial --> Stopped: Stop, prior restored
  RunningStay --> Stopped: Stop, value kept
  RunningTrial --> Measuring
  RunningStay --> Measuring
  Stopped --> Measuring
  Measuring --> Verdict
  Verdict --> Holding: check again later
  Holding --> [*]
  Declined --> [*]
  Expired --> [*]
  Abstained --> [*]
  Withheld --> [*]
```
PNG: `diagrams/5-card-state.png`

Visual treatment per state follows the design system's decision lifecycle §11 (Accepted shows who and when; actions needing an approver become "Request approval", never one-click).

### 7.4 From detection to a verdict shown in Process or Quality
```mermaid
sequenceDiagram
  participant D as Data and models
  participant Ag as Agent
  participant Op as Optimiser and safety filter
  participant H as Person with the RBAC right
  participant Sg as Plant's signer
  participant W as Send path and writer
  participant Pr as Causal engine, result shown in Process or Quality
  D->>Ag: run ends, drift or lot at risk
  Ag->>Op: intent
  Op-->>Ag: number inside signed window, predicted band
  Ag->>H: card with reason, confidence, limits, mode
  alt per-run proposal
    H->>W: accept, adjust in band, or decline
  else trial
    H->>Sg: request trial signature
    Sg->>W: signed trial order with restore target
  end
  W-->>H: written, or skipped and recorded
  opt someone presses Stop
    H->>W: Stop
    W-->>H: trial restores prior, stay writes nothing
  end
  W->>Pr: outcomes by batch
  Pr-->>H: verdict, interval, rung
```
PNG: `diagrams/4-sequence.png`


---

## 8. Information layering
```mermaid
flowchart TB
  L1[Layer 1. Owner summary: value being driven, recent events, plant context]
  L2[Layer 2. Area view: Process lines, Quality lots, Plant assets]
  L3[Layer 3. Object: card, run, lot, trial, measurement plan]
  L4[Layer 4. Reasoning: model prediction, band, limits, confidence parts]
  L5[Layer 5. Evidence on demand: proof record, four questions, source rows with ids, labels, quality codes]
  L1 --> L2 --> L3 --> L4 --> L5
```
PNG: `diagrams/7-layers.png`

Progressive disclosure: every layer links down; nothing at layer 1 lacks a path to layer 5.

---

## 9. Cross-industry configurability
- Plant objects: site, area, line, stage, asset, parameter, product or grade, spec, run, lot, shift.
- Line pack per equipment class gives run definition, series, setpoints, model, constraints, window template (process.md). The UI takes words from it.
- Specs from the plant's documents; units, shifts, languages and prices per plant.
- Demo plant (Revision 4): fictional, one batch line and one discrete line, to prove one IA serves both.

---

## 10. Competitors (only where they inform IA)
| Product | Fact | Use |
|---|---|---|
| Seeq | Organizer, Workbench, Data Lab; a figure in a report opens its data in Workbench. https://support.seeq.com/kb/R58/cloud/viewer-operator-manager-etc-get-started | Every figure links to its object |
| Braincube (AVEVA listing) | CrossRank settings and root cause; per-product digital twin of conditions. https://www.aveva.com/en/products/braincube-the-leading-industrial-analytics-for-process-health/ | Lot detail as the record of conditions |
| Fero Labs | Detailed View for engineers, Simplified View for operators; confidence bands and buffers shown prominently; engineers set limits. https://www.ferolabs.com/insights/post/use-case-caster-optimization-for-surface-defect-reduction | Role density; band on every proposal |
| Imubit | Advisory recommendations with traceable reasoning; accept or reject feeds learning; closed loop after trust. https://imubit.com/articles/optimize-cement-manufacturing | Decline with reason; mode per line |
| Siemens Production Copilot | Copilot opened from any screen by a header button. https://documentation.mindsphere.io/MindSphere/output-pdf-files/Production%20Copilot.pdf | Global Ask panel |
| TwinThread, MachineMetrics, Basetwo, Rockwell | Not read from primary sources | Gap |

---

## 11. Showcase mode
- Same build, demo plant, band "Demonstration plant. Illustrative data." on every screen; rupee figures tagged "Illustrative".
- Role switcher in the breadcrumb bar; all areas reachable in every role.
- No WhatsApp anywhere. Maintenance absent. Planning "Coming soon".
- Verdicts shown on demand in Process and Quality use a realistic mix including "no change" and "inconclusive".
- Server-rendered pages so links preview properly (old showcase pages render client side).

---

## 12. Visual design system (Industrial Workbench)

**Facts read:** [`../design-system.md`](../design-system.md), [`../stamped-tokens.yaml`](../stamped-tokens.yaml), `site/DESIGN.md`, `site/src/styles/tokens.css`.

### 12.1 What to adopt as is
- **Defining rule:** normal operation is ink and grey. Colour is for model output (slate), a proposal or anything waiting on a person (coral), the line's constraint (cobalt), the Improved verdict (green), and a hard stop (red).
- **Colour tokens:** canvas `#FAFAF9`, surface `#FFFFFF`, subtle `#F5F5F4`, sunken `#EFEFED`, border `#E4E4E2` / strong `#D4D4D1`, text `#202020` / `#5F5F5C` / muted `#71716B`. Coral `#F75440`, hover `#E23F2B`, small text `#C2361F`, tint `#FFF2F0`, border `#FBB4AB`. Focus ring `#F75440`. No amber. Gunmetal `#0F1419` / `#161D24` is for marketing bands, not for blocks inside the product workspace.
- **Type:** DM Sans for display, headings, body, buttons and labels. Spline Sans Mono for machine codes, tags, timestamps and numeric deltas, with tabular figures. The scale is in `design-system.md` §3. `label-sm` is 11px, weight 500, uppercase, 0.4px tracking.
- **Spacing:** 4 8 12 16 24 32 48 64 96. Radius 4 controls, 6 cards, 8 large. 1px borders. No shadows except popovers, dialogs and drawers.
- **Shell:** 44px top bar, 56px rail (208px expanded), inspector 340–380px, Ask drawer 420px. Selection is coral tint plus coral border, never a side stripe.
- **Buttons:** primary and Approve are `#F75440` with white text at 14px weight 600 or larger. Quiet buttons are white with a strong border. Stop is white with a red border and red text, never coral.
- **Rules:** colour never alone; no gradients, glass, glow or pulsing; motion 120ms for state and 180ms for a surface entering; both drop to 0ms when reduced motion is requested.

### 12.2 Adaptations for a daily-use product (judgement)
- **The shared card = the design system's decision item**, extended with the confidence component (§7), the limits strip and the mode and Stop line.
- **Limits band component:** a 6–8px track in `--surface-sunken`, a 2px slate underline for the model's range, a 2px ink tick for the current value, a 2px coral tick for the proposal. Outside signed limits turns red and disables Propose. Words beside it ("Signed by [role] · [date]").
- **Mode tags:** `TRIAL` and `STAY` are neutral ink. `RECOMMEND-ONLY` is coral, because it is waiting on a person. `STOPPED` is red. Always with the word.
- **Lease tag** in the breadcrumb bar in neutral ink when offline. Stale is not a hue.
- **Control-room density:** compact mode and the dark theme for panel PCs; operator screen uses 16 px minimum, larger targets.
- **Charts:** measured history is a 1.5px ink line. The model is a dashed slate line and a slate band. A proposal is a coral tick. Gaps say `Not recorded` and are not interpolated.
- **Illustrative tag:** neutral tag `ILLUSTRATIVE` on every showcase figure.
- **"Hero metrics" rule:** the design system forbids hero metric strips. The owner value line is a KPI row section (§9.13) with three or four figures, each with its label and proof status, not a marketing strip.

### 12.3 Borrow from the old showcase
- Collapsible nav groups, pins, mobile dock; "Ask Stamped" button top right.
- Overview's decision queue phrasing and "owner, due window, proof one click away".
- Prescription closure timeline (Issued, Assumed done, Actually done, Verified) → the card state strip.
- "Potential" vs "Realised only after ops clearance" split → Value: Indicative vs Verified.
- Evidence "proof packs" → evidence on demand in Process and Quality.
- Plant Map sections → Plant map. Assignments matrix → Routing. Admin memberships and audit events → People and Activity. Integrations → Settings.
- Drop: gauges and load dials, energy KPIs, sustainability page, tools page, uncomputed confidence percentages.

### 12.4 Website, third
Coral `#F75440` is the shared accent. Product UI and `stamped.work` use this file's type and colour grammar (Revision 5). Shipped brochures and client decks that were set in Geist or Space Grotesk are historical and are not restyled here.

---

## 13. Old showcase: every route, verdict and new home
Screenshots taken with headless Chrome on 20 Oct 2026 (1440 × 900, full page) are kept off-repo. Repo `Stamped-Energy/experience-integration` main `35a9f58`.

| Route | What it shows (fact) | Verdict | New home |
|---|---|---|---|
| `/` | Greeting, two agent cards (MD threshold, idle auxiliaries), Ask | Keep card shape, drop energy content | Home |
| `/overview` | KPI strip (confirmed savings, closure rate, alarms, MD headroom), decision queue with owner, due, confidence, Review and Show proof | Keep queue pattern; KPI strip becomes owner KPI row | Home, Inbox |
| `/alarms`, `/alarms/[id]` | Alarm console, signal snapshot table, window | Fold into cards and Quality drift; keep signal table as evidence | Inbox, Quality, evidence drawer |
| `/prescriptions`, `/[id]` | Ranked worklist with why, who, impact, effort, when; closure timeline; financial model potential vs realised | Keep why/who/when fields and timeline | Process proposals, card detail |
| `/analyst` | Chat with history, suggested questions, sources chip | Keep | Ask |
| `/evidence` | Proof packs per action | Keep idea | Evidence on demand in Process and Quality |
| `/energy`, `/intensity` | Energy KPIs, bill split, emissions | Drop as areas; energy per good part becomes one metric | Process metrics, Home owner value |
| `/equipment`, `/live` | Health map, load dials | Keep asset list, drop dials | Plant asset detail |
| `/plant-map` | Sections of the plant with readings and Explore | Keep | Plant map |
| `/reports` | Ledger, export centre, approval queue | Keep exports and approval queue; ledger becomes Home owner value | Activity, Home |
| `/tools` | Index of tools | Drop | none |
| `/settings/admin` | Memberships by role, recent audit events | Keep | People and roles, Activity |
| `/settings/assignments` | Notify roster (areas, assets, skills), area and asset routes with primary and backup | Keep; extend to RBAC scopes | Settings: People and roles, Routing |
| `/settings/integrations` | API keys, webhooks, Microsoft sign-in, WhatsApp | Keep (WhatsApp hidden in showcase) | Settings: Integrations |
| `/demo`, `/login` | Workspace opener, redirect | Replace with role switcher | Showcase entry |

---

## 14. Copy rules that apply to every string
Outcomes first; no pricing, no client names; no "unlock", "superpower", "platform" as pitch; "a model of each machine" in client text; British/Indian spelling; no em dashes; nothing shown as live in a plant; authority line "Stamped works inside limits set beforehand". Source: `.cursor/skills/write-like-vinayak/stamped.md`.

---

## 15. Essential doubts for Vinayak
1. ~~Owner value line~~ **Resolved (Revision 3):** Verified and Indicative both appear on the Home owner view, side by side, never added.
2. ~~Font~~ **Resolved (Revision 5):** DM Sans and Spline Sans Mono. See §12.
3. ~~Demo plant~~ **Resolved (Revision 4):** one batch line and one discrete line.
4. ~~Menu names~~ **Resolved (Revision 4):** "Process" and "Quality" until product names exist.

---

## 16. Gaps
- TwinThread, MachineMetrics, Basetwo, Rockwell not read from primary sources.
- No outside evidence yet on Indian mid-market owner behaviour.
- Confidence for proposals and Ask answers has no documented single score; the component shows labels and bands until one is defined.
