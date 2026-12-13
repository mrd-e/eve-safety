import type { AttackerDamageOutput, AttackerPreset, DamageModel } from "./types";

const FLOAT_EPSILON = 1e-9;
export const GATE_GUN_LOCK_DELAY_SEC = 3.0;
export const DEFAULT_GATE_GUN_TTK_SEC = 7.0;

export interface AttackerDamageArgs {
  attacker: Pick<
    AttackerPreset,
    "dps" | "volley" | "cycleTimeSec" | "flightTimeSec" | "defaultApplication" | "clipSize" | "reloadTimeSec"
  >;
  windowSec: number;
  damageModel: DamageModel;
  staggerDelaySec?: number;
  applicationOverride?: number;
  attritionPercent?: number;
}

function countDiscreteShots(
  usableWindowSec: number,
  cycleTimeSec: number,
  clipSize?: number,
  reloadTimeSec?: number,
): number {
  if (usableWindowSec < 0) return 0;
  if (cycleTimeSec <= 0) {
    throw new Error(`cycleTimeSec must be positive, got ${cycleTimeSec}`);
  }

  const unlimitedShots = Math.floor(usableWindowSec / cycleTimeSec + FLOAT_EPSILON) + 1;
  if (!clipSize || clipSize <= 0 || !reloadTimeSec || reloadTimeSec <= 0 || unlimitedShots <= clipSize) {
    return unlimitedShots;
  }

  // Exact discrete shot loop with magazine reloads when window exceeds one clip.
  let shots = 0;
  let t = 0;
  let inClip = clipSize;

  while (t <= usableWindowSec + FLOAT_EPSILON) {
    shots += 1;
    inClip -= 1;
    if (inClip === 0) {
      t += cycleTimeSec + reloadTimeSec;
      inClip = clipSize;
    } else {
      t += cycleTimeSec;
    }
  }
  return shots;
}

export function computeAttackerDamage(args: AttackerDamageArgs): AttackerDamageOutput {
  const { attacker, windowSec, damageModel } = args;
  const stagger = Math.max(0, args.staggerDelaySec ?? 0);
  const application = Math.max(0, Math.min(1, args.applicationOverride ?? attacker.defaultApplication));
  const attritionMultiplier = Math.max(0, 1 - Math.max(0, args.attritionPercent ?? 0) / 100);
  const effectiveWindowSec = Math.max(0, windowSec - stagger);
  const flightTime = Math.max(0, attacker.flightTimeSec);

  if (effectiveWindowSec <= 0 || application <= 0 || attritionMultiplier <= 0) {
    return {
      effectiveWindowSec,
      shotsLanded: damageModel === "discrete-volley" ? 0 : undefined,
      damagePerShip: 0,
      effectiveDps: 0,
    };
  }

  if (damageModel === "continuous-dps") {
    const usable = Math.max(0, effectiveWindowSec - flightTime);
    const damagePerShip = attacker.dps * usable * application * attritionMultiplier;
    return {
      effectiveWindowSec,
      damagePerShip,
      effectiveDps: effectiveWindowSec > 0 ? damagePerShip / effectiveWindowSec : 0,
    };
  }

  // Default: "discrete-volley" (and fallback before tick-sim-v2 is active).
  const usableAfterFlight = effectiveWindowSec - flightTime;
  const shotsLanded =
    usableAfterFlight < -FLOAT_EPSILON
      ? 0
      : countDiscreteShots(
          Math.max(0, usableAfterFlight),
          attacker.cycleTimeSec,
          attacker.clipSize,
          attacker.reloadTimeSec,
        );
  const damagePerShip = shotsLanded * attacker.volley * application * attritionMultiplier;

  return {
    effectiveWindowSec,
    shotsLanded,
    damagePerShip,
    effectiveDps: effectiveWindowSec > 0 ? damagePerShip / effectiveWindowSec : 0,
  };
}
