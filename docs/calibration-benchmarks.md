# Calibration Benchmarks & Verification Cases

Because suicide ganking math combines multi-layer resistances, discrete weapon cycles, and varying CONCORD timing conventions, this document defines **golden reference cases** used to verify the calculation engine (`src/engine/`) and detect regressions whenever formulas or presets are refined.

Once Phase 1 is implemented, every benchmark below becomes an automated Vitest test in `tests/benchmarks/`.

---

## Benchmark 1: Multi-Profile Layered EHP — Coated Ark (`方舟级`)

**Purpose:** Verify 3-layer sequential defense math with 4 damage types and confirm that weapon damage composition produces exact EHP differences.

### Target Definition (`ark-coated-benchmark`)

| Layer | Raw HP | EM Resist | Thermal Resist | Kinetic Resist | Explosive Resist |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Shield** (base Ark resists) | 15,000 | 0.0% | 20.0% | 47.5% | 62.5% |
| **Armor** (coated fit) | 201,000 | 80.6% | 74.8% | 74.6% | 76.8% |
| **Hull** (uniform base) | 225,000 | 33.0% | 33.0% | 33.0% | 33.0% |

### Expected Exact Outputs (Tolerance: `±1 EHP`)

| Test Case | Damage Profile `(EM, TH, KI, EX)` | Shield EHP | Armor EHP | Hull EHP | **Expected Total EHP** |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Void (Catalyst / Talos T2)** | `(0.00, 0.50, 0.50, 0.00)` | 22,641.51 | 794,466.40 | 335,820.90 | **1,152,928.81** |
| **Antimatter (T1 Hybrid 7/12 KI, 5/12 TH)** | `(0.00, 0.416667, 0.583333, 0.00)` | 23,452.77 | 793,943.38 | 335,820.90 | **1,153,217.05** |
| **Nova Torpedo (Hound)** | `(0.00, 0.00, 0.00, 1.00)` | 40,000.00 | 866,379.31 | 335,820.90 | **1,242,200.21** |
| **Conflagration (Coercer T2)** | `(0.50, 0.50, 0.00, 0.00)` | 16,666.67 | 901,345.29 | 335,820.90 | **1,253,832.86** |
| **Mjolnir Torpedo (Purifier)** | `(1.00, 0.00, 0.00, 0.00)` | 15,000.00 | 1,036,082.47 | 335,820.90 | **1,386,903.37** |

---

## Benchmark 2: Discrete Volley & Cycle Count — Conservative CONCORD Table

**Purpose:** Verify that `discrete-volley` mode reproduces real high-sec FC gank spreadsheet outputs identically across all 9 `(security, state)` combinations.

**Timing Preset:** `conservative` (`Pulled = Unpulled + 5 s`, `safetyMarginSec = 0`, `flightTimeSec = 0`).

### 2A. `Coercer 1M` (`volley = 793`, `cycleTimeSec = 3.0`)

| Scenario | CONCORD Window | Expected Shots `floor(T / 3.0) + 1` | Expected Total Damage |
| :--- | :---: | :---: | ---: |
| Pulled 0.5 | 24 s | 9 | **7,137** |
| Unpulled 0.5 / Pulled 0.6 | 19 s | 7 | **5,551** |
| Unpulled 0.6 | 14 s | 5 | **3,965** |
| Pulled 0.7 | 15 s | 6 | **4,758** |
| Unpulled 0.7 | 10 s | 4 | **3,172** |
| Pulled 0.8 | 12 s | 5 | **3,965** |
| Unpulled 0.8 | 7 s | 3 | **2,379** |
| Pulled 0.9 | 11 s | 4 | **3,172** |
| Unpulled 0.9 | 6 s | 3 | **2,379** |

### 2B. `T2B2 Catalyst` (`volley = 1,443`, `cycleTimeSec = 1.8`)

