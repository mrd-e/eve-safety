import { describe, expect, it } from "vitest";
import {
  evaluateMixedFleet,
  evaluateSecurityMatrix,
  evaluateSingleAttacker,
  HIGH_SEC_RATINGS,
  solveMixedFleetFiller,
} from "../../src/engine";
import { layeredTimeToKill, repairEhpForWindow, repairRate } from "../../src/engine/repair";
import type { CalculationOptions, LocalRepairProfile } from "../../src/engine/types";
import {
  ammoByTypeId,
  attackerById,
  concordTimingPresets,
  targetPresetById,
} from "../../src/data";

const shieldRep: LocalRepairProfile = {
  layer: "shield",
  hpPerCycle: 500,
  cycleTimeSec: 4,
  reactionDelaySec: 0,
};

describe("repairRate", () => {
  it("is HP per cycle over cycle time, and 0 for missing or degenerate profiles", () => {
    expect(repairRate(shieldRep)).toBe(125);
    expect(repairRate(undefined)).toBe(0);
    expect(repairRate({ ...shieldRep, cycleTimeSec: 0 })).toBe(0);
  });
});

describe("repairEhpForWindow", () => {
  it("adds 9,500 EHP for 500 HP / 4 s shield repairs at 0.25 transmission over 19 s", () => {
    const out = repairEhpForWindow({
      repair: shieldRep,
      windowSec: 19,
      transmission: 0.25,
      shieldEhp: 40_000,
      baseTotalEhp: 100_000,
    });
    expect(out.rateHpS).toBe(125);
    expect(out.activeSec).toBe(19);
    expect(out.ehp).toBeCloseTo(9_500, 6);
  });

  it("counts shield repairs only after a 5 s reaction delay (14 s of 19 s)", () => {
    const out = repairEhpForWindow({
      repair: { ...shieldRep, reactionDelaySec: 5 },
      windowSec: 19,
      transmission: 0.25,
      shieldEhp: 40_000,
      baseTotalEhp: 100_000,
    });
    expect(out.activeSec).toBe(14);
    expect(out.ehp).toBeCloseTo(7_000, 6);
  });

  it("starts armor repairs when the shield breaks (100k EHP, 20k shield, 500 EHP/s, 20 s)", () => {
    // 500 EHP/s = 250 raw HP/s at 0.5 transmission.
    const out = repairEhpForWindow({
      repair: { layer: "armor", hpPerCycle: 250, cycleTimeSec: 1, reactionDelaySec: 0 },
      windowSec: 20,
      transmission: 0.5,
      shieldEhp: 20_000,
      baseTotalEhp: 100_000,
    });
    expect(out.ehp).toBeCloseTo(8_150.73, 1);
    const shieldBreakSec = 20 - out.activeSec;
    expect(shieldBreakSec).toBeCloseTo(3.699, 3);
    // Self-consistency: the shield share of the repaired total places the break at that time.
    expect(shieldBreakSec).toBeCloseTo((20 * 20_000) / (100_000 + out.ehp), 9);
  });

  it("falls back to the reaction delay when it ends after the shield would break", () => {
    const out = repairEhpForWindow({
      repair: { layer: "armor", hpPerCycle: 250, cycleTimeSec: 1, reactionDelaySec: 8 },
      windowSec: 20,
      transmission: 0.5,
      shieldEhp: 20_000,
      baseTotalEhp: 100_000,
    });
    expect(out.activeSec).toBe(12);
    expect(out.ehp).toBeCloseTo(6_000, 6);
  });

  it("adds nothing for a zero window", () => {
    const out = repairEhpForWindow({
      repair: shieldRep,
      windowSec: 0,
      transmission: 0.25,
      shieldEhp: 1,
      baseTotalEhp: 1,
    });
    expect(out.ehp).toBe(0);
  });
});

