# Gank Calculator Specification (`强暴计算器`)

This specification defines the domain model, mathematical formulas, assumptions, and staged accuracy tiers for the **EVE Safety Gank Calculator**.

## 1. Core Problem Statement

Given:
- A **target ship** with 3 defense layers (Shield, Armor, Structure/Hull), each with raw HP and 4 damage-type resistances (`EM`, `Thermal`, `Kinetic`, `Explosive`),
- A **high-security solar system** (`0.5`–`1.0`) and **CONCORD state** (`Pulled`, `Unpulled`, or `On-Grid`),
- One or more **attacker ship profiles** (damage output, volley/cycle timing, weapon damage composition, flight delay, and hull/fit ISK cost),

calculate:
1. **Effective HP (EHP)** of the target against each attacker's specific damage profile (broken down by Shield, Armor, and Hull).
2. **Minimum number of DPS characters required** (`exact` decimal and `ceiling` integer count) to destroy the target before CONCORD neutralizes the gank fleet.
3. **Time-to-Kill (TTK)** vs. **CONCORD Window** safety margin.
4. **Economics:** Total fleet ISK cost, ISK per 1M EHP, and minimum target cargo/fit value needed to break even under EVE's 50% loot drop expectation.

---

## 2. Target Defense Model (3 Layers × 4 Damage Types)

Every EVE ship absorbs damage sequentially through three layers:

$$L \in \{\text{shield},\; \text{armor},\; \text{hull}\}$$

Each layer $L$ is parameterized by:
- Raw hitpoints $H_L \ge 0$
- Resistance vector $\mathbf{r}_L = (r_{L,\text{EM}},\; r_{L,\text{TH}},\; r_{L,\text{KI}},\; r_{L,\text{EX}})$, where $r_{L,k} \in [0, 1)$

> **SDE Conversion Note:** CCP SDE dogma attributes store **resonance** $\rho_{L,k} = 1 - r_{L,k}$ (for example, `0.67` resonance = `33%` resistance). All internal calculator interfaces store **resistance** $r_{L,k}$ as a decimal fraction in `[0, 1)` (displayed as percentages in UI), and the SDE importer converts via $r = 1 - \rho$.

### 2.1 Damage Profile & Effective Layer EHP

An attacker's normalized damage composition vector is:

$$\mathbf{p} = (p_{\text{EM}},\; p_{\text{TH}},\; p_{\text{KI}},\; p_{\text{EX}}), \qquad \sum_{k} p_k = 1, \quad p_k \ge 0$$

The **damage transmission factor** $\tau_L(\mathbf{p})$ is the fraction of raw incoming damage that penetrates layer $L$'s resistances:

$$\tau_L(\mathbf{p}) = \sum_{k \in \{\text{EM}, \text{TH}, \text{KI}, \text{EX}\}} p_k \cdot (1 - r_{L,k})$$

The **layer EHP** against damage profile $\mathbf{p}$ is:

$$\text{EHP}_L(\mathbf{p}) = \frac{H_L}{\tau_L(\mathbf{p})}$$

And the **total profile-specific EHP** is:

$$\text{EHP}_{\text{total}}(\mathbf{p}) = \text{EHP}_{\text{shield}}(\mathbf{p}) + \text{EHP}_{\text{armor}}(\mathbf{p}) + \text{EHP}_{\text{hull}}(\mathbf{p})$$

### 2.2 Reference Worked Example: Synthetic Coated Ark

Benchmark 1 uses the following synthetic profile for regression tests. Ark Max armor rounds to 159,011 HP from 55,200 base × 1.25 (Hull Upgrades V) × 1.5 (Jump Freighters V) × the full HG Amulet multiplier. Coatings change resistances only.
- **Shield:** $H_S = 15,000$, base Ark shield resistances `(0.0%, 20.0%, 47.5%, 62.5%)`
- **Armor:** $H_A = 201,000$, fitted resistances `(80.6%, 74.8%, 74.6%, 76.8%)`
- **Hull:** $H_H = 225,000$, uniform resistances `(33.0%, 33.0%, 33.0%, 33.0%)`

| Weapon / Ship Profile | Damage Split (EM / TH / KI / EX) | Shield EHP | Armor EHP | Hull EHP | **Total EHP** | Relative to Void |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **Catalyst / Talos (Void)** | 0 / 50 / 50 / 0 | 22,642 | 794,466 | 335,821 | **1,152,929** | 1.00× (Best) |
| **Catalyst / Talos (Antimatter)** | 0 / 41.7 / 58.3 / 0 | 23,453 | 793,943 | 335,821 | **1,153,217** | 1.00× |
| **Hound (Nova Torpedo)** | 0 / 0 / 0 / 100 | 40,000 | 866,379 | 335,821 | **1,242,200** | 1.08× |
| **Coercer / Oracle (Conflagration)** | 50 / 50 / 0 / 0 | 16,667 | 901,345 | 335,821 | **1,253,833** | 1.09× |
| **Purifier (Mjolnir Torpedo)** | 100 / 0 / 0 / 0 | 15,000 | 1,036,082 | 335,821 | **1,386,903** | 1.20× (Worst) |

