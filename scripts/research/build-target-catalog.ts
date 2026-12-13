#!/usr/bin/env npx vite-node
/**
 * Build evidence-based non-freighter target presets from zKillboard `ganked`-label losses.
 *
 * Maintainer script: reads per-hull JSON files produced by `scripts/research/zkill-ganked-losses.mjs`
 * from a directory passed on the CLI (raw killmails stay outside the repo), runs every victim's
 * fitted modules through the calculator's own `calculateFittedTarget` and `computeRepairProfile`,
 * selects the representative Typical and Tanked fits (p50/p90; p75/p95 for Cruisers), and
 * prints candidate presets (or updates `src/data/target-presets.json` in place
 * with `--write`).
 *
 * Every fit is evaluated with all modules active and hardeners overheated (Bastion on). Fits are
 * ranked by EHP vs Void plus the EHP their local repair adds over REFERENCE_WINDOW (0.5 pulled,
 * conservative timings). Battleships' X-Large shield boosters and Large armor repairers are
 * replaced by the deadspace X-Type modules below (smaller modules stay as fitted), and
 * active-tank Battleships and Cruisers wear a full
 * high-grade Crystal (shield) or Asklepian (armor) set.
 *
 * Usage:
 *   npx vite-node scripts/research/build-target-catalog.ts <lossesDir> [--write] [--date YYYY-MM-DD]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { computeTargetEhp } from "../../src/engine/damage";
import { calculateFittedTarget } from "../../src/engine/fitter";
import { resolveResponseWindow } from "../../src/engine/concord";
import {
  buildRepairModuleLookup,
  computeRepairProfile,
  repairEhpForWindow,
  repairRate,
} from "../../src/engine/repair";
import {
  concordTimingPresets,
  defaultImplantSetId,
  implantEffectsById,
  implantSetById,
  sdeMeta,
  sdeRepairModules,
  sdeTankModules,
  shipByTypeId,
  targetHullArchetypeById,
} from "../../src/data/index";
import type {
  DamageProfile,
  FitParseOptions,
  LocalRepairProfile,
  TargetCatalogGroupId,
  TargetDefense,
  TargetPreset,
  TargetVariantId,
} from "../../src/engine/types";

// ---------------------------------------------------------------------------
// Explicit exclusion rules (must match docs/calibration-benchmarks.md)
// ---------------------------------------------------------------------------

/** Non-ship deployables (e.g. Mobile Tractor Units) and capsules. */
export const EXCLUDED_NON_SHIP_TYPE_IDS = new Set<number>([
  670, // Capsule
  33328, // Capsule - Genolution 'Auroral' 197-variant
  33475, // Mobile Tractor Unit
  33700, // 'Packrat' Mobile Tractor Unit
  33702, // 'Magpie' Mobile Tractor Unit
]);

/** Ship/entity groups excluded from target catalog research (Shuttles, Corvettes, MTUs). */
export const EXCLUDED_GROUP_IDS = new Set<number>([
  31, // Shuttle
  237, // Corvette
  1250, // Mobile Tractor Unit
]);

/** Common suicide-gank attacker hulls that appear as victims when counter-ganked or concorded. */
export const EXCLUDED_GANK_HULL_TYPE_IDS = new Set<number>([
  16240, // Catalyst
  16236, // Coercer
  16242, // Thrasher
  16238, // Cormorant
  4302, // Oracle
  4308, // Talos
  4310, // Tornado
  73790, // Catalyst Navy Issue
  73794, // Coercer Navy Issue
  73796, // Thrasher Fleet Issue
  73795, // Cormorant Navy Issue
]);

type SubsetRule = "all" | "rep-fitted" | "rep-fitted-bastion";
type SampledGroupId = Exclude<TargetCatalogGroupId, "freighters">;

interface CatalogHullSpec {
  shipTypeId: number;
  archetypeId: string;
  group: SampledGroupId;
  subsetRule: SubsetRule;
}

/**
 * Target hulls in sidebar order within each group.
 * - Barges: ordered by high-sec ganked volume (Mackinaw first).
 * - Industrial: Orca, Porpoise, then Deep Space Transports (no T1 industrials or Blockade Runners).
 * - Battleships: Marauders (rep-fitted Bastion kills only), faction battleships (rep-fitted kills
 *   only, Machariel first), then Rattlesnake, Nestor and Leshak (whole sample).
 * - Cruisers: Gila, Tengu, Loki.
 */
