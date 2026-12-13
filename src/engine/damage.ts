import type {
  DamageProfile,
  DefenseLayer,
  LayerBreakdown,
  ResistProfile,
  TargetDefense,
  TargetEhpResult,
} from "./types";

const DAMAGE_TYPES = ["em", "thermal", "kinetic", "explosive"] as const;
const MAX_RESIST = 0.9999;

export function normalizeDamageProfile(raw: DamageProfile): DamageProfile {
  for (const key of DAMAGE_TYPES) {
    if (!Number.isFinite(raw[key]) || raw[key] < 0) {
      throw new Error(`Invalid negative or non-finite damage component: ${key}=${raw[key]}`);
    }
  }
  const sum = raw.em + raw.thermal + raw.kinetic + raw.explosive;
  if (sum <= 0) {
    throw new Error("DamageProfile must have a positive sum.");
  }
  return {
    em: raw.em / sum,
    thermal: raw.thermal / sum,
    kinetic: raw.kinetic / sum,
    explosive: raw.explosive / sum,
  };
}

export function isNormalizedDamageProfile(
  profile: DamageProfile,
  tolerance = 1e-6,
): boolean {
  for (const key of DAMAGE_TYPES) {
    if (!Number.isFinite(profile[key]) || profile[key] < 0) {
      return false;
    }
  }
  const sum = profile.em + profile.thermal + profile.kinetic + profile.explosive;
  return Math.abs(sum - 1) <= tolerance;
}

export function clampResist(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid resistance value: ${value}`);
  }
  if (value < 0) return 0;
  if (value >= 1) return MAX_RESIST;
  return value;
}

export function computeTransmissionFactor(
  resists: ResistProfile,
  damageProfile: DamageProfile,
): number {
  const p = isNormalizedDamageProfile(damageProfile)
    ? damageProfile
    : normalizeDamageProfile(damageProfile);

  return (
    p.em * (1 - clampResist(resists.em)) +
    p.thermal * (1 - clampResist(resists.thermal)) +
    p.kinetic * (1 - clampResist(resists.kinetic)) +
    p.explosive * (1 - clampResist(resists.explosive))
  );
}

export function computeLayerEhp(
  layer: DefenseLayer,
  damageProfile: DamageProfile,
): LayerBreakdown {
  const rawHp = Math.max(0, layer.hp);
  const transmissionFactor = computeTransmissionFactor(layer.resists, damageProfile);
  const ehp = rawHp === 0 ? 0 : rawHp / transmissionFactor;
  return {
    rawHp,
    transmissionFactor,
    ehp,
  };
}

export function computeTargetEhp(
  defense: TargetDefense,
  damageProfile: DamageProfile,
): TargetEhpResult {
  const shield = computeLayerEhp(defense.shield, damageProfile);
  const armor = computeLayerEhp(defense.armor, damageProfile);
  const hull = computeLayerEhp(defense.hull, damageProfile);
  return {
    shield,
    armor,
    hull,
    totalEhp: shield.ehp + armor.ehp + hull.ehp,
  };
}