This single table demonstrates why damage-type-aware calculation is essential: choosing EM (`Purifier`) over Kinetic/Thermal (`Talos`/`Catalyst`) against this fixture increases effective EHP by **~234,000 EHP (+20.3%)**.

### 2.3 Target Equipment Paste-In EHP & Resistance Calculator (`src/engine/fitter.ts`)

Because live gank targets frequently fly non-standard fits (especially blinged mission runners, miners, and industrial command ships), the calculator provides a **Ship Equipment Paste-In** mode: select a target hull from the dropdown and paste modules copied directly from EVE's **Ship Scanner** or an **EFT/Pyfa** fit block (in **English or Simplified Chinese**) to compute fitted Shield, Armor, and Hull HP plus all 12 resistances.

#### Supported Hull Dropdown Scope

| Group | Hulls Included | Special Mechanics Notes |
| :--- | :--- | :--- |
| **Industrial Command** | `Orca` (`逆戟鲸级`), `Porpoise` (`海豚级`) | Hull role/skill bonus to Shield HP (`Industrial Command Ships` +5%/lvl) |
| **T3 Cruisers** | `Tengu` (`金鹏级`), `Loki` (`洛基级`), `Proteus` (`海神级`), `Legion` (`圣卒级`) | Base HP/resists depend on selected **Defensive Subsystem** (default selectable in dropdown, or auto-detected if pasted in EFT format) |
| **Mining Barges & Exhumers** | `Covetor`, `Retriever`, `Procurer`, `Hulk`, `Mackinaw`, `Skiff` | Exhumers receive `+4%/lvl` Shield resistance hull bonus |
| **Marauders** | `Paladin`, `Kronos`, `Vargur`, `Golem` | High T2 base resists (`Marauders` skill + T2 hull profile); Bastion Module affects reps/EWAR immunity rather than static resists |
| **Faction Battleships (Grouped)** | Generic `Faction Battleship` archetype (representative baseline for Rattlesnake / Raven Navy / Machariel / Nightmare / Vindicator / Bhaalgorn / Barghest / Typhoon Fleet / Apocalypse Navy / Megathron Navy) | Grouped into one selectable hull baseline to avoid clutter since base EHP profiles are closely clustered; individual hull presets can still be added optionally |
| **Nestor (Dedicated)** | `Nestor` (`涅斯托级`) | Separate dropdown entry due to its distinct armor HP/resistance bonus profile compared to other faction battleships |
| **Haulers / Freighters (Optional)** | `Ark` / JFs, Standard Freighters, DSTs | Useful when pasting Bulkheads, Armor Coatings, Plates, or Shield Extenders on scanned haulers |

#### Bilingual Paste Normalization

- Accepts raw lines from **EVE Ship Scanner** (one module per line, optional trailing quantity `x2` / `×2`, optional comma-separated loaded charge) and **EFT / Pyfa** fit blocks (`[Hull, Fit Name]` header optional).
- Resolves module names against `src/data/sde-tank-modules.json` using normalized exact matching in both **English** and **Simplified Chinese** (case-insensitive, whitespace-trimmed).
- Transparently categorizes every pasted line in the UI:
  - **Applied tank module** (shows exact HP/resist contribution)
  - **Non-tank module (ignored for buffer EHP)** (e.g., propulsion, weapons, mining lasers, cap rechargers)
  - **Unrecognized line** (highlighted so the FC knows if a niche officer/abyssal module needs manual override)

#### Exact EVE Fitting Formulas

1. **Layer HP Calculation (No Stacking Penalty):**
   - Flat HP additions (Shield Extenders, Armor Plates) are added to base hull HP **before** percentage HP multipliers (skills, hull bonuses, rigs, Bulkheads, implants):
     $$H_{\text{shield}} = \left(H_{S,\text{base}} + \sum \Delta H_{\text{extender}}\right) \cdot m_{\text{shield\_mgmt}} \cdot m_{\text{hull\_bonus}} \cdot \prod m_{\text{rig/mod/implant}}$$
     $$H_{\text{armor}} = \left(H_{A,\text{base}} + \sum \Delta H_{\text{plate}}\right) \cdot m_{\text{hull\_upgrades}} \cdot m_{\text{hull\_bonus}} \cdot \prod m_{\text{rig/mod/implant}}$$
     $$H_{\text{hull}} = H_{H,\text{base}} \cdot m_{\text{mechanics}} \cdot \prod m_{\text{bulkhead/rig}}$$
   - Default target defensive skills assume **All V** (`Shield Management V` = `1.25×`, `Hull Upgrades V` = `1.25×`, `Mechanics V` = `1.25×`), configurable to `Level IV` (`1.20×`) or `Custom`.
   - Note: Module drawbacks (such as `Reinforced Bulkheads` cargo penalty or rig armor/shield drawbacks) do not change EHP except where a module explicitly modifies another layer's HP (e.g., `Power Diagnostic System` or `Shield Power Relay` / `Expanded Cargohold` hull penalty — included when present in SDE module attributes!).