describe("solver with target local repair", () => {
  const ark = targetPresetById.get("ark-coated-standard")!;
  const catalyst = attackerById.get("catalyst-t2")!;
  const shieldBooster: LocalRepairProfile = {
    layer: "shield",
    hpPerCycle: 1_200,
    cycleTimeSec: 4,
    reactionDelaySec: 0,
  };
  const baseOpts: CalculationOptions = {
    security: "0.5",
    concordState: "pulled",
    timingPresetId: "conservative",
    safetyMarginSec: 0,
    damageModel: "discrete-volley",
    onStargate: false,
    attritionPercent: 0,
    lootDropProbability: 0.5,
    supportCostIsk: 0,
  };
  const { security: _s, concordState: _c, ...matrixOpts } = baseOpts;

  it("needs more pilots in every security-matrix cell when the target repairs", () => {
    const plain = evaluateSecurityMatrix(ark.defense, catalyst, ammoByTypeId, concordTimingPresets, matrixOpts);
    const repairing = evaluateSecurityMatrix(ark.defense, catalyst, ammoByTypeId, concordTimingPresets, {
      ...matrixOpts,
      targetRepair: shieldBooster,
    });
    for (const sec of HIGH_SEC_RATINGS) {
      for (const state of ["pulled", "unpulled"] as const) {
        const a = plain[sec][state];
        const b = repairing[sec][state];
        expect(b.repair?.ehp).toBeGreaterThan(0);
        expect(b.totalEhp).toBe(a.totalEhp);
        expect(b.pilotsExact).toBeGreaterThan(a.pilotsExact);
        expect(b.pilotsExact).toBeCloseTo((a.totalEhp + b.repair!.ehp) / b.damagePerShip, 9);
      }
    }
  });

  it("adds repair EHP on the stargate path too", () => {
    const opts = { ...baseOpts, onStargate: true };
    const plain = evaluateSingleAttacker(ark.defense, catalyst, ammoByTypeId, concordTimingPresets, opts);
    const repairing = evaluateSingleAttacker(ark.defense, catalyst, ammoByTypeId, concordTimingPresets, {
      ...opts,
      targetRepair: shieldBooster,
    });
    expect(repairing.pilotsExact).toBeGreaterThan(plain.pilotsExact);
  });

  it("leaves results unchanged without a repair profile", () => {
    const plain = evaluateSingleAttacker(ark.defense, catalyst, ammoByTypeId, concordTimingPresets, baseOpts);
    expect(plain.repair).toBeUndefined();
    expect(plain.pilotsExact).toBe(plain.totalEhp / plain.damagePerShip);
    const mixed = evaluateMixedFleet(
      ark.defense,
      [{ attackerId: "catalyst-t2", count: 40 }],
      attackerById,
      ammoByTypeId,
      concordTimingPresets,
      baseOpts,
    );
    expect(mixed.tankHolds).toBe(false);
    expect(mixed.repair).toBeUndefined();
    expect(mixed.ttkSec).toBe(
      mixed.shield.timeToBreakSec! + mixed.armor.timeToBreakSec! + mixed.hull.timeToBreakSec!,
    );
  });

  it("lengthens mixed-fleet time-to-kill and shrinks the margin by the same amount", () => {
    const plainFiller = solveMixedFleetFiller(
      ark.defense,
      [],
      "catalyst-t2",
      attackerById,
      ammoByTypeId,
      concordTimingPresets,
      baseOpts,
    );
    const groups = [{ attackerId: "catalyst-t2", count: plainFiller.fillerRequired + 5 }];
    const plain = evaluateMixedFleet(ark.defense, groups, attackerById, ammoByTypeId, concordTimingPresets, baseOpts);
    const repairing = evaluateMixedFleet(ark.defense, groups, attackerById, ammoByTypeId, concordTimingPresets, {
      ...baseOpts,
      targetRepair: shieldBooster,
    });
    expect(plain.canKill).toBe(true);
    expect(repairing.ttkSec).toBeGreaterThan(plain.ttkSec);
    expect(plain.timeMarginSec - repairing.timeMarginSec).toBeCloseTo(repairing.ttkSec - plain.ttkSec, 9);
    expect(repairing.repair?.rateHpS).toBe(300);
    expect(repairing.repair?.activeSec).toBeCloseTo(repairing.ttkSec, 9);
  });

  it("reports the tank holding when repairs outpace the fleet", () => {
    const out = evaluateMixedFleet(
      ark.defense,
      [{ attackerId: "catalyst-t2", count: 3 }],
      attackerById,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, targetRepair: { ...shieldBooster, hpPerCycle: 1_000_000 } },
    );
    expect(out.canKill).toBe(false);
    expect(out.ttkSec).toBe(Number.POSITIVE_INFINITY);
    expect(out.tankHolds).toBe(true);
  });

  it("needs more filler pilots against a repairing target", () => {
    const run = (targetRepair?: LocalRepairProfile) =>
      solveMixedFleetFiller(
        ark.defense,
        [],
        "catalyst-t2",
        attackerById,
        ammoByTypeId,
        concordTimingPresets,
        { ...baseOpts, targetRepair },
      );
    const plain = run();
    const repairing = run(shieldBooster);
    expect(repairing.fillerExact).toBeGreaterThan(plain.fillerExact);
    expect(repairing.evaluationAtRequired.canKill).toBe(true);
  });
});

