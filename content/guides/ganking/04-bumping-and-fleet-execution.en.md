---
slug: bumping-and-fleet-execution
section: ganking
lang: en
order: 4
title: "Machariel Bumping Mechanics & Gank Fleet Execution Timeline"
summary: "A tactical manual covering EVE's high-sec collision physics, 500MN Machariel bumper fits and angling technique, the 3-minute forced-warp rule with sacrificial tackler resets, and the second-by-second execution timeline."
difficulty: intermediate
tags:
  - bumping
  - machariel
  - fleet-execution
  - freighter-ganking
updatedAt: "2026-12-14"
calculatorPresetLink: "/calculator?target=charon-max&sec=0.5&state=pulled"
---

# Machariel Bumping Mechanics & Gank Fleet Execution Timeline

Once your upstream scout flags a multi-billion ISK freighter heading into a `0.5` ambush system, your gank fleet still needs time to finish criminal timers, pull CONCORD, and get into position. Holding that target on grid is the job of the **Bumper**, followed by second-accurate **Fleet Execution**.

---

## 1. Collision Physics: Why Bumping Triggers Zero CONCORD

High-sec bumping exploits pure rigid-body momentum:

- **Zero aggression = Zero Crimewatch flag:** You never lock, shoot, or apply EWAR—simply colliding at high velocity knocks the target off alignment so it cannot simultaneously point at its warp destination and reach 75% max speed.
- **CCP Policy:** Standard tactical bumping in support of a gank or ransom is completely legal sandbox physics; neither CONCORD nor gate guns intervene.

### Why the Machariel Rules Bumping
Collision knockback scales with **Mass × Velocity**:
- The **Machariel** combines massive battleship hull mass (~`100,000,000 kg`) with Angel Cartel speed and cruiser-like agility.
- **Core 500MN Bumper Fit:**
  - Mid slots: **`500MN Microwarpdrive`** (pushing impact speed to `2,000–3,000+ m/s`) + cap boosters/rechargers.
  - Low slots: **`Nanofiber Internal Structure II`** + **`Inertial Stabilizers`** / **`Overdrive Injectors`** for tight turn-around loops.
  - Rigs: Auxiliary Thrusters / Polycarbon Engine Housings.
- **Budget Alternatives:** For mining barges, Orcas, or DSTs, fast cruisers like the **Stabber** or **Phantasm** work at a fraction of the hull cost.

### Angling Technique
Never bump a freighter straight from behind along its align vector—you might accidentally accelerate it *into* warp! Approach at **45°–90° across the bow or broadside** with MWD burning, shut off MWD immediately after impact to pivot cleanly, pull `10–15 km` off for a fresh run-up, and repeat every 15–20 seconds.

---

## 2. The "3-Minute Forced Warp" Rule & Tackler Resets

Continuous bumping is capped by a strict timer rule:

> **If a ship attempting to warp is prevented from entering warp by bumping for `3 continuous minutes (180 seconds)`, the server forces it directly into warp regardless of alignment or speed—unless its warp attempt is interrupted by a Warp Disruptor or Scrambler.**

### Two Modern Counter-Workflows
1. **Beat the 180-Second Clock:** The bumper calls the start of the timer in comms the instant the freighter initiates warp, and the fleet executes inside three minutes.
2. **Sacrificial Tackler Reset:** If the fleet still needs another minute, a cheap `< 1M ISK` frigate lands at ~`2m 40s` and cycles a **Warp Disruptor** for one second, breaking warp initiation and **resetting the 3-minute clock to zero**.
   - **Critical Warning:** That sacrificial tackler pulls **CONCORD directly onto the kill grid!** You **must** pull that squad off to another grid before committing the main gank fleet—otherwise your fleet faces a brutal `~6-second` on-grid CONCORD wipe!
   - **Re-pulling in a heavily pulled system:** If the system already holds many idle squads (for example 20 from earlier ganks) and one of them now sits on your kill grid, getting that one squad off grid is awkward. Pull once on the **farthest** grid in the system, then a second time on a **closer** grid, and confirm the kill grid is clear before calling the fleet in.

---

## 3. Textbook `0.5` Gank Execution Timeline

> **Pulled capacity comes first:** Every criminal gets its own CONCORD squad, and those squads stay in system until downtime (see Guide 01, *CONCORD Mechanics*). One puller only gives the system **one** pulled squad, so the **whole fleet must pull together**: as many simultaneous criminals as gank pilots, on grids away from the target. Skip this only if zKillboard shows the system has already absorbed a gank at least as large as your fleet since the last downtime. Pullers pick up a 15-minute criminal timer, so build this capacity before the op, not at T - 60s.

| Timestamp | Role | Exact Action | Fatal Mistake to Avoid |
| :--- | :--- | :--- | :--- |
| **T - 120s** | Scout + Bumper | Upstream dual-scan confirms value & EHP; Machariel intercepts on gate and starts the 180s clock | Bumping from straight behind (pushing the target into warp) |
| **T - 60s** | CONCORD Puller | Clears the kill grid: fires illegally on a **different grid** (asteroid belt / safe spot) to drag off any squad sitting on it. Fleet-sized pulled capacity must already be in place | Assuming one puller covers the whole fleet; forgetting to re-pull after a sacrificial tackler reset |
| **T - 25s** | Main Gank Fleet | All DPS hulls (**Catalyst / Talos / Hound**) warp directly to the bumper or a live `0 km` warp-in bookmark | Warping to the gate at `0 km` when the freighter was bumped `18 km` off—blasters lose 30%+ DPS outside optimal! |
| **T - 5s** | FC + Fleet | Overheat all weapons, lock target, flip Safety Red, hold fire for FC countdown | **Jumping the gun:** Firing 2 seconds early starts CONCORD's clock prematurely and costs the fleet 1–2 volleys |
| **T = 0s** | Synchronized Volley | All guns fire simultaneously; designated tackler applies scram if target nears forced warp | Ignoring **Gate Gun attrition** on fragile polarized hulls—always check the Gate Gank toggle in the calculator! |
| **T + 15–24s** | Looter + Fleet | Target pops before CONCORD lands; neutral looter warps in cleanly while gankers accept CONCORD loss | Trying to scoop loot on a red-flash ganker |

---

## 4. Four Classic Operational Failures

1. **Warping to Gate Instead of Bumper:** Short-range Void blasters burn out crawling 15 km across grid. Always warp to the bumper or a fresh on-target bookmark.
2. **Forgetting the Post-Tackler Re-Pull:** Resetting the 3-minute timer summons CONCORD right next to the freighter—re-pull before calling the fleet in. In a heavily pulled system, pull at the farthest grid first, then at a closer grid.
3. **Forgotten Overheat or Yellow Safety:** Tight freighter math leaves zero slack; three pilots forgetting overheat turns a kill into a 5%-hull escape.
4. **Unaccounted Gate Guns:** On gate ganks, sentry guns shred polarized bombers and destroyers every few seconds. Verify safety margins in the [Gank Calculator](#/calculator?target=charon-max&sec=0.5&state=pulled) with Gate Gank enabled.

---

## References

- **James 315:** *MinerBumping.com* foundational bumping doctrine
- **Jason Kusion:** High-sec multi-box freighter bumping & execution workflows
- **Aiko Danuja / Safety.:** [james315.space](https://www.james315.space/)
- **CCP Games Patch Notes:** *September 2019 Release* (3-minute forced warp mechanic)
