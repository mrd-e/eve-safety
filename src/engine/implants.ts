import type { ImplantSet, TargetImplantEffects } from "./types";

/**
 * Set strength: every implant's set-bonus attribute multiplies (PreMul) the bonus of every
 * implant in the set, so each bonus is scaled by the product of all set multipliers
 * (a full high-grade set: 1.15^5 x 1.5 = 3.017).
 */
export function implantSetStrength(set: ImplantSet): number {
  return set.implants.reduce((acc, implant) => acc * implant.setMultiplier, 1);
}

/** Ship multiplier of a full set: product of (1 + scaled bonus / 100); implants are not stacking-penalized. */
export function implantSetMultiplier(set: ImplantSet): number {
  const strength = implantSetStrength(set);
  return set.implants.reduce((acc, implant) => acc * (1 + (implant.bonusPct * strength) / 100), 1);
}

export function implantEffectsForSet(set: ImplantSet): TargetImplantEffects {
  const multiplier = implantSetMultiplier(set);
  switch (set.affects) {
    case "armorHp":
      return { setId: set.id, armorHpMultiplier: multiplier };
    case "shieldHp":
      return { setId: set.id, shieldHpMultiplier: multiplier };
    case "shieldBoostAmount":
      return { setId: set.id, shieldBoostAmountMultiplier: multiplier };
    case "armorRepairAmount":
      return { setId: set.id, armorRepairAmountMultiplier: multiplier };
  }
}
