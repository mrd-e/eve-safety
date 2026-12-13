# EVE Safety — High-Sec Mechanics, Gank Calculator & Playstyle Guides

[English](#english) | [简体中文](#简体中文)

---

## English

A bilingual (**English / 简体中文**) static web application for **EVE Online** covering high-security suicide ganking calculations and three officially supported sandbox playstyles.

- **Zero backend / zero database:** Runs entirely in the browser as a static web app. Preferences, custom fits, and fleet presets are stored client-side (`localStorage`) with URL state sharing and JSON import/export.
- **SDE-grounded bilingual terminology:** All EVE Online ship, weapon, ammunition, module, and solar system names follow CCP's official Static Data Export (SDE) English and Simplified Chinese naming.
- **Iteratively verifiable calculation engine:** Core ganking formulas are decoupled from the UI as pure TypeScript modules backed by explicit benchmark fixtures so mechanics, fits, and CONCORD timers can be continuously calibrated and corrected.

### Application Sections

| # | English | 简体中文 | Purpose |
| :--- | :--- | :--- | :--- |
| 1 | **Gank Calculator** | **强暴计算器** | Multi-layer resistance & damage-profile calculator for suicide ganking fleet sizing, ISK efficiency, and CONCORD response windows |
| 2 | **Suicide Ganking Guides** | **强暴教程** | Mechanics, CONCORD pulling, scouting/scanning, bumping, fleet execution, micro-gang hunting, looting, and security status recovery |
| 3 | **Scamming Guides** | **诈骗教程** | Contract traps, trade-window setups, market/local psychology, conversational social engineering, and EULA boundaries |
| 4 | **Corp Heist Guides** | **洗机库教程** | Corporation role matrices, hangar/wallet permissions, share takeovers, infiltration playbooks, OpSec, and historical heists |

> **Gameplay & Policy Note:** Suicide ganking, in-game scamming, and corporation espionage are long-standing, officially supported EVE Online sandbox playstyles within New Eden. Guides explicitly document CCP's EULA boundaries (e.g., no out-of-game harassment, no RMT, no account sharing, no CONCORD-delay exploits).

### Quick Start

```bash
npm install
npm run dev              # Start local development server
npm run build            # Type-check and build static production bundle
npm run preview          # Preview production build locally
npm test                 # Run all unit & benchmark tests
npm run test:benchmarks  # Run calibration benchmark suite only
```

### Documentation Index

1. **[System Architecture](docs/architecture.md)** — Static SPA/SSG stack, directory layout, bilingual i18n architecture, zero-DB client persistence (`localStorage` + shareable URLs + JSON packs), and deployment model.
2. **[Gank Calculator Specification](docs/gank-calculator-spec.md)** — Full mathematical specification: 3-layer target EHP with 4-type resistance profiles, CONCORD response timing models (Pulled vs. Unpulled vs. On-Grid), continuous DPS vs. discrete volley/cycle modeling, standard gank hull catalog, mixed-fleet solver, and planned v2 1-second tick simulator.
3. **[Data Schemas & SDE Pipeline](docs/data-schemas.md)** — TypeScript/JSON contracts for ships, ammo, attacker presets, target presets, CONCORD tables, and browser storage; offline CCP SDE sync workflow and data provenance rules.
4. **[Guides Content Specification](docs/guides-content-spec.md)** — Bilingual Markdown content layout, frontmatter schema, translation parity rules, and editorial taxonomy for the three guide sections.
5. **[Calibration Benchmarks](docs/calibration-benchmarks.md)** — Reference test cases (Coated Ark multi-profile EHP, discrete-volley cycle tables, and mining barge security-matrix baselines) used to verify and iteratively correct the calculator.
6. **[Iterative Roadmap](docs/roadmap.md)** — Phased implementation milestones from pure engine & tests to full bilingual web app and advanced combat simulation.
7. **[Repository Conventions (`AGENTS.md`)](AGENTS.md)** — Engineering guidelines, terminology standards, and change checklists for ongoing development.

---

## 简体中文

一个面向 **EVE Online** 的中英双语（**English / 简体中文**）纯静态 Web 应用，涵盖高安强暴（Suicide Ganking）伤害与舰队规模计算，以及三类官方认可的沙盒玩法教程。

- **零后端 / 零数据库：** 完全在浏览器端运行的纯静态应用。偏好设置、自定义装配与舰队预设保存在客户端（`localStorage`），支持通过 URL 分享状态及 JSON 导入/导出。
- **基于官方 SDE 的双语术语：** 所有舰船、武器、弹药、装备与星系名称均遵循 CCP 官方静态数据导出（SDE）的英文与简体中文命名规范，同时在界面文案与教程正文中保留社区惯用语境。
- **可持续校准的计算引擎：** 核心强暴计算公式以纯 TypeScript 模块与 UI 解耦，并配套明确的基准测试数据，便于随版本补丁持续校准机制、装配与统合部响应时间。

### 四大板块

| 序号 | 简体中文 | English | 板块用途 |
| :--- | :--- | :--- | :--- |
| 1 | **强暴计算器** | **Gank Calculator** | 基于三层血量抗性与四属性伤害分布，计算高安强暴所需船数、ISK 效率及统合部响应窗口 |
| 2 | **强暴教程** | **Suicide Ganking Guides** | 涵盖高安机制、拉统合部、侦察/货柜扫描、撞船、舰队执行、极小队狩猎、打捞与安全等级维护 |
| 3 | **诈骗教程** | **Scamming Guides** | 涵盖合同陷阱、交易窗口手法、市场/本地频道心理博弈、对话式社会工程与 EULA 红线 |
| 4 | **洗机库教程** | **Corp Heist Guides** | 涵盖军团权限矩阵、机库与钱包权限、股份政变、渗透实战剧本、行动安全与传奇大案复盘 |

> **玩法与规则说明：** 高安强暴、游戏内诈骗与军团间谍均属于新伊甸长期存在且获 CCP 官方认可的沙盒玩法。所有教程均明确标注 CCP 的 EULA 边界（例如严禁游戏外骚扰、RMT、账号共享以及利用机制漏洞延迟统合部）。

### 快速开始

```bash
npm install
npm run dev              # 启动本地开发服务器
npm run build            # 类型检查并构建生产环境静态产物
npm run preview          # 本地预览生产构建结果
npm test                 # 运行全部单元测试与基准测试
npm run test:benchmarks  # 仅运行校准基准测试套件
```

### 文档索引

1. **[系统架构设计](docs/architecture.md)** — 静态 SPA/SSG 技术栈、目录结构、双语国际化方案、零数据库客户端持久化（`localStorage` + URL 分享 + JSON 数据包）及部署方式。
2. **[强暴计算器规范](docs/gank-calculator-spec.md)** — 完整数学模型：三层目标 EHP 与四属性抗性分布、统合部响应时间模型（已拉走 / 未拉走 / 在网格）、持续 DPS 与离散齐射/周期建模、标准强暴船体目录、混合舰队求解器及 v2 逐秒模拟规划。
3. **[数据契约与 SDE 同步流程](docs/data-schemas.md)** — 舰船、弹药、攻击方预设、目标预设、统合部时间表与浏览器存储的 TypeScript/JSON 结构，以及离线 CCP SDE 同步与数据溯源规则。
4. **[教程内容规范](docs/guides-content-spec.md)** — 双语 Markdown 内容目录、Frontmatter 结构、双语对齐规则以及三大教程板块的编辑分类体系。
5. **[校准基准用例](docs/calibration-benchmarks.md)** — 用于验证与持续修正计算器的参考测试用例（如抗性涂层方舟多属性 EHP、离散齐射周期表、矿船安全等级矩阵基线）。
6. **[迭代路线图](docs/roadmap.md)** — 从纯计算引擎与测试到完整双语 Web 应用及进阶战斗模拟的分阶段交付里程碑。
7. **[仓库开发规范（`AGENTS.md`）](AGENTS.md)** — 工程边界、术语标准以及日常迭代的校验清单。
