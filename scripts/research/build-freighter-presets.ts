#!/usr/bin/env npx vite-node
/**
 * Build the Freighters group presets (freighters, jump freighters, Bowhead) from explicit fits.
 *
 * Every variant is an EFT fit run through the calculator's own `calculateFittedTarget`, with
 * target skills All V, active modules overheated, no rigs (freighters have no rig slots) and the
 * catalog implant rule (`defaultImplantSetId`): a full HG Nirvana set (shield HP) on hulls with
 * more shield than armor HP, otherwise a full HG Amulet set (armor HP, formerly Slave).
 *
 * Variants:
 * - Max: Ark and Anshar 3x Coreli A-Type Multispectrum Coating; Bowhead Damage Control II +
 *   2x ORE Reinforced Bulkheads with 3x Multispectrum Shield Hardener II (its strongest common
 *   tank); every other hull 3x ORE Reinforced Bulkheads (faction bulkheads).
 * - Mid: unfitted.
 * - Low: 3x Expanded Cargohold II.
 *
 * Preset ids, labels' variant wording, signature radius and order are kept from the existing
 * src/data/target-presets.json; defense, eftFitText, fitOptions and provenance are rewritten.
 *
 * Usage:
 *   npx vite-node scripts/research/build-freighter-presets.ts [--write] [--date YYYY-MM-DD]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeTargetEhp } from "../../src/engine/damage";
import { calculateFittedTarget } from "../../src/engine/fitter";
import {
  defaultImplantSetId,
  implantEffectsById,
  implantSetById,
  sdeMeta,
  sdeTankModules,
  targetHullArchetypeById,
} from "../../src/data/index";
import type {
  DamageProfile,
  FitParseOptions,
  LocalizedText,
  TargetDefense,
  TargetPreset,
  TargetVariantId,
} from "../../src/engine/types";

type FreighterVariant = Extract<TargetVariantId, "max" | "mid" | "low">;

interface VariantSpec {
  id: string;
  variant: FreighterVariant;
  label: LocalizedText;
  /** Fitted modules, one EFT line per module. */
  modules: string[];
  basis: string;
}

interface HullSpec {
  archetypeId: string;
  variants: VariantSpec[];
}

const times = (n: number, line: string): string[] => Array.from({ length: n }, () => line);

const CARGO = times(3, "Expanded Cargohold II");
const ORE_BULKHEADS = times(3, "ORE Reinforced Bulkheads");
const A_TYPE_COATINGS = times(3, "Coreli A-Type Multispectrum Coating");

function standardHull(
  archetypeId: string,
  ids: { max: string; mid: string; low: string },
  names: LocalizedText,
  max: { modules: string[]; label: LocalizedText; basis: string },
): HullSpec {
  return {
    archetypeId,
    variants: [
      {
        id: ids.max,
        variant: "max",
        label: { en: `${names.en} — ${max.label.en} (Max)`, zh: `${names.zh} — ${max.label.zh}（满抗）` },
        modules: max.modules,
        basis: max.basis,
      },
      {
        id: ids.mid,
        variant: "mid",
        label: { en: `${names.en} — Unfitted Base (Mid)`, zh: `${names.zh} — 裸船无装（中抗）` },
        modules: [],
        basis: "No tank modules and no cargo expanders.",
      },
      {
        id: ids.low,
        variant: "low",
        label: { en: `${names.en} — 3x Expanded Cargohold (Low)`, zh: `${names.zh} — 三扩容货柜（脆皮）` },
        modules: CARGO,
        basis: "3x Expanded Cargohold II (hull HP x0.77 each).",
      },
    ],
  };
}

const COATED = {
  modules: A_TYPE_COATINGS,
  label: { en: "3x A-Type Coating", zh: "三 A 型多谱涂层" },
  basis:
    "3x Coreli A-Type Multispectrum Coating, the strongest coating common on ganked Arks; Armor Compensation skills V add +25% to each coating's bonus.",
};
const FACTION_BULKHEADS = {
  modules: ORE_BULKHEADS,
  label: { en: "3x ORE Bulkhead", zh: "三 ORE 强化舱壁" },
  basis: "3x ORE Reinforced Bulkheads (faction bulkheads, hull HP x1.27 each).",
};

