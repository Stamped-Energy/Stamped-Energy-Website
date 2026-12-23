# Product UI spec

Status: proposal, not for merge until Vinayak says so.

| File | Purpose |
|---|---|
| [`PRODUCT_UI_SPEC.md`](PRODUCT_UI_SPEC.md) | Information architecture, roles and RBAC, screens, shared card, confidence component, design system for the product UI |
| [`diagrams/`](diagrams/) | Mermaid sources (`.mmd`) and rendered PNGs: sitemap, layout, role journeys, detection to verdict sequence, card states, card anatomy, information layers |

Built in `experience-integration` (Proto Bot builds it). Visual basis: [`../design-system.md`](../design-system.md) (Industrial Workbench, 7 Dec 2026). Re-render a diagram with `npx @mermaid-js/mermaid-cli -i diagrams/<name>.mmd -o diagrams/<name>.png -b white -s 2`.
