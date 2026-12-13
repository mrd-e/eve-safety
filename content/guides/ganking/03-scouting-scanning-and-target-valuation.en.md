---
slug: scouting-scanning-and-target-valuation
section: ganking
lang: en
order: 3
title: "Scouting, Cargo/Ship Scanning & Target Valuation Math"
summary: "How professional high-sec gank operations win before the first shot is fired: choosing 0.5 chokepoints, forward passive-targeter scout fits, reading double-wrapped couriers, the 50% Loot Fairy break-even formula, and verifying EHP in the Gank Calculator."
difficulty: intermediate
tags:
  - scouting
  - scanning
  - valuation
  - freighter-ganking
updatedAt: "2026-12-13"
calculatorPresetLink: "/calculator?target=charon-max&sec=0.5&state=pulled"
---

# Scouting, Cargo/Ship Scanning & Target Valuation Math

New pilots often imagine high-sec ganking as just *"undocking a pile of Catalysts and pressing F1."* In reality, **80% of the profit or loss on a freighter, Jump Freighter, or Orca gank is decided inside the scout's scan window before a single turret cycles.**

Misread a triple-bulkhead tank as a triple-expanded paper hull—or mistake wash-traded junk for a `10B` haul—and your fleet burns hundreds of millions in hulls and security tags for nothing. Here is the complete intelligence and valuation playbook.

---

## 1. Chokepoint Selection & Forward Scouting

Profitable hunting grounds combine **maximum CONCORD response time (`0.5–0.6`)** with **dense trade traffic**:

1. **`0.5` Trade Chokepoints:** Systems like **Uedama (`0.5`)** and neighboring **Sivala (`0.6`)** sit along the Jita–Amarr artery. With CONCORD pre-pulled in a `0.5` system, your fleet gets roughly **`~24 seconds`** of firing time—cutting the required ship count nearly in half compared to `0.8` space.
2. **Station Scouts 1–2 Jumps Upstream:** Never place your only scout on the kill gate. Position your scanner **1–2 jumps up-pipe** along the freighter's approach so your FC gains **45–90 seconds** to appraise the cargo, verify tank modules, pull CONCORD, and form up the exact hull count needed.

---

## 2. The Passive "Dual-Scan" Scout Fit

Fly a cheap, high-scan-resolution frigate or interceptor designed to grab both cargo and fit **silently** before a freighter finishes aligning:

- **High Slot — Passive Targeter:** Essential! Prevents the target from receiving a yellow "being targeted" lock alert and docking up early.
- **Mid Slots — `Cargo Scanner II` + `Ship Scanner II`:** Activate both simultaneously—Cargo Scanner reveals the hold/fleet hangar, while Ship Scanner exposes low/mid-slot tank vs. cargo expanders (run a second Ship Scanner cycle if time allows, since single cycles can miss slots).
- **Mid Slots — `Sensor Booster II` (Scan Resolution Script):** Compresses lock time to `1–2 seconds`, catching even webbed freighters before warp.

---

## 3. Target Valuation Math & the 50% Loot Fairy Formula

Each stack in cargo and each fitted module rolls an independent **50% drop chance** upon ship destruction. Over time, expected loot value equals:

$$\text{Expected Loot} = 0.5 \times (\text{Cargo Jita Buy} + \text{Fitted Module Jita Buy})$$

- **Absolute Break-Even:** Total Cargo + Modules $\ge 2 \times \text{Gank Fleet Cost}$.
- **Professional Profit Floor:** Because single-kill variance can destroy the one expensive stack in cargo, disciplined groups typically require **Total Value $\ge 2.5\times\text{–}3\times$ Gank Fleet Cost** (factoring in CONCORD puller losses and security tag overhead).

### Always Paste Ship Scans Into the Calculator
Never assume a stock hull profile! A **Charon** running three **Expanded Cargoholds** has less than half the EHP of one fitted with three **Reinforced Bulkheads II**. Paste the scan straight into EVE Safety's **Gank Calculator**, set security (`0.5`), CONCORD state (`Pulled`), and gate-gun attrition—and against active-tank hulls (**Bustard, Impel, Orca, Marauders**), always check the **active/overheated hardener** case rather than praying the pilot is AFK.

---

## 4. Three Classic Scanning Blind Spots & Bait Traps

1. **Double-Wrapped Courier Packages:** Cargo Scanners see inside a single courier wrap, **not** inside a courier wrap nested inside another wrap or container. Evaluating a double-wrapped freighter becomes a calculated gamble based on fit (triple expanders vs. max tank) and hauler corp history.
2. **Blockade Runners Are Scan-Immune:** **Crane, Prorator, Prowler, and Viator** hulls cannot be cargo-scanned—forcing blind alpha-strike bets (usually Tornadoes on Jita 4-4 undock against suspected high-value shoppers).
3. **Empty Max-Tank Bait Freighters:** Anti-gankers deliberately fly max-tank, high-grade-implant freighters carrying 1 unit of Carbon or wash-traded junk to bleed careless gank fleets dry. Always appraise cargo strictly on **`Jita Buy`**, never Estimated Price!

---

## References

- **EVE University Wiki:** [Suicide Ganking](https://wiki.eveuniversity.org/Suicide_ganking) and [Scanning](https://wiki.eveuniversity.org/Scanning)
- **Aiko Danuja / New Order Archive:** [james315.space](https://www.james315.space/)
- **Interactive Tool:** Test exact hull costs in the [Gank Calculator](#/calculator?target=charon-max&sec=0.5&state=pulled).