const HULLS: readonly HullSpec[] = [
  standardHull("ark", { max: "ark-coated-standard", mid: "ark-mid", low: "ark-low" }, { en: "Ark", zh: "方舟级" }, COATED),
  standardHull("rhea", { max: "rhea-max", mid: "rhea-mid", low: "rhea-low" }, { en: "Rhea", zh: "奥鸟级" }, FACTION_BULKHEADS),
  standardHull("anshar", { max: "anshar-max", mid: "anshar-mid", low: "anshar-low" }, { en: "Anshar", zh: "安莎尔级" }, COATED),
  standardHull("nomad", { max: "nomad-max", mid: "nomad-mid", low: "nomad-low" }, { en: "Nomad", zh: "游牧者级" }, FACTION_BULKHEADS),
  standardHull(
    "charon",
    { max: "charon-bulkhead-3x", mid: "charon-mid", low: "charon-expanded-3x" },
    { en: "Charon", zh: "渡神级" },
    FACTION_BULKHEADS,
  ),
  standardHull("obelisk", { max: "obelisk-max", mid: "obelisk-mid", low: "obelisk-low" }, { en: "Obelisk", zh: "方尖塔级" }, FACTION_BULKHEADS),
  standardHull(
    "providence",
    { max: "providence-max", mid: "providence-mid", low: "providence-low" },
    { en: "Providence", zh: "普罗维登斯级" },
    FACTION_BULKHEADS,
  ),
  standardHull("fenrir", { max: "fenrir-max", mid: "fenrir-mid", low: "fenrir-low" }, { en: "Fenrir", zh: "芬利厄级" }, FACTION_BULKHEADS),
  standardHull("bowhead", { max: "bowhead-max", mid: "bowhead-mid", low: "bowhead-low" }, { en: "Bowhead", zh: "弓头鲸级" }, {
    modules: ["Damage Control II", ...times(2, "ORE Reinforced Bulkheads"), ...times(3, "Multispectrum Shield Hardener II")],
    label: { en: "DCU + 2x ORE Bulkhead, 3x Shield Hardener", zh: "损控 + 双 ORE 强化舱壁 + 三全抗护盾" },
    basis:
      "Damage Control II + 2x ORE Reinforced Bulkheads (the common ganked-Bowhead low slots, with faction bulkheads) and 3x Multispectrum Shield Hardener II in the mid slots (overheated); the strongest of the tanks seen on ganked Bowheads.",
  }),
];

const VOID_PROFILE: DamageProfile = { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 };

