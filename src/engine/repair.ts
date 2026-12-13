import { normalizeModuleName, parseRawFitLines, stackingPenalty } from "./fitter";
import type {
  FitParseOptions,
  LocalRepairProfile,
  RepairContribution,
  SdeRepairModule,
  TargetHullArchetype,
} from "./types";

/**
 * Target local self-repair (shield boosters, armor repairers).
 *
 * Repairs are modeled as a continuous rate r = hpPerCycle / cycleTimeSec (raw HP/s), starting
 * `reactionDelaySec` after the first shot. The cycle phase relative to the first volley is
 * unknown, so the continuous rate is the expected value under every damage model.
 * See docs/gank-calculator-spec.md ("Target local repair").
 */

/** Raw HP restored per second; 0 for a missing or degenerate profile. */
export function repairRate(profile: LocalRepairProfile | undefined): number {
  if (!profile) return 0;
  const { hpPerCycle, cycleTimeSec } = profile;
  if (!(hpPerCycle > 0) || !(cycleTimeSec > 0)) return 0;
  return hpPerCycle / cycleTimeSec;
}

export interface RepairWindowInput {
  repair: LocalRepairProfile;
  /** Effective engagement window T (s). The pilot solve assumes the kill lands exactly at T. */
  windowSec: number;
  /** Damage transmission of the repaired layer against the attacking profile (0..1]. */
  transmission: number;
  /** Buffer EHP of the shield layer against the attacking profile. */
  shieldEhp: number;
  /** Buffer EHP of all three layers against the attacking profile. */
  baseTotalEhp: number;
}

/**
 * Extra EHP a repairing target adds inside one window, for the single-attacker solve.
 *
 * Shield repairs: x = k · max(0, T − t0), where k = r / transmission.
 * Armor repairs start at max(t0, tS), where tS = T · S / (B + x) is when the shield breaks under
 * the constant damage rate that kills exactly at T. When tS ≥ t0, x is the positive root of
 * x² + (B − kT)·x − kT·(B − S) = 0; otherwise x = k · (T − t0).
 */
export function repairEhpForWindow(input: RepairWindowInput): RepairContribution {
  const { repair, windowSec: T, transmission, shieldEhp: S, baseTotalEhp: B } = input;
  const rate = repairRate(repair);
  const t0 = Math.max(0, repair.reactionDelaySec);
  const none: RepairContribution = { layer: repair.layer, rateHpS: rate, activeSec: 0, ehp: 0 };
  if (rate <= 0 || !(T > 0) || !(transmission > 0)) return none;

  const k = rate / transmission;
  const fromDelay = (): RepairContribution => {
    const activeSec = Math.max(0, T - t0);
    return { layer: repair.layer, rateHpS: rate, activeSec, ehp: k * activeSec };
  };

  if (repair.layer === "shield" || S <= 0 || B <= 0) return fromDelay();

  // Armor: repairs start once the shield breaks (self-consistent with the extra EHP itself).
  const kT = k * T;
  const b = B - kT;
  const disc = Math.sqrt(b * b + 4 * kT * Math.max(0, B - S));
  // Numerically stable form of (−b + disc) / 2 for both signs of b.
  const x = b >= 0 ? (2 * kT * Math.max(0, B - S)) / (b + disc) : (disc - b) / 2;
  const shieldBreakSec = (T * S) / (B + x);
  if (shieldBreakSec >= t0) {
    return { layer: repair.layer, rateHpS: rate, activeSec: T - shieldBreakSec, ehp: x };
  }
  return fromDelay();
}

/** Repair Systems skill: −5% armor repairer cycle time per level. */
const REPAIR_SYSTEMS_DURATION_PER_LEVEL = -0.05;

/**
 * Product of PostPercent bonuses with EVE stacking penalties: bonuses and maluses form separate
 * chains, each applied strongest first.
 */
function penalizedMultiplier(percents: readonly number[]): number {
  const chain = (values: number[]) =>
    values
      .sort((a, b) => Math.abs(b) - Math.abs(a))
      .reduce((mult, pct, i) => mult * (1 + (pct / 100) * stackingPenalty(i)), 1);
  return chain(percents.filter((p) => p > 0)) * chain(percents.filter((p) => p < 0));
}

/** Product of PostPercent bonuses on a stackable attribute (no stacking penalty). */
function plainMultiplier(percents: readonly number[]): number {
  return percents.reduce((mult, pct) => mult * (1 + pct / 100), 1);
}

export function buildRepairModuleLookup(
  catalog: readonly SdeRepairModule[],
): Map<string, SdeRepairModule> {
  const map = new Map<string, SdeRepairModule>();
  for (const mod of catalog) {
    map.set(normalizeModuleName(mod.names.en), mod);
    map.set(normalizeModuleName(mod.names.zh), mod);
  }
  return map;
}