const CATALOG_HULLS: readonly CatalogHullSpec[] = [
  // Barges (mining barges & exhumers)
  { shipTypeId: 22548, archetypeId: "mackinaw", group: "barges", subsetRule: "all" },
  { shipTypeId: 17478, archetypeId: "retriever", group: "barges", subsetRule: "all" },
  { shipTypeId: 22544, archetypeId: "hulk", group: "barges", subsetRule: "all" },
  { shipTypeId: 17476, archetypeId: "covetor", group: "barges", subsetRule: "all" },
  { shipTypeId: 22546, archetypeId: "skiff", group: "barges", subsetRule: "all" },
  { shipTypeId: 17480, archetypeId: "procurer", group: "barges", subsetRule: "all" },

  // Industrial (industrial command ships & Deep Space Transports)
  { shipTypeId: 28606, archetypeId: "orca", group: "industrial", subsetRule: "all" },
  { shipTypeId: 42244, archetypeId: "porpoise", group: "industrial", subsetRule: "all" },
  { shipTypeId: 12731, archetypeId: "bustard", group: "industrial", subsetRule: "all" },
  { shipTypeId: 12745, archetypeId: "occator", group: "industrial", subsetRule: "all" },

  // Battleships
  { shipTypeId: 28710, archetypeId: "golem", group: "battleships", subsetRule: "rep-fitted-bastion" },
  { shipTypeId: 28659, archetypeId: "paladin", group: "battleships", subsetRule: "rep-fitted-bastion" },
  { shipTypeId: 28665, archetypeId: "vargur", group: "battleships", subsetRule: "rep-fitted-bastion" },
  { shipTypeId: 28661, archetypeId: "kronos", group: "battleships", subsetRule: "rep-fitted-bastion" },
  { shipTypeId: 17738, archetypeId: "machariel", group: "battleships", subsetRule: "rep-fitted" },
  { shipTypeId: 17636, archetypeId: "raven-navy-issue", group: "battleships", subsetRule: "rep-fitted" },
  { shipTypeId: 17736, archetypeId: "nightmare", group: "battleships", subsetRule: "rep-fitted" },
  { shipTypeId: 33820, archetypeId: "barghest", group: "battleships", subsetRule: "rep-fitted" },
  { shipTypeId: 17740, archetypeId: "vindicator", group: "battleships", subsetRule: "rep-fitted" },
  { shipTypeId: 17918, archetypeId: "rattlesnake", group: "battleships", subsetRule: "all" },
  { shipTypeId: 33472, archetypeId: "nestor", group: "battleships", subsetRule: "all" },
  { shipTypeId: 47271, archetypeId: "leshak", group: "battleships", subsetRule: "all" },

  // Cruisers
  { shipTypeId: 17715, archetypeId: "gila", group: "cruisers", subsetRule: "all" },
  { shipTypeId: 29984, archetypeId: "tengu", group: "cruisers", subsetRule: "all" },
  { shipTypeId: 29990, archetypeId: "loki", group: "cruisers", subsetRule: "all" },
];

const VOID_PROFILE: DamageProfile = { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 };

/**
 * Cruisers use tougher percentiles: gankers plan against the stronger fits. Battleships keep
 * p50/p90 because their fits already carry the deadspace and implant assumptions below.
 */
const PERCENTILES: Record<SampledGroupId, { typical: number; tanked: number }> = {
  barges: { typical: 50, tanked: 90 },
  industrial: { typical: 50, tanked: 90 },
  battleships: { typical: 50, tanked: 90 },
  cruisers: { typical: 75, tanked: 95 },
};

/**
 * Battleship X-Large shield boosters (incl. ancillary) and Large armor repairers (incl. ancillary)
 * are replaced by the strongest deadspace X-Type module of that size. Large or Medium shield
 * boosters and Medium armor repairers stay as fitted.
 */
const DEADSPACE_REP_GROUPS = new Set<SampledGroupId>(["battleships"]);
const DEADSPACE_SHIELD_BOOSTER = "Pith X-Type X-Large Shield Booster";
const DEADSPACE_ARMOR_REPAIRER = "Corpus X-Type Large Armor Repairer";

/** Ranking window: 0.5 security, CONCORD pulled, conservative timings, no safety margin. */
const REFERENCE_WINDOW = {
  security: "0.5",
  concordState: "pulled",
  timingPresetId: "conservative",
  safetyMarginSec: 0,
} as const;

interface KillmailItem {
  item_type_id: number;
  flag: number;
  quantity_destroyed?: number;
  quantity_dropped?: number;
}