2. **Resistance Calculation & EVE Stacking Penalty:**
   - For each layer $L$ and damage type $k \in \{\text{EM}, \text{TH}, \text{KI}, \text{EX}\}$, modifiers combine multiplicatively on **resonance** ($\rho = 1 - r$):
     $$\rho_{L,k}^{\text{final}} = \rho_{L,k}^{\text{base}} \cdot \rho_{L,k}^{\text{DCU}} \cdot \prod_{j=0}^{M-1} \left(1 - S(j) \cdot \left(1 - \rho_{L,k}^{(j)}\right)\right)$$
   - Where:
     - **Stacking-penalized group** (`j = 0, 1, ..., M-1`): All resistance hardeners, energized membranes, armor coatings, resistance amplifiers, and resistance rigs affecting `(layer L, damage type k)`, **sorted in descending order of resistance bonus** (`1 - rho`, strongest first) for each damage type independently.
     - **EVE Stacking Penalty Curve:**
       $$S(j) = \exp\!\left(-\left(\frac{j}{2.67}\right)^2\right)$$
       ($S(0) = 1.0000$, $S(1) = 0.8691$, $S(2) = 0.5706$, $S(3) = 0.2830$, $S(4) = 0.1060$, $S(5) = 0.0300$).
     - **Stacking-Exempt Modifier (`DCU`):** `Damage Control I/II` (and `Assault Damage Control` passive/active mode) is **exempt from stacking penalties** in EVE and multiplies cleanly outside $S(j)$.
     - **Hull Role/Skill Resistance Bonuses** (e.g., Exhumer `+4%/lvl` shield resists) also apply cleanly without sharing stacking penalty slots with fitted modules.

3. **Operational Toggles for Ship-Scanner Reality:**
   - **Active Hardeners State:** One-click toggle between `Active (ON)`, `Overheated`, and `Inactive (OFF / AFK / Capped Out)` so FCs can bound both worst-case (active/heated) and AFK target EHP.
   - **Assumed Rigs Selector:** Because EVE's **Ship Scanner does not reveal rigs**, the UI provides quick optional rig assumptions (e.g., `None`, `3× CDFE II`, `3× Trimark II`, `3× Transverse Bulkhead II`, or `Custom`) whenever no rigs were detected in the pasted text.

---

## 3. CONCORD Response Time Model

In high-security space, CONCORD response time depends on the system's **displayed security rating** (`0.5` through `1.0`, where true security $\ge 0.45$ rounds up to displayed `0.5`) and CONCORD's current spawn state in the system.

### 3.1 Built-In Timing Presets (Seconds)

Community benchmarks vary by ~1 second on Pulled timings depending on whether a ~1s server tick / lock-jitter margin is baked into the table. Rather than hiding this difference, the calculator ships explicit, selectable presets:

| Displayed Security | Unpulled (`未拉统合部`) | Pulled — Conservative (`保守，+5s`) | Pulled — Theoretical (`理论上限，+6s`) | On-Grid (`同网格已刷新`) |
| :---: | :---: | :---: | :---: | :---: |
| **0.5** | 19 s | 24 s | 25 s | 8 s |
| **0.6** | 14 s | 19 s | 20 s | 7 s |
| **0.7** | 10 s | 15 s | 16 s | 5 s |
| **0.8** | 7 s | 12 s | 13 s | 4 s |
| **0.9** | 6 s | 11 s | 12 s | 3 s |
| **1.0** | 6 s | 11 s | 12 s | 2 s |

> **Notes:**
> - **Default preset:** `Conservative` (`24 / 19 / 15 / 12 / 11` pulled; `19 / 14 / 10 / 7 / 6` unpulled), matching practical FC spreadsheets with built-in execution safety.
> - **Theoretical preset:** (`25 / 20 / 16 / 13 / 12` pulled) reproduces theoretical max-skill spreadsheets such as the mining-barge reference matrix in `docs/calibration-benchmarks.md`.
> - **On-Grid timings** are approximate operational warnings; ganking with CONCORD already on-grid is generally avoided unless using extreme alpha (e.g., Tornadoes).
> - **Custom override:** Users may enter any custom response window $T_{\text{base}} > 0$ and persist it in `localStorage`.

### 3.2 Effective Firing Window

The CONCORD timer begins on the **first criminal act** (first turret/launcher activation or hostile module cycle against the target). The usable firing window for attacker group $i$ is:

$$T_{\text{eff},i} = \max\!\left(0,\; T_{\text{base}} - t_{\text{safety}} - t_{\text{stagger},i}\right)$$

