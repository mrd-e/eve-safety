# Guides Content Specification (Sections 2–4)

Sections 2, 3, and 4 provide bilingual (**English / 简体中文**) reference guides covering three officially supported EVE Online sandbox playstyles, plus counterplay and defensive awareness for pilots on both sides.

## 1. Section Taxonomy

| Section ID | Route | English Title | 简体中文标题 | Scope |
| :--- | :--- | :--- | :--- | :--- |
| `ganking` | `/guides/ganking` | Suicide Ganking Guides | 强暴教程 | High-sec criminal mechanics, CONCORD pulling, scouting/scanning, bumping, fleet execution, looting, security status recovery, and anti-gank / hauler counterplay |
| `scamming` | `/guides/scamming` | Scamming Guides | 诈骗教程 | Contract mechanics, trade-window scams, market order/margin traps, local chat social patterns, verification checklists, and CCP EULA boundaries |
| `espionage` | `/guides/espionage` | Corp Espionage & Heist Guides | 骗权限洗机库教程 | Corporation role trees, divisional hangar & wallet access rules, director/CEO privilege models, trust/infiltration dynamics, and defensive corp-security audit guides |

## 2. File Layout & Naming Convention

Guides are stored as static Git-tracked Markdown files so they require **no database or CMS**:

```text
content/guides/
├── ganking/
│   ├── 01-concord-mechanics.en.md
│   ├── 01-concord-mechanics.zh.md
│   ├── 02-pulling-and-timing.en.md
│   ├── 02-pulling-and-timing.zh.md
│   └── ...
├── scamming/
│   ├── 01-eula-boundaries.en.md
│   ├── 01-eula-boundaries.zh.md
│   └── ...
└── espionage/
    ├── 01-corp-roles-and-hangars.en.md
    ├── 01-corp-roles-and-hangars.zh.md
    └── ...
```

### Slug & Parity Rules

1. Every article uses a stable filename stem `<order>-<slug>` (e.g. `01-concord-mechanics`) shared between `.en.md` and `.zh.md`.
2. Switching language in the navbar maps `/guides/<section>/<slug>` seamlessly to the alternate language file without losing scroll context or breaking the URL.
3. If a new guide is drafted in one language first, the UI still lists it with a clear fallback notice (`English only — 中文翻译中` or `仅中文 — English translation pending`) instead of showing a 404 error.

## 3. Frontmatter Schema

Every guide `.md` file begins with YAML frontmatter validated at build time:

```yaml
---
slug: concord-mechanics
section: ganking          # ganking | scamming | espionage
lang: en                  # en | zh
order: 1
title: "CONCORD Mechanics & Response Timers"
summary: "How high-security criminal flags, spawn states, and response windows work."
difficulty: beginner      # beginner | intermediate | advanced
tags:
  - concord
  - highsec
  - mechanics
updatedAt: "2026-12-13"
evePatch: "2026"
calculatorPresetLink: "/calculator?target=ark-coated-standard&sec=0.5&state=pulled" # optional deep link
---
```

## 4. Planned Starter Article Outlines

### Section 2: Suicide Ganking Guides (`强暴教程`)

1. **CONCORD Mechanics & Response Timers (`统合部机制与响应时间`)** — Criminal timer (`15 min`), security status bands (`0.5`–`1.0`), Pulled vs. Unpulled vs. On-Grid, CCP exploit boundaries (legal pulling vs. illegal CONCORD delaying).
2. **Gank Ships, Damage Profiles & Fit Progression (`强暴船只、伤害属性与配置演进`)** — Destroyer progression (`Catalyst`, `Coercer`, `Thrasher`), Stealth Bombers (`Purifier`, `Hound`), Attack Battlecruisers (`Talos`, `Tornado`), Polarized trade-offs; deep-links directly into the Gank Calculator.
3. **Scouting, Scanning & Bumping (`侦察、扫描与撞船拖延`)** — Cargo/ship scanner usage, evaluating drop value vs. EHP, Machariel/stabber bumping basics, warp-in bookmarks.
4. **Fleet Execution, Looting & Security Status (`舰队执行、打捞与安等维护`)** — Puller/tackler/DPS/looter roles, DST/Blockade Runner scoop tactics, clone soldier security tags.
5. **Hauler & Miner Defense (`运输与采矿反强暴生存指南`)** — Cloak-MWD trick, webbing alts, scout placement, tank vs. cargo value rules, anti-ganker ECM/logistics disruption.

### Section 3: Scamming Guides (`诈骗教程`)

1. **CCP Policy & Allowed Sandbox Boundaries (`EULA 规则边界与合规说明`)** — Clearly distinguishes allowed in-game deception (contracts, market, trade) from strictly prohibited offenses (out-of-game fraud, RMT, character bazaar scams, impersonating CCP/GMs, starter-system rookie griefing).
2. **Contract Mechanics & Common Traps (`合同机制与常见陷阱`)** — Item-exchange mispricing, lookalike/packaged-ship substitutions, courier collateral traps, "quit-EVE fire sale" bundles.
3. **Trade Window & Market Manipulation (`交易窗口与市场手法`)** — Direct-trade last-second edits, fake buy-order / thin-market valuation traps, Jita local spam taxonomy.
4. **How to Spot & Verify Before Clicking Accept (`防骗核对清单`)** — Step-by-step verification checklist for contracts, regional price checks, and API/appraisal tools.

### Section 4: Corp Espionage & Heist Guides (`骗权限洗机库教程`)

1. **EVE Corporation Roles & Hangar Permission Matrix (`军团权限体系与机库分配机制`)** — CEO vs. Director vs. Divisional Hangar Take/Query vs. Wallet Divisions vs. Station Container locks; what can and cannot be taken.
2. **Infiltration Lifecycle & Operational Security (`渗透周期与行动安全`)** — Social engineering dynamics, alt hygiene, ESI audit footprints, extraction logistics, and timing.
3. **Corporate Defense & Anti-Heist Audit Checklist (`军团安全与防洗机库审计清单`)** — Least-privilege role design, segregated hangars, director-role minimization, structure ACL hygiene, and onboarding vetting.

## 5. Terminology & Editorial Standards

- **SDE Entity Consistency:** Always use official Tranquility SDE Chinese names for ships, modules, ammo, and systems in `.zh.md` guides (e.g., `促进级`, `塔洛斯级`, `统合部`, `方舟级`), optionally appending English names on first mention where helpful for cross-referencing Pyfa/wiki material.
- **Interactive Cross-Linking:** Ganking guides should link directly into pre-configured **Gank Calculator** URLs (via `#s=...` or query params) so readers can immediately test scenarios described in the prose.
- **EULA Callout Banner:** Each guide section displays a concise policy callout clarifying that all material strictly covers in-game EVE Online mechanics within CCP's EULA.
