import { resolveTargetId } from "../data";
import { HIGH_SEC_RATINGS } from "../engine/concord";
import type {
  DamageModel,
  DefenseLayer,
  HighSecRating,
  LocalRepairProfile,
  ResistProfile,
  TargetDefense,
} from "../engine/types";

/**
 * Shareable calculator scenario encoded in the hash-route query string, e.g.
 * `#/calculator?target=ark-coated-standard&sec=0.5&state=pulled`.
 * Custom (non-preset) targets travel as `d` (15 numbers) + `n` (label), with optional `r`
 * (`<s|a>_<hpPerCycle>_<cycleSec>_<delaySec>`) for local self-repair.
 */
export interface ScenarioLink {
  targetId?: string;
  customTarget?: { name: string; defense: TargetDefense; activeRep?: LocalRepairProfile };
  sec?: HighSecRating;
  concordState?: "pulled" | "unpulled";
  onStargate?: boolean;
  damageModel?: DamageModel;
}

const SCENARIO_KEYS = ["target", "d", "n", "r", "sec", "state", "gate", "model"] as const;
const LAYERS = ["shield", "armor", "hull"] as const;
const DAMAGE_TYPES = ["em", "thermal", "kinetic", "explosive"] as const;
const MAX_NAME_LENGTH = 80;

export function hasScenarioParams(params: URLSearchParams): boolean {
  return SCENARIO_KEYS.some((key) => params.has(key));
}

/** `hp_em_th_ki_ex` per layer (shield, armor, hull); resists as percentages with ≤2 decimals. */
export function encodeDefense(defense: TargetDefense): string {
  return LAYERS.flatMap((layer) => {
    const { hp, resists } = defense[layer];
    return [
      Math.round(hp),
      ...DAMAGE_TYPES.map((dmg) => Math.round(resists[dmg] * 10_000) / 100),
    ];
  }).join("_");
}

export function decodeDefense(encoded: string): TargetDefense | null {
  const parts = encoded.split("_");
  if (parts.length !== LAYERS.length * 5) return null;
  const nums = parts.map((p) => (p.trim() === "" ? Number.NaN : Number(p)));
  if (nums.some((n) => !Number.isFinite(n))) return null;

  const layers: DefenseLayer[] = [];
  for (let i = 0; i < LAYERS.length; i += 1) {
    const [hp, ...pcts] = nums.slice(i * 5, i * 5 + 5);
    if (hp < 0 || pcts.some((pct) => pct < 0 || pct >= 100)) return null;
    const resists = Object.fromEntries(
      DAMAGE_TYPES.map((dmg, idx) => [dmg, pcts[idx] / 100]),
    ) as unknown as ResistProfile;
    layers.push({ hp, resists });
  }

  return { shield: layers[0], armor: layers[1], hull: layers[2] };
}

/** `<s|a>_<hpPerCycle>_<cycleSec>_<delaySec>` for local self-repair. */
export function encodeRepair(repair: LocalRepairProfile): string {
  const code = repair.layer === "shield" ? "s" : "a";
  const hp = Math.round(repair.hpPerCycle * 100) / 100;
  const cycle = Math.round(repair.cycleTimeSec * 1000) / 1000;
  const delay = Math.round(Math.max(0, repair.reactionDelaySec) * 100) / 100;
  return `${code}_${hp}_${cycle}_${delay}`;
}

export function decodeRepair(encoded: string): LocalRepairProfile | null {
  const parts = encoded.split("_");
  if (parts.length !== 4) return null;
  const [layerCode, hpStr, cycleStr, delayStr] = parts;
  const layer = layerCode === "s" ? "shield" : layerCode === "a" ? "armor" : null;
  if (!layer) return null;
  if (!hpStr.trim() || !cycleStr.trim() || !delayStr.trim()) return null;
  const hpPerCycle = Number(hpStr);
  const cycleTimeSec = Number(cycleStr);
  const reactionDelaySec = Number(delayStr);
  if (
    !Number.isFinite(hpPerCycle) ||
    !Number.isFinite(cycleTimeSec) ||
    !Number.isFinite(reactionDelaySec) ||
    hpPerCycle <= 0 ||
    cycleTimeSec <= 0 ||
    reactionDelaySec < 0
  ) {
    return null;
  }
  return { layer, hpPerCycle, cycleTimeSec, reactionDelaySec };
}

export function parseScenarioParams(params: URLSearchParams): ScenarioLink {
  const link: ScenarioLink = {};

  const encodedDefense = params.get("d");
  const defense = encodedDefense ? decodeDefense(encodedDefense) : null;
  if (defense) {
    const name = (params.get("n") ?? "").trim().slice(0, MAX_NAME_LENGTH);
    const encodedRep = params.get("r");
    const activeRep = encodedRep ? decodeRepair(encodedRep) ?? undefined : undefined;
    link.customTarget = {
      name: name || "Shared target",
      defense,
      ...(activeRep ? { activeRep } : {}),
    };
  } else {
    const target = params.get("target");
    if (target) link.targetId = resolveTargetId(target);
  }

  const sec = params.get("sec");
  if (sec && (HIGH_SEC_RATINGS as readonly string[]).includes(sec)) {
    link.sec = sec as HighSecRating;
  }

  const state = params.get("state");
  if (state === "pulled" || state === "unpulled") link.concordState = state;

  const gate = params.get("gate");
  if (gate === "1" || gate === "0") link.onStargate = gate === "1";

  const model = params.get("model");
  if (model === "volley") link.damageModel = "discrete-volley";
  else if (model === "dps") link.damageModel = "continuous-dps";

  return link;
}

export function buildScenarioSearch(link: ScenarioLink): string {
  const params = new URLSearchParams();
  if (link.customTarget) {
    params.set("d", encodeDefense(link.customTarget.defense));
    params.set("n", link.customTarget.name.slice(0, MAX_NAME_LENGTH));
    if (link.customTarget.activeRep) {
      params.set("r", encodeRepair(link.customTarget.activeRep));
    }
  } else if (link.targetId) {
    params.set("target", link.targetId);
  }
  if (link.sec) params.set("sec", link.sec);
  if (link.concordState) params.set("state", link.concordState);
  if (link.onStargate !== undefined) params.set("gate", link.onStargate ? "1" : "0");
  if (link.damageModel === "discrete-volley") params.set("model", "volley");
  else if (link.damageModel === "continuous-dps") params.set("model", "dps");
  return params.toString();
}