Where:
- $T_{\text{base}}$: CONCORD response time from the active preset/security/state.
- $t_{\text{safety}}$: Optional global FC safety buffer in seconds (default `0 s` in Conservative mode, configurable e.g. `1–2 s` for lag/server-tick insurance).
- $t_{\text{stagger},i}$: Optional per-group entry/lock stagger delay in seconds (default `0 s` for synchronized fleet lock).

---

## 4. Attacker Damage Output Models

Two selectable models are supported in Phase 1 so outputs can be cross-checked against both DPS-based spreadsheets and volley-based spreadsheets:

### 4.1 Model A — Continuous DPS (Fast Estimate)

$$D_i^{\text{cont}} = \text{DPS}_i \cdot \max\!\left(0,\; T_{\text{eff},i} - t_{\text{flight},i}\right) \cdot \alpha_i$$

- Simple, smooth, and directly comparable to Pyfa DPS figures and Image 2 style tables.
- Tends to slightly underestimate fast-volley ships in very short windows (`0.8`–`1.0`) because turrets deal their first volley immediately at $t = 0$.

### 4.2 Model B — Discrete Volley & Cycle Count (Recommended Default)

Weapons in EVE apply damage in discrete volleys on fixed cycle intervals $c_i$:

- Shot 1 fires at $t = 0$ and lands at $t = t_{\text{flight},i}$ (for turrets, $t_{\text{flight},i} = 0$; for torpedoes, $t_{\text{flight},i} = d_{\text{range}} / v_{\text{torp}}$, typically `1–4 s` at point-blank gank range).
- Shot $m$ lands at $t = (m - 1) \cdot c_i + t_{\text{flight},i}$.

The number of volleys landing within $T_{\text{eff},i}$ (ignoring reloads unless $N_{\text{shots},i}$ exceeds clip size $M_i$) is:

$$N_{\text{shots},i} = \begin{cases} 0 & \text{if } T_{\text{eff},i} < t_{\text{flight},i} \\ \left\lfloor \dfrac{T_{\text{eff},i} - t_{\text{flight},i}}{c_i} \right\rfloor + 1 & \text{otherwise} \end{cases}$$

If reload is modeled and $N_{\text{shots},i} > M_i$ (rare in high-sec except low-capacity launchers/artillery), subsequent shots incur reload time $t_{\text{reload},i}$ after every $M_i$ shots.

Total raw damage dealt by one ship of type $i$ before CONCORD neutralization:

$$D_i^{\text{disc}} = N_{\text{shots},i} \cdot V_i \cdot \alpha_i$$

Where:
- $V_i$: single-volley raw alpha damage (already accounting for hull bonuses, damage mods, rigs, skills, overheat, and implants).
- $c_i$: effective weapon cycle time in seconds (with ROF bonuses and overheat applied).
- $\alpha_i \in (0, 1]$: application efficiency factor (default `1.0` for large targets / optimal-range blasters; tunable for missile explosion radius/velocity or turret tracking penalties).

> **Why Discrete Volley Matters:** In a `6 s` (`0.9 Unpulled`) vs `7 s` (`0.8 Unpulled`) window, a ship with a `3.0 s` cycle time gets **3 volleys in both 6 s and 7 s** (`t = 0, 3, 6`), while a `12 s` window jumps to **5 volleys** (`t = 0, 3, 6, 9, 12`). Discrete modeling reproduces real high-sec FC spreadsheets exactly (see `docs/calibration-benchmarks.md`).

---

## 5. Standard Suicide Gank Ship Catalog

The calculator ships with baseline presets covering the 12 core suicide gank archetypes (plus extensible slots such as `Tornado` for high-sec alpha ganking):

