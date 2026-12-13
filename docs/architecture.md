# System Architecture

## 1. Architectural Goals

1. **Zero Backend & Zero Database:** Deployable as pure static assets (HTML/CSS/JS/JSON) to Cloudflare Pages, GitHub Pages, Vercel, or any static web server.
2. **Bilingual First-Class Experience (EN / 简体中文):** Instant language switching across UI controls, EVE ship/ammo names, calculator explanations, and guides without losing calculator state.
3. **Engine-First Modularity:** Keep EVE combat calculation math strictly isolated in pure TypeScript modules (`src/engine/`) so formulas can be audited, unit-tested, and refined independently of React UI components.
4. **Transparent, Correctable Data:** Separate immutable CCP SDE base ship/ammo facts from community fit presets and browser-local customizations so balance patches and fit corrections are easy to maintain.
5. **Shareable Fleet Planning:** Allow Fleet Commanders (FCs) to share an exact gank scenario via URL or export/import custom fleet presets as JSON without needing accounts or a database.

## 2. High-Level Architecture

```mermaid
flowchart TD
    subgraph BuildTime["Build-Time / Offline Data Pipeline"]
        SDE["CCP Official SDE JSONL (types, typeDogma, dogmaAttributes)"]
        SyncScript["scripts/sync_sde.py (CLI / env-configured)"]
        Presets["Curated Doctrine Fits & CONCORD Tables"]
        GuidesMD["Bilingual Markdown Guides (en / zh)"]
        SyncScript --> DataJSON["src/data/*.json (Versioned Static Datasets)"]
        SDE --> SyncScript
        Presets --> DataJSON
    end

    subgraph StaticApp["Static Browser Web Application"]
        I18n["i18n Layer (EN / ZH Dictionaries + SDE Names)"]
        Engine["Pure TS Gank Engine (src/engine/)"]
        Store["Client State Store (localStorage + URL Hash + JSON I/O)"]
        CalcUI["Section 1: Gank Calculator UI"]
        GuidesUI["Sections 2-4: Guide Reader & Search"]

        DataJSON --> Engine
        DataJSON --> I18n
        GuidesMD --> GuidesUI
        Store <--> CalcUI
        Store <--> I18n
        Engine <--> CalcUI
        I18n --> CalcUI
        I18n --> GuidesUI
    end
```

## 3. Recommended Tech Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| Build Tool & Bundler | **Vite + TypeScript (strict)** | Fast local dev, clean static production bundle, zero server runtime required |
| UI Framework | **React 19** | Rich reactive state for multi-table calculators, mixed-fleet builders, and live EHP charts |
| Styling | **Tailwind CSS** | Consistent dark EVE-inspired tactical HUD styling, dense data tables, responsive layout |
| Routing | **React Router (`HashRouter`)** | Zero-config static routing for **GitHub Pages** (`/#/calculator`, `/#/guides/ganking/...`) with no 404 refresh issues |
| Testing | **Vitest** | Runs pure TypeScript engine unit tests and calibration benchmark suites in milliseconds |
| Guide Rendering | **Build-time Markdown (`marked` / `unified` + frontmatter)** | Guides live as plain `.md` files in Git; compiled/bundled statically with TOC generation and callout blocks |
| Offline Data Scripts | **Python 3.12+ (standard library)** | Parses official CCP SDE JSONL archives cleanly with zero third-party runtime dependencies |

> **Alternative Note (Astro):** If search-engine indexing of static guide pages becomes a primary priority later, the site shell can adopt Astro with React islands for Section 1. Because `src/engine/`, `src/data/`, and `content/guides/` are framework-agnostic, migrating the shell later requires zero rewrite of calculation logic or guide content.

## 4. Zero-Database Client Persistence Strategy

Cookies are limited to ~4 KB per cookie and are sent on every HTTP request, making them poorly suited for storing custom ship fits, target EHP profiles, or saved fleets. Instead, persistence uses a **3-tier browser-only strategy**:

| Tier | Mechanism | What It Stores | Capacity & Lifecycle |
| :--- | :--- | :--- | :--- |
| **1. Primary Local Persistence** | `localStorage` (`eve_safety_state_v1`) | Selected locale (`en` / `zh`), custom attacker fit overrides, custom target profiles, saved mixed fleets, preferred CONCORD timing preset & safety margin, UI display preferences | ~5 MB per origin; persists across sessions; zero network overhead |
| **2. Shareable Scenario Links** | URL query / hash parameters (`#s=<compressed-base64url>`) | Active calculation scenario (target preset or custom EHP/resists, security status, pulled state, attacker mix, timing model) so FCs can paste a link in Discord/fleet chat | Stateless; opens identically for any recipient; never mutates recipient's saved library unless explicitly saved |
| **3. Portable Backups & Corp Packs** | JSON file Export / Import | Full or partial dump of custom attacker fits, custom targets, and CONCORD timing profiles | Enables sharing corp-standard gank fits or moving config across browsers/devices |

