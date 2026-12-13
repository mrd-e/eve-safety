import { resolveResponseWindow, HIGH_SEC_RATINGS } from "./concord";
import { computeTargetEhp, computeTransmissionFactor, normalizeDamageProfile } from "./damage";
import { layeredTimeToKill, repairEhpForWindow, repairRate } from "./repair";
import {
  computeAttackerDamage,
  DEFAULT_GATE_GUN_TTK_SEC,
  GATE_GUN_LOCK_DELAY_SEC,
} from "./volley";
import type {
  AttackerPreset,
  CalculationOptions,
  ConcordState,
  ConcordTimingPreset,
  DamageProfile,
  FleetGroupInput,
  HighSecRating,
  MixedFleetResult,
  MixedFleetSolveResult,
  SdeAmmo,
  SingleAttackerResult,
  TargetDefense,
} from "./types";

const EPSILON = 1e-9;

export function resolveAttackerDamageProfile(
  attacker: AttackerPreset,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  ammoTypeIdOverride?: number,
): DamageProfile {
  const ammoId = ammoTypeIdOverride ?? attacker.defaultAmmoTypeId;
  if (ammoTypeIdOverride !== undefined) {
    const ammo = ammoMap.get(ammoTypeIdOverride);
    if (ammo) return normalizeDamageProfile(ammo.damageProfile);
  }
  if (attacker.damageProfileOverride) {
    return normalizeDamageProfile(attacker.damageProfileOverride);
  }
  const ammo = ammoMap.get(ammoId);
  if (ammo) {
    return normalizeDamageProfile(ammo.damageProfile);
  }
  throw new Error(
    `Cannot resolve damage profile for attacker "${attacker.id}" (ammoTypeId=${ammoId}).`,
  );
}

interface StargateFleetDamageSummary {
  pilotsExact: number;
  pilotsRequired: number;
  totalDamageAtRequired: number;
  gateGunShipsKilled: number;
  gateGunDamageLostPercent: number;
}

function solveHomogeneousWithStargate(
  totalEhp: number,
  fullDamagePerShip: number,
  attacker: AttackerPreset,
  effectiveWindowSec: number,
  options: CalculationOptions,
  staggerDelaySec?: number,
  applicationOverride?: number,
): StargateFleetDamageSummary {
  if (totalEhp <= 0) {
    return {
      pilotsExact: 0,
      pilotsRequired: 0,
      totalDamageAtRequired: 0,
      gateGunShipsKilled: 0,
      gateGunDamageLostPercent: 0,
    };
  }

  if (fullDamagePerShip <= 0) {
    return {
      pilotsExact: Number.POSITIVE_INFINITY,
      pilotsRequired: Number.POSITIVE_INFINITY,
      totalDamageAtRequired: 0,
      gateGunShipsKilled: 0,
      gateGunDamageLostPercent: 0,
    };
  }

  if (!options.onStargate) {
    const pilotsExact = totalEhp / fullDamagePerShip;
    const pilotsRequired = Math.ceil(pilotsExact);
    return {
      pilotsExact,
      pilotsRequired,
      totalDamageAtRequired: pilotsRequired * fullDamagePerShip,
      gateGunShipsKilled: 0,
      gateGunDamageLostPercent: 0,
    };
  }

  const ttkShip = Math.max(0.5, attacker.gateGunTimeToKillSec ?? DEFAULT_GATE_GUN_TTK_SEC);
  const killedDamages: number[] = [];
  let deathTime = GATE_GUN_LOCK_DELAY_SEC + ttkShip;

  while (deathTime < effectiveWindowSec - EPSILON) {
    const partial = computeAttackerDamage({
      attacker,
      windowSec: deathTime,
      damageModel: options.damageModel,
      staggerDelaySec,
      applicationOverride,
      attritionPercent: options.attritionPercent,
    }).damagePerShip;
    killedDamages.push(partial);
    deathTime += ttkShip;
  }

  const kMax = killedDamages.length;
  if (kMax === 0) {
    const pilotsExact = totalEhp / fullDamagePerShip;
    const pilotsRequired = Math.ceil(pilotsExact);
    return {
      pilotsExact,
      pilotsRequired,
      totalDamageAtRequired: pilotsRequired * fullDamagePerShip,
      gateGunShipsKilled: 0,
      gateGunDamageLostPercent: 0,
    };
  }

  // Check if target dies within the first kMax ships (all of which get hit by gate guns)
  let cumulative = 0;
  for (let n = 1; n <= kMax; n += 1) {
    const prev = cumulative;
    const dmgN = killedDamages[n - 1];
    cumulative += dmgN;
    if (cumulative >= totalEhp - EPSILON) {
      const frac = dmgN > 0 ? (totalEhp - prev) / dmgN : 1;
      const pilotsExact = n - 1 + Math.max(0, Math.min(1, frac));
      const idealDamage = n * fullDamagePerShip;
      return {
        pilotsExact,
        pilotsRequired: n,
        totalDamageAtRequired: cumulative,
        gateGunShipsKilled: n,
        gateGunDamageLostPercent:
          idealDamage > 0 ? Math.max(0, (1 - cumulative / idealDamage) * 100) : 0,
      };
    }
  }

  // Remaining EHP is cleared by surviving ships dealing fullDamagePerShip each
  const remainingEhp = totalEhp - cumulative;
  const survivingExact = remainingEhp / fullDamagePerShip;
  const pilotsExact = kMax + survivingExact;
  const pilotsRequired = Math.ceil(pilotsExact - EPSILON);
  const survivingInt = Math.max(0, pilotsRequired - kMax);
  const totalDamageAtRequired = cumulative + survivingInt * fullDamagePerShip;
  const idealDamage = pilotsRequired * fullDamagePerShip;

  return {
    pilotsExact,
    pilotsRequired,
    totalDamageAtRequired,
    gateGunShipsKilled: kMax,
    gateGunDamageLostPercent:
      idealDamage > 0 ? Math.max(0, (1 - totalDamageAtRequired / idealDamage) * 100) : 0,
  };
}

