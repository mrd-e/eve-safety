---
slug: ships-and-damage-profiles
section: ganking
lang: zh
order: 2
title: "主流强暴船型、伤害属性、标准配装与极化武器取舍"
summary: "从促进级、强制者级、龙卷风级到隐轰、预言级与塔洛斯级，横向比较火力、射程与造价，附抗性短板速查与标准 EFT 配装。"
difficulty: intermediate
tags:
  - 促进级
  - 预言级
  - 塔洛斯级
  - 龙卷风级
  - 隐形轰炸机
  - 标准配装
updatedAt: "2026-12-14"
calculatorPresetLink: "/calculator?target=ark-coated-standard&sec=0.5&state=pulled"
---

# 主流强暴船型、伤害属性、标准配装与极化武器取舍

高安强暴配队绝不能只盯着面板总 DPS。**把舰队的伤害属性分布精准对准目标核心防御层的最低抗性短板**，往往能直接省下 **15%–25%** 的出动角色数与舰队成本。本文整理了高安强暴全谱系主力船型的横向对比、针对不同目标的选船法则、经典 EFT 配装以及极化装备的权衡策略。

---

## 一、全谱系主流强暴船型横向对比

（基准技能假设：除武器专精 3 级、外科手术打击理论 3 级、改装件 4 级外全 5 级，0% 脑插、武器超载；与本站计算器默认预设保持一致。）

| 船型 | 标准弹药 | 伤害占比（电/热/动/爆） | 参考 DPS / 单轮 DPH | 预估造价 | 星门炮存活 | 核心定位 |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **T1 促进级（Catalyst）** | 加达里海军反物质轨道弹 S | `0 / 42 / 58 / 0` | ~530 / 991 | ~3.8M | ~7s | 萌新入门、极低成本矿船/工业收割 |
| **T2 促进级（Catalyst）** | 涅槃 S（Void S） | `0 / 50 / 50 / 0` | ~724 / 1,355 | ~13.5M | ~7s | 全游戏最高性价比主力，大规模多开首选 |
| **T2 强制者级（Coercer）** | 爆燃 S（Conflagration S） | `50 / 50 / 0 / 0` | ~591 / 1,107 | ~14.5M | ~7s | **护盾电抗短板克星**（深渊毒蜥/盾抗矿船） |
| **T1 长尾鲛级（Thrasher）** | 可选弹药（定相等离子弹等） | 灵活切换 | ~400 / 829 | ~3.8M | ~7s | 廉价补齐特定抗性缺口、单船秒杀穿梭机/脆皮 |
| **T2 龙卷风级（Tornado）** | 主天使电磁脉冲弹 L（Domination EMP L） | `75 / 0 / 8 / 17` | ~827 / **11,200** | ~120M | ~26s | **吉他 4-4 站口一轮秒杀（Alpha Gank）神器** |
| **T2 / 极化净化级（Purifier）** | 雷神狂乱鱼雷 | `100 / 0 / 0 / 0` | 1,003–1,254 / ~6,560 | 55–125M | 3.5–5s | 大信号盾抗目标（货舰/逆戟鲸/加达里系） |
| **T2 / 极化猎犬级（Hound）** | 星爆狂乱鱼雷 | `0 / 0 / 0 / 100` | 1,003–1,254 / ~6,560 | 55–125M | 3.5–5s | **装甲爆抗短板杀手**（甲抗任务船/方舟系混编） |
| **T2 预言级（Oracle）** | 爆燃 L（Conflagration L） | `50 / 50 / 0 / 0` | ~1,393 / 5,502 | ~118M | ~26s | 星门口用脉冲激光打大型盾抗目标 |
| **T2 / 极化塔洛斯级（Talos）** | 涅槃 L（Void L） | `0 / 50 / 50 / 0` | 1,636–2,046 / ~6,810 | 130–265M | 12–26s | **压低号数核心重火力**（战略货舰/逆戟鲸/掠夺舰） |

