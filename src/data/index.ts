import sdeShipsJson from "./sde-ships.json";
import sdeAmmoJson from "./sde-ammo.json";
import sdeTankModulesJson from "./sde-tank-modules.json";
import concordTimingsJson from "./concord-timings.json";
import attackerPresetsJson from "./attacker-presets.json";
import targetPresetsJson from "./target-presets.json";
import targetHullArchetypesJson from "./target-hull-archetypes.json";
import type {
  AttackerPreset,
  ConcordTimingPreset,
  SdeAmmo,
  SdeShipBase,
  SdeTankModule,
  TargetHullArchetype,
  TargetPreset,
} from "../engine/types";

export const sdeMeta = sdeShipsJson.meta;
export const sdeShips = sdeShipsJson.ships as SdeShipBase[];
export const sdeAmmo = sdeAmmoJson.ammo as SdeAmmo[];
export const sdeTankModules = sdeTankModulesJson.modules as SdeTankModule[];
export const concordTimingPresets = concordTimingsJson.presets as ConcordTimingPreset[];
export const attackerPresets = attackerPresetsJson.presets as AttackerPreset[];
export const targetPresets = targetPresetsJson.presets as TargetPreset[];
export const targetHullArchetypes = targetHullArchetypesJson.archetypes as TargetHullArchetype[];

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

export const targetHullArchetypeById = new Map<string, TargetHullArchetype>(
  targetHullArchetypes.map((hull) => [hull.id, hull]),
);