export function evaluateSingleAttacker(
  targetDefense: TargetDefense,
  attacker: AttackerPreset,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  concordPresets: readonly ConcordTimingPreset[],
  options: CalculationOptions,
  ammoTypeIdOverride?: number,
  staggerDelaySec?: number,
  applicationOverride?: number,
): SingleAttackerResult {
  const damageProfile = resolveAttackerDamageProfile(attacker, ammoMap, ammoTypeIdOverride);
  const { responseWindowSec, effectiveWindowSec } = resolveResponseWindow(concordPresets, options);
  const ehp = computeTargetEhp(targetDefense, damageProfile);
  const repair =
    options.targetRepair && repairRate(options.targetRepair) > 0
      ? repairEhpForWindow({
          repair: options.targetRepair,
          windowSec: effectiveWindowSec,
          transmission: ehp[options.targetRepair.layer].transmissionFactor,
          shieldEhp: ehp.shield.ehp,
          baseTotalEhp: ehp.totalEhp,
        })
      : undefined;
  const ehpToKill = ehp.totalEhp + (repair?.ehp ?? 0);

  const dmgOut = computeAttackerDamage({
    attacker,
    windowSec: effectiveWindowSec,
    damageModel: options.damageModel,
    staggerDelaySec,
    applicationOverride,
    attritionPercent: options.attritionPercent,
  });

  const solved = solveHomogeneousWithStargate(
    ehpToKill,
    dmgOut.damagePerShip,
    attacker,
    effectiveWindowSec,
    options,
    staggerDelaySec,
    applicationOverride,
  );

  const overkillPercent =
    Number.isFinite(solved.pilotsRequired) && ehpToKill > 0 && solved.pilotsRequired > 0
      ? (solved.totalDamageAtRequired / ehpToKill - 1) * 100
      : 0;

  const totalFleetCostIsk = Number.isFinite(solved.pilotsRequired)
    ? solved.pilotsRequired * attacker.estimatedCostIsk
    : Number.POSITIVE_INFINITY;

  const iskPerMillionEhp =
    Number.isFinite(totalFleetCostIsk) && ehpToKill > 0
      ? totalFleetCostIsk / (ehpToKill / 1_000_000)
      : Number.POSITIVE_INFINITY;

  const dropProb = options.lootDropProbability > 0 ? options.lootDropProbability : 0.5;
  const breakevenLootIsk = Number.isFinite(totalFleetCostIsk)
    ? (totalFleetCostIsk + Math.max(0, options.supportCostIsk)) / dropProb
    : Number.POSITIVE_INFINITY;

  return {
    attackerId: attacker.id,
    damageProfile,
    responseWindowSec,
    effectiveWindowSec,
    shotsLanded: dmgOut.shotsLanded,
    damagePerShip: dmgOut.damagePerShip,
    shield: ehp.shield,
    armor: ehp.armor,
    hull: ehp.hull,
    totalEhp: ehp.totalEhp,
    ...(repair ? { repair } : {}),
    pilotsExact: solved.pilotsExact,
    pilotsRequired: solved.pilotsRequired,
    overkillPercent,
    gateGunShipsKilled: solved.gateGunShipsKilled,
    gateGunDamageLostPercent: solved.gateGunDamageLostPercent,
    totalFleetCostIsk,
    iskPerMillionEhp,
    breakevenLootIsk,
  };
}

