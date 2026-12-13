# Iterative Delivery Roadmap

This roadmap sequences implementation into small, independently verifiable phases so the calculator and guides can be built, tested, and corrected incrementally.

## Phase 0 — Architecture & Documentation Blueprint *(Current)*

- [x] Repository overview and conventions (`README.md`, `AGENTS.md`)
- [x] System architecture, zero-DB storage design, and bilingual i18n strategy (`docs/architecture.md`)
- [x] Gank calculator mathematical model & CONCORD timing spec (`docs/gank-calculator-spec.md`)
- [x] Data contracts, `localStorage` schema, and offline SDE sync pipeline (`docs/data-schemas.md`)
- [x] Guides taxonomy & bilingual content contract (`docs/guides-content-spec.md`)
- [x] Golden calibration benchmarks (`docs/calibration-benchmarks.md`)

## Phase 1 — SDE Data Pipeline, Pure Engine & Equipment Fitter *(Completed)*

**Goal:** Prove all math, fitting stacking penalties, and data contracts with automated Vitest suites before building UI.

- [x] Initialize TypeScript + Vite + Vitest workspace (`package.json`, `tsconfig.json`, `vitest.config.ts`) configured for GitHub Pages static output
- [x] Implement `scripts/sync_sde.py` (CLI/env-configured) to export curated `src/data/sde-ships.json`, `src/data/sde-ammo.json`, and `src/data/sde-tank-modules.json` with official EN/ZH names and base defense/damage/tank attributes
- [x] Populate initial curated datasets:
  - `src/data/concord-timings.json` (`conservative`, `theoretical`, `on_grid`)
  - `src/data/attacker-presets.json` (11 core gank ships + Tornado) calibrated to the confirmed **`gank-standard`** skill baseline (`All V` except `Weapon Specialization III`, `Surgical Strike III`, `Rigging IV`)
  - `src/data/target-presets.json` prioritizing **Coated Ark & JFs**, **Orcas**, **Marauders** (`Paladin`/`Kronos`/`Vargur`/`Golem`), **Faction Battleships** (grouped baseline + dedicated **Nestor**), **Freighters**, **Mining Barges/Exhumers**, and **DSTs**
  - `src/data/target-hull-archetypes.json` for the Equipment Paste-In dropdown (`Orca`, `T3 Cruisers` with Defensive Subsystems, `Mining Barges/Exhumers`, `Marauders`, grouped `Faction Battleship`, dedicated `Nestor`, plus Freighters/JFs/DSTs)
- [x] Implement pure `src/engine/` modules (`types.ts`, `damage.ts`, `fitter.ts`, `concord.ts`, `volley.ts`, `solver.ts`)
- [x] Implement automated unit + benchmark tests (`tests/engine/`, `tests/benchmarks/`) verifying all 5 benchmarks in `docs/calibration-benchmarks.md`

## Phase 2 — Bilingual Web App Shell, Quick Calculator, Fit Paste-In & GitHub Pages Deploy *(Completed)*

**Goal:** Usable static bilingual web application hosted on **GitHub Pages** covering all 4 sections with zero database.

- [x] App shell (`HashRouter`) & responsive dark tactical layout with top navigation for the 4 sections and instant `EN / 简体中文` switcher
- [x] GitHub Actions workflow (`.github/workflows/deploy.yml`) running `vitest run` + `vite build` and deploying to GitHub Pages
- [x] `localStorage` persistence layer (`src/storage/`) with schema migration (`schemaVersion: 1`) and optional dual-name display toggle (`方舟级 / Ark`)
- [x] **Calculator — Quick Security Matrix:** Target selector, 0.5–1.0 Pulled/Unpulled pilot-count heatmap, side-by-side comparison of all 11+ gank ships, ISK cost & 50% loot breakeven
- [x] **Calculator — Target Fit Paste-In & EHP Inspector:** Select target hull from dropdown (`Orca`, `T3 Cruisers`, `Mining Barges/Exhumers`, `Marauders`, grouped `Faction Battleship`, `Nestor`, etc.), paste Ship Scanner / EFT equipment list (EN or ZH), toggle Active Hardeners (`ON / Overheated / OFF`) & assumed rigs, inspect fitted HP/resists and damage-type weakness
- [x] **Guides Reader (Sections 2–4):** Markdown loader, bilingual slug switching, fallback banner for partial translations, tag display, and starter bilingual guides for `强暴教程`, `诈骗教程`, and `骗权限洗机库教程`

## Phase 3 — Mixed-Fleet Composer, Fit Workbench & Shareable Links

**Goal:** Support real FC operations for multi-hull freighter/JF ganks and custom corp doctrines.

- [x] **Mixed-Fleet Composer:** Combine fixed attacker groups (e.g. Polarized Talos + Hounds) and solve remaining filler pilots needed, with layer-by-layer TTK bars
- [ ] **Fits & Timers Workbench:** Clone/edit attacker fits, override CONCORD timers, and manage named fleet presets locally
- [ ] **Stateless URL Sharing (`#s=...`):** One-click copy link reproducing the exact scenario for any fleet member

## Phase 4 — Advanced Combat Simulation (1-Second Tick Engine v2)

**Goal:** Close accuracy gaps for active-tanked, shield-regen, and torpedo-heavy scenarios.

- [ ] Implement `src/engine/simulator.ts` (1-second EVE server tick discrete-event loop)
- [ ] Passive shield recharge curve (`shieldRechargeRateMs`)
- [ ] Active local reps / ASB / AAR, Assault Damage Control (ADC), and Reactive Armor Hardener (RAH) resist shifting
- [ ] Torpedo explosion radius / velocity damage application calculator against target signature radius & speed
- [ ] Overheat burnout & launcher reload modeling + configurable anti-gank / ECM attrition slider

## Phase 5 — Workflow Accelerators & Optional Live Helpers

**Goal:** Keep ISK costs current and expand EFT attacker imports and community guides.

- [ ] Paste-in **EFT / Pyfa attacker fit importer** (for quickly adding custom corp gank fits)
- [ ] Optional client-side **Jita market price refresh** via public market APIs (cached in `localStorage` with static fallback prices when offline)
- [ ] Community guide expansions across all 3 guide sections with interactive calculator deep-links

---

## Resolved Design Decisions

1. **Attacker Skill Baseline (`gank-standard`):** Default bundled attacker presets assume **All Level 5**, except **Weapon Specialization III**, **Surgical Strike III**, and **Rigging IV** (`0%` implants unless explicitly noted).
2. **Priority Target Presets:** Prioritize **Orcas**, **Marauders**, and **Faction Battleships** alongside Coated Ark / Jump Freighters, Freighters, Mining Barges/Exhumers, and DSTs.
3. **Hosting Target:** **GitHub Pages** static hosting using `HashRouter`, configurable Vite `base` subpath, and automated GitHub Actions deployment.
4. **Target Equipment Paste-In EHP Calculator:** Core Phase 1/2 feature allowing selection of target hulls (`Orca`, `T3 Cruisers`, `Mining Barges/Exhumers`, `Marauders`, grouped `Faction Battleship` archetype, dedicated `Nestor`) and copy-pasting scanned/EFT equipment (EN or ZH) to compute fitted HP and stacked resistances.