### Versioning & Corruption Safety

- Every `localStorage` payload carries a numeric `schemaVersion` (starting at `1`).
- On load, a pure migration pipeline upgrades older schemas forward (`migrateState(raw)`) and validates structure with defensive defaults.
- If `localStorage` is unavailable (strict private browsing) or corrupted, the app falls back safely to bundled defaults with a non-blocking notice and offers a "Reset Local Overrides" button.

## 5. Bilingual Architecture (EN / 简体中文)

Bilingual support is split into **three clean layers** so game terms remain accurate while UI and prose read naturally in both languages:

1. **UI Chrome Dictionary (`src/i18n/en.json`, `src/i18n/zh-CN.json`)**
   - Navigation tabs, calculator labels, tooltips, warning banners, table headers, and unit labels.
   - Example section labels:
     - `Gank Calculator` / `强暴计算器`
     - `Suicide Ganking Guides` / `强暴教程`
     - `Scamming Guides` / `诈骗教程`
     - `Corp Espionage & Heist Guides` / `骗权限洗机库教程`
2. **SDE Bilingual Entity Catalog (`src/data/sde-entities.json`)**
   - Keyed by CCP `typeId` (e.g., `16240` → `{ en: "Catalyst", zh: "促进级" }`, `28850` → `{ en: "Ark", zh: "方舟级" }`).
   - Guarantees 100% alignment with official international server (Tranquility) Simplified Chinese client names.
   - Optional UI toggle: *"Show English names alongside Chinese"* (very popular among Chinese EVE players who read English intel/Pyfa fits).
3. **Bilingual Guide Content (`content/guides/<section>/<slug>.{en,zh}.md`)**
   - Each guide shares a stable `slug` across languages.
   - Switching language on a guide page transitions directly to the matching language file for the same `slug`.
   - If a guide temporarily exists in only one language, render the available language with a clear top banner indicating the translation status.

### Locale Resolution Order

1. Explicit URL parameter (`?lang=en` or `?lang=zh`) if present.
2. Saved `localStorage` preference (`eve_safety_state_v1.locale`).
3. Browser `navigator.languages` heuristic (`zh*` → `zh`, otherwise `en`).
4. Default fallback: `en`.

## 6. Planned Repository Structure

```text
eve-safety/
├── README.md
├── AGENTS.md
├── .github/
│   └── workflows/
│       └── deploy.yml                 # GitHub Actions build & deploy to GitHub Pages
├── docs/                              # Architecture, math spec, schemas, benchmarks, roadmap
├── scripts/
│   └── sync_sde.py                    # Offline SDE extractor (ships, ammo, tank modules, EN/ZH names)
├── content/
│   └── guides/
│       ├── ganking/                   # Section 2: 强暴教程 (*.en.md, *.zh.md)
│       ├── scamming/                  # Section 3: 诈骗教程 (*.en.md, *.zh.md)
│       └── espionage/                 # Section 4: 骗权限洗机库教程 (*.en.md, *.zh.md)
├── src/
│   ├── engine/                        # Pure TypeScript calculation core (zero UI deps)
│   │   ├── types.ts                   # Domain interfaces
│   │   ├── damage.ts                  # Resistance & effective EHP math
│   │   ├── fitter.ts                  # Equipment paste-in parser & EVE stacking-penalty EHP builder
│   │   ├── concord.ts                 # CONCORD response windows & timing models
│   │   ├── volley.ts                  # Continuous DPS vs. discrete shot/cycle models
│   │   ├── solver.ts                  # Single-hull matrix & mixed-fleet solver
│   │   └── simulator.ts               # (Phase 4) 1-second tick discrete-event simulator
│   ├── data/                          # Versioned static JSON datasets
│   │   ├── sde-ships.json             # SDE base ship stats + EN/ZH names
│   │   ├── sde-ammo.json              # SDE ammo damage splits + EN/ZH names
│   │   ├── sde-tank-modules.json      # SDE defensive modules & rigs (HP/resist modifiers, EN/ZH names)
│   │   ├── attacker-presets.json      # 11+ standard gank ship fit presets
│   │   ├── target-presets.json        # JFs, Freighters, Orcas, Marauders, Faction BS, Barges, Exhumers, DSTs
│   │   └── concord-timings.json       # Conservative / Theoretical / On-Grid timing tables
│   ├── storage/                       # localStorage store, migrations, URL codec, JSON I/O
│   ├── i18n/                          # Locale context, dictionaries, entity name resolver
│   ├── features/
│   │   ├── calculator/                # Section 1 UI (Quick Matrix, Fleet Composer, Target Builder, Workbench)
│   │   └── guides/                    # Sections 2-4 UI (Category nav, Markdown reader, TOC, filter/search)
│   └── components/                    # Shared layout, navbar, language switcher, EVE numeric formatters
└── tests/
    ├── engine/                        # Unit tests for damage, volley, concord, solver
    └── benchmarks/                    # Automated checks matching docs/calibration-benchmarks.md
```

