---
slug: concord-mechanics
section: ganking
lang: en
order: 1
title: "CONCORD Mechanics, Response Timers & Discrete Volley Math"
summary: "True vs. displayed security rounding, Crimewatch timers, legal CONCORD pulling SOP, stargate sentry gun attrition, and discrete 1-Hz volley vs. torpedo flight-time formulas."
difficulty: beginner
tags:
  - concord
  - highsec
  - timers
  - volley-math
updatedAt: "2026-12-14"
calculatorPresetLink: "/calculator?target=ark-coated-standard&sec=0.5&state=pulled"
---

# CONCORD Mechanics, Response Timers & Discrete Volley Math

Every high-security suicide gank is a deterministic race against **CONCORD**. Committing an unprovoked criminal act in `0.5`–`1.0` space immediately triggers a **15-minute Criminal Timer** and a **60-second Weapons Timer**—summoning CONCORD to arrive after a fixed delay, apply unavoidable ECM/neuts/webs, and destroy the attacking ship. Mastering every second of this clock is what separates clean kills from costly fails.

---

## 1. Response Time Baseline (Displayed Security Rounding)

CONCORD response times depend on a system's **displayed security rating** (rounded to one decimal place)—so a system with `0.451` true security displays as `0.5` and uses the full `0.5` high-sec timer table:

| Displayed Security | Unpulled (Fresh Spawn) | Pulled (Conservative, +5 s) | Pulled (Theoretical, +6 s) | On-Grid |
| :---: | :---: | :---: | :---: | :---: |
| **0.5** | 19 s | **24 s** | 25 s | ~8 s |
| **0.6** | 14 s | **19 s** | 20 s | ~7 s |
| **0.7** | 10 s | **15 s** | 16 s | ~5 s |
| **0.8** | 7 s | **12 s** | 13 s | ~4 s |
| **0.9 / 1.0** | 6 s | **11 s** | 12 s | ~2–3 s |

> **Why Conservative (+5 s) Is the Calculator Default:** Real fleets experience 1-second server-tick alignment variance, human reaction delay, and latency. Planning around `+5 s` pulled windows plus a `0.5–1.0 s` safety buffer prevents leaving a multi-billion-ISK Jump Freighter escaping in 5% hull.

---

## 2. Pulling CONCORD: Legal SOP vs. Bannable Exploits

### How Pulling Works
If no CONCORD squad is currently spawned in a system (e.g., right after downtime), they spawn directly on top of the first criminal (**Unpulled**). If a squad is already sitting idle on a **different grid** in system, they must warp over to the new crime grid, adding **+5 to +6 seconds** of extra firing time.

### Legal Pulling Procedure
1. Before the main fleet engages, send a disposable corvette/rookie ship to a **different grid** in system (an asteroid belt, safe spot, or distant station).
2. Fire on a criminal-triggering target (such as an alt's drone or customs office) and **stay on grid so CONCORD spawns and cleanly destroys the rookie ship**.
3. CONCORD now remains anchored off-grid. Your target gate, belt, or Abyssal trace is now in **Pulled** state.
4. **Note:** Pulling multiple distant grids does **not** stack extra time; and if CONCORD is still sitting on your **exact** target grid from a prior gank, you must pull them away to another grid first (otherwise on-grid response is just `2–8 s`).

### Persistence Until Downtime & Concurrent-Crime Capacity
- **CONCORD stays until the next downtime.** Once a crime after downtime spawns CONCORD in a system (a deliberate pull or simply the day's first gank), those ships do **not** despawn after the kill. They idle on the grid where they last fought until the next daily downtime.
- **The system stays Pulled all day.** For the rest of that server day, every crime on a **different grid** gets the Pulled timer without a fresh pull. You only need to re-pull when CONCORD is parked on your own target grid.
- **Capacity = peak concurrent criminals since downtime.** Each criminal pilot gets its own CONCORD spawn, regardless of grid. If 20 pilots commit crimes at the same time anywhere in the system, 20 sets of CONCORD spawn, and the system then stays pulled for up to 20 concurrent criminals for the rest of the day. Any criminal beyond that peak gets a **fresh spawn on top of them (Unpulled timer)**.
- **Planning implications:**
  - The first gank after downtime runs Unpulled unless someone pulls first.
  - Check the system on **zKillboard**: ganks since the last downtime tell you whether it is already pulled, and the attacker count on the largest one tells you roughly how many concurrent criminals it can absorb.
  - If your fleet has more pilots than the system's current peak, pull first with **as many simultaneous criminals as your fleet size**, on grids away from the target, so every pilot in the gank gets the Pulled timer.

### Strict Exploit Red Line
Per CCP's [Known & Declared Exploits](https://support.eveonline.com/hc/en-us/articles/204873262-Known-Declared-Exploits):
- **Allowed:** Pulling CONCORD to another grid and accepting ship loss normally.
- **Strictly Prohibited:** Attempting to stall, block, or prevent CONCORD from destroying a criminal ship by any unintended means is a bannable exploit.

---

## 3. CONCORD vs. Faction Police vs. Stargate Sentry Guns

New pilots frequently confuse high-sec's three NPC response forces:

1. **CONCORD:** Triggered only by illegal high-sec criminal acts; unstoppable, unkillable, guaranteed destruction.
2. **Faction Police:** Pursue pilots with low **Security Status** (`< -4.5` in `0.5`, `< -2.0` in `1.0`) or `< -5.0` empire standing; slower and escapable with warp/agility.
3. **Stargate Sentry Guns:** Active **only on stargates and NPC stations**, firing immediately with zero CONCORD delay. While weaker than CONCORD, gate guns sequentially pick off fragile gank hulls before CONCORD arrives—killing Polarized Bombers in ~`3.5 s`, T2 Bombers in ~`5 s`, Destroyers in ~`7 s`, and Polarized Talos in ~`12 s`. Always enable **On Stargate (Sentry Guns)** in the Gank Calculator when ganking on a gate!

---

## 4. Why Discrete Volley Cycles Beat "DPS × Seconds"

EVE combat ticks at **1 Hz** (once per second), and weapons deliver damage in discrete volleys rather than smooth fluid:

- **Turrets** land their first volley immediately at `t = 0` and fire again every `ROF` seconds:
  ```text
  Shots = floor(W / ROF) + 1
  ```
  A `3.0 s` cycle ship lands **3 volleys** (`0s, 3s, 6s`) in both `6 s` (`0.9 Unpulled`) and `7 s` (`0.8 Unpulled`)—continuous DPS overestimates damage by an imaginary partial shot.
- **Torpedo Bombers (`Purifier`, `Hound`)** trigger CONCORD the moment torpedoes **launch**, so missile **flight time (~2.5 s)** directly eats into the window:
  ```text
  Shots = floor((W - flightTime) / ROF) + 1   (when W >= flightTime)
  ```

> **Fleet Discipline Tip:** Everyone must fire on the **exact same call**. One trigger-happy pilot firing 2 seconds early starts the on-grid CONCORD timer early and robs the entire fleet of 1–2 volleys.

## References

- **CCP Support Center** — [CONCORD](https://support.eveonline.com/hc/en-us/articles/203208902-CONCORD) & [Known & Declared Exploits](https://support.eveonline.com/hc/en-us/articles/204873262-Known-Declared-Exploits)
- **EVE University Wiki** — [CONCORD](https://wiki.eveuniversity.org/CONCORD) & [Crimewatch](https://wiki.eveuniversity.org/Crimewatch)
