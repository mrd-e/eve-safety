# Repository Conventions & Development Guide

This document defines the engineering boundaries, data rules, and verification habits for maintaining **EVE Safety** across iterative sessions.

## Core Architectural Rules

1. **Zero Backend / Zero Database**
   - The application must deploy cleanly as static files (e.g., Cloudflare Pages, GitHub Pages, Vercel Static, or Nginx).
   - Never introduce server-side databases or mandatory backend APIs for core calculator or guide functionality.
   - Any future optional live integrations (such as public ESI/market price lookups) must degrade gracefully to bundled static fallback prices.

2. **Strict Separation of Engine, Data, and UI**
   - `src/engine/` contains **pure, deterministic TypeScript** with zero React/DOM/browser storage dependencies.
   - `src/data/` contains versioned static datasets (SDE base stats, doctrine presets, CONCORD timings) with explicit provenance metadata.
   - `src/ui/` (components, pages, state hooks) consumes `src/engine/` and `src/data/` without duplicating combat formulas.

3. **SDE-Backed Bilingual Naming (EN / 简体中文)**
   - Ship, module, charge, skill, and solar system names must come from official CCP SDE `en` / `zh` tables keyed by `typeId`.
   - Keep community slang (e.g., `强暴`, `抗性涂层方舟`, `拉统合部`) clearly scoped to UI copy, preset labels, and guide prose — never overwrite official SDE entity names.
   - When adding a new entity before the next SDE sync, tag it with `"sdeVerified": false` so the sync check flags it for verification.

4. **Transparent Math & Provenance**
   - Every preset fit (attacker or target) must record:
     - `source` (e.g., `pyfa`, `sde-base`, `community-benchmark`)
     - `sdeBuild` or patch version
     - `verifiedAt` date (`YYYY-MM-DD`)
     - `assumptions` (skill level, implants, overheat state, ammo loaded)
   - Never silently bake magic multipliers into formulas; expose margins (such as server tick offset or CONCORD safety buffer) as explicit parameters.

5. **Iterative Calibration Discipline**
   - Any change to calculation formulas, CONCORD timers, or baseline presets must be verified against `docs/calibration-benchmarks.md` (and, once implemented, the automated benchmark test suite in `tests/benchmarks/`).
   - If a benchmark expectation itself was outdated due to an EVE balance patch, update both the preset provenance and the benchmark doc in the same commit with a short changelog note.

## Privacy & Hygiene

- Do not commit personal identifiers, local absolute machine paths, API tokens, or character/account credentials into source code, scripts, fixtures, or documentation.
- External data scripts (such as SDE importers) must accept file paths via CLI arguments or environment variables, never hardcoded filesystem paths.
- Use a neutral project identifier or standard client string in HTTP `User-Agent` headers if scripts fetch public CCP SDE archives.

## Key Reference Documents

- System & storage design: [docs/architecture.md](docs/architecture.md)
- Calculator formulas & mechanics: [docs/gank-calculator-spec.md](docs/gank-calculator-spec.md)
- Data & SDE contracts: [docs/data-schemas.md](docs/data-schemas.md)
- Guide taxonomy & bilingual workflow: [docs/guides-content-spec.md](docs/guides-content-spec.md)
- Calibration test cases: [docs/calibration-benchmarks.md](docs/calibration-benchmarks.md)
- Delivery phases: [docs/roadmap.md](docs/roadmap.md)
