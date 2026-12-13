import { clampResist } from "./damage";
import type {
  AppliedTankModule,
  AssumedRigPresetId,
  FitParseOptions,
  FitParseResult,
  LocalizedText,
  ResistProfile,
  SdeTankModule,
  TargetDefense,
  TargetHullArchetype,
} from "./types";

const DAMAGE_TYPES = ["em", "thermal", "kinetic", "explosive"] as const;
const STACKING_DENOM = 2.67;

/**
 * Passive resist modules boosted by the Armor / Shield Compensation skills: +5% per level to the
 * module's resistance bonus (dogma: `hardeningBonus` PostPercent on Armor Coating, Energized Armor
 * Membrane and Shield Amplifier groups). Active hardeners are not affected.
 */
const COMPENSATION_SKILL_CATEGORIES = new Set<SdeTankModule["category"]>([
  "armor-coating",
  "armor-membrane",
  "shield-amp",
]);
const COMPENSATION_BONUS_PER_LEVEL = 0.05;

export function stackingPenalty(index: number): number {
  if (index <= 0) return 1;
  return Math.exp(-((index / STACKING_DENOM) ** 2));
}

export function normalizeModuleName(raw: string): string {
  return raw
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

const ASSUMED_RIG_PRESETS: Record<
  Exclude<AssumedRigPresetId, "none">,
  { count: number; module: SdeTankModule }
> = {
  "3x-cdfe-t2": {
    count: 3,
    module: {
      typeId: 26448,
      names: { en: "Core Defense Field Extender II (Assumed)", zh: "核心防御力场扩张装置 II（假设改装件）" },
      category: "shield-rig",
      slot: "rig",
      isActive: false,
      stackingExempt: false,
      hpMultiplier: { shield: 1.15 },
    },
  },
  "3x-trimark-t2": {
    count: 3,
    module: {
      typeId: 26302,
      names: { en: "Trimark Armor Pump II (Assumed)", zh: "三角装甲聚合器 II（假设改装件）" },
      category: "armor-rig",
      slot: "rig",
      isActive: false,
      stackingExempt: false,
      hpMultiplier: { armor: 1.15 },
    },
  },
  "3x-bulkhead-t2": {
    count: 3,
    module: {
      typeId: 33900,
      names: { en: "Transverse Bulkhead II (Assumed)", zh: "横贯舱壁 II（假设改装件）" },
      category: "hull-rig",
      slot: "rig",
      isActive: false,
      stackingExempt: false,
      hpMultiplier: { hull: 1.15 },
    },
  },
};

const NON_TANK_HINTS = [
  "microwarpdrive",
  "afterburner",
  "warp scrambler",
  "warp disruptor",
  "stasis webifier",
  "capacitor",
  "cap recharger",
  "cap battery",
  "sensor booster",
  "tracking computer",
  "target painter",
  "omnidirectional",
  "drone link",
  "drone damage",
  "gyrostabilizer",
  "heat sink",
  "magnetic field stabilizer",
  "ballistic control",
  "mining laser",
  "strip miner",
  "ice harvester",
  "industrial core",
  "bastion module",
  "shield booster",
  "armor repairer",
  // Repair-side modules and rigs: read by computeRepairProfile, not by the defense fitter.
  "shield boost amplifier",
  "operational solidifier",
  "auxiliary nano pump",
  "nanobot accelerator",
  "field purger",
  "capacitor safeguard",
  "charge economizer",
  "cloak",
  "probe launcher",
  "tractor beam",
  "salvager",
  "remote ",
  "blaster",
  "railgun",
  "pulse laser",
  "beam laser",
  "autocannon",
  "artillery",
  "torpedo launcher",
  "missile launcher",
  "smartbomb",
  "微型跃迁推进器",
  "加力燃烧器",
  "跃迁扰断",
  "跃迁扰频",
  "停滞缠绕光束",
  "电容",
  "感应增强",
  "索敌计算机",
  "目标标记",
  "无人机",
  "回转稳定器",
  "散热槽",
  "磁性力场稳定器",
  "弹道控制系统",
  "采矿激光器",
  "露天采矿器",
  "冰矿采集器",
  "工业核心",
  "堡垒模块",
  "护盾回充增量器",
  "装甲维修器",
  "护盾回充增量增效器",
  "核心防御操控稳定装置",
  "辅助纳米聚合器",
  "纳米机器人加速器",
  "核心防御力场稳固装置",
  "核心防御电容器安全管理装置",
  "核心防御节能装置",
  "隐形装置",
  "探针发射器",
  "牵引光束",
  "打捞器",
  "远程",
  "疾速炮",
  "磁轨炮",
  "脉冲激光",
  "集束激光",
  "自动加农炮",
  "火炮",
  "发射器",
  "立体炸弹",
];

function looksLikeNonTankLine(normalized: string): boolean {
  return NON_TANK_HINTS.some((hint) => normalized.includes(hint));
}

export function buildModuleLookup(
  catalog: readonly SdeTankModule[],
): Map<string, SdeTankModule> {
  const map = new Map<string, SdeTankModule>();
  for (const mod of catalog) {
    map.set(normalizeModuleName(mod.names.en), mod);
    map.set(normalizeModuleName(mod.names.zh), mod);
  }
  return map;
}

interface ParsedLineItem {
  rawLine: string;
  cleanedName: string;
  quantity: number;
}

export function parseRawFitLines(rawText: string): {
  detectedHullName?: string;
  items: ParsedLineItem[];
} {
  let detectedHullName: string | undefined;
  const items: ParsedLineItem[] = [];

  const lines = rawText.split(/\r?\n/);
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    // EFT header: [Orca, Fit Name] or [Empty Low slot]
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      const inner = trimmed.slice(1, -1).trim();
      if (/^empty\b/i.test(inner)) continue;
      const commaIdx = inner.indexOf(",");
      if (commaIdx > 0 && !detectedHullName) {
        detectedHullName = inner.slice(0, commaIdx).trim();
      }
      continue;
    }

    // Strip loaded charge suffix ("Multispectrum ... , Charge" -> left side), ignore offline tag "/OFFLINE"
    let work = trimmed.replace(/\s*\/offline\s*$/i, "").trim();
    const commaIdx = work.indexOf(",");
    if (commaIdx > 0) {
      work = work.slice(0, commaIdx).trim();
    }

    // Parse quantity suffix ("Large Shield Extender II x2" or "大型护盾扩展装置 II ×2" or tab-separated "2\tModule")
    let quantity = 1;
    const suffixMatch = work.match(/^(.*?)\s*[x×]\s*(\d+)$/i);
    if (suffixMatch) {
      work = suffixMatch[1].trim();
      quantity = Math.max(1, Number.parseInt(suffixMatch[2], 10));
    } else {
      const prefixMatch = work.match(/^(\d+)\s*[x×]?\s*\t\s*(.+)$/);
      if (prefixMatch) {
        quantity = Math.max(1, Number.parseInt(prefixMatch[1], 10));
        work = prefixMatch[2].trim();
      }
    }

    if (!work) continue;
    items.push({ rawLine: trimmed, cleanedName: work, quantity });
  }

  return { detectedHullName, items };
}

