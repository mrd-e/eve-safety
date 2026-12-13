import type {
  CalculationOptions,
  ConcordState,
  ConcordTimingPreset,
  HighSecRating,
} from "./types";

export const HIGH_SEC_RATINGS: readonly HighSecRating[] = [
  "0.5",
  "0.6",
  "0.7",
  "0.8",
  "0.9",
  "1.0",
];

export const CONCORD_STATES: readonly ConcordState[] = [
  "pulled",
  "unpulled",
  "on_grid",
];

export interface ResolvedWindow {
  responseWindowSec: number;
  effectiveWindowSec: number;
}

export function resolveResponseWindow(
  presets: readonly ConcordTimingPreset[],
  options: Pick<
    CalculationOptions,
    "security" | "concordState" | "timingPresetId" | "customResponseTimeSec" | "safetyMarginSec"
  >,
): ResolvedWindow {
  let responseWindowSec: number;

  if (
    options.customResponseTimeSec !== undefined &&
    Number.isFinite(options.customResponseTimeSec) &&
    options.customResponseTimeSec > 0
  ) {
    responseWindowSec = options.customResponseTimeSec;
  } else {
    const preset =
      presets.find((item) => item.id === options.timingPresetId) ?? presets[0];
    if (!preset) {
      throw new Error(`No CONCORD timing preset found for id="${options.timingPresetId}".`);
    }
    responseWindowSec = preset.timings[options.security][options.concordState];
  }

  const safetyMargin = Math.max(0, options.safetyMarginSec || 0);
  const effectiveWindowSec = Math.max(0, responseWindowSec - safetyMargin);

  return {
    responseWindowSec,
    effectiveWindowSec,
  };
}