describe("layeredTimeToKill", () => {
  const layers = {
    shield: { hp: 10_000, effDps: 1_000 },
    armor: { hp: 8_000, effDps: 800 },
    hull: { hp: 6_000, effDps: 1_200 },
  };

  it("equals the plain Σ hp / effDps sum without a repair profile", () => {
    const out = layeredTimeToKill(layers);
    expect(out.shieldTimeSec).toBe(10_000 / 1_000);
    expect(out.armorTimeSec).toBe(8_000 / 800);
    expect(out.hullTimeSec).toBe(6_000 / 1_200);
    expect(out.ttkSec).toBe(10_000 / 1_000 + 8_000 / 800 + 6_000 / 1_200);
    expect(out.tankHolds).toBe(false);
  });

  it("slows the repaired phase and wastes fire on later phases", () => {
    const out = layeredTimeToKill(layers, {
      layer: "shield",
      hpPerCycle: 200,
      cycleTimeSec: 1,
      reactionDelaySec: 0,
    });
    // Shield: 10,000 / (1,000 − 200); armor and hull lose 20% of fire to re-stripping shields.
    expect(out.shieldTimeSec).toBeCloseTo(12.5, 9);
    expect(out.armorTimeSec).toBeCloseTo(8_000 / (800 * 0.8), 9);
    expect(out.hullTimeSec).toBeCloseTo(6_000 / (1_200 * 0.8), 9);
    expect(out.repairActiveSec).toBeCloseTo(out.ttkSec, 9);
  });

  it("applies the reaction delay inside a phase", () => {
    const out = layeredTimeToKill(layers, {
      layer: "shield",
      hpPerCycle: 500,
      cycleTimeSec: 1,
      reactionDelaySec: 4,
    });
    // 4 s at 1,000 removes 4,000; the remaining 6,000 at 500/s takes 12 s.
    expect(out.shieldTimeSec).toBeCloseTo(16, 9);
  });

  it("reports the tank holding when repairs match the fleet on the repaired layer", () => {
    const out = layeredTimeToKill(
      layers,
      { layer: "armor", hpPerCycle: 800, cycleTimeSec: 1, reactionDelaySec: 0 },
      25,
    );
    expect(out.shieldTimeSec).toBe(10);
    expect(out.armorTimeSec).toBe(Number.POSITIVE_INFINITY);
    expect(out.ttkSec).toBe(Number.POSITIVE_INFINITY);
    expect(out.tankHolds).toBe(true);
    expect(out.repairActiveSec).toBe(15);
  });
});