| Preset ID | English Name (SDE) | 中文名 (SDE) | `typeId` | Weapon Platform | Default Gank Ammo | Damage Split (EM / TH / KI / EX) | Notes |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| `catalyst-t1` | Catalyst (T1) | 促进级 (T1) | 16240 | Small Hybrid Blasters (T1/Meta) | Antimatter Charge S | 0 / 41.7 / 58.3 / 0 | Lowest ISK/damage; Alpha-friendly |
| `catalyst-t2` | Catalyst (T2) | 促进级 (T2) | 16240 | Small Hybrid Blasters (T2) | Void S | 0 / 50.0 / 50.0 / 0 | High DPS destroyer staple |
| `coercer-t1` | Coercer (T1) | 强制者级 (T1) | 16236 | Small Pulse Lasers (T1/Meta) | Multifrequency S | 58.3 / 41.7 / 0 / 0 | Strong vs shield-EM holes |
| `coercer-t2` | Coercer (T2) | 强制者级 (T2) | 16236 | Small Pulse Lasers (T2) | Conflagration S | 50.0 / 50.0 / 0 / 0 | High EM/Therm DPS, zero ammo reload |
| `thrasher-t1` | Thrasher (T1) | 长尾鲛级 (T1) | 16242 | Small Autocannons / Artillery (T1/Meta) | Selectable (EMP / Phased Plasma / Fusion) | Selectable by ammo | Flexible damage type; artillery variant for alpha |
| `purifier-t2` | Purifier (T2) | 净化级 (T2) | 12038 | Torpedo Launchers (T2) | Mjolnir Rage Torpedo | 100 / 0 / 0 / 0 | Pure EM torpedo bomber; model flight time & application |
| `hound-t2` | Hound (T2) | 猎犬级 (T2) | 12034 | Torpedo Launchers (T2) | Nova Rage Torpedo | 0 / 0 / 0 / 100 | Pure Explosive torpedo bomber; strong vs armor explosive holes |
| `oracle-t2` | Oracle (T2) | 预言级 (T2) | 4302 | Mega Pulse Laser II | Conflagration L | 50 / 50 / 0 / 0 | ~18.8 km optimal allows direct gate or bookmark warp-ins when in range |
| `talos-t2` | Talos (T2) | 塔洛斯级 (T2) | 4308 | Large Neutron Blasters (T2) | Void L | 0 / 50.0 / 50.0 / 0 | Heavy DPS platform for Freighters/JFs/Orcas |
| `purifier-t2-pol` | Polarized Purifier (T2) | 极化净化级 (T2) | 12038 | Polarized Torpedo Launchers | Mjolnir Rage Torpedo | 100 / 0 / 0 / 0 | Max EM DPS; 0% ship resists; higher hull+fit cost |
| `hound-t2-pol` | Polarized Hound (T2) | 极化猎犬级 (T2) | 12034 | Polarized Torpedo Launchers | Nova Rage Torpedo | 0 / 0 / 0 / 100 | Max Explosive DPS; 0% ship resists; higher hull+fit cost |
| `talos-t2-pol` | Polarized Talos (T2) | 极化塔洛斯级 (T2) | 4308 | Polarized Neutron Blasters | Void L | 0 / 50.0 / 50.0 / 0 | Peak subcap blaster DPS; prime anti-JF/Freighter hull |

> **Fixed Gank Ammo Rules (No Manual Ammo Switching):**
> - **T1 Hybrid turrets (`T1 Catalyst`)**: default to **Caldari Navy Antimatter Charge S** (faction ammo).
> - **T1 Energy turrets (`T1 Coercer`)**: default to standard T1 **Multifrequency S** crystal.
> - **T1 Projectile turrets (`T1 Thrasher`)**: default to **Republic Fleet Phased Plasma S**.
> - **All T2 & Polarized weapons**: use **T2 ammunition** (`Void S/L`, `Conflagration S`, `Mjolnir/Nova Rage Torpedo`).
> - **Exception: T2 Tornado alpha (`tornado-t2-alpha`)**: defaults to **Domination EMP L** (pirate faction). A gank fires only one 8-round volley, so faction ammo cost is negligible; it carries slightly more raw damage than `Quake L` (57.6 vs 56) with no `-25%` tracking penalty, and its EM-heavy split (`75 / 0 / 8 / 17`) hits the 0% shield EM hole of Caldari/Minmatar haulers.
>
> **Standard Attacker Skill Baseline (`gank-standard`):** Unless explicitly tagged otherwise, all bundled attacker presets are calibrated assuming:
> - **All relevant combat, hull, and fitting skills at Level 5**, EXCEPT:
>   - **Weapon Specialization skill** (e.g., Small/Large Hybrid Specialization, Small Energy Specialization, Torpedo Specialization): **Level 3**
>   - **Surgical Strike**: **Level 3**
>   - **Rigging skills** (e.g., Hybrid/Energy Weapon Rigging, Launcher Rigging): **Level 4**
> - **Implants:** `0%` (none) by default
> - **Overheat:** **All weapons overheated** on every bundled preset (`overheated: true`); no preset number comes from a non-overheated weapon.
>
> Preset volley, cycle time and DPS are computed from CCP SDE dogma by `scripts/build_attacker_presets.py` for the fit stored in each preset's `eftFitText`, under this exact `gank-standard` profile, and tagged with full provenance (see `docs/calibration-benchmarks.md`, *Attacker Preset Derivation*).

---

## 6. Fleet Sizing & Mixed-Fleet Solvers

### 6.1 Homogeneous Fleet (Single Attacker Type $A$)

Given target EHP $\text{EHP}_{\text{total}}(\mathbf{p}_A)$ and per-ship damage $D_A(T)$:

$$n_{\text{exact}} = \frac{\text{EHP}_{\text{total}}(\mathbf{p}_A)}{D_A(T)}, \qquad n_{\text{required}} = \lceil n_{\text{exact}} \rceil$$

Overkill margin (percentage buffer above exact EHP):

