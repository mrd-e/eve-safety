import sdeShipsJson from "./sde-ships.json";
import sdeAmmoJson from "./sde-ammo.json";
import sdeTankModulesJson from "./sde-tank-modules.json";
import concordTimingsJson from "./concord-timings.json";
import attackerPresetsJson from "./attacker-presets.json";
import targetPresetsJson from "./target-presets.json";
import targetHullArchetypesJson from "./target-hull-archetypes.json";
import sdeRepairModulesJson from "./sde-repair-modules.json";
import implantSetsJson from "./implant-sets.json";
import { implantEffectsForSet } from "../engine/implants";
import type {
  AttackerPreset,
  ConcordTimingPreset,
  ImplantSet,
  SdeAmmo,
  SdeRepairModule,
  SdeShipBase,
  SdeTankModule,
  TargetCategory,
  TargetHullArchetype,
  TargetImplantEffects,
  TargetPreset,
} from "../engine/types";

export const sdeMeta = sdeShipsJson.meta;
export const sdeShips = sdeShipsJson.ships as SdeShipBase[];
export const sdeAmmo = sdeAmmoJson.ammo as SdeAmmo[];
export const sdeTankModules = sdeTankModulesJson.modules as SdeTankModule[];
export const sdeRepairModules = sdeRepairModulesJson.modules as SdeRepairModule[];
export const concordTimingPresets = concordTimingsJson.presets as ConcordTimingPreset[];
export const attackerPresets = attackerPresetsJson.presets as AttackerPreset[];
export const targetPresets = targetPresetsJson.presets as TargetPreset[];
export const targetHullArchetypes = targetHullArchetypesJson.archetypes as TargetHullArchetype[];
export const implantSetsMeta = implantSetsJson.meta;
export const implantSets = implantSetsJson.sets as ImplantSet[];

export const implantSetById = new Map<string, ImplantSet>(implantSets.map((set) => [set.id, set]));

/** Effects of a full high-grade set (hg-amulet, hg-crystal, hg-asklepian); undefined for an unknown id. */
export function implantEffectsById(setId: string): TargetImplantEffects | undefined {
  const set = implantSetById.get(setId);
  return set ? implantEffectsForSet(set) : undefined;
}

const HP_IMPLANT_CATEGORIES: ReadonlySet<TargetCategory> = new Set(["freighter", "jump-freighter"]);
const REPAIR_IMPLANT_CATEGORIES: ReadonlySet<TargetCategory> = new Set([
  "marauder",
  "faction-battleship",
  "t3-cruiser",
  "cruiser-bc",
]);

/** Hull shield and armor HP after its own HP bonuses (no skills or modules). */
function hullLayerHp(hull: Pick<TargetHullArchetype, "baseDefense" | "hullBonuses">): {
  shield: number;
  armor: number;
} {
  return {
    shield: hull.baseDefense.shield.hp * (hull.hullBonuses?.shieldHpMultiplier ?? 1),
    armor: hull.baseDefense.armor.hp * (hull.hullBonuses?.armorHpMultiplier ?? 1),
  };
}

/**
 * Catalog implant assumption:
 * - freighters and jump freighters wear the HP set of their bigger layer: HG Nirvana (shield HP)
 *   when the hull has more shield than armor HP (e.g. Rhea, Nomad, Charon), otherwise HG Amulet
 *   (armor HP, formerly Slave). Without a hull, HG Amulet;
 * - active-tank battleships and cruisers wear HG Crystal (shield repair) or HG Asklepian
 *   (armor repair);
 * - everything else: no implants.
 */
export function defaultImplantSetId(
  category: TargetCategory,
  repairLayer?: "shield" | "armor",
  hull?: Pick<TargetHullArchetype, "baseDefense" | "hullBonuses">,
): string | undefined {
  if (HP_IMPLANT_CATEGORIES.has(category)) {
    if (!hull) return "hg-amulet";
    const hp = hullLayerHp(hull);
    return hp.shield > hp.armor ? "hg-nirvana" : "hg-amulet";
  }
  if (repairLayer && REPAIR_IMPLANT_CATEGORIES.has(category)) {
    return repairLayer === "shield" ? "hg-crystal" : "hg-asklepian";
  }
  return undefined;
}

export const shipByTypeId = new Map<number, SdeShipBase>(
  sdeShips.map((ship) => [ship.typeId, ship]),
);

export const ammoByTypeId = new Map<number, SdeAmmo>(
  sdeAmmo.map((ammo) => [ammo.typeId, ammo]),
);

export const attackerById = new Map<string, AttackerPreset>(
  attackerPresets.map((preset) => [preset.id, preset]),
);

export const targetPresetById = new Map<string, TargetPreset>(
  targetPresets.map((preset) => [preset.id, preset]),
);

export { TARGET_GROUP_ORDER } from "./target-groups";

/**
 * Legacy preset IDs removed or replaced during the target-catalog rebuild.
 * Preserves existing bookmarks, localStorage selections, and guide deep links.
 */
export const LEGACY_TARGET_IDS: Readonly<Record<string, string>> = {
  "orca-shield-tank": "orca-typical",
  "orca-hull-brick": "orca-tanked",
  "paladin-mission-buffer": "paladin-typical",
  "golem-mission-buffer": "golem-typical",
  "vargur-mission-buffer": "vargur-typical",
  "kronos-mission-buffer": "kronos-typical",
  "faction-bs-shield-mission": "machariel-typical",
  "nestor-armor-tank": "nestor-typical",
  "retriever-shield": "retriever-typical",
  "procurer-brick": "procurer-tanked",
  "skiff-brick": "skiff-tanked",
  "bustard-shield-dst": "bustard-typical",
};

/** Resolve a preset ID, mapping removed legacy IDs to their nearest current preset. */
export function resolveTargetId(id: string): string {
  return LEGACY_TARGET_IDS[id] ?? id;
}

export const targetHullArchetypeById = new Map<string, TargetHullArchetype>(
  targetHullArchetypes.map((hull) => [hull.id, hull]),
);