**什么时候可以省掉探针定位？** 预言级和鱼雷隐轰的好处是落点要求宽松。直接跳星门或书签，落地后目标已经在射程内，就不用再下作战探针扫船、带队精准跳脸。按计算器默认技能，[这套 T2 预言级](https://zkillboard.com/kill/140275449/) 装爆燃 L 的最佳射程约 **18.8 公里**，落地离货舰 15 公里就能开火。预言级要看角速度，隐轰则要算好鱼雷飞行时间，确保鱼雷赶在统合部到场前命中。

---

## 二、按目标防御短板精准选船（实战速查）

- **盾抗目标（如毒蜥级、盾抗逆戟鲸级、盾抗掠夺舰如魔像级 / 恶狼级，以及盾抗深空运输舰如大鸨级 / 巨象级）**：
  - 加达里与米玛塔尔系护盾天然拥有极低的 **电磁（EM）基础抗性（0%）**。优先派出 **T2 强制者级**（小队猎杀巡洋/矿船）或 **净化级**（针对大信号货舰/逆戟鲸），能打出远超常规促进级的穿盾效率。
- **甲抗目标（如抗性涂层方舟级、帕拉丁级、涅斯托级）**：
  - 艾玛系装甲通常**电磁抗极高（抗性涂层方舟级电抗可达 80%+！）**，但**动能/热能与爆炸抗**相对薄弱。打抗性涂层方舟级时，**塔洛斯级 / 促进级（涅槃动热 50/50）** 与 **猎犬级（100% 爆炸）** 远比净化级划算（你可以直接在本站计算器切到“方舟级 — 满抗”验证，净化级所需人数明显偏高！）。
- **结构抗目标（如三舱壁货舰、三舱壁逆戟鲸、三舱壁猎获级 / 轻舟级）**：
  - 货舰与舱壁配装的**结构抗性四维完全均衡（基础 33%，开了损控后均衡抬升）**，不存在单一元素漏洞！此时纯拼**单位成本最高原始 DPS**——**T2 促进级**（省钱）与 **极化塔洛斯级**（省号）是绝对王者。
- **吉他 4-4 / 贸易站口脆皮高价船（偷运舰、装满脑插/死装的工业舰、穿梭机）**：
  - 在 `0.9` / `1.0` 星系，留给你的往往只有 **1 轮齐射（Instant Alpha）**！此时不要带持续 DPS 船，直接上 1–2 条装满 **1400mm 榴弹炮 II** 的 **T2 龙卷风级**，在目标离站未开抗或瞬跳失误的 1 秒内直接一轮 `~11,200` 齐射秒杀！弹药用 **主天使电磁脉冲弹 L（Domination EMP L）** 而不是 T2 地震 L：一次强暴只打 8 发，势力弹药成本几乎可以忽略，原始伤害反而略高于地震 L，且没有 `-25%` 跟踪惩罚，电磁为主的伤害正好打穿加达里/米玛塔尔护盾 0% 电抗短板。

---

## 三、两套必背经典 EFT 配装

### 1. T2 促进级（高安强暴性价比之王）
```text
[Catalyst, Gank T2 Void]
Magnetic Field Stabilizer II
Magnetic Field Stabilizer II
Magnetic Field Stabilizer II

Initiated Compact Warp Scrambler
Sensor Booster II, Scan Resolution Script

Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S
Light Neutron Blaster II, Void S

Small Hybrid Burst Aerator I
Small Hybrid Collision Accelerator I
```

### 2. T2 龙卷风级（贸易站口一轮秒杀 Alpha 炮台）
```text
[Tornado, Jita Alpha]
Gyrostabilizer II
Gyrostabilizer II
Gyrostabilizer II
Gyrostabilizer II

Sensor Booster II, Scan Resolution Script
Sensor Booster II, Scan Resolution Script
Sensor Booster II, Scan Resolution Script
Tracking Computer II, Optimal Range Script
Tracking Computer II, Tracking Speed Script

1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L
1400mm Howitzer Artillery II, Domination EMP L

Medium Projectile Collision Accelerator I
Medium Projectile Burst Aerator I
```

---

## 四、极化装备（Polarized）的取舍原则

极化疾速炮与极化鱼雷发射器会将自身全抗降至 **0%**，换取极大幅度的射速提升（单号 DPS 暴涨 25%–30%）。因为强暴船注定要送给统合部，牺牲抗性听起来白嫖了伤害，但实战中必须权衡三点：

1. **舰队成本与 50% 回本线飙升**：一条极化塔洛斯造价高达 `2.5–2.7 亿 ISK`，接近普通 T2 塔洛斯的两倍。如果你手头有多余账号，用 **2 条 T2 塔洛斯** 或 **多几条 T2 促进级** 往往比上极化便宜得多；只有当**人数/多开数受限**、必须靠单号极致输出压低总账号数时，极化才是必选项。
2. **星门炮与反强暴极度致命**：0% 抗性面对星门炮（极化隐轰仅撑 ~3.5 秒、极化塔洛斯仅撑 ~12 秒）、反强暴立体炸弹或目标放出的轻型战斗无人机时几乎一碰就碎。
3. **小队技能与脑插进阶路线**：新人起步建议从 `T1 促进级`（几天技能）→ `T2 促进级 / T2 强制者级`（点满高速射击理论 V 与小炮 T2）→ `T2 塔洛斯级 / 龙卷风级` → 最后再针对高价值目标投资极化装备与 3%–5% 炮术脑插。

## 参考资料

- **EVE 大学百科（EVE University Wiki）** — [Suicide Ganking](https://wiki.eveuniversity.org/Suicide_ganking)
- **本站校准数据** — 详见 `docs/calibration-benchmarks.md` 与强暴计算器“强暴船配置（DPH / 射速）”面板
