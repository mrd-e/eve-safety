---
slug: concord-mechanics
section: ganking
lang: en
order: 1
title: "CONCORD Mechanics & Response Timers"
summary: "How high-security criminal flags, pulled vs. unpulled spawn states, and discrete weapon cycles govern suicide ganking."
difficulty: beginner
tags:
  - concord
  - highsec
  - timers
updatedAt: "2026-12-13"
calculatorPresetLink: "/calculator?target=ark-coated-standard&sec=0.5&state=pulled"
---

# CONCORD Mechanics & Response Timers

Every high-security suicide gank is a race against **CONCORD**. When a pilot commits an unprovoked criminal act in `0.5`–`1.0` space, CONCORD responds after a deterministic delay based on the system's **displayed security rating** and whether CONCORD is already spawned in system.

## Response Time Baseline

| Displayed Security | Unpulled (Fresh Spawn) | Pulled (Conservative, +5s) | Pulled (Theoretical, +6s) | On-Grid |
| :---: | :---: | :---: | :---: | :---: |
| **0.5** | 19 s | 24 s | 25 s | ~8 s |
| **0.6** | 14 s | 19 s | 20 s | ~7 s |
| **0.7** | 10 s | 15 s | 16 s | ~5 s |
| **0.8** | 7 s | 12 s | 13 s | ~4 s |
| **0.9 / 1.0** | 6 s | 11 s | 12 s | ~2–3 s |

## Pulling CONCORD (Allowed vs. Exploit Boundary)

- **Legal Pulling:** Triggering CONCORD with a cheap ship on a different grid (such as an asteroid belt or safe spot) before the main fleet engages elsewhere in the system forces CONCORD to warp from that grid instead of spawning directly on top of the gank fleet, adding roughly **5–6 seconds**. CCP explicitly permits standard CONCORD pulling.
- **Strictly Prohibited:** Attempting to artificially stall, prevent, or indefinitely delay CONCORD arrival using unintended mechanics is a bannable **exploit** under CCP policy.

## Why Discrete Volley Cycles Matter

In short high-sec windows (`0.7`–`1.0`), raw sheet DPS can be misleading. Turrets deal their first volley immediately at `t = 0` and fire again every `cycleTime` seconds:

- A ship with a `3.0 s` cycle fires **3 volleys** in both `6 s` (`0.9 Unpulled`) and `7 s` (`0.8 Unpulled`).
- Torpedo bombers (`Purifier`, `Hound`) trigger CONCORD the moment torpedoes **launch**, so missile **flight time** reduces the number of volleys that impact before CONCORD neutralizes the ship.

> Use the **Discrete Volley** mode in the Gank Calculator to model exact shots landed per ship, and keep a `0.5`–`1.0 s` safety buffer on high-value freighter or Jump Freighter operations.
