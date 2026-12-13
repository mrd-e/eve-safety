export type Locale = "en" | "zh";

export interface LocalizedText {
  en: string;
  zh: string;
}

/** Fractions in [0, 1] summing to 1.0 for attacker profiles. */
export interface DamageProfile {
  em: number;
  thermal: number;
  kinetic: number;
  explosive: number;
}

/** Resistance fractions in [0, 1) (converted from SDE resonance via 1 - resonance). */
export interface ResistProfile {
  em: number;
  thermal: number;
  kinetic: number;
  explosive: number;
}

export interface DefenseLayer {
  hp: number;
  resists: ResistProfile;
}

export interface TargetDefense {
  shield: DefenseLayer;
  armor: DefenseLayer;
  hull: DefenseLayer;
}

/** Evidence for a preset derived from real ganked-victim killmails. */
export interface SampleProvenance {
  /** Dates (YYYY-MM-DD) of the oldest and newest killmail in the hull's sample. */
  windowStart: string;
  windowEnd: string;
  /** Killmails in the sample after exclusions and the subset rule. */
  size: number;
  /** Which kills were sampled, e.g. "all" or "rep-fitted". */
  subsetRule: string;
  /**
   * Percentile of the ranking score the representative fit sits nearest to
   * (Typical / Tanked: 50 / 90; Battleships and Cruisers 75 / 95).
   */
  percentile: number;
  /**
   * Ranking score at that percentile of the sample: EHP vs Void plus, when `repairWindowSec` is
   * set, the EHP the fit's local repair adds over that window (`repairEhpForWindow`).
   */
  ehpVsVoid: number;
  /** Window (s) used to value local repair in the ranking score (0.5 pulled, conservative). */
  repairWindowSec?: number;
  /** zKillboard killmail id of the representative fit (public record; no names stored). */
  killmailId: number;
  /** Median number of player attackers on the sampled killmails. */
  medianAttackers: number;
}

export interface Provenance {
  /** sde-dogma: computed from SDE dogma by a repo script (see provenance.assumptions). */
  source: "sde-base" | "sde-dogma" | "pyfa" | "community-benchmark" | "custom" | "zkill-sample";
  sdeBuild?: number;
  verifiedAt: string;
  assumptions?: string;
  notes?: string;
  sample?: SampleProvenance;
}

export type ShipRoleClass =
  | "destroyer"
  | "stealth-bomber"
  | "attack-battlecruiser"
  | "freighter"
  | "jump-freighter"
  | "industrial-command"
  | "mining-barge"
  | "exhumer"
  | "deep-space-transport"
  | "blockade-runner"
  | "hauler"
  | "marauder"
  | "t3-cruiser"
  | "faction-battleship"
  | "cruiser"
  | "battlecruiser"
  | "other";

export interface SdeShipBase {
  typeId: number;
  groupId: number;
  names: LocalizedText;
  roleClass: ShipRoleClass;
  baseDefense: TargetDefense;
  signatureRadiusM?: number;
  shieldRechargeRateMs?: number;
  /** false = added from ESI before the next SDE sync; the sync must regenerate it. */
  sdeVerified?: boolean;
}

export type WeaponFamily = "hybrid" | "energy" | "projectile" | "torpedo";

export interface SdeAmmo {
  typeId: number;
  names: LocalizedText;
  weaponFamily: WeaponFamily;
  chargeSize: "S" | "M" | "L" | "XL";
  rawDamage: {
    em: number;
    thermal: number;
    kinetic: number;
    explosive: number;
  };
  damageProfile: DamageProfile;
  explosionRadiusM?: number;
  explosionVelocityMs?: number;
  sdeVerified?: boolean;
}

export type AttackerTier =
  | "t1"
  | "t2"
  | "t2-polarized"
  | "meta"
  | "faction"
  | "custom";

