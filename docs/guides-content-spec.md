# Guides Content Specification (Sections 2–4)

Sections 2, 3, and 4 provide bilingual (**English / 简体中文**) practitioner guides covering three officially supported EVE Online sandbox playstyles—strictly within CCP's EULA boundaries.

> [!IMPORTANT]
> **Strict Section Purity Rule (No Anti-Gank / Anti-Scam / Anti-Heist Content):**
> Every article in `ganking`, `scamming`, and `espionage` MUST stay strictly focused on executing, understanding, and mastering that playstyle (plus staying within CCP EULA rules). **Do NOT write** anti-ganking/hauler-survival guides, anti-scam buyer verification checklists, or corporate anti-heist CEO defense manuals—neither as standalone articles nor as trailing "countermeasures / defensive checklist / survival rules for targets or CEOs" sections.

## 1. Section Taxonomy

| Section ID | Route | English Title | 简体中文标题 | Scope |
| :--- | :--- | :--- | :--- | :--- |
| `ganking` | `/guides/ganking` | Suicide Ganking Guides | 强暴教程 | High-sec criminal mechanics, CONCORD pulling, scouting/scanning, bumping, fleet execution, micro-gang hunting, looting, and security status recovery |
| `scamming` | `/guides/scamming` | Scamming Guides | 诈骗教程 | Contract mechanics, trade-window setups, market/appraisal manipulation, Jita local psychology, conversational social engineering, rhetoric, and CCP EULA boundaries |
| `espionage` | `/guides/espionage` | Corp Heist Guides | 洗机库教程 | Corporation role trees, divisional hangar & wallet access rules, hostile share takeovers, wormhole/high-sec infiltration playbooks, psychological warfare, OpSec/ESI hygiene, and historical heist analyses |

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

## 4. Core Article Scope by Section

### Section 2: Suicide Ganking Guides (`强暴教程`)

1. **CONCORD Mechanics & Response Timers (`统合部机制与响应时间`)** — Criminal timer (`15 min`), security status bands (`0.5`–`1.0`), Pulled vs. Unpulled vs. On-Grid, CCP exploit boundaries (legal pulling vs. illegal CONCORD delaying).
2. **Gank Ships, Damage Profiles & Fit Progression (`强暴船只、伤害属性与配置演进`)** — Destroyer progression (`Catalyst`, `Coercer`, `Thrasher`), Stealth Bombers (`Purifier`, `Hound`), Attack Battlecruisers (`Oracle`, `Talos`, `Tornado`), Polarized trade-offs; deep-links directly into the Gank Calculator.
3. **Scouting, Scanning & Bumping (`侦察、扫描与撞船拖延`)** — Cargo/ship scanner usage, evaluating drop value vs. EHP, Machariel bumping basics, warp-in bookmarks.
4. **Fleet Execution, Looting & Security Status (`舰队执行、打捞与安等维护`)** — Puller/tackler/DPS/looter roles, DST/Blockade Runner scoop tactics, clone soldier security tags.
5. **Micro-Gang & Specialized Ganking (`极小队与专项强暴`)** — High-tier Abyssal trace hunting, specialized high-sec ambush setups.

### Section 3: Scamming Guides (`诈骗教程`)

1. **CCP Policy & Allowed Sandbox Boundaries (`EULA 规则边界与合规说明`)** — Clearly distinguishes allowed in-game deception (contracts, market, trade) from strictly prohibited offenses (out-of-game fraud, RMT, character bazaar scams, impersonating CCP/GMs, starter-system rookie griefing).
2. **Contract Mechanics, Trade Windows & Market Playbooks (`合同机制、交易窗口与市场手法`)** — Item-exchange mispricing, lookalike/packaged-ship substitutions, courier collateral traps, "quit-EVE fire sale" bundles, thin-market price anchoring.
3. **Jita Local Psychology, Rhetoric & Social Engineering (`吉他本地心理学、话术与社会工程`)** — ISK doubling, 3-2-1 countdowns, conversational framing, high-status persuasion, sunk-cost ladders, and market counter-cons.

### Section 4: Corp Heist Guides (`洗机库教程`)

1. **EVE Corporation Roles, Shares & Hangar Mechanics (`军团权限体系、股份政变与机库机制`)** — CEO vs. Director vs. Divisional Hangar Take/Query vs. Wallet Divisions vs. BPO lockdowns vs. 24-hour hostile share takeovers.
2. **Infiltration Playbooks, Fast Vectors & OpSec (`渗透剧本、速成洗法与行动安全`)** — High-sec & wormhole heist workflows, alt hygiene, ESI audit evasion, remote vs. on-site extraction, psychological warfare, and honeytrap/takeover dynamics.
3. **Historical Heist Case Studies (`新伊甸传奇洗机库复盘`)** — Deep breakdowns of GHSC, Band of Brothers, CO2 Judgement Day, 1DQ1-A Keepstar, and high-sec corporate takeovers.

## 5. Terminology & Editorial Standards

- **SDE Entity Consistency:** Always use official Tranquility SDE Chinese names for ships, modules, ammo, and systems in `.zh.md` guides (e.g., `促进级`, `塔洛斯级`, `统合部`, `方舟级`), optionally appending English names on first mention where helpful for cross-referencing Pyfa/wiki material.
- **Interactive Cross-Linking:** Ganking guides should link directly into pre-configured **Gank Calculator** URLs (via `#s=...` or query params) so readers can immediately test scenarios described in the prose.
- **EULA Callout Banner:** Each guide section displays a concise policy callout clarifying that all material strictly covers in-game EVE Online mechanics within CCP's EULA.
