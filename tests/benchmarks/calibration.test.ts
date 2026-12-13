import { describe, expect, it } from "vitest";
import {
  calculateFittedTarget,
  computeAttackerDamage,
  computeRepairProfile,
  computeTargetEhp,
  evaluateMixedFleet,
  evaluateSecurityMatrix,
  evaluateSingleAttacker,
  normalizeDamageProfile,
  repairRate,
  solveMixedFleetFiller,
  stackingPenalty,
} from "../../src/engine";
import type {
  AttackerPreset,
  CalculationOptions,
  ConcordState,
  HighSecRating,
  SdeTankModule,
  TargetDefense,
  TargetHullArchetype,
} from "../../src/engine/types";
import {
  ammoByTypeId,
  attackerById,
  concordTimingPresets,
  sdeRepairModules,
  sdeTankModules,
  targetHullArchetypeById,
  targetPresetById,
} from "../../src/data";

describe("Calibration Benchmarks (docs/calibration-benchmarks.md)", () => {
  it("models the T2 Oracle with eight pulse lasers and instant EM/thermal volleys", () => {
    const oracle = attackerById.get("oracle-t2")!;
    expect(oracle).toMatchObject({ dps: 1392.6, volley: 5501.5, cycleTimeSec: 3.951, flightTimeSec: 0 });
    expect(oracle.eftFitText?.match(/Mega Pulse Laser II, Conflagration L/g)).toHaveLength(8);
    expect(ammoByTypeId.get(oracle.defaultAmmoTypeId)?.damageProfile).toEqual({
      em: 0.5, thermal: 0.5, kinetic: 0, explosive: 0,
    });
  });

  describe("Benchmark 1: Multi-Profile Layered EHP — Coated Ark", () => {
    // Frozen synthetic `ark-coated-benchmark` target from the doc: a fixed armor-heavy profile for
    // the layered-EHP math only. The bundled `ark-coated-standard` preset is built from its own fit
    // (3x A-Type coatings, HG Amulet) and shares only the shield and hull layers.
    const coatedArk: { defense: TargetDefense } = {
      defense: {
        shield: { hp: 15_000, resists: { em: 0, thermal: 0.2, kinetic: 0.475, explosive: 0.625 } },
        armor: { hp: 201_000, resists: { em: 0.806, thermal: 0.748, kinetic: 0.746, explosive: 0.768 } },
        hull: { hp: 225_000, resists: { em: 0.33, thermal: 0.33, kinetic: 0.33, explosive: 0.33 } },
      },
    };

    it("shares its shield and hull layers with the bundled Ark Max preset", () => {
      const preset = targetPresetById.get("ark-coated-standard")!;
      expect(preset.defense.shield).toEqual(coatedArk.defense.shield);
      expect(preset.defense.hull).toEqual(coatedArk.defense.hull);
    });

    const cases = [
      {
        name: "Void (50% KI / 50% TH)",
        profile: { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 },
        shield: 22641.51,
        armor: 794466.4,
        hull: 335820.9,
        total: 1152928.81,
      },
      {
        name: "Antimatter (7/12 KI / 5/12 TH)",
        profile: { em: 0, thermal: 5 / 12, kinetic: 7 / 12, explosive: 0 },
        shield: 23452.77,
        armor: 793943.38,
        hull: 335820.9,
        total: 1153217.05,
      },
      {
        name: "Nova Torpedo (100% EX)",
        profile: { em: 0, thermal: 0, kinetic: 0, explosive: 1 },
        shield: 40000.0,
        armor: 866379.31,
        hull: 335820.9,
        total: 1242200.21,
      },
      {
        name: "Conflagration (50% EM / 50% TH)",
        profile: { em: 0.5, thermal: 0.5, kinetic: 0, explosive: 0 },
        shield: 16666.67,
        armor: 901345.29,
        hull: 335820.9,
        total: 1253832.86,
      },
      {
        name: "Mjolnir Torpedo (100% EM)",
        profile: { em: 1, thermal: 0, kinetic: 0, explosive: 0 },
        shield: 15000.0,
        armor: 1036082.47,
        hull: 335820.9,
        total: 1386903.37,
      },
    ];

    for (const c of cases) {
      it(`matches expected layered EHP for ${c.name}`, () => {
        const res = computeTargetEhp(coatedArk.defense, c.profile);
        expect(Math.abs(res.shield.ehp - c.shield)).toBeLessThan(1);
        expect(Math.abs(res.armor.ehp - c.armor)).toBeLessThan(1);
        expect(Math.abs(res.hull.ehp - c.hull)).toBeLessThan(1);
        expect(Math.abs(res.totalEhp - c.total)).toBeLessThan(1);
      });
    }
  });

  describe("Benchmark 2: Discrete Volley & Cycle Count — Conservative CONCORD Table", () => {
    const scenarios: Array<{
      sec: HighSecRating;
      state: ConcordState;
      windowSec: number;
      coercerShots: number;
      coercerDmg: number;
      t2b2Shots: number;
      t2b2Dmg: number;
    }> = [
      { sec: "0.5", state: "pulled", windowSec: 24, coercerShots: 9, coercerDmg: 7137, t2b2Shots: 14, t2b2Dmg: 20202 },
      { sec: "0.5", state: "unpulled", windowSec: 19, coercerShots: 7, coercerDmg: 5551, t2b2Shots: 11, t2b2Dmg: 15873 },
      { sec: "0.6", state: "pulled", windowSec: 19, coercerShots: 7, coercerDmg: 5551, t2b2Shots: 11, t2b2Dmg: 15873 },
      { sec: "0.6", state: "unpulled", windowSec: 14, coercerShots: 5, coercerDmg: 3965, t2b2Shots: 8, t2b2Dmg: 11544 },
      { sec: "0.7", state: "pulled", windowSec: 15, coercerShots: 6, coercerDmg: 4758, t2b2Shots: 9, t2b2Dmg: 12987 },
      { sec: "0.7", state: "unpulled", windowSec: 10, coercerShots: 4, coercerDmg: 3172, t2b2Shots: 6, t2b2Dmg: 8658 },
      { sec: "0.8", state: "pulled", windowSec: 12, coercerShots: 5, coercerDmg: 3965, t2b2Shots: 7, t2b2Dmg: 10101 },
      { sec: "0.8", state: "unpulled", windowSec: 7, coercerShots: 3, coercerDmg: 2379, t2b2Shots: 4, t2b2Dmg: 5772 },
      { sec: "0.9", state: "pulled", windowSec: 11, coercerShots: 4, coercerDmg: 3172, t2b2Shots: 7, t2b2Dmg: 10101 },
      { sec: "0.9", state: "unpulled", windowSec: 6, coercerShots: 3, coercerDmg: 2379, t2b2Shots: 4, t2b2Dmg: 5772 },
    ];

    const coercer1M: AttackerPreset = {
      id: "bench-coercer-1m",
      shipTypeId: 16236,
      label: { en: "Coercer 1M", zh: "强制者级 1M" },
      tier: "t1",
      weaponFamily: "energy",
      defaultAmmoTypeId: 246,
      dps: 793 / 3.0,
      volley: 793,
      cycleTimeSec: 3.0,
      flightTimeSec: 0,
      defaultApplication: 1,
      overheated: false,
      estimatedCostIsk: 2_000_000,
      skillProfile: "custom",
      implantTier: "none",
      provenance: { source: "community-benchmark", verifiedAt: "2026-12-13" },
    };

    const t2b2Cat: AttackerPreset = {
      id: "bench-t2b2-cat",
      shipTypeId: 16240,
      label: { en: "T2B2 Catalyst", zh: "T2B2 促进级" },
      tier: "t2",
      weaponFamily: "hybrid",
      defaultAmmoTypeId: 12612,
      dps: 1443 / 1.8,
      volley: 1443,
      cycleTimeSec: 1.8,
      flightTimeSec: 0,
      defaultApplication: 1,
      overheated: true,
      estimatedCostIsk: 12_000_000,
      skillProfile: "custom",
      implantTier: "none",
      provenance: { source: "community-benchmark", verifiedAt: "2026-12-13" },
    };

    it("reproduces Coercer 1M and T2B2 Catalyst spreadsheet hitpoints exactly across all 10 security/state rows", () => {
      for (const s of scenarios) {
        const coercerOut = computeAttackerDamage({
          attacker: coercer1M,
          windowSec: s.windowSec,
          damageModel: "discrete-volley",
        });
        expect(coercerOut.shotsLanded).toBe(s.coercerShots);
        expect(coercerOut.damagePerShip).toBe(s.coercerDmg);

        const t2Out = computeAttackerDamage({
          attacker: t2b2Cat,
          windowSec: s.windowSec,
          damageModel: "discrete-volley",
        });
        expect(t2Out.shotsLanded).toBe(s.t2b2Shots);
        expect(t2Out.damagePerShip).toBe(s.t2b2Dmg);
      }
    });

    it("reproduces 77,000 EHP target pilot counts at Pulled 0.7 (15s)", () => {
      const target77k = {
        shield: { hp: 77000, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
        armor: { hp: 0, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
        hull: { hp: 0, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
      };
      const opts: CalculationOptions = {
        security: "0.7",
        concordState: "pulled",
        timingPresetId: "conservative",
        safetyMarginSec: 0,
        damageModel: "discrete-volley",
        attritionPercent: 0,
        lootDropProbability: 0.5,
        supportCostIsk: 0,
      };
      const t2Res = evaluateSingleAttacker(target77k, t2b2Cat, ammoByTypeId, concordTimingPresets, opts);
      const coercerRes = evaluateSingleAttacker(target77k, coercer1M, ammoByTypeId, concordTimingPresets, opts);
      expect(t2Res.pilotsRequired).toBe(6);
      expect(coercerRes.pilotsRequired).toBe(17);
    });
  });

  describe("Benchmark 3: Continuous DPS Security Matrix — Mining Barges", () => {
    const refCat771: AttackerPreset = {
      id: "bench-cat-771",
      shipTypeId: 16240,
      label: { en: "Catalyst T2 (771 DPS Ref)", zh: "T2 促进级（771 DPS 基准）" },
      tier: "t2",
      weaponFamily: "hybrid",
      defaultAmmoTypeId: 12612,
      dps: 771,
      volley: 1388,
      cycleTimeSec: 1.8,
      flightTimeSec: 0,
      defaultApplication: 1,
      overheated: true,
      estimatedCostIsk: 13_500_000,
      skillProfile: "all-v",
      implantTier: "none",
      provenance: { source: "community-benchmark", verifiedAt: "2026-12-13" },
    };

    const bargeRows = [
      {
        name: "Covetor — No Tank (New)",
        ehp: 14500,
        expected: {
          "0.5": { pulled: 0.75, unpulled: 0.99 },
          "0.6": { pulled: 0.94, unpulled: 1.34 },
          "0.7": { pulled: 1.18, unpulled: 1.88 },
          "0.8": { pulled: 1.45, unpulled: 2.69 },
          "0.9": { pulled: 1.57, unpulled: 3.13 },
        },
      },
      {
        name: "Retriever — Shield (New)",
        ehp: 28000,
        expected: {
          "0.5": { pulled: 1.45, unpulled: 1.91 },
          "0.6": { pulled: 1.82, unpulled: 2.59 },
          "0.7": { pulled: 2.27, unpulled: 3.63 },
          "0.8": { pulled: 2.79, unpulled: 5.19 },
          "0.9": { pulled: 3.03, unpulled: 6.05 },
        },
      },
      {
        name: "Procurer — Brick (New)",
        ehp: 76300,
        expected: {
          "0.5": { pulled: 3.96, unpulled: 5.21 },
          "0.6": { pulled: 4.95, unpulled: 7.07 },
          "0.7": { pulled: 6.19, unpulled: 9.9 },
          "0.8": { pulled: 7.61, unpulled: 14.14 },
          "0.9": { pulled: 8.25, unpulled: 16.49 },
        },
      },
    ] as const;

    for (const row of bargeRows) {
      it(`matches matrix values within ±0.02 for ${row.name}`, () => {
        const defense = {
          shield: { hp: row.ehp, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
          armor: { hp: 0, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
          hull: { hp: 0, resists: { em: 0, thermal: 0, kinetic: 0, explosive: 0 } },
        };
        const matrix = evaluateSecurityMatrix(defense, refCat771, ammoByTypeId, concordTimingPresets, {
          timingPresetId: "theoretical",
          safetyMarginSec: 0,
          damageModel: "continuous-dps",
          attritionPercent: 0,
          lootDropProbability: 0.5,
          supportCostIsk: 0,
        });

        for (const sec of ["0.5", "0.6", "0.7", "0.8", "0.9"] as const) {
          expect(Math.abs(matrix[sec].pulled.pilotsExact - row.expected[sec].pulled)).toBeLessThan(0.02);
          expect(Math.abs(matrix[sec].unpulled.pilotsExact - row.expected[sec].unpulled)).toBeLessThan(0.02);
        }
      });
    }
  });

  describe("Benchmark 4: Mixed-Fleet Solver Invariants", () => {
    const coatedArk = targetPresetById.get("ark-coated-standard")!;
    const baseOpts: CalculationOptions = {
      security: "0.5",
      concordState: "pulled",
      timingPresetId: "conservative",
      safetyMarginSec: 0,
      damageModel: "discrete-volley",
      attritionPercent: 0,
      lootDropProbability: 0.5,
      supportCostIsk: 0,
    };

    it("Zero-Fixed Equivalence: mixed solver with empty fixed fleet matches single-attacker solver", () => {
      const talos = attackerById.get("talos-t2-pol")!;
      const single = evaluateSingleAttacker(
        coatedArk.defense,
        talos,
        ammoByTypeId,
        concordTimingPresets,
        baseOpts,
      );
      const solved = solveMixedFleetFiller(
        coatedArk.defense,
        [],
        "talos-t2-pol",
        attackerById,
        ammoByTypeId,
        concordTimingPresets,
        baseOpts,
      );
      expect(Math.abs(solved.fillerExact - single.pilotsExact)).toBeLessThan(1e-4);
      expect(solved.fillerRequired).toBe(single.pilotsRequired);
    });

    it("Monotonicity & Kill Guarantee: adding Polarized Talos strictly lowers required T2 Catalysts and ceiling kills", () => {
      const solve0 = solveMixedFleetFiller(
        coatedArk.defense,
        [],
        "catalyst-t2",
        attackerById,
        ammoByTypeId,
        concordTimingPresets,
        baseOpts,
      );
      const solve5 = solveMixedFleetFiller(
        coatedArk.defense,
        [{ attackerId: "talos-t2-pol", count: 5 }],
        "catalyst-t2",
        attackerById,
        ammoByTypeId,
        concordTimingPresets,
        baseOpts,
      );
      expect(solve5.fillerExact).toBeLessThan(solve0.fillerExact);
      expect(solve5.evaluationAtRequired.canKill).toBe(true);
      expect(solve5.evaluationAtRequired.ttkSec).toBeLessThanOrEqual(
        solve5.evaluationAtRequired.effectiveWindowSec,
      );
    });

    it("Torpedo Flight-Time Invariant: flightTime > window yields 0 shots and Infinite pilots", () => {
      const hound = attackerById.get("hound-t2")!;
      const slowHound: AttackerPreset = { ...hound, flightTimeSec: 10 };
      const res = evaluateSingleAttacker(
        coatedArk.defense,
        slowHound,
        ammoByTypeId,
        concordTimingPresets,
        { ...baseOpts, security: "0.9", concordState: "unpulled" },
      );
      expect(res.shotsLanded).toBe(0);
      expect(res.damagePerShip).toBe(0);
      expect(res.pilotsRequired).toBe(Number.POSITIVE_INFINITY);
    });

    it("Damage-Profile Normalization Guard: rejects zero or negative profiles", () => {
      expect(() => normalizeDamageProfile({ em: 0, thermal: 0, kinetic: 0, explosive: 0 })).toThrow();
      expect(() => normalizeDamageProfile({ em: -0.1, thermal: 0.6, kinetic: 0.5, explosive: 0 })).toThrow();
    });

    it("Mixed fleet combining Purifiers + Talos tracks combined damage profile properly", () => {
      const evalMixed = evaluateMixedFleet(
        coatedArk.defense,
        [
          { attackerId: "talos-t2-pol", count: 10 },
          { attackerId: "purifier-t2-pol", count: 10 },
        ],
        attackerById,
        ammoByTypeId,
        concordTimingPresets,
        baseOpts,
      );
      expect(evalMixed.combinedDamageProfile.em).toBeGreaterThan(0);
      expect(evalMixed.combinedDamageProfile.kinetic).toBeGreaterThan(0);
      expect(evalMixed.combinedDamageProfile.thermal).toBeGreaterThan(0);
      expect(evalMixed.shield.timeToBreakSec!).toBeGreaterThan(0);
      expect(evalMixed.armor.timeToBreakSec!).toBeGreaterThan(0);
      expect(evalMixed.hull.timeToBreakSec!).toBeGreaterThan(0);
    });
  });

  describe("Benchmark 5: Equipment Paste-In Fitter & Stacking Penalty Verification", () => {
    const testHull: TargetHullArchetype = {
      id: "bench-test-hull",
      category: "custom",
      names: { en: "Test Hull", zh: "测试船体" },
      baseDefense: {
        shield: { hp: 10000, resists: { em: 0, thermal: 0.2, kinetic: 0.4, explosive: 0.5 } },
        armor: { hp: 5000, resists: { em: 0.5, thermal: 0.35, kinetic: 0.35, explosive: 0.1 } },
        hull: { hp: 5000, resists: { em: 0.33, thermal: 0.33, kinetic: 0.33, explosive: 0.33 } },
      },
      provenance: { source: "custom", verifiedAt: "2026-12-13" },
    };

    const syntheticCatalog: SdeTankModule[] = [
      {
        typeId: 99001,
        names: { en: "Test Hardener 30%", zh: "测试增强器 30%" },
        category: "shield-hardener",
        slot: "mid",
        isActive: true,
        stackingExempt: false,
        resistBonus: { shield: { em: 0.3, thermal: 0.3, kinetic: 0.3, explosive: 0.3 } },
        overheatResistMultiplier: 1.2,
      },
      {
        typeId: 99002,
        names: { en: "Test Damage Control", zh: "测试损控" },
        category: "damage-control",
        slot: "low",
        isActive: false,
        stackingExempt: true,
        resistBonus: {
          shield: { em: 0.125, thermal: 0.125, kinetic: 0.125, explosive: 0.125 },
          armor: { em: 0.15, thermal: 0.15, kinetic: 0.15, explosive: 0.15 },
          hull: { em: 0.4, thermal: 0.4, kinetic: 0.4, explosive: 0.4 },
        },
      },
    ];

    it("5A: matches exact EVE stacking penalty curve and DCU exemption", () => {
      expect(stackingPenalty(0)).toBe(1);
      expect(stackingPenalty(1)).toBeCloseTo(0.86912, 4);

      const twoHardenerOnly = calculateFittedTarget(
        "Test Hardener 30% x2",
        testHull,
        syntheticCatalog,
        { hullArchetypeId: testHull.id, targetSkillLevel: 5, activeHardeners: "on" },
      );
      expect(twoHardenerOnly.defense.shield.resists.em * 100).toBeCloseTo(48.25, 2);

      const withDcuOn = calculateFittedTarget(
        "Test Hardener 30%\nTest Hardener 30%\nTest Damage Control",
        testHull,
        syntheticCatalog,
        { hullArchetypeId: testHull.id, targetSkillLevel: 5, activeHardeners: "on" },
      );
      expect(withDcuOn.defense.shield.resists.em * 100).toBeCloseTo(54.72, 2);

      const withDcuOff = calculateFittedTarget(
        "Test Hardener 30%\nTest Hardener 30%\nTest Damage Control",
        testHull,
        syntheticCatalog,
        { hullArchetypeId: testHull.id, targetSkillLevel: 5, activeHardeners: "off" },
      );
      expect(withDcuOff.defense.shield.resists.em * 100).toBeCloseTo(12.5, 2);
    });

    it("5B: bilingual EN and ZH Ship Scanner pastes produce identical defense outputs using real SDE catalog", () => {
      const orca = targetHullArchetypeById.get("orca")!;

      const enPaste = [
        "Multispectrum Shield Hardener II",
        "Multispectrum Shield Hardener II",
        "Large Shield Extender II",
        "Large Shield Extender II",
        "Damage Control II",
        "500MN Microwarpdrive II",
      ].join("\n");

      const zhPaste = [
        "多谱式护盾增强器 II",
        "多谱式护盾增强器 II",
        "大型护盾扩展装置 II",
        "大型护盾扩展装置 II",
        "损伤控制 II",
        "500MN微型跃迁推进器 II",
      ].join("\n");

      const resEn = calculateFittedTarget(enPaste, orca, sdeTankModules, {
        hullArchetypeId: "orca",
        targetSkillLevel: 5,
        activeHardeners: "on",
      });
      const resZh = calculateFittedTarget(zhPaste, orca, sdeTankModules, {
        hullArchetypeId: "orca",
        targetSkillLevel: 5,
        activeHardeners: "on",
      });

      expect(resEn.defense).toEqual(resZh.defense);
      expect(resEn.appliedModules.map((m) => [m.module.typeId, m.quantity])).toEqual(
        resZh.appliedModules.map((m) => [m.module.typeId, m.quantity]),
      );
      expect(resEn.ignoredNonTankLines).toHaveLength(1);
      expect(resZh.ignoredNonTankLines).toHaveLength(1);
      expect(resEn.unrecognizedLines).toHaveLength(0);
      expect(resZh.unrecognizedLines).toHaveLength(0);
      expect(resEn.warnings.length).toBeGreaterThan(0);
    });

    it("applies Battleship +50% Armor Plate and +100% Shield Extender role bonuses on Faction BS and Nestor", () => {
      const fbs = targetHullArchetypeById.get("faction-battleship-generic")!;
      const nestor = targetHullArchetypeById.get("nestor")!;

      const fbsLse = calculateFittedTarget("Large Shield Extender II", fbs, sdeTankModules, {
        hullArchetypeId: fbs.id,
        targetSkillLevel: 5,
        activeHardeners: "on",
      });
      // Base shield + 2600 * 2.0 (BS extender bonus) * 1.25 (Shield Mgmt V)
      expect(fbsLse.defense.shield.hp).toBeCloseTo((fbs.baseDefense.shield.hp + 2600 * 2) * 1.25, 2);

      const nestorPlate = calculateFittedTarget("1600mm Steel Plates II", nestor, sdeTankModules, {
        hullArchetypeId: nestor.id,
        targetSkillLevel: 5,
        activeHardeners: "on",
      });
      // Base armor + 4800 * 1.5 (BS plate bonus) * 1.25 (Hull Upgrades V)
      expect(nestorPlate.defense.armor.hp).toBeCloseTo(
        (nestor.baseDefense.armor.hp + 4800 * 1.5) * 1.25,
        2,
      );
      // Nestor has +20% Amarr BS armor resist bonus on top of base 50% EM -> 60% EM
      expect(nestorPlate.defense.armor.resists.em).toBeCloseTo(0.6, 4);
    });
  });

  describe("Benchmark 6: Local Self-Repair Profile — Golem + Bastion (Pyfa Cross-Check)", () => {
    const golem = targetHullArchetypeById.get("golem")!;

    it("matches Pyfa for Golem + Bastion Module I + Pith X-Type X-Large Shield Booster (all skills V)", () => {
      const profile = computeRepairProfile(
        "Bastion Module I\nPith X-Type X-Large Shield Booster",
        golem,
        sdeRepairModules,
        { targetSkillLevel: 5, activeHardeners: "on" },
      );
      expect(profile).toBeDefined();
      expect(profile!.layer).toBe("shield");
      expect(profile!.hpPerCycle).toBeCloseTo(2032.8, 2);
      expect(profile!.cycleTimeSec).toBeCloseTo(3.2, 4);
      expect(repairRate(profile)).toBeCloseTo(635.25, 2);
    });

    it("stacking-penalizes Shield Boost Amplifier II with Bastion Module I matching Pyfa", () => {
      const profile = computeRepairProfile(
        "Bastion Module I\nPith X-Type X-Large Shield Booster\nShield Boost Amplifier II",
        golem,
        sdeRepairModules,
        { targetSkillLevel: 5, activeHardeners: "on" },
      );
      expect(profile).toBeDefined();
      expect(profile!.layer).toBe("shield");
      expect(profile!.hpPerCycle).toBeCloseTo(2668.83, 2);
      expect(profile!.cycleTimeSec).toBeCloseTo(3.2, 4);
      expect(repairRate(profile)).toBeCloseTo(834.01, 2);
    });
  });
});