function applyResistsForLayer(
  baseResists: ResistProfile,
  hullBonus: Partial<ResistProfile> | undefined,
  exemptBonuses: ReadonlyArray<Partial<ResistProfile>>,
  penalizedBonuses: ReadonlyArray<Partial<ResistProfile>>,
): ResistProfile {
  const result: ResistProfile = { em: 0, thermal: 0, kinetic: 0, explosive: 0 };

  for (const dmgType of DAMAGE_TYPES) {
    let resonance = 1 - clampResist(baseResists[dmgType]);

    // Hull / subsystem resistance bonus applies cleanly outside module stacking
    const hBonus = hullBonus?.[dmgType];
    if (hBonus && hBonus > 0) {
      resonance *= 1 - clampResist(hBonus);
    }

    // Stacking-exempt modules (e.g., Damage Control)
    for (const bonus of exemptBonuses) {
      const val = bonus[dmgType];
      if (val && val > 0) {
        resonance *= 1 - clampResist(val);
      }
    }

    // Stacking-penalized modules sorted strongest -> weakest for this damage type
    const penValues: number[] = [];
    for (const bonus of penalizedBonuses) {
      const val = bonus[dmgType];
      if (val && val > 0) {
        penValues.push(clampResist(val));
      }
    }
    penValues.sort((a, b) => b - a);

    for (let i = 0; i < penValues.length; i += 1) {
      resonance *= 1 - stackingPenalty(i) * penValues[i];
    }

    result[dmgType] = clampResist(1 - resonance);
  }

  return result;
}

