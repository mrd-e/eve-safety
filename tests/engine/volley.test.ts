import { describe, expect, it } from "vitest";
import { computeAttackerDamage } from "../../src/engine";

describe("Volley & Reload Edge Cases", () => {
  const baseAttacker = {
    dps: 1000,
    volley: 2000,
    cycleTimeSec: 2.0,
    flightTimeSec: 0,
    defaultApplication: 1.0,
  };

  it("accounts for magazine reloads when window exceeds clip size", () => {
    // 3 shots per clip: fires at t=0, 2, 4 -> reload 10s -> next shot at t=16, 18, 20
    const res = computeAttackerDamage({
      attacker: { ...baseAttacker, clipSize: 3, reloadTimeSec: 10 },
      windowSec: 20,
      damageModel: "discrete-volley",
    });
    expect(res.shotsLanded).toBe(6);
    expect(res.damagePerShip).toBe(12000);
  });

  it("applies stagger delay, application, and attrition cleanly", () => {
    const res = computeAttackerDamage({
      attacker: baseAttacker,
      windowSec: 10,
      damageModel: "discrete-volley",
      staggerDelaySec: 2, // effective 8s -> shots at 0,2,4,6,8 = 5 shots = 10,000 raw
      applicationOverride: 0.8, // 8,000
      attritionPercent: 10, // 7,200
    });
    expect(res.effectiveWindowSec).toBe(8);
    expect(res.shotsLanded).toBe(5);
    expect(res.damagePerShip).toBeCloseTo(7200, 6);
  });

  it("returns zero damage when effective window is exhausted by stagger", () => {
    const res = computeAttackerDamage({
      attacker: baseAttacker,
      windowSec: 6,
      damageModel: "discrete-volley",
      staggerDelaySec: 6,
    });
    expect(res.shotsLanded).toBe(0);
    expect(res.damagePerShip).toBe(0);
  });
});