export type SecurityMatrix = Record<
  HighSecRating,
  Record<Extract<ConcordState, "pulled" | "unpulled">, SingleAttackerResult>
>;

export function evaluateSecurityMatrix(
  targetDefense: TargetDefense,
  attacker: AttackerPreset,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  concordPresets: readonly ConcordTimingPreset[],
  baseOptions: Omit<CalculationOptions, "security" | "concordState" | "customResponseTimeSec">,
  ammoTypeIdOverride?: number,
): SecurityMatrix {
  const matrix = {} as SecurityMatrix;
  for (const sec of HIGH_SEC_RATINGS) {
    matrix[sec] = {
      pulled: evaluateSingleAttacker(
        targetDefense,
        attacker,
        ammoMap,
        concordPresets,
        { ...baseOptions, security: sec, concordState: "pulled" },
        ammoTypeIdOverride,
      ),
      unpulled: evaluateSingleAttacker(
        targetDefense,
        attacker,
        ammoMap,
        concordPresets,
        { ...baseOptions, security: sec, concordState: "unpulled" },
        ammoTypeIdOverride,
      ),
    };
  }
  return matrix;
}

interface ResolvedGroupTotal {
  attacker: AttackerPreset;
  count: number;
  damageProfile: DamageProfile;
  totalGroupDamage: number;
  groupEffectiveDps: number;
}

function resolveMixedGroupTotals(
  groups: readonly FleetGroupInput[],
  attackerMap: ReadonlyMap<string, AttackerPreset>,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  effectiveWindowSec: number,
  options: CalculationOptions,
): { totals: ResolvedGroupTotal[]; gateGunShipsKilled: number } {
  const active = groups
    .filter((g) => g.count > 0)
    .map((group) => {
      const attacker = attackerMap.get(group.attackerId);
      if (!attacker) {
        throw new Error(`Unknown attackerId "${group.attackerId}" in fleet group.`);
      }
      return { group, attacker };
    });

  // On a stargate, sort most fragile hulls first (conservative FC assumption)
  if (options.onStargate) {
    active.sort(
      (a, b) =>
        (a.attacker.gateGunTimeToKillSec ?? DEFAULT_GATE_GUN_TTK_SEC) -
        (b.attacker.gateGunTimeToKillSec ?? DEFAULT_GATE_GUN_TTK_SEC),
    );
  }

  let gateClock = GATE_GUN_LOCK_DELAY_SEC;
  let gateGunShipsKilled = 0;
  const totals: ResolvedGroupTotal[] = [];

  for (const { group, attacker } of active) {
    const damageProfile = resolveAttackerDamageProfile(attacker, ammoMap, group.ammoTypeId);
    const fullDamagePerShip = computeAttackerDamage({
      attacker,
      windowSec: effectiveWindowSec,
      damageModel: options.damageModel,
      staggerDelaySec: group.staggerDelaySec,
      applicationOverride: group.applicationOverride,
      attritionPercent: options.attritionPercent,
    }).damagePerShip;

    let totalGroupDamage = 0;
    if (!options.onStargate) {
      totalGroupDamage = group.count * fullDamagePerShip;
    } else {
      const ttkShip = Math.max(0.5, attacker.gateGunTimeToKillSec ?? DEFAULT_GATE_GUN_TTK_SEC);
      let remainingCount = group.count;

      while (remainingCount > 0 && gateClock + ttkShip < effectiveWindowSec - EPSILON) {
        const shipFraction = Math.min(1, remainingCount);
        gateClock += ttkShip * shipFraction;
        const partial = computeAttackerDamage({
          attacker,
          windowSec: gateClock,
          damageModel: options.damageModel,
          staggerDelaySec: group.staggerDelaySec,
          applicationOverride: group.applicationOverride,
          attritionPercent: options.attritionPercent,
        }).damagePerShip;
        totalGroupDamage += shipFraction * partial;
        if (shipFraction >= 1 - EPSILON) {
          gateGunShipsKilled += 1;
        }
        remainingCount -= shipFraction;
      }

      if (remainingCount > 0) {
        totalGroupDamage += remainingCount * fullDamagePerShip;
      }
    }

    totals.push({
      attacker,
      count: group.count,
      damageProfile,
      totalGroupDamage,
      groupEffectiveDps: effectiveWindowSec > 0 ? totalGroupDamage / effectiveWindowSec : 0,
    });
  }

  return { totals, gateGunShipsKilled };
}

