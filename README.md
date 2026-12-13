# EVE Safety — High-Sec Mechanics, Gank Calculator & Playstyle Guides

A bilingual (**English / 简体中文**) static web application for **EVE Online** covering high-security suicide ganking calculations and three officially supported sandbox playstyles.

- **Zero backend / zero database:** Runs entirely in the browser as a static web app. Preferences, custom fits, and fleet presets are stored client-side (`localStorage`) with URL state sharing and JSON import/export.
- **SDE-grounded bilingual terminology:** All EVE Online ship, weapon, ammunition, module, and system names follow CCP's official Static Data Export (SDE) English and Simplified Chinese naming.
- **Iteratively verifiable calculation engine:** Core ganking formulas are decoupled from the UI as pure TypeScript modules backed by explicit benchmark fixtures so mechanics, fits, and CONCORD timers can be continuously calibrated and corrected.

## Application Sections (四大板块)

| Section | English | 简体中文 | Purpose |
| :--- | :--- | :--- | :--- |
| 1 | **Gank Calculator** | **强暴计算器** | Multi-layer resistance & damage-profile calculator for suicide ganking fleet sizing, ISK efficiency, and CONCORD response windows |
| 2 | **Suicide Ganking Guides** | **强暴教程** | Mechanics, CONCORD pulling, scouting/scanning, bumping, looting, security status management, and counterplay |
| 3 | **Scamming Guides** | **诈骗教程** | Contract traps, trade window mechanics, market/local patterns, defensive checklists, and EULA boundaries |
| 4 | **Corp Espionage & Heist Guides** | **骗权限洗机库教程** | Corporation role matrices, hangar/wallet permissions, social engineering patterns, and director security audits |

> **Gameplay & Policy Note:** Suicide ganking, in-game scamming, and corporation espionage are long-standing, officially supported EVE Online sandbox playstyles within New Eden. Guides explicitly document CCP's EULA boundaries (e.g., no out-of-game harassment, no RMT, no account sharing, no CONCORD-delay exploits).

## Documentation Index

This repository currently holds the architectural blueprint and domain specifications prepared before scaffolding application code:

1. **[System Architecture](docs/architecture.md)** — Static SPA/SSG stack, directory layout, bilingual i18n architecture, zero-DB client persistence (`localStorage` + shareable URLs + JSON packs), and deployment model.
2. **[Gank Calculator Specification](docs/gank-calculator-spec.md)** — Full mathematical specification: 3-layer target EHP with 4-type resistance profiles, CONCORD response timing models (Pulled vs. Unpulled vs. On-Grid), continuous DPS vs. discrete volley/cycle modeling, standard gank hull catalog (11+ ships), mixed-fleet solver, and planned v2 1-second tick simulator.
3. **[Data Schemas & SDE Pipeline](docs/data-schemas.md)** — TypeScript/JSON contracts for ships, ammo, attacker presets, target presets, CONCORD tables, and browser storage; offline CCP SDE sync workflow and data provenance rules.
4. **[Guides Content Specification](docs/guides-content-spec.md)** — Bilingual Markdown content layout, frontmatter schema, translation parity rules, and editorial taxonomy for the three guide sections.
5. **[Calibration Benchmarks](docs/calibration-benchmarks.md)** — Reference test cases (Coated Ark multi-profile EHP, discrete-volley cycle tables, and mining barge security-matrix baselines) used to verify and iteratively correct the calculator.
6. **[Iterative Roadmap](docs/roadmap.md)** — Phased implementation milestones from pure engine & tests to full bilingual web app and advanced combat simulation.
7. **[Repository Conventions (`AGENTS.md`)](AGENTS.md)** — Engineering guidelines, terminology standards, and change checklists for ongoing development.
