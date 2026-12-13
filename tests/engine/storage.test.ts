import { describe, expect, it } from "vitest";
import {
  createDefaultState,
  exportClientStateJson,
  importClientStateJson,
  migrateState,
} from "../../src/storage/store";

describe("Client Storage Migration & Fit Overrides", () => {
  it("preserves hiddenAttackerIds and DPH/ROF attackerOverrides across JSON export/import", () => {
    const base = createDefaultState();
    const customized = {
      ...base,
      locale: "zh" as const,
      preferences: {
        ...base.preferences,
        defaultConcordState: "unpulled" as const,
        defaultOnStargate: true,
        defaultSafetyMarginSec: 1.5,
        defaultAttritionPercent: 10,
      },
      hiddenAttackerIds: ["tornado-t2-alpha", "catalyst-t1"],
      attackerOverrides: {
        "catalyst-t2": {
          volley: 1400,
          cycleTimeSec: 1.75,
          dps: 800,
          estimatedCostIsk: 15_000_000,
        },
      },
    };

    const json = exportClientStateJson(customized);
    const restored = importClientStateJson(json);

    expect(restored.locale).toBe("zh");
    expect(restored.preferences.defaultConcordState).toBe("unpulled");
    expect(restored.preferences.defaultOnStargate).toBe(true);
    expect(restored.preferences.defaultSafetyMarginSec).toBe(1.5);
    expect(restored.preferences.defaultAttritionPercent).toBe(10);
    expect(restored.hiddenAttackerIds).toEqual(["tornado-t2-alpha", "catalyst-t1"]);
    expect(restored.attackerOverrides["catalyst-t2"]).toEqual({
      volley: 1400,
      cycleTimeSec: 1.75,
      dps: 800,
      estimatedCostIsk: 15_000_000,
    });
  });

  it("safely defaults missing fields when migrating older saved payloads", () => {
    const legacy = {
      schemaVersion: 1,
      locale: "en",
      attackerOverrides: { "talos-t2": { volley: 6000 } },
    };
    const migrated = migrateState(legacy);
    expect(migrated.hiddenAttackerIds).toEqual([]);
    expect(migrated.preferences.defaultConcordState).toBe("pulled");
    expect(migrated.preferences.defaultOnStargate).toBe(false);
    expect(migrated.attackerOverrides["talos-t2"]?.volley).toBe(6000);
  });

  it("maps legacy selectedTargetId values through resolveTargetId during state migration", () => {
    const migrated = migrateState({
      schemaVersion: 1,
      locale: "en",
      selectedTargetId: "golem-mission-buffer",
    });
    expect(migrated.selectedTargetId).toBe("golem-typical");

    const migratedFbs = migrateState({
      schemaVersion: 1,
      selectedTargetId: "faction-bs-shield-mission",
    });
    expect(migratedFbs.selectedTargetId).toBe("machariel-typical");
  });
});