$$\text{overkill\%} = \left(\frac{n_{\text{required}} \cdot D_A(T)}{\text{EHP}_{\text{total}}(\mathbf{p}_A)} - 1\right) \times 100\%$$

### 6.2 Mixed Fleet Evaluation & Solver

When a fleet mixes multiple attacker types $\{(i, n_i)\}$ with **different damage profiles** (e.g., `8× Polarized Talos` + `6× Polarized Hound` + `N× T2 Catalyst`), resistances interact differently on Shield, Armor, and Hull.

Let $r_i = D_i(T) / T$ be the effective average raw damage rate of ship $i$ over window $T$ (using either Continuous or Discrete total damage $D_i(T)$).

For each defense layer $L \in \{\text{shield}, \text{armor}, \text{hull}\}$, the combined fleet's **effective HP removal rate** on layer $L$ is:

$$E_L(\mathbf{n}) = \sum_i n_i \cdot r_i \cdot \tau_L(\mathbf{p}_i)$$

Because layers are stripped sequentially, the time spent clearing each layer is:

$$t_L(\mathbf{n}) = \frac{H_L}{E_L(\mathbf{n})}$$

And total fleet Time-To-Kill is:

$$\text{TTK}(\mathbf{n}) = t_{\text{shield}}(\mathbf{n}) + t_{\text{armor}}(\mathbf{n}) + t_{\text{hull}}(\mathbf{n})$$

- **Kill condition:** Fleet succeeds iff $\text{TTK}(\mathbf{n}) \le T$.
- **Solving for remaining pilots $n_A$ of filler ship $A$** given fixed fleet $F_{\text{fixed}}$:
  - If $\text{TTK}(F_{\text{fixed}}) \le T$, then $n_A = 0$.
  - Otherwise, since $\text{TTK}(F_{\text{fixed}} \cup \{n_A \cdot A\})$ is strictly monotonically decreasing in $n_A$, solve $\text{TTK}(n_A) = T$ via 1D bisection (converges to $10^{-6}$ precision in $< 40$ iterations), returning both $n_{A,\text{exact}}$ and $\lceil n_{A,\text{exact}} \rceil$.
- **Consistency proof:** When $F_{\text{fixed}} = \emptyset$, $\text{TTK}(n_A) = T$ reduces algebraically to the exact homogeneous formula $n_A = \text{EHP}_{\text{total}}(\mathbf{p}_A) / D_A(T)$.

### 6.3 Stargate Sentry Gun Attrition Model (`星门强暴 / 星门炮减员`)

When a gank occurs **on a High-Sec Stargate** (`onStargate: true`), the gate's automated **Sentry Guns (`星门炮`)** engage criminal ships immediately after an initial lock/aggro delay ($t_{\text{gate\_lock}} \approx 3.0\text{ s}$) and destroy fragile gank hulls sequentially before CONCORD arrives.

Each attacker preset declares an explicit, calibratable sentry-gun survival time $t_{\text{kill},i}$ (`gateGunTimeToKillSec`):

| Hull Survivability Tier | Representative Ships | Default $t_{\text{kill}}$ | Operational Effect in 24 s (`0.5 Pulled`) |
| :--- | :--- | :---: | :--- |
| **Ultra-Fragile (0% resists)** | Polarized Purifier, Polarized Hound | `3.5 s` | Up to 5–6 bombers killed early; major DPS attrition |
| **Fragile Frigate** | T2 Purifier, T2 Hound | `5.0 s` | Up to 4 bombers killed early |
| **Glass Destroyer** | T1/T2 Catalyst, Coercer, Thrasher | `7.0 s` | Up to 2–3 destroyers killed early |
| **Polarized Battlecruiser** | Polarized Talos (`0%` resists) | `12.0 s` | 1 ship killed around `15 s` |
| **Standard Battlecruiser** | T2 Oracle, T2 Talos, T2 Tornado | `26.0 s` | Survives standard high-sec windows (`0` gate-gun kills before CONCORD) |

Under the sequential sentry-gun model over window $T$:
- The $k$-th ship targeted by gate guns dies at $t_k = t_{\text{gate\_lock}} + k \cdot t_{\text{kill},i}$.
- Every ship with $t_k < T$ only fires during its shortened window $t_k$ (dealing $D_i(t_k)$ instead of $D_i(T)$); surviving ships deal full $D_i(T)$.
- Total damage of $N$ homogeneous ships on a stargate is:
  $$D_{\text{fleet}}^{\text{gate}}(N, T) = \sum_{k=1}^{K} D_i(t_k) + (N - K) \cdot D_i(T), \qquad K = \min\!\left(N,\; \max\!\left(0,\; \left\lfloor \frac{T - t_{\text{gate\_lock}}}{t_{\text{kill},i}} \right\rfloor\right)\right)$$
- In mixed fleets on a stargate, gate guns are evaluated conservatively against the most fragile hulls first (lowest $t_{\text{kill},i}$).

