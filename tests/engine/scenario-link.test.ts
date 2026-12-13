import { describe, expect, it } from "vitest";
import { targetPresets } from "../../src/data";
import {
  buildScenarioSearch,
  decodeDefense,
  decodeRepair,
  encodeDefense,
  encodeRepair,
  hasScenarioParams,
  parseScenarioParams,
} from "../../src/storage/scenarioLink";

describe("Shareable scenario links", () => {
  it("round-trips a preset scenario with all toggles", () => {
    const search = buildScenarioSearch({
      targetId: "rhea-max",
      sec: "0.7",
      concordState: "unpulled",
      onStargate: true,
      damageModel: "continuous-dps",
    });
    const parsed = parseScenarioParams(new URLSearchParams(search));
    expect(parsed).toEqual({
      targetId: "rhea-max",
      sec: "0.7",
      concordState: "unpulled",
      onStargate: true,
      damageModel: "continuous-dps",
    });
  });

  it("round-trips a custom target defense to 0.01% resist precision", () => {
    const defense = targetPresets.find((p) => p.id === "ark-coated-standard")!.defense;
    const decoded = decodeDefense(encodeDefense(defense));
    expect(decoded).not.toBeNull();
    for (const layer of ["shield", "armor", "hull"] as const) {
      expect(decoded![layer].hp).toBe(Math.round(defense[layer].hp));
      for (const dmg of ["em", "thermal", "kinetic", "explosive"] as const) {
        expect(decoded![layer].resists[dmg]).toBeCloseTo(defense[layer].resists[dmg], 4);
      }
    }

    const search = buildScenarioSearch({ customTarget: { name: "Bling Orca", defense } });
    const parsed = parseScenarioParams(new URLSearchParams(search));
    expect(parsed.customTarget?.name).toBe("Bling Orca");
    expect(parsed.customTarget?.activeRep).toBeUndefined();
    expect(parsed.targetId).toBeUndefined();
  });

  it("round-trips a custom target repair profile via r=<s|a>_<hp>_<cycle>_<delay>", () => {
    const defense = targetPresets.find((p) => p.id === "golem-typical")!.defense;
    const activeRep = { layer: "shield" as const, hpPerCycle: 2032.8, cycleTimeSec: 3.2, reactionDelaySec: 0 };
    expect(encodeRepair(activeRep)).toBe("s_2032.8_3.2_0");
    expect(decodeRepair("a_1425.5_8.4_2")).toEqual({
      layer: "armor",
      hpPerCycle: 1425.5,
      cycleTimeSec: 8.4,
      reactionDelaySec: 2,
    });

    const search = buildScenarioSearch({ customTarget: { name: "Custom Golem", defense, activeRep } });
    expect(search).toContain("r=s_2032.8_3.2_0");
    const parsed = parseScenarioParams(new URLSearchParams(search));
    expect(parsed.customTarget?.activeRep).toEqual(activeRep);
  });

  it("ignores malformed r values while still decoding valid custom defense", () => {
    const defense = targetPresets.find((p) => p.id === "ark-coated-standard")!.defense;
    for (const bad of ["x_500_4_0", "s_-10_4_0", "s_500_0_0", "s_500_4_-1", "s_500_4", "a_NaN_4_0"]) {
      expect(decodeRepair(bad), bad).toBeNull();
    }
    const params = new URLSearchParams(`d=${encodeDefense(defense)}&n=Test&r=bad_payload`);
    const parsed = parseScenarioParams(params);
    expect(parsed.customTarget?.name).toBe("Test");
    expect(parsed.customTarget?.activeRep).toBeUndefined();
  });

  it("resolves legacy preset ids in target= query parameters", () => {
    expect(parseScenarioParams(new URLSearchParams("target=golem-mission-buffer")).targetId).toBe("golem-typical");
    expect(parseScenarioParams(new URLSearchParams("target=faction-bs-shield-mission")).targetId).toBe("machariel-typical");
    expect(parseScenarioParams(new URLSearchParams("target=bustard-shield-dst")).targetId).toBe("bustard-typical");
  });

  it("rejects malformed or out-of-range defense payloads and unknown enum values", () => {
    expect(decodeDefense("1_2_3")).toBeNull();
    expect(decodeDefense(Array(15).fill("x").join("_"))).toBeNull();
    // 100% resist would make EHP infinite
    expect(decodeDefense([1000, 100, 0, 0, 0, ...Array(10).fill(0)].join("_"))).toBeNull();
    expect(decodeDefense([-5, 0, 0, 0, 0, ...Array(10).fill(0)].join("_"))).toBeNull();

    const parsed = parseScenarioParams(new URLSearchParams("sec=0.4&state=on_grid&gate=yes&model=x"));
    expect(parsed).toEqual({});
  });

  it("detects whether the URL carries any scenario keys", () => {
    expect(hasScenarioParams(new URLSearchParams(""))).toBe(false);
    expect(hasScenarioParams(new URLSearchParams("foo=1"))).toBe(false);
    expect(hasScenarioParams(new URLSearchParams("target=ark-mid"))).toBe(true);
  });
});