function evaluateTotalsAgainstDefense(
  targetDefense: TargetDefense,
  totals: readonly ResolvedGroupTotal[],
  gateGunShipsKilled: number,
  responseWindowSec: number,
  effectiveWindowSec: number,
  options: CalculationOptions,
): MixedFleetResult {
  let rawEm = 0;
  let rawTh = 0;
  let rawKi = 0;
  let rawEx = 0;
  let totalRawDamageInWindow = 0;

  let effShieldDps = 0;
  let effArmorDps = 0;
  let effHullDps = 0;
  let totalFleetCostIsk = 0;

  for (const item of totals) {
    totalRawDamageInWindow += item.totalGroupDamage;
    rawEm += item.totalGroupDamage * item.damageProfile.em;
    rawTh += item.totalGroupDamage * item.damageProfile.thermal;
    rawKi += item.totalGroupDamage * item.damageProfile.kinetic;
    rawEx += item.totalGroupDamage * item.damageProfile.explosive;

    effShieldDps +=
      item.groupEffectiveDps * computeTransmissionFactor(targetDefense.shield.resists, item.damageProfile);
    effArmorDps +=
      item.groupEffectiveDps * computeTransmissionFactor(targetDefense.armor.resists, item.damageProfile);
    effHullDps +=
      item.groupEffectiveDps * computeTransmissionFactor(targetDefense.hull.resists, item.damageProfile);

    totalFleetCostIsk += item.count * item.attacker.estimatedCostIsk;
  }

  const combinedDamageProfile: DamageProfile =
    totalRawDamageInWindow > 0
      ? normalizeDamageProfile({ em: rawEm, thermal: rawTh, kinetic: rawKi, explosive: rawEx })
      : { em: 0.25, thermal: 0.25, kinetic: 0.25, explosive: 0.25 };

  const ehp = computeTargetEhp(targetDefense, combinedDamageProfile);

  const targetRepair =
    options.targetRepair && repairRate(options.targetRepair) > 0 ? options.targetRepair : undefined;
  const timing = layeredTimeToKill(
    {
      shield: { hp: targetDefense.shield.hp, effDps: effShieldDps },
      armor: { hp: targetDefense.armor.hp, effDps: effArmorDps },
      hull: { hp: targetDefense.hull.hp, effDps: effHullDps },
    },
    targetRepair,
    effectiveWindowSec,
  );
  const shieldTime = timing.shieldTimeSec;
  const armorTime = timing.armorTimeSec;
  const hullTime = timing.hullTimeSec;
  const repair = targetRepair
    ? {
        layer: targetRepair.layer,
        rateHpS: repairRate(targetRepair),
        activeSec: timing.repairActiveSec,
        ehp:
          (repairRate(targetRepair) * timing.repairActiveSec) /
          ehp[targetRepair.layer].transmissionFactor,
      }
    : undefined;

  const ttkSec = timing.ttkSec;
  const canKill = Number.isFinite(ttkSec) && ttkSec <= effectiveWindowSec + EPSILON;
  const timeMarginSec = Number.isFinite(ttkSec) ? effectiveWindowSec - ttkSec : Number.NEGATIVE_INFINITY;

  const dropProb = options.lootDropProbability > 0 ? options.lootDropProbability : 0.5;
  const breakevenLootIsk = (totalFleetCostIsk + Math.max(0, options.supportCostIsk)) / dropProb;

  return {
    responseWindowSec,
    effectiveWindowSec,
    combinedDamageProfile,
    totalRawDamageInWindow,
    shield: { ...ehp.shield, timeToBreakSec: shieldTime },
    armor: { ...ehp.armor, timeToBreakSec: armorTime },
    hull: { ...ehp.hull, timeToBreakSec: hullTime },
    totalEhp: ehp.totalEhp,
    ttkSec,
    canKill,
    timeMarginSec,
    tankHolds: timing.tankHolds,
    ...(repair ? { repair } : {}),
    gateGunShipsKilled,
    totalFleetCostIsk,
    breakevenLootIsk,
  };
}

