---
slug: looting-and-anti-ninja-ops
section: ganking
lang: en
order: 5
title: "Gank Loot Extraction: Fleet Hangar Transfers, Freighter Scoops & Beating Ninja Looters"
summary: "Popping the target is only half the job. Covers wreck ownership, the ~50% drop rule and Suspect timers. Includes the standard 'throwaway alt → DST Fleet Hangar' method that keeps your expensive hauler flag-free, oversized freighter scoops, Blockade Runner pickups, and how to win the wreck against third-party ninja looters."
difficulty: intermediate
tags:
  - looting
  - fleet-hangar
  - suspect-timer
  - dst
  - ninja-looters
updatedAt: "2026-12-14"
---

# Gank Loot Extraction: Fleet Hangar Transfers, Freighter Scoops & Beating Ninja Looters

Every seasoned ganker knows it: **popping a freighter earns a killmail. Docking the loot earns the ISK.**

The moment a target explodes, third-party **ninja looters** tend to show up on the wreck. They spend nothing on Catalysts and lose no security status. Meanwhile, if your own hauler scoops the wreck directly, it lights up with a 15-minute Suspect flag that anyone in space can legally shoot.

The core idea of this guide fits in one line: **a worthless alt does the stealing; the expensive hauler only does the carrying.** Rules first, then the playbook.

---

## 1. Four Rules to Know Before You Loot

### 1. Only about half the cargo drops
When a ship dies, **each item stack in its cargo and fitting rolls independently, and roughly 50% drops into the wreck**. The rest is destroyed. Value a gank by the items marked **Dropped** on the killmail, not by the target's full cargo value.

### 2. The yellow wreck belongs to the victim
The wreck of a ganked ship still belongs to **the victim**. It shows as yellow to your fleet and to every bystander. Wrecks persist for about **2 hours**, so the real pressure isn't despawn. It's someone else getting there first.

### 3. Taking from a yellow wreck = 15-minute Suspect flag
- CONCORD and gate/station sentry guns ignore Suspects.
- **Any player may legally shoot, web, or point a Suspect.** The flag is universe-wide, so jumping to another system doesn't make you safe.
- A Suspect flag **does not stop you from warping, jumping, or docking**. Docking and jumping are blocked by a *weapons* timer, which you only get from shooting.

### 4. Gank ships cannot loot
Every ship that fired carries a **Criminal** flag and is being handled by CONCORD. Looting must be done by a separate character that **took no part in the aggression**.

### Use Safety settings to prevent mistakes
- **Haulers (DST / freighter) stay on Green Safety.** The client refuses any action that would flag you Suspect, so a misclick into the wreck can't happen.
- **The looting alt runs Yellow Safety.** Suspect actions are allowed, but anything that would bring CONCORD is still blocked.

---

## 2. Standard Method: Throwaway Alt → DST Fleet Hangar