interface KillmailRecord {
  killmail_id: number;
  killmail_time: string;
  attackers?: Array<{ character_id?: number }>;
  victim?: {
    ship_type_id: number;
    items?: KillmailItem[];
  };
}

/** Inventory flags for fitted modules: low (11-18), mid (19-26), high (27-34), rigs (92-99), subsystems (125-132). */
function isFittedFlag(flag: number): boolean {
  return (flag >= 11 && flag <= 34) || (flag >= 92 && flag <= 99) || (flag >= 125 && flag <= 132);
}

function isExcludedVictim(shipTypeId: number): boolean {
  if (EXCLUDED_NON_SHIP_TYPE_IDS.has(shipTypeId)) return true;
  if (EXCLUDED_GANK_HULL_TYPE_IDS.has(shipTypeId)) return true;
  const ship = shipByTypeId.get(shipTypeId);
  if (ship && EXCLUDED_GROUP_IDS.has(ship.groupId)) return true;
  return false;
}

function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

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

function roundRepair(rep: LocalRepairProfile | undefined): LocalRepairProfile | undefined {
  if (!rep) return undefined;
  return {
    layer: rep.layer,
    hpPerCycle: roundTo(rep.hpPerCycle, 2),
    cycleTimeSec: roundTo(rep.cycleTimeSec, 4),
    reactionDelaySec: rep.reactionDelaySec,
  };
}

function inferTankStyle(
  defense: TargetDefense,
  activeRep: LocalRepairProfile | undefined,
  appliedCount: number,
): TargetPreset["tankStyle"] {
  if (activeRep) return activeRep.layer;
  if (appliedCount === 0) return "unfitted";
  const ehp = computeTargetEhp(defense, VOID_PROFILE);
  const s = ehp.shield.ehp;
  const a = ehp.armor.ehp;
  const h = ehp.hull.ehp;
  const total = ehp.totalEhp || 1;
  if (s / total >= 0.55) return "shield";
  if (a / total >= 0.55) return "armor";
  if (h / total >= 0.55) return "hull";
  return "mixed";
}

function buildAssumptionsText(args: {
  hullName: string;
  subsetRule: SubsetRule;
  percentileNum: number;
  killmailId: number;
  windowSec: number;
  hasBastion: boolean;
  hasRepair: boolean;
  deadspaceSwapped: boolean;
  implantSetName?: string;
}): string {
  const subsetDesc =
    args.subsetRule === "rep-fitted-bastion"
      ? "rep-fitted Bastion kills"
      : args.subsetRule === "rep-fitted"
        ? "rep-fitted kills"
        : "all valid ganked kills";
  const parts = [
    `${args.hullName} p${args.percentileNum} representative fit (killmail ${args.killmailId}) from ${subsetDesc}, ranked by EHP vs Void plus local repair over ${args.windowSec} s (0.5 pulled).`,
    "Target skills All V; all modules active, hardeners overheated" +
      (args.hasBastion ? " (Bastion active)" : "") +
      "; rigs taken from killmail.",
  ];
  if (args.deadspaceSwapped) {
    parts.push(
      `X-Large shield boosters / Large armor repairers replaced by ${DEADSPACE_SHIELD_BOOSTER} / ${DEADSPACE_ARMOR_REPAIRER}.`,
    );
  }
  if (args.implantSetName) {
    parts.push(`Wears a full ${args.implantSetName}.`);
  }
  if (args.hasRepair) {
    parts.push("Local self-repair assumed cycling (0 s delay), not overheated; ancillary repairers assume charges; Abyssal modules use T2 base stats.");
  }
  return parts.join(" ");
}

