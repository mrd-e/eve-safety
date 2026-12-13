import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  defaultImplantSetId,
  implantEffectsById,
  implantSets,
  LEGACY_TARGET_IDS,
  resolveTargetId,
  sdeRepairModules,
  sdeTankModules,
  shipByTypeId,
  TARGET_GROUP_ORDER,
  targetHullArchetypeById,
  targetPresetById,
  targetPresets,
} from "../../src/data";
import {
  buildRepairModuleLookup,
  calculateFittedTarget,
  computeRepairProfile,
  computeTargetEhp,
  implantSetMultiplier,
  implantSetStrength,
  normalizeModuleName,
  parseRawFitLines,
  repairEhpForWindow,
  repairRate,
} from "../../src/engine";
import type { DamageProfile, FitParseOptions, TargetCatalogGroupId } from "../../src/engine/types";

const VOID_PROFILE: DamageProfile = { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 };

const unfitted = (archetypeId: string, extra: Partial<FitParseOptions> = {}, fitText = "") => {
  const hull = targetHullArchetypeById.get(archetypeId)!;
  const options: FitParseOptions = {
    hullArchetypeId: archetypeId,
    targetSkillLevel: 5,
    activeHardeners: "on",
    assumedRigPresetId: "none",
    ...extra,
  };
  return { hull, fit: calculateFittedTarget(fitText, hull, sdeTankModules, options) };
};

const byGroup = (group: TargetCatalogGroupId) => targetPresets.filter((p) => p.group === group);
const hullsIn = (group: TargetCatalogGroupId) => new Set(byGroup(group).map((p) => p.shipTypeId));
const repairLookup = buildRepairModuleLookup(sdeRepairModules);

it("bundles a local icon for every ship in the SDE catalog", () => {
  const missing = [...shipByTypeId.keys()].filter(
    (id) => !existsSync(new URL(`../../public/ships/${id}.png`, import.meta.url)),
  );
  expect(missing).toEqual([]);
});

