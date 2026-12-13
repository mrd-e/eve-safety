---
slug: multiboxing-and-synchronized-firing
section: ganking
lang: en
order: 12
title: "High-Sec Multibox Ganking Manual: EULA-Safe 10–20 Account Cycling, UI Cloning & Looting SOP"
summary: "A practical guide to EULA-compliant 10–20 account high-sec suicide ganking: CCP input broadcasting boundaries, potato-mode tuning, EVE-O Preview cycle groups, programmable extension keypads & 1-to-1 left-click remapping, single-pass pre-arm firing, CONCORD stagger margins, and clean Fleet Hangar / pre-aligned freighter looting."
difficulty: advanced
tags:
  - multiboxing
  - synchronized-firing
  - eve-o-preview
  - catalyst
  - tornado
  - fleet-execution
updatedAt: "2026-12-14"
calculatorPresetLink: "/calculator?target=charon-max&sec=0.5&state=pulled"
---

# High-Sec Multibox Ganking Manual: EULA-Safe 10–20 Account Cycling, UI Cloning & Looting SOP

Breaking a tanked freighter, jump freighter, or blinged Marauder in high-sec typically takes **15–25 Catalysts** or **8–12 Talos**, while deleting tanked haulers on trade gates often requires multiple **Tornadoes** firing together. Running your own 10–20 account gank fleet removes pickup-fleet leaks, early shooters, and missed overheats—provided you execute it cleanly inside CCP's rules.

This manual breaks down a **100% EULA-compliant 10–20 account rapid-cycling workflow** tailored for high-sec ganking—covering hardware tuning, pixel-identical UI cloning, single-pass synchronized firing, CONCORD stagger math, and clean high-sec loot extraction.

---

## 1. CCP EULA Red Lines: Legal Multiboxing vs. Permanent Bans

Before binding a single key, lock in CCP's two non-negotiable rules—breaking either gets **every linked account permanently banned**:

1. **Every Simultaneously Logged-In Account Must Be Omega:** You may run as many concurrent Omega clients as your PC and wallet can handle, but concurrent Alpha clients (or mixing Omega + Alpha clients at the same time) are strictly forbidden.
2. **Zero Input Broadcasting / Input Multiplexing (CCP Input Broadcasting Policy):**
   - Core rule: **"1 Physical Keypress/Click = 1 Action on 1 Active Client."**
   - **Strictly Banned:** Input broadcasters (ISBoxer broadcasting, hardware key splitters, "sync tools"), multi-step keyboard/mouse macros chaining "switch + lock + fire," and automated scripts.
   - **Double Detection Risk:** CCP server telemetry flags identical-tick inputs reliably, and legitimate multiboxers actively report suspected broadcasters (e.g., 20 ships opening fire in lockstep inside 2–3 seconds).

### 100% EULA-Compliant Toolkit

| Tool / Mechanism | What It Does | Why It Is Allowed |
| :--- | :--- | :--- |
| **EVE-O Preview (EveOPlus)** | Displays live DWM thumbnails and cycles Windows foreground focus on a single hotkey | **Legal:** Pure OS window focus switching; zero client injection, zero input broadcasting |
| **EVE Settings Manager** | Copies `%LOCALAPPDATA%\CCP\EVE` profile files offline between accounts | **Legal:** Automates manual file copying while clients are closed |
| **Programmable Extension Keypad / 1-to-1 Remap** | Maps individual keys on an external keypad, QMK/VIA board, or peripheral driver to client cycling or Left Mouse Click | **Legal:** Strictly 1 physical keypress = 1 action on the single active window; no repeaters, sequences, or coordinate macros |
| **Native EVE Fleet Commands** | Fleet / Squad Warp, Fleet Regroup, Target Broadcast | **Legal:** Built-in EVE fleet mechanics |

---

## 2. Three High-Sec Constraints Every Multibox Ganker Must Account For

### 1. The CONCORD Stagger Tax
In high-sec, **the CONCORD response timer starts on the exact server tick Account #1 fires illegally.**
Consider 20 Catalysts ganking a freighter in `0.6` Pulled (or `0.5` Unpulled, `~19s` effective DPS window):
- Cycling 20 accounts in `~6 seconds` means Account #1 shoots for `~19s`, while Account #20 fires `6s` later and only gets `~13s` of firing time.
- Across all 20 hulls, the fleet loses an average of **~3 seconds (~15% total DPS)**—equivalent to leaving **2–3 fitted Catalysts** in station.