This is the extraction method recommended in our [multiboxing handbook](#/guides/ganking/multiboxing-and-synchronized-firing). It covers the vast majority of small and medium drops.

**How it works:** the Suspect flag lands only on **the character who actually removes items from the wreck**. Your looting alt opens the wreck and drags items straight into the **Fleet Hangar of a Deep Space Transport (DST)** parked next to it. The DST never touches the wreck, so it stays flag-free the whole time, and anyone who wants to shoot it has to eat CONCORD.

### Roles & Hulls

| Role | Hull | Safety | Notes |
| :--- | :--- | :--- | :--- |
| Looting alt ("thief") | **Shuttle** or **Corvette** (rookie ship) | Yellow | The only ship that goes Suspect. Losing it costs nothing. Its own cargo size doesn't matter because loot goes straight into the DST |
| DST ("carrier") | **Bustard / Impel / Mastodon / Occator** | Green | Use **Configure Ship** to open the **Fleet Hangar to fleet members**. Never touches the wreck |

**DST notes** (figures from EVE University Wiki):
- **Fleet Hangar capacity:** `50,000 m³` base, `62,500 m³` at Transport Ships V. Cargo expanders and cargohold rigs **do not** increase the Fleet Hangar.
- **Innate `+2` warp core strength:** a single disruptor or non-faction scrambler can't hold it. Bubbles, multiple points, and interdictors still can.
- **+100% overheat benefit** for AB/MWD, local repair, and resistance modules. Fit buffer plus hardeners and overheat on landing.

### Step by Step

1. **Fleet setup:** put the DST and the looting alt in the support squad with **`Exempt from Fleet Warp`** enabled, so the FC's warp of the DPS squad doesn't drag them along.
2. **Early warp-in:** when the target drops to **about 25–30% structure**, warp both ships to the bumper at `0 km` (or a pre-made point-blank bookmark) so they land as the wreck spawns. Have a wrecks-only Overview tab ready.
3. **Get in range:** both ships must be within the **`2,500 m` interaction range** of the wreck, and the DST must also stay within `2,500 m` of the looter. On landing, the DST aligns to an in-system station.
4. **Drag, don't Loot All:** the looter opens the wreck and **does not press `Loot All`**, which would dump items into the alt's own cargo. Instead, select everything and drag it into the DST's Fleet Hangar window.
5. **Extract:** once the loot is in the Fleet Hangar, the DST warps out and docks. With no flag, it can then haul the loot to Jita normally. The looting alt can stay behind; losing it doesn't matter.

> **Note:** a destroyed DST also drops ~50% of its Fleet Hangar contents. Being unflagged only means an attacker has to eat CONCORD; it isn't immunity, so fit the DST as if it will be shot at.

---

## 3. Oversized Drops: Multiple DST Runs, or a Self-Looting Freighter

When the drop exceeds one DST Fleet Hangar (above `62,500 m³`, for example a freighter full of minerals or large assembled hulls), you have two options.

### Option A: Multiple DST runs (preferred)
Wrecks last about 2 hours. With no ninja pressure on grid, leave the looting alt on the wreck (it's already Suspect, so refreshing the timer costs nothing) and cycle one or two DSTs back and forth. The expensive haulers still never get flagged.

### Option B: Freighter self-loot + legal web warp
When the grid is contested and the loot must come out in one go, land a **freighter** (for example a max-bulkhead **Charon / Obelisk**) and loot directly. The freighter will go Suspect, so minimize its time on the wreck:
1. **Align first, loot second:** on landing, align to an in-system station or safe spot *before* opening the wreck.
2. **Legal web warp:** a Suspect freighter can be legally engaged by anyone, **including your own webbing alt**. Double-web it and it enters warp almost instantly, with no CONCORD response to the webber.
3. **Dock and wait it out:** warp straight into an in-system station and wait out the 15-minute Suspect timer. **Never gate-travel while flagged.**

> **Rules boundary on ECM escorts:** if a third party attacks your Suspect freighter, a **Limited Engagement** forms between them. If another of your alts then jams, webs, or shoots that attacker, that's **interfering in someone else's engagement in high-sec, which is a Criminal act**. CONCORD will kill the escort and you take a security-status hit. An ECM frigate (e.g., a Griffin) is therefore a **one-shot sacrificial ship**. Budget it into your gank cost and sec-status plan; it is not a free bodyguard.

---

## 4. Where Blockade Runners Fit: Small, Shiny, No DST Available

**Blockade Runners**, the **Crane / Prorator / Prowler / Viator**, align fast, fit covert ops cloaks, and are immune to cargo scanners. But they **only carry a few thousand m³, are fragile, and go Suspect themselves** when they loot.

Use one only when the drop is small and high-value (deadspace modules, implants, skill injectors, blueprints) and no DST is available. Grab, cloak-warp, dock in system, and wait out the timer.

### Quick Reference

| Drop | Method | Who goes Suspect |
| :--- | :--- | :--- |
| Standard drop `≤ 62,500 m³` | Throwaway alt → DST Fleet Hangar | Looting alt only |
| Larger than one DST, uncontested grid | Looting alt + repeated DST runs | Looting alt only |
| Oversized, must clear in one go | Freighter aligns, then self-loots + legal web warp | Freighter (dock and wait) |
| Small and shiny, no DST on hand | Blockade Runner self-loot → cloak-warp to dock | Blockade Runner |

---

## 5. Winning the Wreck Against Ninja Looters

1. **Be there first.** Warp in early as described in Section 2 and finish the drag the moment the wreck appears. A ninja's only edge is arriving first. If you're already on the wreck when the target pops, they have no window.
2. **Ninjas go Suspect too.** A third party who takes from your target's wreck also becomes a Suspect. Any of your alts **without a Criminal flag** (say a Tornado or a scram cruiser, but never a gank ship currently being handled by CONCORD) can legally kill them with no CONCORD response. Keep in mind:
   - Shooting them creates a Limited Engagement, so they may legally shoot back at that ship.
   - Their cargo **rolls the ~50% drop again**, so you only recover part of what they took.
   - Their wreck belongs to them, so taking from it is another theft. Use the same looting alt and drag into the DST; it's already Suspect anyway.
3. **Only flagged ships need to dock in system.** With the standard method the DST carries no flag and can haul normally. Only a self-looting freighter or Blockade Runner has to dock in system and wait out the 15 minutes.

---

## 6. Looter Alt Setup

- **Corporation:** keep the looting alt and DST in a **war-immune NPC corp** or a separate shell corp, never in a war-decced gank corp, so they can't be legally shot before they touch a wreck.
- **Bookmarks:** keep **insta-dock** and **insta-undock** bookmarks for every station in your hunting systems.
- **Multiboxing groups:** keep the looting alt and the DST out of the EVE-O Preview `CycleGroup1` you fire with, so you never cycle onto them mid-volley. See the [multiboxing handbook](#/guides/ganking/multiboxing-and-synchronized-firing).

---

## References

- **EVE University Wiki:** [Timers / Crimewatch (Suspect, Criminal, Limited Engagements, Safety)](https://wiki.eveuniversity.org/Crimewatch), [Deep Space Transports (Fleet Hangar capacity & role bonuses)](https://wiki.eveuniversity.org/Deep_Space_Transports), [Suicide Ganking](https://wiki.eveuniversity.org/Suicide_ganking)
- **CCP Games Help Center:** [CONCORD](https://support.eveonline.com/hc/en-us/articles/203208902-CONCORD)
- **Companion guide:** [High-Sec Multiboxing Handbook](#/guides/ganking/multiboxing-and-synchronized-firing) (multibox groups and where looters sit in the fleet)