/**
 * Local-repair profile of a pasted fit, following CCP dogma (verified via ESI on 2026-12-13):
 * - Amount: hull bonus per skill level (ship bonus, not penalized) × the stacking-penalized
 *   PostPercent bonuses on the repair amount from amplifiers, repair rigs and Bastion.
 * - Cycle time: Repair Systems −5%/level (armor only) × rig and Bastion duration bonuses; the
 *   duration attribute is stackable, so these are not penalized.
 * - Ancillary armor repairers are assumed loaded with nanite paste. Mutated (Abyssal) modules use
 *   the stats of their T2 analog (`statsFrom`), because killmails carry no mutated values.
 * - Bastion bonuses apply only while active modules are on (activeHardeners ≠ "off").
 * Several repair modules on one layer sum their rates; with both layers fitted, the layer with
 * the higher raw rate is kept. The profile is reported per cycle of the strongest module.
 */
export function computeRepairProfile(
  rawText: string,
  hull: TargetHullArchetype,
  repairCatalog: readonly SdeRepairModule[],
  options: Pick<FitParseOptions, "targetSkillLevel" | "activeHardeners"> &
    Partial<Pick<FitParseOptions, "implants" | "subsystemTypeId">>,
  lookup: Map<string, SdeRepairModule> = buildRepairModuleLookup(repairCatalog),
): LocalRepairProfile | undefined {
  const { items } = parseRawFitLines(rawText);
  const fitted: Array<{ mod: SdeRepairModule; qty: number }> = [];
  for (const item of items) {
    const mod = lookup.get(normalizeModuleName(item.cleanedName));
    if (mod) fitted.push({ mod, qty: item.quantity });
  }
  const level = options.targetSkillLevel;
  const bastionOn = options.activeHardeners !== "off";

  const amountBonuses = { shield: [] as number[], armor: [] as number[] };
  const durationBonuses = { shield: [] as number[], armor: [] as number[] };
  const repairers = { shield: [] as Array<{ mod: SdeRepairModule; qty: number }>, armor: [] as Array<{ mod: SdeRepairModule; qty: number }> };

  for (const { mod, qty } of fitted) {
    if (mod.kind === "bastion" && !bastionOn) continue;
    // Only one Bastion can be active at a time.
    const count = mod.kind === "bastion" ? 1 : qty;
    for (let i = 0; i < count; i += 1) {
      if (mod.shieldBoostAmountPct) amountBonuses.shield.push(mod.shieldBoostAmountPct);
      if (mod.armorRepairAmountPct) amountBonuses.armor.push(mod.armorRepairAmountPct);
      if (mod.shieldBoostDurationPct) durationBonuses.shield.push(mod.shieldBoostDurationPct);
      if (mod.armorRepairDurationPct) durationBonuses.armor.push(mod.armorRepairDurationPct);
    }
    if (mod.kind === "shield-booster" || mod.kind === "ancillary-shield-booster") {
      repairers.shield.push({ mod, qty });
    } else if (mod.kind === "armor-repairer" || mod.kind === "ancillary-armor-repairer") {
      repairers.armor.push({ mod, qty });
    }
  }

  // T3 defensive subsystem: a pasted subsystem wins over the option (same rule as the fitter).
  const pastedNames = new Set(items.map((item) => normalizeModuleName(item.cleanedName)));
  const subsystem =
    hull.subsystems?.find(
      (sub) =>
        pastedNames.has(normalizeModuleName(sub.names.en)) ||
        pastedNames.has(normalizeModuleName(sub.names.zh)),
    ) ??
    hull.subsystems?.find((sub) => sub.typeId === options.subsystemTypeId) ??
    hull.subsystems?.[0];
  // Hull, subsystem and implant bonuses are ship/implant modifiers: not stacking-penalized.
  const hullAmount = {
    shield:
      (1 + (hull.hullBonuses?.shieldBoostBonusPerLevel ?? 0) * level) *
      (1 + (subsystem?.shieldBoostBonusPerLevel ?? 0) * level) *
      (options.implants?.shieldBoostAmountMultiplier ?? 1),
    armor:
      (1 + (hull.hullBonuses?.armorRepairBonusPerLevel ?? 0) * level) *
      (1 + (subsystem?.armorRepairBonusPerLevel ?? 0) * level) *
      (options.implants?.armorRepairAmountMultiplier ?? 1),
  };
  const skillDuration = { shield: 1, armor: 1 + REPAIR_SYSTEMS_DURATION_PER_LEVEL * level };

  const layerProfile = (layer: "shield" | "armor"): LocalRepairProfile | undefined => {
    const list = repairers[layer];
    if (list.length === 0) return undefined;
    const amountMult = hullAmount[layer] * penalizedMultiplier(amountBonuses[layer]);
    const durationMult = skillDuration[layer] * plainMultiplier(durationBonuses[layer]);
    let rate = 0;
    let strongest: { hp: number; cycle: number; rate: number } | undefined;
    for (const { mod, qty } of list) {
      if (!(mod.hpPerCycle && mod.cycleTimeSec)) continue;
      const hp = mod.hpPerCycle * (mod.chargedMultiplier ?? 1) * amountMult;
      const cycle = mod.cycleTimeSec * durationMult;
      const moduleRate = hp / cycle;
      rate += moduleRate * qty;
      if (!strongest || moduleRate > strongest.rate) strongest = { hp, cycle, rate: moduleRate };
    }
    if (!strongest || rate <= 0) return undefined;
    return {
      layer,
      hpPerCycle: rate * strongest.cycle,
      cycleTimeSec: strongest.cycle,
      reactionDelaySec: 0,
    };
  };

  const shield = layerProfile("shield");
  const armor = layerProfile("armor");
  if (shield && armor) return repairRate(shield) >= repairRate(armor) ? shield : armor;
  return shield ?? armor;
}