describe("Target catalog data integrity", () => {
  it("has the catalog hulls with HP and bilingual names (Gila flagged for the next SDE sync)", () => {
    for (const typeId of [17715, 33472, 47271, 29990, 29984]) {
      const ship = shipByTypeId.get(typeId);
      expect(ship, `ship ${typeId}`).toBeDefined();
      expect(ship!.names.en.length).toBeGreaterThan(0);
      expect(ship!.names.zh.length).toBeGreaterThan(0);
      for (const layer of [ship!.baseDefense.shield, ship!.baseDefense.armor, ship!.baseDefense.hull]) {
        expect(layer.hp).toBeGreaterThan(0);
      }
    }
    expect(shipByTypeId.get(17715)!.sdeVerified).toBe(false);
    expect(shipByTypeId.get(17715)!.names.zh).toBe("毒蜥级");
    expect(shipByTypeId.get(47271)!.names.zh).toBe("勒沙克级");
  });

  it("has archetypes for every catalog hull and none for the removed T1 industrials / Blockade Runners", () => {
    for (const id of [
      "gila", "tengu", "loki", "occator", "bustard", "orca", "porpoise",
      "machariel", "raven-navy-issue", "nightmare", "vindicator", "barghest", "rattlesnake", "nestor", "leshak",
    ]) {
      expect(targetHullArchetypeById.has(id), id).toBe(true);
    }
    for (const id of ["tayra", "iteron-mark-v", "pioneer", "crane", "viator"]) {
      expect(targetHullArchetypeById.has(id), id).toBe(false);
    }
    expect(targetHullArchetypeById.has("faction-battleship-generic")).toBe(true);
    expect(targetHullArchetypeById.get("golem")!.hullBonuses?.shieldBoostBonusPerLevel).toBe(0.075);
    expect(targetHullArchetypeById.get("paladin")!.hullBonuses?.armorRepairBonusPerLevel).toBe(0.075);
    expect(targetHullArchetypeById.get("vargur")!.hullBonuses?.shieldBoostBonusPerLevel).toBe(0.05);
    expect(targetHullArchetypeById.get("leshak")!.hullBonuses?.plateHpBonusMultiplier).toBe(1.5);
  });

  it("gives an unfitted Gila its +20% shield resist bonus", () => {
    const { hull, fit } = unfitted("gila");
    const base = hull.baseDefense.shield.resists;
    for (const dmg of ["em", "thermal", "kinetic", "explosive"] as const) {
      expect(1 - fit.defense.shield.resists[dmg]).toBeCloseTo((1 - base[dmg]) * 0.8, 9);
    }
  });

  it("gives Procurer and Skiff the Mining Barge +30% shield HP on top of Shield Management V", () => {
    for (const id of ["procurer", "skiff"]) {
      const { hull, fit } = unfitted(id);
      expect(fit.defense.shield.hp).toBeCloseTo(hull.baseDefense.shield.hp * 1.25 * 1.3, 6);
    }
  });

  it("applies T3 defensive subsystems once, with flat and per-level (at V) HP bonuses", () => {
    const tengu = targetHullArchetypeById.get("tengu")!.baseDefense;
    const covert = "Tengu Defensive - Covert Reconfiguration";
    for (const text of ["", covert]) {
      const { fit } = unfitted("tengu", { subsystemTypeId: 45589 }, text);
      expect(fit.defense.armor.hp, `"${text}"`).toBeCloseTo((tengu.armor.hp + 300) * 1.25, 6);
      expect(fit.defense.hull.hp, `"${text}"`).toBeCloseTo((tengu.hull.hp + 600) * 1.25, 6);
    }
    const screening = unfitted("tengu", {}, "Tengu Defensive - Supplemental Screening").fit;
    expect(screening.defense.shield.hp).toBeCloseTo((tengu.shield.hp + 1000) * 1.25 * 1.25, 6);

    const loki = targetHullArchetypeById.get("loki")!.baseDefense;
    const durable = unfitted("loki", {}, "Loki Defensive - Augmented Durability").fit;
    expect(durable.defense.shield.hp).toBeCloseTo((loki.shield.hp + 600) * 1.25 * 1.25, 6);
    expect(durable.defense.armor.hp).toBeCloseTo((loki.armor.hp + 600) * 1.25 * 1.25, 6);
    const covertLoki = targetHullArchetypeById.get("loki")!.subsystems!.find((sub) => sub.typeId === 45595);
    expect(covertLoki?.shieldBoostBonusPerLevel).toBe(0.075);
    expect(covertLoki?.armorRepairBonusPerLevel).toBe(0.075);
  });

  it("defines the five catalog groups in order, with every bundled preset grouped and one default variant per hull", () => {
    const expectedOrder: TargetCatalogGroupId[] = ["freighters", "barges", "industrial", "battleships", "cruisers"];
    expect([...TARGET_GROUP_ORDER]).toEqual(expectedOrder);

    const validGroups = new Set<TargetCatalogGroupId>(TARGET_GROUP_ORDER);
    const byHull = new Map<number, typeof targetPresets>();
    for (const preset of targetPresets) {
      expect(preset.group, preset.id).toBeDefined();
      expect(validGroups.has(preset.group!), preset.id).toBe(true);
      expect(preset.variant, preset.id).toBeDefined();
      expect(preset.shipTypeId, preset.id).toBeDefined();
      expect(shipByTypeId.has(preset.shipTypeId!), preset.id).toBe(true);
      const list = byHull.get(preset.shipTypeId!) ?? [];
      list.push(preset);
      byHull.set(preset.shipTypeId!, list);
    }

    for (const [shipTypeId, presets] of byHull) {
      const defaults = presets.filter((p) => p.defaultVariant);
      expect(defaults.length, `shipTypeId=${shipTypeId}`).toBe(1);
    }
  });

  it("places each hull in its group: Freighters, Barges, Industrial, Battleships, Cruisers", () => {
    const sampled = (group: TargetCatalogGroupId, typeIds: number[]) => {
      for (const tid of typeIds) {
        const variants = byGroup(group).filter((p) => p.shipTypeId === tid).map((p) => p.variant).sort();
        expect(variants, `${group} ${tid}`).toEqual(["tanked", "typical"]);
      }
    };

    // Freighters: 4 freighters, Bowhead, 4 jump freighters
    for (const tid of [20185, 20187, 20183, 20189, 34328, 28844, 28848, 28850, 28846]) {
      expect(hullsIn("freighters").has(tid), `freighter ${tid}`).toBe(true);
    }
    sampled("barges", [22548, 17478, 22544, 17476, 22546, 17480]);
    sampled("industrial", [28606, 42244, 12731, 12745]);
    sampled("battleships", [28710, 28659, 28665, 28661, 17738, 17636, 17736, 33820, 17740, 17918, 33472, 47271]);
    sampled("cruisers", [17715, 29984, 29990]);

    // No T1 industrials, Pioneer or Blockade Runners anywhere in the catalog
    for (const tid of [649, 657, 89240, 12729, 12743]) {
      expect(targetPresets.some((p) => p.shipTypeId === tid), `removed hull ${tid}`).toBe(false);
    }

    // Marauders carry Bastion + an active repair
    for (const tid of [28710, 28659, 28665, 28661]) {
      for (const row of byGroup("battleships").filter((p) => p.shipTypeId === tid)) {
        expect(row.activeRep, row.id).toBeDefined();
        expect(row.eftFitText?.toLowerCase().includes("bastion"), row.id).toBe(true);
      }
    }
    // Rep-fitted faction battleships carry an active repair
    for (const tid of [17738, 17636, 17736, 17740, 33820]) {
      for (const row of byGroup("battleships").filter((p) => p.shipTypeId === tid)) {
        expect(row.activeRep, row.id).toBeDefined();
      }
    }
  });

  it("assumes every module active with hardeners overheated on all sample-derived presets", () => {
    for (const preset of targetPresets.filter((p) => p.provenance.source === "zkill-sample")) {
      expect(preset.fitOptions?.activeHardeners, preset.id).toBe("overheated");
      expect(preset.provenance.assumptions, preset.id).toContain("hardeners overheated");
    }
  });

  it("fits Battleships' X-Large shield boosters and Large armor repairers as deadspace X-Type modules", () => {
    const shieldKinds = new Set(["shield-booster", "ancillary-shield-booster"]);
    const armorKinds = new Set(["armor-repairer", "ancillary-armor-repairer"]);
    for (const preset of byGroup("battleships")) {
      for (const item of parseRawFitLines(preset.eftFitText ?? "").items) {
        const name = normalizeModuleName(item.cleanedName);
        const mod = repairLookup.get(name);
        if (!mod) continue;
        if (shieldKinds.has(mod.kind) && name.includes("x-large")) {
          expect(name, preset.id).toBe(normalizeModuleName("Pith X-Type X-Large Shield Booster"));
        }
        if (armorKinds.has(mod.kind) && name.includes("large")) {
          expect(name, preset.id).toBe(normalizeModuleName("Corpus X-Type Large Armor Repairer"));
        }
      }
    }
  });

  it("puts HG Crystal / Asklepian on active-tank Battleships and Cruisers, and no implants elsewhere in the sample", () => {
    for (const preset of targetPresets.filter((p) => p.provenance.source === "zkill-sample")) {
      const implants = preset.fitOptions?.implants;
      const active = preset.group === "battleships" || preset.group === "cruisers";
      if (active && preset.activeRep) {
        const expected = preset.activeRep.layer === "shield" ? "hg-crystal" : "hg-asklepian";
        expect(implants?.setId, preset.id).toBe(expected);
        expect(defaultImplantSetId(preset.category, preset.activeRep.layer), preset.id).toBe(expected);
        expect(implants, preset.id).toEqual(implantEffectsById(expected));
      } else {
        expect(implants, preset.id).toBeUndefined();
      }
    }
  });

  it("gives every freighter the HG HP set of its bigger layer: Nirvana (shield) or Amulet (armor)", () => {
    const amulet = implantEffectsById("hg-amulet")!;
    const nirvana = implantEffectsById("hg-nirvana")!;
    expect(amulet.armorHpMultiplier).toBeCloseTo(1.536336, 6);
    expect(nirvana.shieldHpMultiplier).toBeCloseTo(1.536336, 6);
    const nirvanaHulls = new Set([28844, 28846, 20185, 20189, 34328]); // Rhea, Nomad, Charon, Fenrir, Bowhead
    for (const preset of byGroup("freighters")) {
      const hull = targetHullArchetypeById.get(preset.fitOptions!.hullArchetypeId)!;
      const expected = nirvanaHulls.has(preset.shipTypeId!) ? "hg-nirvana" : "hg-amulet";
      expect(defaultImplantSetId(preset.category, undefined, hull), preset.id).toBe(expected);
      expect(preset.fitOptions?.implants, preset.id).toEqual(implantEffectsById(expected));
      expect(preset.provenance.assumptions, preset.id).toContain(
        expected === "hg-nirvana" ? "High-grade Nirvana set" : "High-grade Amulet set",
      );
    }
    // Ark: SDE armor x Hull Upgrades V x Jump Freighters V (+50%) x Amulet; coatings add no HP.
    const ark = shipByTypeId.get(28850)!.baseDefense;
    expect(targetPresetById.get("ark-coated-standard")!.defense.armor.hp).toBe(
      Math.round(ark.armor.hp * 1.25 * 1.5 * amulet.armorHpMultiplier!),
    );
    // Rhea: SDE shield x Shield Management V x Jump Freighters V x Nirvana; hull x 3 ORE bulkheads.
    const rhea = shipByTypeId.get(28844)!.baseDefense;
    const rheaMax = targetPresetById.get("rhea-max")!;
    expect(rheaMax.defense.shield.hp).toBe(Math.round(rhea.shield.hp * 1.25 * 1.5 * nirvana.shieldHpMultiplier!));
    expect(rheaMax.defense.armor.hp).toBe(Math.round(rhea.armor.hp * 1.25));
    expect(Math.abs(rheaMax.defense.hull.hp - rhea.hull.hp * 1.25 * 1.5 * 1.27 ** 3)).toBeLessThan(10);
  });

  it("fits freighter Max variants with A-Type coatings (Ark, Anshar) or ORE faction bulkheads", () => {
    const names = (id: string) =>
      parseRawFitLines(targetPresetById.get(id)!.eftFitText ?? "").items.flatMap((i) =>
        Array<string>(i.quantity).fill(i.cleanedName),
      );
    for (const id of ["ark-coated-standard", "anshar-max"]) {
      expect(names(id), id).toEqual(Array(3).fill("Coreli A-Type Multispectrum Coating"));
    }
    for (const id of ["rhea-max", "nomad-max", "charon-bulkhead-3x", "obelisk-max", "providence-max", "fenrir-max"]) {
      expect(names(id), id).toEqual(Array(3).fill("ORE Reinforced Bulkheads"));
    }
    expect(names("bowhead-max").filter((n) => n === "ORE Reinforced Bulkheads")).toHaveLength(2);
    // Armor Compensation V: each A-Type coating gives 25% x 1.25 = 31.25%, stacking-penalized.
    const penalty = (i: number) => Math.exp(-((i / 2.67) ** 2));
    const arkEm = 1 - 0.5 * (1 - 0.3125) * (1 - 0.3125 * penalty(1)) * (1 - 0.3125 * penalty(2));
    expect(targetPresetById.get("ark-coated-standard")!.defense.armor.resists.em).toBeCloseTo(arkEm, 5);
  });

  it("derives every high-grade set multiplier from its dogma (1.15^5 x 1.5 set strength)", () => {
    expect(implantSets.map((s) => s.id).sort()).toEqual(["hg-amulet", "hg-asklepian", "hg-crystal", "hg-nirvana"]);
    for (const set of implantSets) {
      expect(set.implants).toHaveLength(6);
      expect(implantSetStrength(set), set.id).toBeCloseTo(1.15 ** 5 * 1.5, 9);
      expect(implantSetMultiplier(set), set.id).toBeCloseTo(1.536336, 6);
    }
    expect(implantSets.find((s) => s.id === "hg-amulet")!.formerNames?.en).toContain("Slave");
  });

  it("carries complete sample provenance (n >= 50, Typical within 5% of its percentile score)", () => {
    const sampleDerived = targetPresets.filter((p) => p.provenance.source === "zkill-sample");
    expect(sampleDerived.length).toBeGreaterThanOrEqual(50);

    for (const preset of sampleDerived) {
      const s = preset.provenance.sample;
      expect(s, preset.id).toBeDefined();
      expect(s!.windowStart, preset.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s!.windowEnd, preset.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s!.size, preset.id).toBeGreaterThanOrEqual(50);
      expect(s!.subsetRule.length, preset.id).toBeGreaterThan(0);
      const tough = preset.group === "cruisers";
      const expectedPct = preset.variant === "typical" ? (tough ? 75 : 50) : tough ? 95 : 90;
      expect(s!.percentile, preset.id).toBe(expectedPct);
      expect(Number.isInteger(s!.killmailId) && s!.killmailId > 0, preset.id).toBe(true);
      expect(s!.repairWindowSec, preset.id).toBe(24);

      const ehp = computeTargetEhp(preset.defense, VOID_PROFILE);
      const repairEhp =
        preset.activeRep && repairRate(preset.activeRep) > 0
          ? repairEhpForWindow({
              repair: preset.activeRep,
              windowSec: s!.repairWindowSec!,
              transmission: ehp[preset.activeRep.layer].transmissionFactor,
              shieldEhp: ehp.shield.ehp,
              baseTotalEhp: ehp.totalEhp,
            }).ehp
          : 0;
      if (preset.variant === "typical") {
        const score = ehp.totalEhp + repairEhp;
        expect(Math.abs(score - s!.ehpVsVoid) / s!.ehpVsVoid, preset.id).toBeLessThan(0.05);
      }
    }
  });

  it("reproduces every preset's defense and local repair profile within 0.5% from its stored eftFitText", () => {
    for (const preset of targetPresets) {
      expect(preset.eftFitText, preset.id).toBeTruthy();
      expect(preset.fitOptions, preset.id).toBeDefined();
      const hull = targetHullArchetypeById.get(preset.fitOptions!.hullArchetypeId);
      expect(hull, preset.id).toBeDefined();

      const fitted = calculateFittedTarget(
        preset.eftFitText!,
        hull!,
        sdeTankModules,
        preset.fitOptions!,
      );

      for (const layer of ["shield", "armor", "hull"] as const) {
        const expectedHp = preset.defense[layer].hp;
        const actualHp = fitted.defense[layer].hp;
        const relHp = expectedHp > 0 ? Math.abs(actualHp - expectedHp) / expectedHp : Math.abs(actualHp);
        expect(relHp, `${preset.id} ${layer} hp`).toBeLessThan(0.005);

        for (const dmg of ["em", "thermal", "kinetic", "explosive"] as const) {
          const expectedR = preset.defense[layer].resists[dmg];
          const actualR = fitted.defense[layer].resists[dmg];
          expect(Math.abs(actualR - expectedR), `${preset.id} ${layer} ${dmg}`).toBeLessThan(0.005);
        }
      }

      const rep = computeRepairProfile(preset.eftFitText!, hull!, sdeRepairModules, preset.fitOptions!);
      if (preset.activeRep) {
        expect(rep, `${preset.id} activeRep`).toBeDefined();
        expect(rep!.layer, preset.id).toBe(preset.activeRep.layer);
        expect(
          Math.abs(rep!.hpPerCycle - preset.activeRep.hpPerCycle) / preset.activeRep.hpPerCycle,
          `${preset.id} hpPerCycle`,
        ).toBeLessThan(0.005);
        expect(
          Math.abs(rep!.cycleTimeSec - preset.activeRep.cycleTimeSec) / preset.activeRep.cycleTimeSec,
          `${preset.id} cycleTimeSec`,
        ).toBeLessThan(0.005);
      } else {
        expect(rep, `${preset.id} unexpected activeRep`).toBeUndefined();
      }
    }
  });

  it("resolves every removed legacy preset id (including guide deep links) to an existing preset", () => {
    const previousNonFreighterIds = [
      "orca-shield-tank",
      "orca-hull-brick",
      "paladin-mission-buffer",
      "golem-mission-buffer",
      "vargur-mission-buffer",
      "kronos-mission-buffer",
      "faction-bs-shield-mission",
      "nestor-armor-tank",
      "retriever-shield",
      "procurer-brick",
      "skiff-brick",
      "bustard-shield-dst",
    ];
    for (const oldId of previousNonFreighterIds) {
      expect(LEGACY_TARGET_IDS[oldId], oldId).toBeDefined();
      const resolved = resolveTargetId(oldId);
      expect(targetPresetById.has(resolved), `${oldId} -> ${resolved}`).toBe(true);
    }
    expect(resolveTargetId("golem-mission-buffer")).toBe("golem-typical");
    expect(resolveTargetId("faction-bs-shield-mission")).toBe("machariel-typical");
    expect(resolveTargetId("nestor-armor-tank")).toBe("nestor-typical");
    expect(resolveTargetId("bustard-shield-dst")).toBe("bustard-typical");
    expect(resolveTargetId("ark-coated-standard")).toBe("ark-coated-standard");
  });
});