### 6.4 Target Local Repair (`src/engine/repair.ts`)

A target may carry a local-repair profile (`LocalRepairProfile`) with these fields:
- `layer`: shield or armor;
- `hpPerCycle`: raw HP after hull, skill, amplifier, rig and Bastion bonuses;
- `cycleTimeSec`;
- `reactionDelaySec` $t_0$.

Bundled presets use $t_0 = 0$ (already cycling). The calculator always applies a target's profile; there is no off switch.

Repairs are a continuous raw rate $r = \text{hpPerCycle} / \text{cycleTimeSec}$. Under the repaired layer's transmission $\tau_L$ (§2.1) they are worth $k = r / \tau_L$ EHP/s.

**Single attacker (matrix cells, §6.1).** The pilot solve assumes the kill lands exactly at the effective window end $T$. Repairs therefore add extra EHP $x$ before solving: $N = \lceil (\text{EHP}_{\text{total}} + x) / D_i(T) \rceil$.
- **Shield repairs:** $x = k \cdot \max(0,\, T - t_0)$.
- **Armor repairs** only start once the shield is gone, at $\max(t_0, t_S)$. Under the constant damage rate that kills at $T$, the shield breaks at $t_S = T \cdot S / (B + x)$, where $S$ is the shield EHP and $B$ the buffer total. When $t_S \ge t_0$, $x$ is the positive root of
  $$x^2 + (B - kT)\,x - kT\,(B - S) = 0,$$
  otherwise $x = k\,(T - t_0)$.

Worked examples (in `tests/engine/local-repair.test.ts`):

| Case | Inputs | Result |
| :--- | :--- | :--- |
| Shield, already cycling | 500 HP / 4 s (125 HP/s), $\tau = 0.25$, $T = 19$ s | $x = 125 / 0.25 \times 19 = 9{,}500$ EHP |
| Shield, delayed | same, $t_0 = 5$ s | repairs count for 14 s: $7{,}000$ EHP |
| Armor | $B = 100{,}000$, $S = 20{,}000$, $k = 500$ EHP/s, $T = 20$ s | $x \approx 8{,}151$ EHP, shield breaks at $\approx 3.70$ s, repairs count for $\approx 16.30$ s |

**Mixed fleet (§6.2).** Layer timings walk shield → armor → hull, with at most one rate change per phase, at $t_0$:
- During the repaired layer's own phase the net removal rate is $\text{DPS}_L - r$.
- During every later phase a fraction $w = r / \text{DPS}_{L_{\text{rep}}}$ of fire re-strips the repaired layer, because damage always lands on the outermost layer first. The rate becomes $\text{DPS}_L \cdot (1 - w)$.
- If $r \ge \text{DPS}_{L_{\text{rep}}}$ once repairs run, the result reports **tank holds**: no finite TTK and `canKill = false`. Adding filler pilots raises $\text{DPS}$ until the solver (§6.2) finds a kill.

Without a profile, both paths reduce exactly to the buffer formulas above.

**Approximations.**
- Shield boosters apply HP at cycle start and armor repairers at cycle end. The cycle phase relative to the first volley is unknown, so the continuous rate (the expected value) is used under every damage model, including `discrete-volley`. The error is at most one cycle's HP.
- Remote reps, logistics, capacitor warfare and booster cap-out are out of scope: repairs are assumed to run for the whole window.

---

## 7. Economics & Risk Metrics

For any solved fleet $\mathbf{n}$ with unit hull+fit cost $C_i$ (ISK):

- **Total Gank Fleet Cost:**
  $$C_{\text{fleet}} = \sum_i n_i \cdot C_i$$
- **ISK per 1M Target EHP (Cost Efficiency):**
  $$\text{ISK/MEHP} = \frac{C_{\text{fleet}}}{\text{EHP}_{\text{ref}} / 10^6}$$
- **Expected Break-Even Cargo/Fit Value** (EVE loot fairy drops ~50% of each item stack independently):
  $$V_{\text{breakeven}} = \frac{C_{\text{fleet}} + C_{\text{support}}}{p_{\text{drop}}}$$
  where default $p_{\text{drop}} = 0.50$ and optional $C_{\text{support}}$ covers bumper/puller/scanner overhead (default `0 ISK`).

---

## 8. Advanced Mechanics Roadmap (v2 — 1-Second Tick Simulator)

The analytical v1 engine handles static buffer targets accurately and instantaneously. To handle active tanks, dynamic resistances, and staggered missile/turret timing, **Phase 4** introduces an optional **1-second EVE server tick discrete-event simulator** (`src/engine/simulator.ts`) sharing the exact same TypeScript inputs/outputs:

