import { resolveTargetId } from "../data";
import type {
  AttackerPreset,
  DamageModel,
  Locale,
  TargetPreset,
} from "../engine/types";

export const STORAGE_KEY = "eve_safety_state_v1";

export interface ClientStorageState {
  schemaVersion: 1;
  locale: Locale;
  showDualNames: boolean;
  preferences: {
    defaultTimingPresetId: "conservative" | "theoretical";
    defaultConcordState: "pulled" | "unpulled";
    defaultOnStargate: boolean;
    defaultDamageModel: DamageModel;
    defaultSafetyMarginSec: number;
    defaultAttritionPercent: number;
    defaultLootDropProbability: number;
  };
  attackerOverrides: Record<string, Partial<Pick<AttackerPreset, "dps" | "volley" | "cycleTimeSec" | "flightTimeSec" | "estimatedCostIsk">>>;
  hiddenAttackerIds: string[];
  customTargets: TargetPreset[];
  selectedTargetId?: string;
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "en";
  const langs = navigator.languages ?? [navigator.language];
  for (const lang of langs) {
    if (lang && lang.toLowerCase().startsWith("zh")) {
      return "zh";
    }
  }
  return "en";
}

export function createDefaultState(): ClientStorageState {
  return {
    schemaVersion: 1,
    locale: detectBrowserLocale(),
    showDualNames: true,
    preferences: {
      defaultTimingPresetId: "conservative",
      defaultConcordState: "pulled",
      defaultOnStargate: false,
      defaultDamageModel: "discrete-volley",
      defaultSafetyMarginSec: 0,
      defaultAttritionPercent: 0,
      defaultLootDropProbability: 0.5,
    },
    attackerOverrides: {},
    hiddenAttackerIds: [],
    customTargets: [],
  };
}

export function migrateState(raw: unknown): ClientStorageState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Partial<ClientStorageState>;

  const locale: Locale = obj.locale === "zh" || obj.locale === "en" ? obj.locale : fallback.locale;
  const showDualNames =
    typeof obj.showDualNames === "boolean" ? obj.showDualNames : fallback.showDualNames;

  const rawPrefs = (obj.preferences ?? {}) as Partial<ClientStorageState["preferences"]>;
  const defaultTimingPresetId =
    rawPrefs.defaultTimingPresetId === "theoretical" ? "theoretical" : "conservative";
  const defaultConcordState =
    rawPrefs.defaultConcordState === "unpulled" ? "unpulled" : "pulled";
  const defaultOnStargate =
    typeof rawPrefs.defaultOnStargate === "boolean" ? rawPrefs.defaultOnStargate : false;
  const defaultDamageModel: DamageModel =
    rawPrefs.defaultDamageModel === "continuous-dps" ? "continuous-dps" : "discrete-volley";
  const defaultSafetyMarginSec =
    typeof rawPrefs.defaultSafetyMarginSec === "number" && Number.isFinite(rawPrefs.defaultSafetyMarginSec)
      ? Math.max(0, Math.min(10, rawPrefs.defaultSafetyMarginSec))
      : 0;
  const defaultAttritionPercent =
    typeof rawPrefs.defaultAttritionPercent === "number" && Number.isFinite(rawPrefs.defaultAttritionPercent)
      ? Math.max(0, Math.min(50, rawPrefs.defaultAttritionPercent))
      : 0;
  const defaultLootDropProbability =
    typeof rawPrefs.defaultLootDropProbability === "number" &&
    rawPrefs.defaultLootDropProbability > 0 &&
    rawPrefs.defaultLootDropProbability <= 1
      ? rawPrefs.defaultLootDropProbability
      : 0.5;

  const customTargets = Array.isArray(obj.customTargets)
    ? obj.customTargets.filter((t): t is TargetPreset => Boolean(t && typeof t.id === "string" && t.defense))
    : [];

  const attackerOverrides =
    obj.attackerOverrides && typeof obj.attackerOverrides === "object"
      ? obj.attackerOverrides
      : {};

  const hiddenAttackerIds = Array.isArray(obj.hiddenAttackerIds)
    ? obj.hiddenAttackerIds.filter((id): id is string => typeof id === "string")
    : [];

  const selectedTargetId =
    typeof obj.selectedTargetId === "string" && obj.selectedTargetId.trim().length > 0
      ? resolveTargetId(obj.selectedTargetId.trim())
      : undefined;

  return {
    schemaVersion: 1,
    locale,
    showDualNames,
    preferences: {
      defaultTimingPresetId,
      defaultConcordState,
      defaultOnStargate,
      defaultDamageModel,
      defaultSafetyMarginSec,
      defaultAttritionPercent,
      defaultLootDropProbability,
    },
    attackerOverrides,
    hiddenAttackerIds,
    customTargets,
    ...(selectedTargetId ? { selectedTargetId } : {}),
  };
}

export function loadClientState(): ClientStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return migrateState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveClientState(state: ClientStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully degrade in restricted private browsing modes.
  }
}

export function exportClientStateJson(state: ClientStorageState): string {
  return JSON.stringify(state, null, 2);
}

export function importClientStateJson(jsonText: string): ClientStorageState {
  const parsed: unknown = JSON.parse(jsonText);
  return migrateState(parsed);
}