export function calculateFittedTarget(
  rawText: string,
  hull: TargetHullArchetype,
  tankModuleCatalog: readonly SdeTankModule[],
  options: FitParseOptions,
  knownNonTankNames?: ReadonlySet<string>,
): FitParseResult {
  const lookup = buildModuleLookup(tankModuleCatalog);
  const { detectedHullName, items } = parseRawFitLines(rawText);

  const appliedMap = new Map<number, AppliedTankModule>();
  const ignoredNonTankLines: string[] = [];
  const unrecognizedLines: string[] = [];
  let hasPastedRigs = false;

  for (const item of items) {
    const norm = normalizeModuleName(item.cleanedName);
    const mod = lookup.get(norm);
    if (mod) {
      if (mod.slot === "rig") hasPastedRigs = true;
      const existing = appliedMap.get(mod.typeId);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        appliedMap.set(mod.typeId, {
          rawLine: item.rawLine,
          quantity: item.quantity,
          module: mod,
        });
      }
    } else if (knownNonTankNames?.has(norm) || looksLikeNonTankLine(norm)) {
      ignoredNonTankLines.push(item.rawLine);
    } else {
      unrecognizedLines.push(item.rawLine);
    }
  }

  const appliedModules = Array.from(appliedMap.values());
  const warnings: LocalizedText[] = [];

  if (!hasPastedRigs && (!options.assumedRigPresetId || options.assumedRigPresetId === "none")) {
    warnings.push({
      en: "No rigs detected (EVE Ship Scanner does not reveal rigs). Select an assumed rig preset if needed.",
      zh: "未检测到改装件（EVE 船体扫描器不会显示改装件）。如需更保守估算，可选择假设改装件预设。",
    });
  }

  // Optional assumed rigs when none were pasted
  const effectiveModules: AppliedTankModule[] = [...appliedModules];
  if (!hasPastedRigs && options.assumedRigPresetId && options.assumedRigPresetId !== "none") {
    const preset = ASSUMED_RIG_PRESETS[options.assumedRigPresetId];
    effectiveModules.push({
      rawLine: preset.module.names.en,
      quantity: preset.count,
      module: preset.module,
    });
  }

  // Defensive skills: Shield Management / Hull Upgrades / Mechanics (+5% per level)
  const skillMult = 1 + 0.05 * options.targetSkillLevel;

  // T3 Defensive Subsystem selection (if applicable): a defensive subsystem in the pasted fit
  // wins over the dropdown choice, which wins over the hull's first option. Its effects come from
  // the archetype's subsystem entry only (the pasted line itself is skipped below).
  const pastedSubsystemId = appliedModules.find(
    (entry) =>
      entry.module.category === "t3-defensive-subsystem" &&
      hull.subsystems?.some((sub) => sub.typeId === entry.module.typeId),
  )?.module.typeId;
  const subsystem =
    hull.subsystems?.find((sub) => sub.typeId === pastedSubsystemId) ??
    hull.subsystems?.find((sub) => sub.typeId === options.subsystemTypeId) ??
    hull.subsystems?.[0];

  let shieldFlat = hull.baseDefense.shield.hp + (subsystem?.flatHpBonus?.shield ?? 0);
  let armorFlat = hull.baseDefense.armor.hp + (subsystem?.flatHpBonus?.armor ?? 0);
  let hullFlat = hull.baseDefense.hull.hp + (subsystem?.flatHpBonus?.hull ?? 0);

  // Implant sets (e.g. High-grade Slave: armor HP) are not stacking-penalized.
  const implants = options.implants;
  let shieldMult =
    skillMult *
    (hull.hullBonuses?.shieldHpMultiplier ?? 1) *
    (subsystem?.hpMultiplier?.shield ?? 1) *
    (implants?.shieldHpMultiplier ?? 1);
  let armorMult =
    skillMult *
    (hull.hullBonuses?.armorHpMultiplier ?? 1) *
    (subsystem?.hpMultiplier?.armor ?? 1) *
    (implants?.armorHpMultiplier ?? 1);
  let hullMult = skillMult * (hull.hullBonuses?.hullHpMultiplier ?? 1) * (subsystem?.hpMultiplier?.hull ?? 1);

  const shieldExempt: Partial<ResistProfile>[] = [];
  const armorExempt: Partial<ResistProfile>[] = [];
  const hullExempt: Partial<ResistProfile>[] = [];

  const shieldPenalized: Partial<ResistProfile>[] = [];
  const armorPenalized: Partial<ResistProfile>[] = [];
  const hullPenalized: Partial<ResistProfile>[] = [];

  if (subsystem?.resistBonus?.shield) {
    shieldExempt.push(subsystem.resistBonus.shield);
  }
  if (subsystem?.resistBonus?.armor) {
    armorExempt.push(subsystem.resistBonus.armor);
  }

  const extenderRoleMult = hull.hullBonuses?.extenderHpBonusMultiplier ?? 1;
  const plateRoleMult = hull.hullBonuses?.plateHpBonusMultiplier ?? 1;
  const bulkheadExtra = hull.hullBonuses?.bulkheadExtraBonus ?? 0;

  for (const entry of effectiveModules) {
    const { module: mod, quantity } = entry;
    // Defensive subsystems apply through `subsystem` above; counting the row too would double it.
    if (mod.category === "t3-defensive-subsystem" && hull.subsystems?.length) continue;
    for (let q = 0; q < quantity; q += 1) {
      if (mod.flatHpBonus?.shield) {
        const bonus =
          mod.category === "shield-extender"
            ? mod.flatHpBonus.shield * extenderRoleMult
            : mod.flatHpBonus.shield;
        shieldFlat += bonus;
      }
      if (mod.flatHpBonus?.armor) {
        const bonus =
          mod.category === "armor-plate"
            ? mod.flatHpBonus.armor * plateRoleMult
            : mod.flatHpBonus.armor;
        armorFlat += bonus;
      }
      if (mod.flatHpBonus?.hull) hullFlat += mod.flatHpBonus.hull;

      if (mod.hpMultiplier?.shield) shieldMult *= mod.hpMultiplier.shield;
      if (mod.hpMultiplier?.armor) armorMult *= mod.hpMultiplier.armor;
      if (mod.hpMultiplier?.hull) {
        const hMult =
          mod.category === "bulkhead"
            ? mod.hpMultiplier.hull + bulkheadExtra
            : mod.hpMultiplier.hull;
        hullMult *= hMult;
      }

      // Active resist modules depend on activeHardeners toggle ("on" | "overheated" | "off")
      if (mod.isActive && options.activeHardeners === "off") {
        continue;
      }

      const heatScale =
        mod.isActive && options.activeHardeners === "overheated"
          ? (mod.overheatResistMultiplier ?? 1.15)
          : 1;
      const skillScale = COMPENSATION_SKILL_CATEGORIES.has(mod.category)
        ? 1 + COMPENSATION_BONUS_PER_LEVEL * options.targetSkillLevel
        : 1;
      const resistScale = heatScale * skillScale;

      const scaleResist = (r?: Partial<ResistProfile>): Partial<ResistProfile> | undefined => {
        if (!r) return undefined;
        if (resistScale === 1) return r;
        const scaled: Partial<ResistProfile> = {};
        for (const k of DAMAGE_TYPES) {
          if (r[k] !== undefined) {
            scaled[k] = clampResist(r[k]! * resistScale);
          }
        }
        return scaled;
      };

      const sBonus = scaleResist(mod.resistBonus?.shield);
      const aBonus = scaleResist(mod.resistBonus?.armor);
      const hBonus = scaleResist(mod.resistBonus?.hull);

      if (mod.stackingExempt) {
        if (sBonus) shieldExempt.push(sBonus);
        if (aBonus) armorExempt.push(aBonus);
        if (hBonus) hullExempt.push(hBonus);
      } else {
        if (sBonus) shieldPenalized.push(sBonus);
        if (aBonus) armorPenalized.push(aBonus);
        if (hBonus) hullPenalized.push(hBonus);
      }
    }
  }

  const defense: TargetDefense = {
    shield: {
      hp: Math.max(0, shieldFlat * shieldMult),
      resists: applyResistsForLayer(
        hull.baseDefense.shield.resists,
        hull.hullBonuses?.shieldResistBonus,
        shieldExempt,
        shieldPenalized,
      ),
    },
    armor: {
      hp: Math.max(0, armorFlat * armorMult),
      resists: applyResistsForLayer(
        hull.baseDefense.armor.resists,
        hull.hullBonuses?.armorResistBonus,
        armorExempt,
        armorPenalized,
      ),
    },
    hull: {
      hp: Math.max(0, hullFlat * hullMult),
      resists: applyResistsForLayer(
        hull.baseDefense.hull.resists,
        undefined,
        hullExempt,
        hullPenalized,
      ),
    },
  };

  return {
    defense,
    detectedHullName,
    appliedModules,
    ignoredNonTankLines,
    unrecognizedLines,
    warnings,
  };
}