| Mechanic | Formula / Behavior in v2 | Operational Impact |
| :--- | :--- | :--- |
| **Passive Shield Recharge** | $\dfrac{dS}{dt} = \dfrac{10 \cdot S_{\max}}{\tau_S}\!\left(\sqrt{\dfrac{S}{S_{\max}}} - \dfrac{S}{S_{\max}}\right)$ (peak at 25% shield) | Matters for Orcas, Mackinaws, Procurers, and shield-regen barges in `0.5` Pulled (`24 s`) |
| **Active Local Reps / ASB / AAR** | v1 models reps as a continuous rate (§6.4). v2 would apply periodic HP restoration per rep cycle $c_{\text{rep}}$ starting after reaction delay $t_{\text{react}}$ | Critical for Marauders, DSTs, and active-tanked haulers |
| **Assault Damage Control (ADC)** | Temporarily overrides resists to high ADC profile for duration $d_{\text{ADC}}$ if activated before death | Relevant for Heavy Assault Cruisers / Assault Frigates |
| **Reactive Armor Hardener (RAH)** | Shifts 6% resistance every 6 s cycle toward dominant incoming damage types | Shifts resists up to 3–4 times during a `24 s` `0.5` Pulled gank |
| **Torpedo Application Formula** | EVE missile formula using target signature radius $R_{\text{sig}}$, velocity $v_t$, explosion radius $E_r$, explosion velocity $E_v$, DRF | Accurately penalizes Purifier/Hound DPS against cruisers/barges vs. full damage against Freighters/JFs |
| **Anti-Gank / Attrition Margin** | Configurable `%` DPS loss (e.g., 10% for ECM drones / missed locks / early smartbomb losses) | Replaces manual mental padding with an explicit risk slider |
| **Staggered Wave / Reload** | Exact per-tick volley firing, torpedo flight arrival, clip exhaustion, and reload pauses | Captures high-accuracy edge cases on short-clip launchers or multi-wave fleets |

---

## 9. Known Limitations & Explicit Assumptions

All calculator results must clearly display active assumptions to the FC:
1. **Perfect vs. Practical Execution:** Default calculations assume zero ECM jam loss, no logistics/anti-ganker remote reps, and optimal range unless attrition/application modifiers are enabled.
2. **CONCORD Mechanics:** CONCORD spawn jitter (±1 server tick) exists in live Tranquility gameplay; FCs should prefer the `Conservative` timing preset or add `+1`–`+2` spare DPS pilots on high-value targets.
3. **Target Fit Uncertainty.** The scanner cannot reveal pilot skills or implants. Presets assume All V, active modules and overheated hardeners. Compensation skills increase the resistance bonuses of coatings, energized membranes and shield amplifiers by 5% per level. Freighters and jump freighters use HG Nirvana when shield HP exceeds armor HP after hull bonuses, otherwise HG Amulet. Active-tank battleships and cruisers use HG Crystal for shield or HG Asklepian for armor. Auto follows these rules in the fit inspector. Battleships use p50 / p90 and cruisers use p75 / p95. On battleships only X-Large shield boosters and Large armor repairers, including ancillary variants, are replaced with Pith X-Type X-Large Shield Boosters and Corpus X-Type Large Armor Repairers respectively.
4. **Local Repair Always On:** A target's local repair (§6.4) is assumed to run for the whole window. A cap-dry or AFK target that isn't repairing needs fewer pilots than shown; to model it, paste the fit without its repair module.
5. **Passive Shield Regeneration Not Modeled:** Shield regeneration during the gank is ignored. Integrating EVE's passive shield recharge curve $\frac{dS}{dt} = \frac{10\,S_{\max}}{\tau_S}(\sqrt{s} - s)$ over linear shield depletion $s: 1 \to 0$ gives an average raw rate of $\bar{r} = \frac{5}{3}\frac{S_{\max}}{\tau_S}$ (peak $2.5\,\frac{S_{\max}}{\tau_S}$ at 25% shield). Evaluated over the shield-break phase of a 19 s (`0.5` Unpulled / `0.6` Pulled) window against Void (Shield Operation V):
   - Worked examples from the 2026-12-13 catalog (Typical = p50 fits then):
   - **Gila Typical** (3× Medium Core Defense Field Purger II + 1× Shield Power Relay I; $S_{\max} = 13{,}375\text{ HP}$, $\tau_S = 316.4\text{ s}$): $\bar{r} \approx 70.5\text{ HP/s}$ (peak $105.7\text{ HP/s}$), adding **~2,831 EHP** (**+6.4%** of 44,261 EHP) over its 15.2 s shield phase (up to ~4,247 EHP / +9.6% at peak).
   - **Rattlesnake Typical** (active-booster median fit without purgers; $S_{\max} = 21{,}038\text{ HP}$, $\tau_S = 1{,}875\text{ s}$): $\bar{r} \approx 18.7\text{ HP/s}$ (peak $28.1\text{ HP/s}$), adding **~1,045 EHP** (**+0.8%** of 128,524 EHP) over its 13.2 s shield phase. (Pure passive 3× Large Purger II Rattlesnakes sit higher, roughly 4–6% over a 19 s window.)