function main() {
  const rawArgs = process.argv.slice(2).filter((a) => a !== "--");
  let writeInPlace = false;
  let verifiedAt = "2026-12-13";
  const positional: string[] = [];

  for (let i = 0; i < rawArgs.length; i += 1) {
    const arg = rawArgs[i];
    if (arg === "--write") {
      writeInPlace = true;
    } else if (arg === "--date" && rawArgs[i + 1]) {
      verifiedAt = rawArgs[i + 1];
      i += 1;
    } else {
      positional.push(arg);
    }
  }

  const lossesDir = positional[0];
  if (!lossesDir) {
    console.error("Usage: npx vite-node scripts/research/build-target-catalog.ts <lossesDir> [--write] [--date YYYY-MM-DD]");
    process.exit(1);
  }

  const tankByTypeId = new Map(sdeTankModules.map((m) => [m.typeId, m]));
  const repairByTypeId = new Map(sdeRepairModules.map((m) => [m.typeId, m]));
  const repairLookup = buildRepairModuleLookup(sdeRepairModules);
  const activeRepairKinds = new Set([
    "shield-booster",
    "ancillary-shield-booster",
    "armor-repairer",
    "ancillary-armor-repairer",
  ]);

  const { effectiveWindowSec: windowSec } = resolveResponseWindow(concordTimingPresets, REFERENCE_WINDOW);
  /** Buffer EHP vs Void plus the EHP local repair adds inside the reference window. */
  const gankScore = (defense: TargetDefense, rep: LocalRepairProfile | undefined): number => {
    const ehp = computeTargetEhp(defense, VOID_PROFILE);
    if (!rep || repairRate(rep) <= 0) return ehp.totalEhp;
    const extra = repairEhpForWindow({
      repair: rep,
      windowSec,
      transmission: ehp[rep.layer].transmissionFactor,
      shieldEhp: ehp.shield.ehp,
      baseTotalEhp: ehp.totalEhp,
    });
    return ehp.totalEhp + extra.ehp;
  };

  const generatedPresets: TargetPreset[] = [];
  const summaryRows: Array<Record<string, unknown>> = [];

  for (const spec of CATALOG_HULLS) {
    if (isExcludedVictim(spec.shipTypeId)) {
      throw new Error(`Hull ${spec.shipTypeId} is on the exclusion list.`);
    }
    const hull = targetHullArchetypeById.get(spec.archetypeId);
    const ship = shipByTypeId.get(spec.shipTypeId);
    if (!hull || !ship) {
      throw new Error(`Missing archetype (${spec.archetypeId}) or SDE ship (${spec.shipTypeId}).`);
    }

    const file = join(lossesDir, `${spec.shipTypeId}.json`);
    if (!existsSync(file)) {
      throw new Error(`Missing losses file: ${file}`);
    }

    const rawKills = JSON.parse(readFileSync(file, "utf8")) as KillmailRecord[];
    interface EvaluatedKill {
      killmailId: number;
      date: string;
      attackers: number;
      ehpVoid: number;
      score: number;
      defense: TargetDefense;
      activeRep?: LocalRepairProfile;
      eftFitText: string;
      fitOptions: FitParseOptions;
      hasBastion: boolean;
      hasActiveRep: boolean;
      deadspaceSwapped: boolean;
      appliedCount: number;
    }

    const evaluated: EvaluatedKill[] = [];
    for (const k of rawKills) {
      const victim = k.victim;
      if (!victim || victim.ship_type_id !== spec.shipTypeId) continue;
      if (isExcludedVictim(victim.ship_type_id)) continue;
      if (!Array.isArray(victim.items)) continue;

      let hasBastion = false;
      let hasActiveRep = false;
      let subsystemTypeId: number | undefined;
      const fittedLines: Array<{ slotOrder: number; name: string }> = [];

      for (const item of victim.items) {
        if (!isFittedFlag(item.flag)) continue;
        const qty = (item.quantity_destroyed ?? 0) + (item.quantity_dropped ?? 0);
        if (qty <= 0) continue;

        if (hull.subsystems && item.flag >= 125 && item.flag <= 132) {
          const matchedSub = hull.subsystems.find((sub) => sub.typeId === item.item_type_id);
          if (matchedSub) subsystemTypeId = matchedSub.typeId;
        }

        const tankMod = tankByTypeId.get(item.item_type_id);
        const repMod = repairByTypeId.get(item.item_type_id);
        if (!tankMod && !repMod) continue;

        if (repMod?.kind === "bastion") hasBastion = true;
        if (repMod && activeRepairKinds.has(repMod.kind)) hasActiveRep = true;

        let modName = tankMod?.names.en ?? repMod!.names.en;
        if (DEADSPACE_REP_GROUPS.has(spec.group) && repMod) {
          const repName = repMod.names.en;
          const isShieldRep = repMod.kind === "shield-booster" || repMod.kind === "ancillary-shield-booster";
          const isArmorRep = repMod.kind === "armor-repairer" || repMod.kind === "ancillary-armor-repairer";
          if (isShieldRep && repName.includes("X-Large")) {
            modName = DEADSPACE_SHIELD_BOOSTER;
          } else if (isArmorRep && repName.includes("Large") && !repName.includes("Capital")) {
            modName = DEADSPACE_ARMOR_REPAIRER;
          }
        }
        const slotOrder =
          item.flag >= 11 && item.flag <= 18
            ? 1
            : item.flag >= 19 && item.flag <= 26
              ? 2
              : item.flag >= 27 && item.flag <= 34
                ? 3
                : 4;
        for (let q = 0; q < qty; q += 1) {
          fittedLines.push({ slotOrder, name: modName });
        }
      }

      if (spec.subsetRule === "rep-fitted" && !hasActiveRep) continue;
      if (spec.subsetRule === "rep-fitted-bastion" && !(hasActiveRep && hasBastion)) continue;

      fittedLines.sort((a, b) => a.slotOrder - b.slotOrder || a.name.localeCompare(b.name));
      const bodyLines = fittedLines.map((l) => l.name);
      const baseOptions: FitParseOptions = {
        hullArchetypeId: hull.id,
        ...(subsystemTypeId ? { subsystemTypeId } : {}),
        targetSkillLevel: 5,
        activeHardeners: "overheated",
        assumedRigPresetId: "none",
      };
      const rawFitText = bodyLines.join("\n");
      // The repaired layer picks the implant set; implants only change repair amount here.
      const unimplantedRep = computeRepairProfile(rawFitText, hull, sdeRepairModules, baseOptions, repairLookup);
      const implantSetId = defaultImplantSetId(hull.category, unimplantedRep?.layer, hull);
      const implants = implantSetId ? implantEffectsById(implantSetId) : undefined;
      if (implantSetId && !implants) throw new Error(`Unknown implant set ${implantSetId}.`);
      const fitOptions: FitParseOptions = implants ? { ...baseOptions, implants } : baseOptions;
      const fitResult = calculateFittedTarget(rawFitText, hull, sdeTankModules, fitOptions);
      const activeRep = computeRepairProfile(rawFitText, hull, sdeRepairModules, fitOptions, repairLookup);

      if (spec.subsetRule !== "all" && !activeRep) continue;

      const ehpVoid = computeTargetEhp(fitResult.defense, VOID_PROFILE).totalEhp;
      if (!(ehpVoid > 0)) continue;
      const deadspaceSwapped = bodyLines.some(
        (line) => line === DEADSPACE_SHIELD_BOOSTER || line === DEADSPACE_ARMOR_REPAIRER,
      );

      const header = `[${ship.names.en}, zkill ${k.killmail_id}]`;
      const eftFitText = bodyLines.length > 0 ? `${header}\n${bodyLines.join("\n")}` : header;
      const playerAttackers = (k.attackers ?? []).filter((a) => typeof a.character_id === "number").length;

      evaluated.push({
        killmailId: k.killmail_id,
        date: k.killmail_time.slice(0, 10),
        attackers: playerAttackers,
        ehpVoid,
        score: gankScore(fitResult.defense, activeRep),
        defense: fitResult.defense,
        activeRep,
        eftFitText,
        fitOptions,
        hasBastion,
        hasActiveRep,
        deadspaceSwapped,
        appliedCount: fitResult.appliedModules.length,
      });
    }

    if (evaluated.length < 50) {
      throw new Error(
        `${ship.names.en} (${spec.shipTypeId}) only has ${evaluated.length} kills after subset "${spec.subsetRule}" (need >= 50).`,
      );
    }

    const dates = evaluated.map((e) => e.date).sort();
    const windowStart = dates[0];
    const windowEnd = dates[dates.length - 1];
    const scores = evaluated.map((e) => e.score);
    const pct = PERCENTILES[spec.group];
    const typicalScore = percentile(scores, pct.typical / 100);
    const tankedScore = percentile(scores, pct.tanked / 100);
    const medianAttackers = Math.round(percentile(evaluated.map((e) => e.attackers), 0.5));
    const medianRepRate = percentile(evaluated.map((e) => repairRate(e.activeRep)), 0.5);

    const pickNearest = (targetScore: number): EvaluatedKill => {
      return evaluated.reduce((best, cur) => {
        const diffCur = Math.abs(cur.score - targetScore);
        const diffBest = Math.abs(best.score - targetScore);
        if (Math.abs(diffCur - diffBest) > 1e-6) {
          return diffCur < diffBest ? cur : best;
        }
        // Tie-break: prefer repair rate closer to subset median, then newer killmail id.
        const repDiffCur = Math.abs(repairRate(cur.activeRep) - medianRepRate);
        const repDiffBest = Math.abs(repairRate(best.activeRep) - medianRepRate);
        if (Math.abs(repDiffCur - repDiffBest) > 1e-6) {
          return repDiffCur < repDiffBest ? cur : best;
        }
        return cur.killmailId > best.killmailId ? cur : best;
      });
    };

    const typicalKill = pickNearest(typicalScore);
    const tankedKill = pickNearest(tankedScore);

    const makePreset = (
      variant: Extract<TargetVariantId, "typical" | "tanked">,
      pctNum: number,
      pctScore: number,
      kill: EvaluatedKill,
    ): TargetPreset => {
      const variantEn = variant === "typical" ? "Typical" : "Tanked";
      const variantZh = variant === "typical" ? "常规" : "高抗";
      const roundedDef = roundDefense(kill.defense);
      const roundedRep = roundRepair(kill.activeRep);
      const preset: TargetPreset = {
        id: `${spec.archetypeId}-${variant}`,
        shipTypeId: spec.shipTypeId,
        category: hull.category,
        group: spec.group,
        label: {
          en: `${ship.names.en} — ${variantEn}`,
          zh: `${ship.names.zh} — ${variantZh}`,
        },
        tankStyle: inferTankStyle(roundedDef, roundedRep, kill.appliedCount),
        variant,
        ...(variant === "typical" ? { defaultVariant: true } : {}),
        defense: roundedDef,
        eftFitText: kill.eftFitText,
        fitOptions: kill.fitOptions,
        ...(ship.shieldRechargeRateMs ? { passiveShieldRechargeMs: ship.shieldRechargeRateMs } : {}),
        ...(roundedRep ? { activeRep: roundedRep } : {}),
        ...(ship.signatureRadiusM ? { signatureRadiusM: ship.signatureRadiusM } : {}),
        provenance: {
          source: "zkill-sample",
          sdeBuild: sdeMeta.sdeBuild,
          verifiedAt,
          assumptions: buildAssumptionsText({
            hullName: ship.names.en,
            subsetRule: spec.subsetRule,
            percentileNum: pctNum,
            killmailId: kill.killmailId,
            windowSec,
            hasBastion: kill.hasBastion,
            hasRepair: Boolean(roundedRep),
            deadspaceSwapped: kill.deadspaceSwapped,
            implantSetName: kill.fitOptions.implants
              ? implantSetById.get(kill.fitOptions.implants.setId)?.names.en ?? kill.fitOptions.implants.setId
              : undefined,
          }),
          sample: {
            windowStart,
            windowEnd,
            size: evaluated.length,
            subsetRule: spec.subsetRule,
            percentile: pctNum,
            ehpVsVoid: Math.round(pctScore),
            repairWindowSec: windowSec,
            killmailId: kill.killmailId,
            medianAttackers,
          },
        },
      };
      return preset;
    };

    const typicalPreset = makePreset("typical", pct.typical, typicalScore, typicalKill);
    const tankedPreset = makePreset("tanked", pct.tanked, tankedScore, tankedKill);
    generatedPresets.push(typicalPreset, tankedPreset);

    summaryRows.push({
      group: spec.group,
      hull: ship.names.en,
      n: evaluated.length,
      subset: spec.subsetRule,
      window: `${windowStart}..${windowEnd}`,
      pct: `p${pct.typical}/p${pct.tanked}`,
      typScore: Math.round(typicalScore),
      typEhp: Math.round(typicalKill.ehpVoid),
      typRepHpS: Math.round(repairRate(typicalKill.activeRep)),
      tnkScore: Math.round(tankedScore),
      tnkEhp: Math.round(tankedKill.ehpVoid),
      tnkRepHpS: Math.round(repairRate(tankedKill.activeRep)),
    });
  }

  console.table(summaryRows);

  if (writeInPlace) {
    const presetsPath = resolve("src/data/target-presets.json");
    const existing = JSON.parse(readFileSync(presetsPath, "utf8")) as { presets: TargetPreset[] };
    const freighters = existing.presets.filter((p) => p.group === "freighters");
    const updated = {
      presets: [...freighters, ...generatedPresets],
    };
    writeFileSync(presetsPath, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
    console.log(
      `Updated ${presetsPath}: kept ${freighters.length} freighter presets + wrote ${generatedPresets.length} sample-derived presets (${updated.presets.length} total).`,
    );
  } else {
    console.log(
      `Dry run: generated ${generatedPresets.length} candidate presets. Pass --write to update src/data/target-presets.json.`,
    );
  }
}

main();
