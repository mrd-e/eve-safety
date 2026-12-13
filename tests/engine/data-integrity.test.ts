import { describe, expect, it } from "vitest";
import {
  ammoByTypeId,
  attackerPresets,
  concordTimingPresets,
  sdeAmmo,
  sdeShips,
  sdeTankModules,
  shipByTypeId,
  targetHullArchetypeById,
  targetHullArchetypes,
  targetPresets,
} from "../../src/data";
import { isNormalizedDamageProfile } from "../../src/engine";

describe("Static Dataset Integrity", () => {
  it("contains the core gank fits with valid SDE links and gank-standard baseline", () => {
    const requiredIds = [
      "catalyst-t1",
      "catalyst-t2",
      "coercer-t1",
      "coercer-t2",
      "thrasher-t1",
      "purifier-t2",
      "hound-t2",
      "oracle-t2",
      "talos-t2",
      "purifier-t2-pol",
      "hound-t2-pol",
      "talos-t2-pol",
    ];
    const presetIds = new Set(attackerPresets.map((p) => p.id));
    for (const id of requiredIds) {
      expect(presetIds.has(id)).toBe(true);
    }

    for (const preset of attackerPresets) {
      expect(shipByTypeId.has(preset.shipTypeId)).toBe(true);
      expect(ammoByTypeId.has(preset.defaultAmmoTypeId)).toBe(true);
      expect(preset.dps).toBeGreaterThan(0);
      expect(preset.volley).toBeGreaterThan(0);
      expect(preset.cycleTimeSec).toBeGreaterThan(0);
      expect(preset.estimatedCostIsk).toBeGreaterThan(0);
      expect(preset.skillProfile).toBe("gank-standard");
      expect(preset.label.en.length).toBeGreaterThan(0);
      expect(preset.label.zh.length).toBeGreaterThan(0);
    }

    // Fixed ammo rules: T1 hybrid -> Navy, T1 crystal -> standard T1, T2/Polarized -> T2 ammo (Tornado alpha -> Domination EMP L)
    const byId = new Map(attackerPresets.map((p) => [p.id, p]));
    expect(byId.get("catalyst-t1")?.defaultAmmoTypeId).toBe(23009); // Caldari Navy Antimatter Charge S
    expect(byId.get("coercer-t1")?.defaultAmmoTypeId).toBe(246); // Multifrequency S
    expect(byId.get("catalyst-t2")?.defaultAmmoTypeId).toBe(12612); // Void S
    expect(byId.get("coercer-t2")?.defaultAmmoTypeId).toBe(12565); // Conflagration S
    expect(byId.get("purifier-t2")?.defaultAmmoTypeId).toBe(24523); // Mjolnir Rage Torpedo
    expect(byId.get("hound-t2")?.defaultAmmoTypeId).toBe(24519); // Nova Rage Torpedo
    expect(byId.get("oracle-t2")).toMatchObject({ shipTypeId: 4302, defaultAmmoTypeId: 12816 });
    expect(byId.get("talos-t2")?.defaultAmmoTypeId).toBe(12791); // Void L
    expect(byId.get("tornado-t2-alpha")?.defaultAmmoTypeId).toBe(20799); // Domination EMP L
  });

  it("computes every attacker preset from SDE dogma with all weapons overheated", () => {
    for (const preset of attackerPresets) {
      expect(preset.overheated, preset.id).toBe(true);
      expect(preset.provenance.source, preset.id).toBe("sde-dogma");
      expect(preset.provenance.assumptions, preset.id).toContain("all weapons overheated");
      expect(preset.eftFitText, preset.id).toBeTruthy();
      // DPS is the volley over the (overheated) cycle; both are rounded in the data file.
      expect(Math.abs(preset.dps - preset.volley / preset.cycleTimeSec) / preset.dps, preset.id).toBeLessThan(0.001);
    }
  });

  it("all SDE ammo entries have normalized damage profiles and bilingual names", () => {
    expect(sdeAmmo.length).toBeGreaterThanOrEqual(25);
    for (const ammo of sdeAmmo) {
      expect(isNormalizedDamageProfile(ammo.damageProfile, 1e-4)).toBe(true);
      expect(ammo.names.en.length).toBeGreaterThan(0);
      expect(ammo.names.zh.length).toBeGreaterThan(0);
    }
  });

  it("all target presets have valid HP and resistances in [0, 1) and full Max/Mid/Low freighter coverage", () => {
    expect(targetPresets.length).toBeGreaterThanOrEqual(35);
    for (const preset of targetPresets) {
      for (const layer of [preset.defense.shield, preset.defense.armor, preset.defense.hull]) {
        expect(layer.hp).toBeGreaterThanOrEqual(0);
        for (const r of Object.values(layer.resists)) {
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(1);
        }
      }
    }

    // All 9 freighter/JF/Bowhead hulls must have max, mid, and low tiers
    const freighterIds = [28850, 28844, 28848, 28846, 20185, 20187, 20183, 20189, 34328];
    for (const tid of freighterIds) {
      const tiers = new Set(
        targetPresets.filter((p) => p.shipTypeId === tid).map((p) => p.variant),
      );
      expect(tiers.has("max")).toBe(true);
      expect(tiers.has("mid")).toBe(true);
      expect(tiers.has("low")).toBe(true);
    }
  });

  it("target hull archetypes cover Orca, T3 Cruisers, Barges/Exhumers, Marauders, grouped Faction BS, and dedicated Nestor", () => {
    const requiredHulls = [
      "orca",
      "tengu",
      "legion",
      "proteus",
      "loki",
      "covetor",
      "retriever",
      "procurer",
      "hulk",
      "mackinaw",
      "skiff",
      "paladin",
      "kronos",
      "vargur",
      "golem",
      "faction-battleship-generic",
      "nestor",
    ];
    for (const id of requiredHulls) {
      expect(targetHullArchetypeById.has(id)).toBe(true);
    }
    for (const t3 of ["tengu", "legion", "proteus", "loki"]) {
      const hull = targetHullArchetypeById.get(t3)!;
      expect(hull.subsystems?.length).toBeGreaterThanOrEqual(2);
    }
    expect(targetHullArchetypes.length).toBeGreaterThanOrEqual(17);
  });

  it("SDE ships, tank modules, and CONCORD timings are populated and bilingual", () => {
    expect(sdeShips.length).toBeGreaterThanOrEqual(40);
    expect(sdeTankModules.length).toBeGreaterThan(500);
    expect(concordTimingPresets.map((p) => p.id)).toEqual(["conservative", "theoretical"]);
    for (const mod of sdeTankModules) {
      expect(mod.names.en.length).toBeGreaterThan(0);
      expect(mod.names.zh.length).toBeGreaterThan(0);
    }
  });
});
