import { describe, expect, it } from "vitest";
import { sdeRepairModules, sdeTankModules, targetHullArchetypeById } from "../../src/data";
import {
  calculateFittedTarget,
  computeRepairProfile,
  repairRate,
  stackingPenalty,
} from "../../src/engine";
import type { FitParseOptions } from "../../src/engine/types";

const options = (
  hullArchetypeId: string,
  activeHardeners: FitParseOptions["activeHardeners"] = "on",
): FitParseOptions => ({
  hullArchetypeId,
  targetSkillLevel: 5,
  activeHardeners,
  assumedRigPresetId: "none",
});

const hull = (id: string) => targetHullArchetypeById.get(id)!;
const fit = (id: string, text: string, hardeners: FitParseOptions["activeHardeners"] = "on") =>
  calculateFittedTarget(text, hull(id), sdeTankModules, options(id, hardeners));
const profile = (id: string, text: string, hardeners: FitParseOptions["activeHardeners"] = "on") =>
  computeRepairProfile(text, hull(id), sdeRepairModules, options(id, hardeners));

const resonance = (resist: number) => 1 - resist;

describe("Bastion in the tank catalog (task 2.1)", () => {
  it("adds the Bastion resist bonus on every layer", () => {
    const base = fit("golem", "[Golem, base]");
    const bastion = fit("golem", "[Golem, bastion]\nBastion Module I");
    for (const layer of ["shield", "armor", "hull"] as const) {
      for (const dmg of ["em", "thermal", "kinetic", "explosive"] as const) {
        expect(resonance(bastion.defense[layer].resists[dmg])).toBeCloseTo(
          resonance(base.defense[layer].resists[dmg]) * 0.7,
          6,
        );
      }
    }
    expect(bastion.unrecognizedLines).toEqual([]);
  });

  it("is stacking-penalized together with a shield hardener", () => {
    const base = fit("golem", "[Golem, base]");
    const both = fit("golem", "[Golem, both]\nBastion Module I\nMultispectrum Shield Hardener II");
    // Strongest first: hardener 32.5% at full strength, Bastion 30% at the second penalty step.
    const expected =
      resonance(base.defense.shield.resists.em) * (1 - 0.325) * (1 - 0.3 * stackingPenalty(1));
    expect(resonance(both.defense.shield.resists.em)).toBeCloseTo(expected, 6);
  });

  it("is dropped with the other active modules when hardeners are off", () => {
    const base = fit("golem", "[Golem, base]", "off");
    const bastion = fit("golem", "[Golem, bastion]\nBastion Module I", "off");
    expect(bastion.defense).toEqual(base.defense);
  });

  it("covers Bastion Module I and the four navy Bastion modules", () => {
    const bastions = sdeTankModules.filter((m) => m.category === "siege-module");
    expect(bastions.map((m) => m.typeId).sort((a, b) => a - b)).toEqual([33400, 93999, 94008, 94009, 94010]);
    for (const m of bastions) {
      expect(m.isActive).toBe(true);
      expect(m.stackingExempt).toBe(false);
      expect(m.overheatResistMultiplier).toBe(1);
      expect(m.sdeVerified).toBe(false);
    }
    const bastionI = bastions.find((m) => m.typeId === 33400)!;
    expect(bastionI.resistBonus?.shield?.em).toBeCloseTo(0.3, 6);
    expect(bastionI.resistBonus?.armor?.kinetic).toBeCloseTo(0.3, 6);
    expect(bastionI.resistBonus?.hull?.explosive).toBeCloseTo(0.3, 6);
  });
});

describe("Repair module catalog (task 2.2)", () => {
  const byName = new Map(sdeRepairModules.map((m) => [m.names.en, m]));

  it("resolves every module family named in design §8", () => {
    for (const name of [
      "X-Large Shield Booster II",
      "Pith X-Type X-Large Shield Booster",
      "X-Large Ancillary Shield Booster",
      "Large Armor Repairer II",
      "Corpus X-Type Large Armor Repairer",
      "Large Ancillary Armor Repairer",
      "Shield Boost Amplifier II",
      "Large Core Defense Operational Solidifier II",
      "Large Auxiliary Nano Pump II",
      "Large Nanobot Accelerator II",
      "Bastion Module I",
      "Imperial Navy Bastion Module",
      "Republic Fleet Bastion Module",
      "Federation Navy Bastion Module",
      "Caldari Navy Bastion Module",
    ]) {
      expect(byName.has(name), name).toBe(true);
    }
  });

  it("reads X-Large Shield Booster II as 690 HP per 5 s", () => {
    const xl = byName.get("X-Large Shield Booster II")!;
    expect(xl.kind).toBe("shield-booster");
    expect(xl.hpPerCycle).toBe(690);
    expect(xl.cycleTimeSec).toBe(5);
  });

  it("has bilingual names, positive repair stats and the sync flag on every row", () => {
    for (const m of sdeRepairModules) {
      expect(m.names.en.length, `${m.typeId}`).toBeGreaterThan(0);
      expect(m.names.zh.length, `${m.typeId}`).toBeGreaterThan(0);
      expect(m.sdeVerified).toBe(false);
      if (["shield-booster", "ancillary-shield-booster", "armor-repairer", "ancillary-armor-repairer"].includes(m.kind)) {
        expect(m.hpPerCycle!, m.names.en).toBeGreaterThan(0);
        expect(m.cycleTimeSec!, m.names.en).toBeGreaterThan(0);
      }
    }
    expect(new Set(sdeRepairModules.map((m) => m.typeId)).size).toBe(sdeRepairModules.length);
  });

  it("gives mutated (Abyssal) modules their T2 analog's stats", () => {
    const abyssal = byName.get("X-Large Abyssal Shield Booster")!;
    expect(abyssal.statsFrom).toBe(byName.get("X-Large Shield Booster II")!.typeId);
    expect(abyssal.hpPerCycle).toBe(690);
  });
});