export function evaluateMixedFleet(
  targetDefense: TargetDefense,
  groups: readonly FleetGroupInput[],
  attackerMap: ReadonlyMap<string, AttackerPreset>,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  concordPresets: readonly ConcordTimingPreset[],
  options: CalculationOptions,
): MixedFleetResult {
  const { responseWindowSec, effectiveWindowSec } = resolveResponseWindow(concordPresets, options);
  const { totals, gateGunShipsKilled } = resolveMixedGroupTotals(
    groups,
    attackerMap,
    ammoMap,
    effectiveWindowSec,
    options,
  );
  return evaluateTotalsAgainstDefense(
    targetDefense,
    totals,
    gateGunShipsKilled,
    responseWindowSec,
    effectiveWindowSec,
    options,
  );
}

export function solveMixedFleetFiller(
  targetDefense: TargetDefense,
  fixedGroups: readonly FleetGroupInput[],
  fillerAttackerId: string,
  attackerMap: ReadonlyMap<string, AttackerPreset>,
  ammoMap: ReadonlyMap<number, SdeAmmo>,
  concordPresets: readonly ConcordTimingPreset[],
  options: CalculationOptions,
  fillerAmmoTypeId?: number,
  fillerStaggerDelaySec?: number,
  fillerApplicationOverride?: number,
): MixedFleetSolveResult {
  const { responseWindowSec, effectiveWindowSec } = resolveResponseWindow(concordPresets, options);
  const fixedEval = evaluateMixedFleet(
    targetDefense,
    fixedGroups,
    attackerMap,
    ammoMap,
    concordPresets,
    options,
  );

  if (fixedEval.canKill) {
    return {
      fillerAttackerId,
      fillerExact: 0,
      fillerRequired: 0,
      evaluationAtRequired: fixedEval,
    };
  }

  const filler = attackerMap.get(fillerAttackerId);
  if (!filler) {
    throw new Error(`Unknown fillerAttackerId "${fillerAttackerId}".`);
  }

  const fillerDmg = computeAttackerDamage({
    attacker: filler,
    windowSec: effectiveWindowSec,
    damageModel: options.damageModel,
    staggerDelaySec: fillerStaggerDelaySec,
    applicationOverride: fillerApplicationOverride,
    attritionPercent: options.attritionPercent,
  });

  if (fillerDmg.damagePerShip <= 0 || effectiveWindowSec <= 0) {
    return {
      fillerAttackerId,
      fillerExact: Number.POSITIVE_INFINITY,
      fillerRequired: Number.POSITIVE_INFINITY,
      evaluationAtRequired: fixedEval,
    };
  }

  const evalWithFiller = (count: number): MixedFleetResult => {
    const combinedGroups: FleetGroupInput[] = [
      ...fixedGroups,
      {
        attackerId: fillerAttackerId,
        ammoTypeId: fillerAmmoTypeId,
        count,
        staggerDelaySec: fillerStaggerDelaySec,
        applicationOverride: fillerApplicationOverride,
      },
    ];
    const { totals, gateGunShipsKilled } = resolveMixedGroupTotals(
      combinedGroups,
      attackerMap,
      ammoMap,
      effectiveWindowSec,
      options,
    );
    return evaluateTotalsAgainstDefense(
      targetDefense,
      totals,
      gateGunShipsKilled,
      responseWindowSec,
      effectiveWindowSec,
      options,
    );
  };

  let lo = 0;
  let hi = 1;
  while (hi < 1_000_000 && !evalWithFiller(hi).canKill) {
    hi *= 2;
  }

  if (!evalWithFiller(hi).canKill) {
    return {
      fillerAttackerId,
      fillerExact: Number.POSITIVE_INFINITY,
      fillerRequired: Number.POSITIVE_INFINITY,
      evaluationAtRequired: fixedEval,
    };
  }

  for (let iter = 0; iter < 55; iter += 1) {
    const mid = (lo + hi) / 2;
    if (evalWithFiller(mid).canKill) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  const fillerExact = hi;
  const fillerRequired = Math.ceil(fillerExact - EPSILON);
  const evaluationAtRequired = evalWithFiller(fillerRequired);

  return {
    fillerAttackerId,
    fillerExact,
    fillerRequired,
    evaluationAtRequired,
  };
}
