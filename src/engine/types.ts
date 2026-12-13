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

export interface Provenance {
  source: "sde-base" | "pyfa" | "community-benchmark" | "custom";
  sdeBuild?: number;
  verifiedAt: string;
  assumptions?: string;
  notes?: string;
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

export type TargetTankTier = "max" | "mid" | "low";

export interface TargetPreset {
  id: string;
  shipTypeId?: number;
  category: TargetCategory;
  label: LocalizedText;
  tankStyle: "shield" | "armor" | "hull" | "mixed" | "unfitted";
  tankTier?: TargetTankTier;
  defense: TargetDefense;
  passiveShieldRechargeMs?: number;
  activeRep?: {
    layer: "shield" | "armor";
    hpPerCycle: number;
    cycleTimeSec: number;
    reactionDelaySec: number;
  };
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
  | "t3-defensive-subsystem";

export interface SdeTankModule {
  typeId: number;
  names: LocalizedText;
  category: TankModuleCategory;
  slot: "mid" | "low" | "rig" | "subsystem";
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
}

export interface TargetSubsystemOption {
  typeId: number;
  names: LocalizedText;
  flatHpBonus?: { shield?: number; armor?: number; hull?: number };
  hpMultiplier?: { shield?: number; armor?: number; hull?: number };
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
  };
  subsystems?: TargetSubsystemOption[];
  provenance: Provenance;
}

export type AssumedRigPresetId =
  | "none"
  | "3x-cdfe-t2"
  | "3x-trimark-t2"
  | "3x-bulkhead-t2";

export interface FitParseOptions {
  hullArchetypeId: string;
  subsystemTypeId?: number;
  targetSkillLevel: 4 | 5;
  activeHardeners: "on" | "overheated" | "off";
  assumedRigPresetId?: AssumedRigPresetId;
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
  totalEhp: number;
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