> **Calculator Margin Rule:** Whenever planning a 10–20 account solo multibox drop in the [Gank Calculator](#/calculator?target=charon-max&sec=0.5&state=pulled), add roughly **`+15%` extra hulls (2–3 extra ships)** above the theoretical simultaneous-pilot minimum to absorb manual cycling stagger.

### 2. Trade-Hub Grid Clutter (Overview Pollution)
Gates like Uedama, Sivala, Perimeter, and Jita 4-4 are packed with neutral haulers, wrecks, CONCORD NPCs, anti-gankers, and your own bumping Machariel. Clicking distance-sorted Overview Row 1 will make half your Catalysts shoot random industrials or your own bumper.
- **Fix:** Use **Fleet Broadcast History Row 1 (filtered to Target Broadcasts only)** as your universal click target, backed up by a **Dedicated Gank Overview Tab** filtering out fleet, corp, NPCs, and wrecks.

### 3. Blaster Range Decay on Drifting Targets
Void S Catalysts have a short optimal (`~1.5–2.2 km`). If a bumped freighter drifts past `3–4 km` from your landing spot, blaster DPS collapses fast.
- **Fix:** Always warp directly to your **bumper or a live `0 km` warp-in bookmark**, and have the bumper keep the target pinned or knocked straight into your landing cluster.

---

## 3. Hardware Baseline & "Potato Mode" Optimization

Cycling 20 clients in `~6 seconds` breaks down if Windows stutters for even `150 ms` per switch. Pair adequate hardware with stripped-down alt settings:

### Hardware Sweet Spot
- **RAM:** Budget **`1.0–1.5 GB` per active client** on busy grids. `32 GB` runs tight at 15–20 clients and risks page-file hitching; **`64 GB` RAM** is the comfortable baseline for 20+ clients.
- **CPU:** Prioritize high core count + strong single-thread speed (Ryzen 9 / Core i9 or multi-core workstation/server CPUs), aiming for no more than **2–3 active clients per physical core**.
- **GPU / VRAM:** In Potato Mode, `8–12 GB` VRAM handles 20 clients without spilling textures into system RAM.

### Launcher Profile Split & "Potato Mode"
Split your EVE Launcher profiles into **`Main-Scout`** (normal visuals for scout/bumper) and **`Gank-Alt`** (stripped-down visuals for all DPS alts). Always edit/clone profiles while **all clients are closed**:

- **Display Mode:** Identical **`Fixed Window`** resolution across all gankers (never Fullscreen).
- **Graphics:** **DirectX 11**; set Shader Quality, Texture Quality, Character Texture, and LOD to **Low**; disable Post-Processing, Anti-Aliasing, Shadows, and Volumetrics.
- **Disable Audio Completely:** Disable audio on every DPS alt—20 positional audio threads burn serious CPU.
- **Disable 3D Viewport (`Ctrl + Shift + F9`):** On crowded gates, hit **`Ctrl + Shift + F9`** on DPS alts to turn off 3D space rendering (black screen while Overview, Broadcast History, Targets, and Modules stay 100% live), dropping GPU load near zero.
- **Background FPS Cap:** Cap background FPS to `15–20 FPS` in your GPU driver panel.

---

## 4. Core Software Stack & Pixel-Perfect Setup

### Step 1: Configure EVE-O Preview (EveOPlus v6.0.0.2+)

1. **Download the Right Fork:** Get **`v6.0.0.2` or newer** from [EveOPlus/eve-o-preview Releases](https://github.com/EveOPlus/eve-o-preview/releases) (older legacy builds lack `CycleGroups`).
2. **Generate Config:** Launch EVE-O Preview, toggle any option, and **completely exit** so `EVE-O Preview.json` is written cleanly.
3. **Three JSON Gotchas:**
   - **Always close EVE-O Preview before editing the JSON**, or it overwrites your edits on exit.
   - **Use pure ASCII/English input** when editing so full-width punctuation never breaks JSON syntax.
   - **Never hand-type character names:** Log in all 20 gankers, toggle each one in **Active Clients** so EVE-O writes exact `"EVE - CharacterName"` strings into the config, exit, and copy-paste them into your cycle group.
4. **Critical Setting — `"MinimizeInactiveClients": false`:**
   - Keep this **`false`**. Minimizing/restoring Windows DWM frames on every `F1` press slows cycling by 2–3×. Stack all 20 Fixed-Window clients directly on top of each other instead.

#### Sample `EVE-O Preview.json`

```json
{
  "MinimizeInactiveClients": false,
  "CycleGroup1ForwardHotkeys": [
    "F14"
  ],
  "CycleGroup1ClientsOrder": {
    "EVE - Ganker01": 1,
    "EVE - Ganker02": 2,
    "EVE - Ganker03": 3,
    "EVE - Ganker10": 10,
    "EVE - Ganker20": 20
  },
  "CycleGroup2ForwardHotkeys": [
    "F4"
  ],
  "CycleGroup2ClientsOrder": {
    "EVE - TeamB01": 1,
    "EVE - TeamB02": 2
  }
}
```

> **Role Isolation & `CycleGroup2`:** **Never** put your Scout, Machariel Bumper, or Looter into `CycleGroup1`. The snippet above binds client cycling to `F14` for use with a programmable extension keypad (keeping your default in-game `F1` weapon key untouched); if using only a main keyboard, bind it to `F1` and adjust in-game hotkeys per Step 3B. In high-sec ganking, `CycleGroup2` (`F4`/`F15`) is for: (1) **15-minute Criminal Timer Team A/B rotation** (e.g., two Tornado gate squads rotating with zero downtime), or (2) **isolating upstream gate scouts/support** so you patrol scans on Group 2 while firing purely on Group 1.

### Step 2: Clone Pixel-Identical UI with EVE Settings Manager

Synchronized manual firing works because **your cursor stays frozen on one exact screen coordinate while 20 identical UIs flash underneath it**:

1. Log in **Ganker #1** only. Perfect its window size, UI scaling (`90%–100%`), Broadcast History, Overview, Selected Item window, Module HUD, Safety Red behavior, and hotkeys, then log out.
2. Back up `%LOCALAPPDATA%\CCP\EVE`.
3. With **all EVE clients closed**, run [EVE Settings Manager](https://github.com/mintnick/eve-settings-manager/releases) to clone Ganker #1's character and account profiles (`core_char` / `core_user`) to the other 19 DPS accounts.

### Step 3: Key Mapping (Programmable Extension Keypad Recommended) & Target Strips

Rapidly clicking a physical mouse 20 times in 6 seconds easily drifts the cursor off Row 1. Grouping **Cycle Client**, **Activate Weapons**, and **Left Click** onto three adjacent physical keys lets you park your cursor on Broadcast History Row 1 and **take your hand completely off the mouse**:

#### Option A (Recommended): Programmable Extension Keypad — Zero Changes to In-Game Hotkeys
If you use a **programmable mini keypad / extension keypad** (such as a 3–6 key QMK/VIA keypad or programmable numpad), you **do not need to touch your EVE in-game keybinds at all** (weapons stay on default `F1`, overheat stays on `Shift + F1`):
- Bind EVE-O Preview's `CycleGroup1ForwardHotkeys` to an unused function key such as **`F14`**.
- Program 3 adjacent keys on your keypad strictly **1-to-1** (e.g., in VIA):
  - **Key 1** → **`F14`** (Cycle Next Client)
  - **Key 2** → **`F1`** (Grouped Weapons; hold `Shift + Key 2` or add Key 4 for overheat)
  - **Key 3** → **`MS_BTN1` (Left Mouse Click)**
- **Why It's Better:** Keeps your standard EVE keybind muscle memory untouched, runs purely in hardware firmware with zero background software, and lets three fingers roll cleanly with zero mouse drift.

#### Option B (Main Keyboard Only): `F1 / F2 / F3` Remapping
If you do not have an external keypad, configure Ganker #1 before cloning via EVE Settings Manager:
- **In-Game Hotkeys:** Unbind `F1` and `F3`; **Group All Weapons onto High Slot 2 (`F2`)** with overheat on `Shift + F2`; turn **Auto-Reload OFF**; set EVE-O Preview cycle hotkey to `F1` (or `Tab` / a 1-to-1 mouse side button).
- **1-to-1 Left Click Key:** Remap `F3` to Left Mouse Click strictly 1-to-1 via **QMK/VIA (`MS_BTN1`)** or official peripheral drivers (**Razer Synapse / Corsair iCUE / Logitech G HUB** — never enable turbo/repeat or multi-step macros).
- **No-Remap Fallback:** Press **`Shift + Alt + NumLock`** on Windows to enable built-in Mouse Keys, tap `Numpad /` once, and use **`Numpad 5`** as Left Click *(Microsoft's own utility for remapping Mouse Keys to `F3` only supports select Microsoft peripherals—most players are far better off with a standard remappable keyboard or extension keypad)*.
- **Compliance Warning:** **Do not use AutoHotkey (AHK)** or third-party scripting tools even for a 1-to-1 click remap—CCP Team Security flags AHK processes aggressively.

#### Fixed-Coordinate Target Strips (Required for Both Options)
Ensure all DPS alts have **Grouped Weapons** and **Auto-Reload OFF**, and pin these windows at pixel-identical screen coordinates:
1. **Fleet Broadcast History (Primary — Immune to Gate Clutter):** Filter to **Target Broadcasts only**, newest at top. Row 1 is always your scout/bumper's called target.
2. **Dedicated Gank Overview Tab (Backup):** Exclude fleet, corp, NPCs, wrecks, gates, and stations; show only target hull classes (Freighters, Jump Freighters, Industrials, Exhumers, Marauders).

---

## 5. Core Execution: Single-Pass Pre-Arm Direct Strike

High-sec 10–20 account firing boils down to one clean loop—**Single-Pass Pre-Arm Direct Strike** (using `[Cycle]`, `[Guns]`, and `[Click]` for either your 3-key extension keypad or main-keyboard `F1 / F2 / F3`):

1. **During Fleet Warp (Pre-Overheat + Pre-Arm):**
   - Confirm **Safety Red**, grouped guns, and Auto-Reload OFF on all gankers; Scout/Bumper sends **Broadcast Target**.
   - FC initiates Squad/Fleet Warp on the DPS Squad to the bumper or live `0 km` bookmark.
   - Inside the warp tunnel, roll **`[Cycle] → [Overheat]`** × 20 to pre-overheat all weapons *(primed overheat stays active through warp; only jumping a stargate or docking clears it)*, then roll **`[Cycle] → [Guns]`** × 20 right before landing to pre-arm your weapons.
   - Park your cursor on **Broadcast History Row 1** (or Gank Overview Row 1) and **take your hand off the mouse**.
2. **On Landing (~6 Seconds for All 20 Accounts to Fire):**
   - The instant ships drop out of warp and velocity/grid updates, spam **`[Cycle] → [Click]`** × 20!
   - With weapons pre-armed, every click locks Row 1 and auto-fires immediately once lock completes.
   - **Tackle Slot #1:** Place a **Warp Scrambler Catalyst** at slot `#1` of `CycleGroup1ClientsOrder` so tackle lands on the first tap while #2–#20 pour in Void S DPS.
3. **Switching to a Second Target (~10 Seconds):**
   - If a second barge or pod remains on grid after Target #1 pops, continuously roll three fingers—**`[Cycle] → [Guns] → [Click]`** × 20—to burn down the next target.

---

## 6. End-to-End 10–20 Account High-Sec Gank SOP

1. **Pre-Op Staging:**
   - **Fleet Layout:** Put all 10–20+ DPS alts into **Squad 1 (Main DPS Squad)**; place your Scout, Bumper, CONCORD Puller, and Looting alts in **Squad 2 (Support)** with **`Exempt from Fleet Warp`** enabled on every support character so Fleet Warp never drags your bumper or haulers off position.
   - **Pre-Flight Check:** Safety Red, grouped weapons, Auto-Reload OFF, correct ammo loaded (Void S / Domination EMP L / Rage Torpedoes), and 2–3 pre-fitted replacement hulls stocked in staging hangar.
   - **CONCORD Pull:** Pull CONCORD off-grid with a disposable Corvette outside `CycleGroup1`.
2. **Drop & Fire:**
   - Scout/Bumper triggers **Broadcast Target**; FC warps Squad 1 to bumper `0 km` (or live bookmark).
   - Pre-overheat (`[Cycle] → [Overheat]`) and pre-arm (`[Cycle] → [Guns]`) before landing; on landing execute **`[Cycle] → [Click]` × 20** to open fire across all 20 accounts in ~6 seconds.
3. **Clean Loot Extraction (Keep Expensive Haulers Flag-Free):**
   - **Standard drops:** park a neutral **Deep Space Transport (DST)** on Green Safety with its Fleet Hangar open to the fleet. A **Shuttle / Corvette** looting alt opens the wreck and **drags the loot straight into the DST's Fleet Hangar** (don't press `Loot All`). Only the alt goes Suspect; the DST leaves unflagged.
   - **Oversized drops:** prefer repeated DST runs. If it must come out in one go, have a freighter **align before looting**, then legally double-web the now-Suspect freighter into warp with your own webbing alt.
   - Full rules, capacity figures, and ninja-looter handling: [Gank Loot Extraction](#/guides/ganking/looting-and-anti-ninja-ops).
4. **15-Minute Cycle Reset:**
   - Gankers accept CONCORD loss, fleet-warp pods back to staging, board pre-fitted hulls, wait out the 15-minute Criminal Timer, and prep the next CONCORD pull.

---

## 7. Scaling Path & Common Execution Pitfalls

Start at **3–5 accounts** (Tornadoes / small Catalyst ganks) → graduate to **10 accounts** (Exhumers / DSTs) → scale to **15–20+ accounts** (Freighters / Jump Freighters / Marauders). Practice dry-fire rolls (`[Cycle] → [Guns]`, `[Cycle] → [Click]`) on **Green Safety** against a friendly ship or asteroid until 20 cycles feel automatic in ~6 seconds.

### Frequent Pitfalls & Fixes

1. **Sluggish Switching (12+ Seconds for 20 Accounts):** Check that `"MinimizeInactiveClients": false` is set in `EVE-O Preview.json`, alt audio is disabled, Potato Mode is active, and use `Ctrl + Shift + F9` on DPS alts if needed.
2. **Fleet Warp Drags Your Bumper or Haulers Off-Grid:** Keep all DPS hulls in Squad 1 and enable **`Exempt from Fleet Warp`** on every Scout, Bumper, Puller, and Looting character.
3. **Accidentally Cycling Onto Your Bumper or Looter:** Remove all non-DPS characters from `CycleGroup1ClientsOrder`.
4. **Half Your Fleet Shot Random Neutrals on a Trade Gate:** Never rely on distance-sorted Overview Row 1 on crowded gates—click exclusively on **Broadcast History Row 1** (Target broadcasts only).
5. **Target Escapes at 10% Hull Despite Meeting Calculator Minimums:** You forgot to pad for the **~15% CONCORD Stagger Tax** from a ~6s cycle, missed pre-overheat on several accounts, or landed beyond Void S optimal (`2 km`). Budget **`+15%` extra hulls** in the [Gank Calculator](#/calculator?target=charon-max&sec=0.5&state=pulled) before committing!

---

## References & Credits

- **WinterCo Community Reference:** [10到20开同步开火的具体设置和操作方式](https://forums.winterco.org/t/10-20/24315) (EVE-O Preview cycle groups and single-pass pre-arm workflow)
- **EveOPlus / EVE-O Preview:** [GitHub Releases](https://github.com/EveOPlus/eve-o-preview/releases) (`v6.0.0.2+` client cycling utility)
- **EVE Settings Manager (`mintnick`):** [GitHub Releases](https://github.com/mintnick/eve-settings-manager/releases) (bulk profile cloning for pixel-identical UI layouts)
- **CCP Games Official Policy Archive:** [Input Broadcasting & Input Multiplexing Policy](https://forums-archive.eveonline.com/topic/387571)
- **EVE University Wiki:** [Suicide Ganking](https://wiki.eveuniversity.org/Suicide_ganking)