| Scenario | CONCORD Window | Expected Shots `floor(T / 1.8) + 1` | Expected Total Damage |
| :--- | :---: | :---: | ---: |
| Pulled 0.5 | 24 s | 14 | **20,202** |
| Unpulled 0.5 / Pulled 0.6 | 19 s | 11 | **15,873** |
| Unpulled 0.6 | 14 s | 8 | **11,544** |
| Pulled 0.7 | 15 s | 9 | **12,987** |
| Unpulled 0.7 | 10 s | 6 | **8,658** |
| Pulled 0.8 | 12 s | 7 | **10,101** |
| Unpulled 0.8 | 7 s | 4 | **5,772** |
| Pulled 0.9 | 11 s | 7 | **10,101** |
| Unpulled 0.9 | 6 s | 4 | **5,772** |

### 2C. Pilot Count Cross-Check (`Target EHP = 77,000`, `Pulled 0.7 = 15 s`)

| Attacker Reference | Damage in 15 s | Exact Pilots | **Required Pilots (Ceiling)** |
| :--- | ---: | ---: | :---: |
| `T1 DMG` (396 DPS continuous) | 6,336 *(16s ref)* / 5,940 *(15s)* | — | *(see note)* |
| `T2B2 Catalyst` | 12,987 | 5.93 | **6** |
| `Coercer 1M` | 4,758 | 16.18 | **17** |
| `Khanid` (reference table) | 10,485 | 7.34 | **8** |

> **Calibration Note on `T1 DMG`:** In the reference spreadsheet, `T1 DMG` outputs `6,336` at `15 s` (`396 × 16`) and `2,376` at `6 s` (`396 × 6`), indicating discrete `1.0 s`–scale or `1.5 s`–scale small blaster cycling (`volley ≈ 396`, `cycle ≈ 1.0 s` with `T + 1` shots at certain ticks). Exact T1 Catalyst fits will be calibrated directly from Pyfa weapon cycle time in Phase 1.

---

## Benchmark 3: Continuous DPS Security Matrix — Mining Barges

**Purpose:** Verify `continuous-dps` mode with the `theoretical` CONCORD preset (`Pulled = Unpulled + 6 s`: `25 / 20 / 16 / 13 / 12` s; `Unpulled`: `19 / 14 / 10 / 7 / 6` s) against the reference T2 Catalyst (`771 DPS`, Void S) barge matrix.

**Tolerance:** `±0.02` on `pilotsExact`.

| Target Fit | EHP vs Void | 0.5 P (25s) | 0.5 NP (19s) | 0.6 P (20s) | 0.6 NP (14s) | 0.7 P (16s) | 0.7 NP (10s) | 0.8 P (13s) | 0.8 NP (7s) | 0.9 P (12s) | 0.9 NP (6s) |
| :--- | ---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Covetor — No Tank (New)** | 14,500 | 0.75 | 0.99 | 0.94 | 1.34 | 1.18 | 1.88 | 1.45 | 2.69 | 1.57 | 3.13 |
| **Covetor — Hull (New)** | 26,400 | 1.37 | 1.80 | 1.71 | 2.45 | 2.14 | 3.42 | 2.63 | 4.89 | 2.85 | 5.71 |
| **Retriever — Shield (New)** | 28,000 | 1.45 | 1.91 | 1.82 | 2.59 | 2.27 | 3.63 | 2.79 | 5.19 | 3.03 | 6.05 |
| **Procurer — Hull (New)** | 66,700 | 3.46 | 4.55 | 4.33 | 6.18 | 5.41 | 8.65 | 6.65 | 12.36 | 7.21 | 14.42 |
| **Procurer — Brick (New)** | 76,300 | 3.96 | 5.21 | 4.95 | 7.07 | 6.19 | 9.90 | 7.61 | 14.14 | 8.25 | 16.49 |

---

## Benchmark 4: Mixed-Fleet Solver Invariants

Every engine release must pass these mathematical invariants:

1. **Zero-Fixed Equivalence:** Solving a mixed fleet with `fixed = []` and filler ship `A` produces the exact same `pilotsExact` (within `1e-5`) as the homogeneous solver for ship `A`.
2. **Monotonicity:** Adding any positive count of fixed ships strictly reduces (or keeps at `0`) the required filler count `n_A` and strictly reduces `TTK`.
3. **Kill Guarantee at Ceiling:** Evaluating `TTK` at `ceil(n_A)` must always satisfy `TTK <= effectiveWindowSec`.
4. **Torpedo Flight-Time Invariant:** Increasing `flightTimeSec` for a torpedo bomber monotonically decreases (never increases) `shotsLanded` and `damagePerShip`; if `flightTimeSec > effectiveWindowSec`, `shotsLanded === 0` and `pilotsRequired === Infinity` (flagged cleanly in UI as *"Impossible — flight time exceeds CONCORD window"*).
5. **Damage-Profile Normalization Guard:** Any `DamageProfile` whose components do not sum to `1.0` (within `1e-6`) is rejected or explicitly normalized by the validation layer before calculation.

---

## Benchmark 5: Equipment Paste-In Fitter & Stacking Penalty Verification

**Purpose:** Verify `src/engine/fitter.ts` matches EVE Online's exact stacking-penalty curve $S(j) = \exp(-(j / 2.67)^2)$, Damage Control stacking exemption, Active Hardener toggles (`on` vs `off`), and bilingual EN/ZH Ship Scanner parsing.

### 5A. Stacking Penalty & DCU Exemption Check

Test setup: Base Shield EM resistance `0.0%` ($\rho_{\text{base}} = 1.0$), fitted with `2× Multispectrum Shield Hardener II` (`+30.0%` active shield resist each) + `1× Damage Control II` (`+12.5%` passive shield resist, stacking-exempt).

| Condition | Formula Breakdown | Expected Final EM Resist |
| :--- | :--- | :---: |
| `2× Hardener II` (ON, no DCU) | $1 - (1 - 0.30) \cdot (1 - 0.86912 \times 0.30)$ | **48.25%** |
| `2× Hardener II` (ON) + `Damage Control II` | $1 - 0.517485 \times (1 - 0.125)$ | **54.72%** |
| `2× Hardener II` (OFF / AFK) + `Damage Control II` | Only passive DCU applies: $1 - 0.875$ | **12.50%** |

### 5B. Bilingual Ship Scanner Parse Equivalence

Pasting either English or Simplified Chinese module lists for the same hull must yield identical `defense` outputs (tolerance: `0` difference):

- **EN input:** `Multispectrum Shield Hardener II` (×2), `Large Shield Extender II` (×2), `Damage Control II`, `500MN Microwarpdrive II`
- **ZH input:** `多谱式护盾增强器 II` (×2), `大型护盾扩展装置 II` (×2), `损伤控制 II`, `500MN微型跃迁推进器 II`
- **Assertions:**
  - `appliedModules` resolves identical `typeId`s (`2281`, `3841`, `2048`) with identical quantities.
  - Non-tank module (`500MN Microwarpdrive II` / `500MN微型跃迁推进器 II`) is recorded in `ignoredNonTankLines` without error.
  - `warnings` flags that no rigs were present (Ship Scanner omits rigs).

---

## How to Add or Correct a Calibration Case

When an EVE balance patch lands or an in-game gank test reveals a discrepancy:

1. Record the actual combat log / Pyfa fit / killmail context and identify which layer differed:
   - **SDE base hull/ammo stats** → re-run `scripts/sync_sde.py` with the latest CCP SDE build.
   - **Preset fit stats** (DPS, volley, cycle, cost) → update `src/data/attacker-presets.json` or `src/data/target-presets.json` and bump `provenance.verifiedAt`.
   - **Timing assumptions** → adjust `src/data/concord-timings.json` or `safetyMarginSec`.
   - **Combat mechanic** (e.g., torpedo application or passive regen) → add a new test case here first, then update `src/engine/`.
2. Update this document and run the automated benchmark suite (`vitest run tests/benchmarks`).