function roundTo(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function roundDefense(def: TargetDefense): TargetDefense {
  const roundResists = (r: TargetDefense["shield"]["resists"]) => ({
    em: roundTo(r.em, 6),
    thermal: roundTo(r.thermal, 6),
    kinetic: roundTo(r.kinetic, 6),
    explosive: roundTo(r.explosive, 6),
  });
  return {
    shield: { hp: Math.round(def.shield.hp), resists: roundResists(def.shield.resists) },
    armor: { hp: Math.round(def.armor.hp), resists: roundResists(def.armor.resists) },
    hull: { hp: Math.round(def.hull.hp), resists: roundResists(def.hull.resists) },
  };
}

function tankStyleFor(variant: FreighterVariant, defense: TargetDefense, moduleCount: number): TargetPreset["tankStyle"] {
  if (moduleCount === 0) return "unfitted";
  if (variant === "low") return "hull";
  const ehp = computeTargetEhp(defense, VOID_PROFILE);
  const total = ehp.totalEhp || 1;
  if (ehp.shield.ehp / total >= 0.55) return "shield";
  if (ehp.armor.ehp / total >= 0.55) return "armor";
  if (ehp.hull.ehp / total >= 0.55) return "hull";
  return "mixed";
}

function main() {
  const rawArgs = process.argv.slice(2).filter((a) => a !== "--");
  const writeInPlace = rawArgs.includes("--write");
  const dateIdx = rawArgs.indexOf("--date");
  const verifiedAt = dateIdx >= 0 ? rawArgs[dateIdx + 1] : new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(verifiedAt ?? "")) {
    console.error("Usage: npx vite-node scripts/research/build-freighter-presets.ts [--write] [--date YYYY-MM-DD]");
    process.exit(2);
  }

  const presetsPath = resolve("src/data/target-presets.json");
  const existing = JSON.parse(readFileSync(presetsPath, "utf8")) as { presets: TargetPreset[] };
  const existingById = new Map(existing.presets.map((p) => [p.id, p]));

  const built: TargetPreset[] = [];
  const rows: Array<Record<string, string | number>> = [];
  for (const spec of HULLS) {
    const hull = targetHullArchetypeById.get(spec.archetypeId);
    if (!hull) throw new Error(`Missing hull archetype ${spec.archetypeId}; run scripts/sync_sde.py.`);
    const implantSetId = defaultImplantSetId(hull.category, undefined, hull);
    const implants = implantSetId ? implantEffectsById(implantSetId) : undefined;
    if (implantSetId && !implants) throw new Error(`Unknown implant set ${implantSetId}.`);
    const implantName = implantSetId ? implantSetById.get(implantSetId)!.names.en : undefined;

    for (const v of spec.variants) {
      const old = existingById.get(v.id);
      if (!old) throw new Error(`Preset ${v.id} not found in ${presetsPath}.`);
      const fitOptions: FitParseOptions = {
        hullArchetypeId: hull.id,
        targetSkillLevel: 5,
        activeHardeners: "overheated",
        assumedRigPresetId: "none",
        ...(implants ? { implants } : {}),
      };
      const variantName = v.variant === "max" ? "Max" : v.variant === "mid" ? "Mid" : "Low";
      const eftFitText = [`[${hull.names.en}, ${variantName}]`, ...v.modules].join("\n");
      const fit = calculateFittedTarget(eftFitText, hull, sdeTankModules, fitOptions);
      if (fit.unrecognizedLines.length > 0) {
        throw new Error(`${v.id}: unrecognized fit lines ${fit.unrecognizedLines.join(", ")}`);
      }
      const defense = roundDefense(fit.defense);
      const hullBonus = hull.hullBonuses?.hullHpMultiplier
        ? ` Jump Freighters V: +${Math.round((hull.hullBonuses.hullHpMultiplier - 1) * 100)}% hull and ${hull.hullBonuses.armorHpMultiplier ? "armor" : "shield"} HP.`
        : "";
      const preset: TargetPreset = {
        id: v.id,
        shipTypeId: hull.shipTypeId,
        category: old.category,
        group: "freighters",
        label: v.label,
        tankStyle: tankStyleFor(v.variant, defense, v.modules.length),
        variant: v.variant,
        ...(old.defaultVariant ? { defaultVariant: true } : {}),
        defense,
        eftFitText,
        fitOptions,
        ...(old.signatureRadiusM ? { signatureRadiusM: old.signatureRadiusM } : {}),
        provenance: {
          source: "sde-dogma",
          sdeBuild: sdeMeta.sdeBuild,
          verifiedAt,
          assumptions: [
            `${hull.names.en} All-V, ${v.variant} variant: ${v.basis}${hullBonus}`,
            implantName ? `Wears a full ${implantName} (${implantSetId === "hg-nirvana" ? "shield" : "armor"} HP x${implants!.shieldHpMultiplier?.toFixed(4) ?? implants!.armorHpMultiplier?.toFixed(4)}).` : "",
            "Active modules overheated; computed by the calculator's fitter from SDE dogma (scripts/research/build-freighter-presets.ts).",
          ]
            .filter(Boolean)
            .join(" "),
        },
      };
      built.push(preset);
      rows.push({
        id: v.id,
        implants: implantSetId ?? "-",
        S: defense.shield.hp,
        A: defense.armor.hp,
        H: defense.hull.hp,
        ehpVoid: Math.round(computeTargetEhp(defense, VOID_PROFILE).totalEhp),
      });
    }
  }
  console.log(Object.keys(rows[0]).join("\t"));
  for (const row of rows) console.log(Object.values(row).join("\t"));

  const oldFreighterIds = existing.presets.filter((p) => p.group === "freighters").map((p) => p.id);
  const builtIds = built.map((p) => p.id);
  if (oldFreighterIds.join(",") !== builtIds.join(",")) {
    throw new Error(`Freighter preset ids/order changed:\n  old ${oldFreighterIds.join(",")}\n  new ${builtIds.join(",")}`);
  }

  if (writeInPlace) {
    const others = existing.presets.filter((p) => p.group !== "freighters");
    writeFileSync(presetsPath, `${JSON.stringify({ presets: [...built, ...others] }, null, 2)}\n`, "utf8");
    console.log(`Updated ${presetsPath}: wrote ${built.length} freighter presets, kept ${others.length} others.`);
  } else {
    console.log(`Dry run: built ${built.length} freighter presets. Pass --write to update ${presetsPath}.`);
  }
}

main();
