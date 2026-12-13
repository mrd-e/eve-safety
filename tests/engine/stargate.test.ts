import { describe, expect, it } from "vitest";
import { evaluateSingleAttacker, solveMixedFleetFiller } from "../../src/engine";
import type { CalculationOptions } from "../../src/engine/types";
import {
  ammoByTypeId,
  attackerById,
  concordTimingPresets,
  targetPresetById,
} from "../../src/data";

describe("Stargate Sentry Gun Attrition Model", () => {
  const coatedArk = targetPresetById.get("ark-coated-standard")!;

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

  it("increases required pilots for fragile Polarized Bombers on a 0.5 Pulled stargate", () => {
    const polHound = attackerById.get("hound-t2-pol")!;
    const offGate = evaluateSingleAttacker(
      coatedArk.defense,
      polHound,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: false },
    );
    const onGate = evaluateSingleAttacker(
      coatedArk.defense,
      polHound,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: true },
    );

    expect(offGate.gateGunShipsKilled).toBe(0);
    expect(onGate.gateGunShipsKilled).toBeGreaterThanOrEqual(4);
    expect(onGate.gateGunDamageLostPercent).toBeGreaterThan(0);
    expect(onGate.pilotsExact).toBeGreaterThan(offGate.pilotsExact);
    expect(onGate.pilotsRequired).toBeGreaterThan(offGate.pilotsRequired);
  });

  it("imposes zero gate-gun deaths on standard T2 Talos within a 24s window, while Polarized Talos takes attrition", () => {
    const t2Talos = attackerById.get("talos-t2")!;
    const polTalos = attackerById.get("talos-t2-pol")!;

    const t2Gate = evaluateSingleAttacker(
      coatedArk.defense,
      t2Talos,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: true },
    );
    const polGate = evaluateSingleAttacker(
      coatedArk.defense,
      polTalos,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: true },
    );

    expect(t2Gate.gateGunShipsKilled).toBe(0);
    expect(polGate.gateGunShipsKilled).toBe(1);
    expect(polGate.gateGunDamageLostPercent).toBeGreaterThan(0);
  });

  it("increases required filler pilots in mixed fleets on a stargate", () => {
    const offGate = solveMixedFleetFiller(
      coatedArk.defense,
      [{ attackerId: "hound-t2-pol", count: 8 }],
      "catalyst-t2",
      attackerById,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: false },
    );
    const onGate = solveMixedFleetFiller(
      coatedArk.defense,
      [{ attackerId: "hound-t2-pol", count: 8 }],
      "catalyst-t2",
      attackerById,
      ammoByTypeId,
      concordTimingPresets,
      { ...baseOpts, onStargate: true },
    );

    expect(onGate.evaluationAtRequired.gateGunShipsKilled).toBeGreaterThan(0);
    expect(onGate.fillerExact).toBeGreaterThan(offGate.fillerExact);
    expect(onGate.evaluationAtRequired.canKill).toBe(true);
  });
});