export interface AttackerPreset {
  id: string;
  shipTypeId: number;
  label: LocalizedText;
  tier: AttackerTier;
  weaponFamily: WeaponFamily;
  defaultAmmoTypeId: number;
  compatibleAmmoTypeIds?: number[];
  damageProfileOverride?: DamageProfile;
  dps: number;
  volley: number;
  cycleTimeSec: number;
  flightTimeSec: number;
  defaultApplication: number;
  overheated: boolean;
  clipSize?: number;
  reloadTimeSec?: number;
  /** Average seconds for high-sec stargate sentry guns to destroy one ship of this fit. */
  gateGunTimeToKillSec?: number;
  estimatedCostIsk: number;
  /** Default bundled baseline: "gank-standard" = All V except Weapon Spec III, Surgical Strike III, Rigging IV. */
  skillProfile: "gank-standard" | "alpha" | "all-v" | "custom";
  implantTier: "none" | "3-percent" | "5-percent" | "custom";
  eftFitText?: string;
  provenance: Provenance;
}

export type TargetCategory =
  | "jump-freighter"
  | "freighter"
  | "industrial-command"
  | "exhumer"
  | "mining-barge"
  | "deep-space-transport"
  | "blockade-runner"
  | "hauler"
  | "marauder"
  | "t3-cruiser"
  | "faction-battleship"
  | "cruiser-bc"
  | "custom";

export type TargetCatalogGroupId =
  | "freighters"
  | "barges"
  | "industrial"
  | "battleships"
  | "cruisers";

/** Max/Mid/Low for freighters; Typical (median victim fit) / Tanked (90th percentile) otherwise. */
export type TargetVariantId = "max" | "mid" | "low" | "typical" | "tanked";

/**
 * A target's local self-repair (shield booster or armor repairer, summed per layer).
 * `hpPerCycle` is raw HP after hull, skill, amplifier, rig and Bastion bonuses.
 */
export interface LocalRepairProfile {
  layer: "shield" | "armor";
  hpPerCycle: number;
  cycleTimeSec: number;
  /** Seconds after the first shot before repairs start; 0 = already cycling. */
  reactionDelaySec: number;
}

/** How much a target's self-repair added within one evaluation. */
export interface RepairContribution {
  layer: "shield" | "armor";
  /** Raw HP repaired per second. */
  rateHpS: number;
  /** Seconds the repairs counted for. */
  activeSec: number;
  /** Extra EHP the attackers had to deal because of repairs. */
  ehp: number;
}

export interface TargetPreset {
  id: string;
  shipTypeId?: number;
  category: TargetCategory;
  label: LocalizedText;
  tankStyle: "shield" | "armor" | "hull" | "mixed" | "unfitted";
  /** Catalog group; absent on saved custom targets. */
  group?: TargetCatalogGroupId;
  variant?: TargetVariantId;
  /** The variant a hull row selects when clicked. */
  defaultVariant?: boolean;
  defense: TargetDefense;
  /** Representative fit (EFT); re-running it through the fitter with `fitOptions` reproduces `defense`. */
  eftFitText?: string;
  fitOptions?: FitParseOptions;
  passiveShieldRechargeMs?: number;
  activeRep?: LocalRepairProfile;
  signatureRadiusM?: number;
  provenance: Provenance;
}

export type TankModuleCategory =
  | "shield-extender"
  | "shield-hardener"
  | "shield-amp"
  | "shield-rig"
  | "armor-plate"
  | "armor-hardener"
  | "armor-membrane"
  | "armor-coating"
  | "armor-rig"
  | "damage-control"
  | "bulkhead"
  | "hull-rig"
  | "hybrid-tank"
  | "t3-defensive-subsystem"
  /** Bastion and other siege modules (active, stacking-penalized resists, cannot be overheated). */
  | "siege-module";

export type RepairModuleKind =
  | "shield-booster"
  | "ancillary-shield-booster"
  | "armor-repairer"
  | "ancillary-armor-repairer"
  | "shield-boost-amplifier"
  | "repair-rig"
  | "bastion";

/** Local-repair data per module type (boosters, repairers, amplifiers, repair rigs, Bastion). */
export interface SdeRepairModule {
  typeId: number;
  names: LocalizedText;
  kind: RepairModuleKind;
  /** Boosters/repairers: raw HP restored per cycle (before any bonus). */
  hpPerCycle?: number;
  /** Boosters/repairers: cycle time in seconds (before any bonus). */
  cycleTimeSec?: number;
  /** Ancillary armor repairers: amount multiplier with nanite paste loaded. */
  chargedMultiplier?: number;
  /** Percent bonus to shield booster amount (amplifiers, rigs, Bastion). */
  shieldBoostAmountPct?: number;
  /** Percent bonus to armor repairer amount (rigs, Bastion). */
  armorRepairAmountPct?: number;
  /** Percent change to shield booster cycle time (negative = faster). */
  shieldBoostDurationPct?: number;
  /** Percent change to armor repairer cycle time (negative = faster). */
  armorRepairDurationPct?: number;
  /** Mutated (Abyssal) modules: type id whose fixed stats this row copies. */
  statsFrom?: number;
  sdeVerified?: boolean;
}