export interface LayerPhase {
  /** Raw HP of the layer. */
  hp: number;
  /** Raw HP the fleet removes from this layer per second (Σ group DPS × layer transmission). */
  effDps: number;
}

export interface LayeredTtkResult {
  shieldTimeSec: number;
  armorTimeSec: number;
  hullTimeSec: number;
  ttkSec: number;
  /** True when, once repairs run, the fleet can no longer out-damage them. */
  tankHolds: boolean;
  /** Seconds repairs ran before the kill (or until `horizonSec` when there is no kill). */
  repairActiveSec: number;
}

/**
 * Time to strip shield → armor → hull with an optional repair on one layer, for the mixed fleet.
 * - During the repaired layer's own phase the net removal rate is effDps − r once t ≥ t0.
 * - In later phases a fraction w = r / effDps(repaired layer) of fire re-strips the repaired
 *   layer (damage always lands on the outermost layer first), so the rate is effDps · (1 − w).
 * Without a repair this reduces exactly to Σ hp / effDps.
 */
export function layeredTimeToKill(
  layers: { shield: LayerPhase; armor: LayerPhase; hull: LayerPhase },
  repair?: LocalRepairProfile,
  horizonSec = 0,
): LayeredTtkResult {
  const order = ["shield", "armor", "hull"] as const;
  const rate = repairRate(repair);

  if (!repair || rate <= 0) {
    const plain = (layer: LayerPhase) =>
      layer.hp <= 0 ? 0 : layer.effDps > 0 ? layer.hp / layer.effDps : Number.POSITIVE_INFINITY;
    const shieldTimeSec = plain(layers.shield);
    const armorTimeSec = plain(layers.armor);
    const hullTimeSec = plain(layers.hull);
    return {
      shieldTimeSec,
      armorTimeSec,
      hullTimeSec,
      ttkSec: shieldTimeSec + armorTimeSec + hullTimeSec,
      tankHolds: false,
      repairActiveSec: 0,
    };
  }

  const t0 = Math.max(0, repair.reactionDelaySec);
  const repairedIndex = order.indexOf(repair.layer);
  const repairedDps = layers[repair.layer].effDps;
  const wasteFraction = repairedDps > 0 ? rate / repairedDps : Number.POSITIVE_INFINITY;

  const times: number[] = [];
  let clock = 0;
  let tankHolds = false;
  let repairPhaseStart = Number.POSITIVE_INFINITY;

  for (let i = 0; i < order.length; i += 1) {
    const layer = layers[order[i]];
    if (i === repairedIndex) repairPhaseStart = clock;
    if (!Number.isFinite(clock)) {
      times.push(Number.POSITIVE_INFINITY);
      continue;
    }
    if (layer.hp <= 0) {
      times.push(0);
      continue;
    }
    const before = layer.effDps;
    const after =
      i === repairedIndex
        ? layer.effDps - rate
        : i > repairedIndex
          ? layer.effDps * (1 - wasteFraction)
          : layer.effDps;

    let phase: number;
    if (clock >= t0) {
      phase = after > 0 ? layer.hp / after : Number.POSITIVE_INFINITY;
    } else {
      const removedBeforeT0 = before * (t0 - clock);
      if (before > 0 && removedBeforeT0 >= layer.hp) {
        phase = layer.hp / before;
      } else {
        const remaining = layer.hp - Math.max(0, removedBeforeT0);
        phase = after > 0 ? t0 - clock + remaining / after : Number.POSITIVE_INFINITY;
      }
    }
    if (!Number.isFinite(phase) && before > 0 && after <= 0) tankHolds = true;
    times.push(phase);
    clock += phase;
  }

  const ttkSec = times[0] + times[1] + times[2];
  const end = Number.isFinite(ttkSec) ? ttkSec : horizonSec;
  const repairStart = Math.max(t0, repairPhaseStart);
  const repairActiveSec = Number.isFinite(repairStart) ? Math.max(0, end - repairStart) : 0;

  return {
    shieldTimeSec: times[0],
    armorTimeSec: times[1],
    hullTimeSec: times[2],
    ttkSec,
    tankHolds,
    repairActiveSec,
  };
}