## 7. Calculator UI Workspace Layout (Section 1)

To serve both quick in-fleet lookups ("how many Catalysts for this Retriever in 0.6?") and complex capital/JF operations ("how many Polarized Talos + Purifiers for a Coated Ark in 0.5 Pulled?"), Section 1 is organized into four synchronized views over the same state model:

1. **Quick Security Matrix (快速矩阵)**
   - Pick **Target** (preset or custom) + **Attacker Ship** (or compare all 11+ gank ships side-by-side).
   - Displays a color-coded grid across `0.5`–`1.0` × (`Pulled` / `Unpulled`) showing required pilot count (exact decimal + rounded integer), damage per ship, total fleet ISK cost, and minimum loot drop value to break even (at 50% drop rate).
2. **Fleet Composer (混合舰队编成)**
   - Combine multiple ship types (e.g., `6× Polarized Talos` + `4× T2 Hound` + solve for remaining `T2 Catalyst` needed).
   - Shows combined fleet damage profile (EM/TH/KI/EX %), time-to-kill vs. CONCORD arrival margin, and layer-by-layer breakdown (time to strip Shield, Armor, and Hull).
3. **Target EHP, Fit Scanner & Weakness Inspector (目标装备粘贴与弱点分析)**
   - **Preset Mode:** Load a curated target fit (`Coated Ark`, `Orca`, `Marauder`, `Faction Battleship`, `Mining Barge/Exhumer`, etc.) or manually tweak Shield / Armor / Hull HP and all 12 resistance values.
   - **Equipment Paste-In Mode (装备粘贴估算):** Select a target hull from the dropdown (`Orca`, `T3 Cruisers`, `Mining Barges / Exhumers`, `Marauders`, grouped `Faction Battleship`, dedicated `Nestor`, Freighters/JFs/DSTs), paste a **Ship Scanner** output or **EFT/Pyfa** module list (English or Simplified Chinese), optionally select assumed rigs & active-hardener state (`ON / Overheated / OFF`), and immediately compute fitted Shield/Armor/Hull HP and 4-type resistances using EVE's stacking-penalty math.
   - Highlights which damage type produces the lowest effective EHP (e.g., Kinetic/Thermal vs. EM on a Coated Ark) and ranks all gank ships by **fewest pilots required** and **lowest ISK per EHP**.
4. **Fits & Timers Workbench (配置与统合部校准台)**
   - Edit/clone attacker fits (DPS, volley, cycle time, damage split, ship ISK cost, flight delay), adjust CONCORD timing preset or custom seconds, and export/import JSON preset packs.

## 8. GitHub Pages Deployment & Non-Functional Requirements

- **GitHub Pages Static Deployment:**
  - Vite builds with `base` configured for repository subpath hosting (e.g., `base: "/eve-safety/"`, overridable via `VITE_BASE_PATH`).
  - Client routing uses `HashRouter` so deep links (`/#/calculator`, `/#/guides/ganking/concord-mechanics`) and browser refreshes work natively on GitHub Pages with no server-side rewrite rules.
  - Automated `.github/workflows/deploy.yml` runs unit/benchmark tests (`vitest run`), builds `dist/`, and publishes via `actions/deploy-pages`.
- **Deterministic Calculations:** Same inputs always produce identical results; no floating-point drift in UI rounding (keep full IEEE-754 precision internally, round only at display boundaries and explicitly show both `exact` e.g. `14.32` and `ceiling` e.g. `15` pilots).
- **Fast First Load:** Keep initial JS + static JSON payload compact (only include relevant gank/target ships, ammo, and tank modules from CCP SDE in `src/data/`, not all 80,000 raw SDE rows).
- **Accessible Numeric Readability:** Use tabular monospace numbers (`font-variant-numeric: tabular-nums`) in all EHP, DPS, ISK, and pilot-count tables so columns align cleanly across EN and ZH layouts.