export interface SdeTankModule {
  typeId: number;
  names: LocalizedText;
  category: TankModuleCategory;
  slot: "high" | "mid" | "low" | "rig" | "subsystem";
  isActive: boolean;
  stackingExempt: boolean;
  flatHpBonus?: {
    shield?: number;
    armor?: number;
    hull?: number;
  };
  hpMultiplier?: {
    shield?: number;
    armor?: number;
    hull?: number;
  };
  resistBonus?: {
    shield?: Partial<ResistProfile>;
    armor?: Partial<ResistProfile>;
    hull?: Partial<ResistProfile>;
  };
  overheatResistMultiplier?: number;
  /** false = added from ESI before the next SDE sync; the sync must regenerate it. */
  sdeVerified?: boolean;
}

export interface TargetSubsystemOption {
  typeId: number;
  names: LocalizedText;
  flatHpBonus?: { shield?: number; armor?: number; hull?: number };
  /** Includes per-level subsystem skill bonuses at skill V (e.g. +50% shield HP). */
  hpMultiplier?: { shield?: number; armor?: number; hull?: number };
  /** Local repair amount bonus per subsystem skill level (e.g. Tengu Amplification Node). */
  shieldBoostBonusPerLevel?: number;
  armorRepairBonusPerLevel?: number;
  resistBonus?: {
    shield?: Partial<ResistProfile>;
    armor?: Partial<ResistProfile>;
  };
}

export interface TargetHullArchetype {
  id: string;
  shipTypeId?: number;
  category: TargetCategory;
  names: LocalizedText;
  baseDefense: TargetDefense;
  hullBonuses?: {
    shieldHpMultiplier?: number;
    armorHpMultiplier?: number;
    hullHpMultiplier?: number;
    shieldResistBonus?: Partial<ResistProfile>;
    armorResistBonus?: Partial<ResistProfile>;
    /** EVE Battleship role bonuses: +50% armor plate HP -> 1.5, +100% shield extender HP -> 2.0, +5% bulkhead -> 0.05. */
    plateHpBonusMultiplier?: number;
    extenderHpBonusMultiplier?: number;
    bulkheadExtraBonus?: number;
    /** Shield booster amount bonus per hull skill level (e.g. Golem 0.075). */
    shieldBoostBonusPerLevel?: number;
    /** Armor repairer amount bonus per hull skill level (e.g. Paladin 0.075). */
    armorRepairBonusPerLevel?: number;
  };
  subsystems?: TargetSubsystemOption[];
  provenance: Provenance;
  /** false = added or changed from ESI before the next SDE sync; the sync must regenerate it. */
  sdeVerified?: boolean;
}

export type AssumedRigPresetId =
  | "none"
  | "3x-cdfe-t2"
  | "3x-trimark-t2"
  | "3x-bulkhead-t2";

/**
 * Tank effects of an implant set worn by the target, resolved from src/data/implant-sets.json.
 * Multipliers are final values for the full set (set bonus included); implants are not
 * stacking-penalized.
 */
export type ImplantSetEffect = "armorHp" | "shieldHp" | "shieldBoostAmount" | "armorRepairAmount";

export interface ImplantSetMember {
  typeId: number;
  names: LocalizedText;
  slot: number;
  /** The implant's own bonus attribute, in percent (e.g. armorHpBonus 3 -> +3%). */
  bonusPct: number;
  /** Set-bonus attribute; scales the bonus of every implant in the set. */
  setMultiplier: number;
}

export interface ImplantSet {
  id: string;
  /** SDE names; `formerNames` keeps a pre-rename name (e.g. Slave -> Amulet) for search and copy. */
  names: LocalizedText;
  formerNames?: LocalizedText;
  affects: ImplantSetEffect;
  bonusAttribute: string;
  setBonusAttribute: string;
  implants: ImplantSetMember[];
}