describe("computeRepairProfile (task 2.3)", () => {
  it("Golem + Bastion + X-Large Shield Booster II", () => {
    const rep = profile("golem", "[Golem, rep]\nBastion Module I\nX-Large Shield Booster II")!;
    // 690 HP × (1 + 7.5% × 5 hull bonus) × 1.6 Bastion; 5 s × (1 − 20%) Bastion.
    expect(rep.layer).toBe("shield");
    expect(rep.hpPerCycle).toBeCloseTo(690 * 1.375 * 1.6, 6);
    expect(rep.cycleTimeSec).toBeCloseTo(4, 6);
    expect(rep.reactionDelaySec).toBe(0);
    expect(repairRate(rep)).toBeCloseTo(379.5, 6);
  });

  it("stacking-penalizes Bastion together with a shield boost amplifier (CCP dogma)", () => {
    const rep = profile(
      "golem",
      "[Golem, rep]\nBastion Module I\nX-Large Shield Booster II\nShield Boost Amplifier II",
    )!;
    const amount = 1.6 * (1 + 0.36 * stackingPenalty(1));
    expect(rep.hpPerCycle).toBeCloseTo(690 * 1.375 * amount, 6);
  });

  it("Paladin + Large Armor Repairer II with Repair Systems V", () => {
    const rep = profile("paladin", "[Paladin, rep]\nLarge Armor Repairer II")!;
    expect(rep.layer).toBe("armor");
    expect(rep.hpPerCycle).toBeCloseTo(920 * 1.375, 6);
    expect(rep.cycleTimeSec).toBeCloseTo(15 * 0.75, 6);
  });

  it("assumes nanite paste in ancillary armor repairers (×3)", () => {
    const rep = profile("paladin", "[Paladin, aar]\nLarge Ancillary Armor Repairer")!;
    expect(rep.hpPerCycle).toBeCloseTo(518 * 3 * 1.375, 6);
  });

  it("sums several repairers on one layer and applies duration rigs unpenalized", () => {
    const rep = profile(
      "paladin",
      "[Paladin, dual]\nLarge Armor Repairer II x2\nLarge Nanobot Accelerator II\nLarge Nanobot Accelerator II",
    )!;
    const cycle = 15 * 0.75 * 0.8 * 0.8;
    expect(rep.cycleTimeSec).toBeCloseTo(cycle, 6);
    expect(repairRate(rep)).toBeCloseTo((2 * 920 * 1.375) / cycle, 6);
  });

  it("drops the Bastion bonuses when hardeners are off", () => {
    const rep = profile("golem", "[Golem, rep]\nBastion Module I\nX-Large Shield Booster II", "off")!;
    expect(rep.hpPerCycle).toBeCloseTo(690 * 1.375, 6);
    expect(rep.cycleTimeSec).toBeCloseTo(5, 6);
  });

  it("returns no profile without a repair module", () => {
    expect(profile("golem", "[Golem, buffer]\nBastion Module I\nShield Boost Amplifier II")).toBeUndefined();
    expect(profile("golem", "")).toBeUndefined();
  });

  it("reads official Chinese module names", () => {
    const en = profile("golem", "Bastion Module I\nX-Large Shield Booster II")!;
    const zh = profile("golem", "堡垒装备 I\n超大型护盾回充增量器 II")!;
    expect(zh).toEqual(en);
  });
});

describe("Non-tank hints for repair-side modules (task 2.5)", () => {
  it("leaves no unrecognized lines in a pasted Golem fit", () => {
    const result = fit(
      "golem",
      [
        "[Golem, Typical]",
        "Damage Control II",
        "Ballistic Control System II",
        "Ballistic Control System II",
        "",
        "Pith X-Type X-Large Shield Booster",
        "Shield Boost Amplifier II",
        "Multispectrum Shield Hardener II",
        "Cap Recharger II",
        "",
        "Cruise Missile Launcher II",
        "Bastion Module I",
        "",
        "Large Core Defense Operational Solidifier II",
        "Large Core Defense Field Purger II",
        "Large Core Defense Capacitor Safeguard II",
        "Large Core Defense Charge Economizer I",
        "Large Auxiliary Nano Pump II",
        "Large Nanobot Accelerator II",
      ].join("\n"),
    );
    expect(result.unrecognizedLines).toEqual([]);
    expect(result.ignoredNonTankLines).toEqual(
      expect.arrayContaining(["Shield Boost Amplifier II", "Large Core Defense Operational Solidifier II"]),
    );
  });

  it("recognizes the same modules by their Chinese names", () => {
    const result = fit(
      "paladin",
      [
        "护盾回充增量增效器 II",
        "大型核心防御操控稳定装置 II",
        "大型辅助纳米聚合器 II",
        "大型纳米机器人加速器 II",
        "大型核心防御力场稳固装置 I",
        "大型核心防御电容器安全管理装置 I",
        "大型核心防御节能装置 I",
      ].join("\n"),
    );
    expect(result.unrecognizedLines).toEqual([]);
  });
});
