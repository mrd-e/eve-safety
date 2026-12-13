---
slug: ships-and-damage-profiles
section: ganking
lang: en
order: 2
title: "Gank Hulls, Damage Profiles, Standard Fits & Polarized Trade-Offs"
summary: "Compare the Catalyst, Coercer, Thrasher, Tornado, Purifier, Hound, Oracle and Talos by damage, range and cost. Includes EFT fits and Polarized trade-offs."
difficulty: intermediate
tags:
  - catalyst
  - oracle
  - talos
  - tornado
  - bombers
  - fits
updatedAt: "2026-12-14"
calculatorPresetLink: "/calculator?target=ark-coated-standard&sec=0.5&state=pulled"
---

# Gank Hulls, Damage Profiles, Standard Fits & Polarized Trade-Offs

Fleet sizing is never just raw sheet DPS—**aiming the right damage profile at the target's weakest resistance layer** routinely trims **15%–25%** off required pilot count and fleet cost. This guide breaks down the entire high-sec ganking hull roster, resist-hole matchups, classic EFT fits, and when Polarized modules actually make sense.

---

## 1. Master Gank Hull Comparison

*(Baseline skills: All V except Weapon Spec III, Surgical Strike III, Rigging IV; 0% implants, overheated—matching the Gank Calculator defaults.)*

| Hull | Standard Ammo | Split (EM/TH/KI/EX) | Ref DPS / Volley | Est. Cost | Gate Gun TTL | Primary Role |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **T1 Catalyst** | CN Antimatter S | `0 / 42 / 58 / 0` | ~530 / 991 | ~3.8M | ~7 s | Ultra-cheap rookie entry, barges & light haulers |
| **T2 Catalyst** | Void S | `0 / 50 / 50 / 0` | ~724 / 1,355 | ~13.5M | ~7 s | Best ISK-per-damage workhorse in EVE |
| **T2 Coercer** | Conflagration S | `50 / 50 / 0 / 0` | ~591 / 1,107 | ~14.5M | ~7 s | **Shield EM-hole melter** (Abyssal Gilas, shield barges) |
| **T1 Thrasher** | Selectable | Flexible | ~400 / 829 | ~3.8M | ~7 s | Budget resist-hole filler & shuttle/frigate alpha |
| **T2 Tornado** | Domination EMP L | `75 / 0 / 8 / 17` | ~827 / **11,200** | ~120M | ~26 s | **Jita 4-4 undock one-shot Alpha ganking** |
| **T2 / Pol. Purifier** | Mjolnir Rage Torp | `100 / 0 / 0 / 0` | 1,003–1,254 / ~6,560 | 55–125M | 3.5–5 s | Large-sig shield targets (Orcas, shield freighters) |
| **T2 / Pol. Hound** | Nova Rage Torp | `0 / 0 / 0 / 100` | 1,003–1,254 / ~6,560 | 55–125M | 3.5–5 s | **Armor explosive-hole shredder** |
| **T2 Oracle** | Conflagration L | `50 / 50 / 0 / 0` | ~1,393 / 5,502 | ~118M | ~26 s | Pulse lasers for large shield targets at a gate |
| **T2 / Pol. Talos** | Void L | `0 / 50 / 50 / 0` | 1,636–2,046 / ~6,810 | 130–265M | 12–26 s | **Compact heavy DPS** for JFs, Orcas, and Marauders |

**When can you skip combat probes?** If a gate or bookmark already puts you in range, the Oracle and torpedo bombers can fire from that landing spot. You can skip the probe scan and pinpoint fleet warp. The [T2 Oracle fit](https://zkillboard.com/kill/140275449/) has about **18.8 km optimal** with Conflagration L at the calculator’s default skills. A freighter 15 km off your landing point is already inside optimal. Check angular velocity for laser tracking. For bombers, allow time for the torpedoes to reach the target before CONCORD arrives.

---

## 2. Matching Damage Profiles to Target Resistance Holes

- **Shield-Tanked Targets (Gilas, Shield Orcas, Golems/Vargurs, Shield DSTs):** Caldari/Minmatar shields have a gaping **0% native EM resist**. Deploy **T2 Coercers** (cruisers/barges) or **Purifiers** (large-sig capitals/Orcas) to slice straight through shields.
- **Armor-Tanked Targets (Coated Ark, Paladins, Nestors):** Amarr armor has massive EM resists (**80%+ on a Coated Ark!**), making Purifiers inefficient. Switch to **Talos / Catalysts (`Void` 50/50 Kin/Thm)** or **Hounds (`100% Explosive`)**.
- **Hull-Tanked Targets (Bulkhead Freighters, Hull Orcas, Brick Skiffs):** Structure resists are completely uniform (`33%` base omni, scaling evenly with Damage Control). Pick pure raw DPS per ISK (**T2 Catalysts**) or raw DPS per character (**Polarized Talos**).
- **Trade-Hub Undock Bling (Blockade Runners, Fragile Industrials, Shuttles):** In `0.9`–`1.0` space you often get **exactly one shot**. Bring 1–2 **1400mm Artillery T2 Tornados** for instant `~11,200` alpha before the target activates hardeners or aligns. Load **Domination EMP L** rather than T2 Quake L: a gank only fires 8 rounds, so faction ammo cost is negligible, raw damage is slightly higher than Quake, there is no `-25%` tracking penalty, and the EM-heavy split punches the 0% shield EM hole on Caldari/Minmatar haulers.

---

## 3. Two Essential EFT Fits

### T2 Catalyst (High-Sec Workhorse)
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

### T2 Tornado (Trade-Hub Instant Alpha)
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

## 4. Polarized Weapon Trade-Offs

Polarized blasters and torpedo launchers drop your ship's resistances to **0%** for a ~25%–30% rate-of-fire surge. Because CONCORD destroys every ganker anyway, Polarized looks free—until you factor in two real constraints:

1. **Fleet Cost & 50% Breakeven Jump:** A Polarized Talos (`~265M ISK`) costs roughly double a T2 Talos (`~130M ISK`). If you have extra pilots/accounts available, flying standard T2 hulls keeps your 50% loot breakeven far lower; reserve Polarized fits for **pilot-constrained ops** where minimizing account count matters most.
2. **Stargate Sentry Guns & Anti-Gankers:** Zero resists melt almost instantly under gate sentry guns (`~3.5 s` Polarized Bomber, `~12 s` Polarized Talos), anti-ganker smartbombs, or target combat drones.

## References

- **EVE University Wiki** — [Suicide Ganking](https://wiki.eveuniversity.org/Suicide_ganking)
- **Site Calibration Data** — See the **Gank Fits (DPH / ROF)** tab in the Gank Calculator to tune exact Pyfa numbers