export interface TargetImplantEffects {
  setId: string;
  armorHpMultiplier?: number;
  shieldHpMultiplier?: number;
  shieldBoostAmountMultiplier?: number;
  armorRepairAmountMultiplier?: number;
}

export interface FitParseOptions {
  hullArchetypeId: string;
  subsystemTypeId?: number;
  targetSkillLevel: 4 | 5;
  activeHardeners: "on" | "overheated" | "off";
  assumedRigPresetId?: AssumedRigPresetId;
  /** Implant set assumed for the target (catalog presets: see provenance.assumptions). */
  implants?: TargetImplantEffects;
}

export interface AppliedTankModule {
  rawLine: string;
  quantity: number;
  module: SdeTankModule;
}

export interface FitParseResult {
  defense: TargetDefense;
  detectedHullName?: string;
  appliedModules: AppliedTankModule[];
  ignoredNonTankLines: string[];
  unrecognizedLines: string[];
  warnings: LocalizedText[];
}

export type HighSecRating = "0.5" | "0.6" | "0.7" | "0.8" | "0.9" | "1.0";
export type ConcordState = "unpulled" | "pulled" | "on_grid";

export interface ConcordTimingPreset {
  id: "conservative" | "theoretical" | "custom";
  label: LocalizedText;
  description: LocalizedText;
  timings: Record<HighSecRating, Record<ConcordState, number>>;
  provenance: Provenance;
}

export type DamageModel = "discrete-volley" | "continuous-dps" | "tick-sim-v2";

export interface FleetGroupInput {
  attackerId: string;
  ammoTypeId?: number;
  count: number;
  staggerDelaySec?: number;
  applicationOverride?: number;
}

export interface CalculationOptions {
  security: HighSecRating;
  concordState: ConcordState;
  timingPresetId: string;
  customResponseTimeSec?: number;
  safetyMarginSec: number;
  damageModel: DamageModel;
  onStargate?: boolean;
  attritionPercent: number;
  lootDropProbability: number;
  supportCostIsk: number;
  /** The target's local self-repair; always applied when present. */
  targetRepair?: LocalRepairProfile;
}

export interface LayerBreakdown {
  rawHp: number;
  transmissionFactor: number;
  ehp: number;
  timeToBreakSec?: number;
}

export interface TargetEhpResult {
  shield: LayerBreakdown;
  armor: LayerBreakdown;
  hull: LayerBreakdown;
  totalEhp: number;
}

export interface AttackerDamageOutput {
  effectiveWindowSec: number;
  shotsLanded?: number;
  damagePerShip: number;
  effectiveDps: number;
}

export interface SingleAttackerResult {
  attackerId: string;
  damageProfile: DamageProfile;
  responseWindowSec: number;
  effectiveWindowSec: number;
  shotsLanded?: number;
  damagePerShip: number;
  shield: LayerBreakdown;
  armor: LayerBreakdown;
  hull: LayerBreakdown;
  /** Buffer EHP of the three layers (excludes repair). */
  totalEhp: number;
  /** Present when the target repairs itself; pilots are solved against totalEhp + repair.ehp. */
  repair?: RepairContribution;
  pilotsExact: number;
  pilotsRequired: number;
  overkillPercent: number;
  gateGunShipsKilled: number;
  gateGunDamageLostPercent: number;
  totalFleetCostIsk: number;
  iskPerMillionEhp: number;
  breakevenLootIsk: number;
}

export interface MixedFleetResult {
  responseWindowSec: number;
  effectiveWindowSec: number;
  combinedDamageProfile: DamageProfile;
  totalRawDamageInWindow: number;
  shield: LayerBreakdown;
  armor: LayerBreakdown;
  hull: LayerBreakdown;
  totalEhp: number;
  ttkSec: number;
  canKill: boolean;
  timeMarginSec: number;
  /** True when the target's repairs outpace the fleet on the repaired layer. */
  tankHolds: boolean;
  repair?: RepairContribution;
  gateGunShipsKilled: number;
  totalFleetCostIsk: number;
  breakevenLootIsk: number;
}

export interface MixedFleetSolveResult {
  fillerAttackerId: string;
  fillerExact: number;
  fillerRequired: number;
  evaluationAtRequired: MixedFleetResult;
}
