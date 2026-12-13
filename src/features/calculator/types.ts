import type {
  HighSecRating,
  LocalRepairProfile,
  LocalizedText,
  TargetCategory,
  TargetDefense,
} from "../../engine/types";

export type CalcTab = "matrix" | "target-fit" | "mixed" | "gank-fits";
export type TargetFitMode = "paste" | "manual";

/** Matrix / fleet columns: 0.9 and 1.0 share identical CONCORD timings. */
export type MatrixSec = Exclude<HighSecRating, "1.0">;

export const MATRIX_SECS: ReadonlyArray<{ sec: MatrixSec; label: string }> = [
  { sec: "0.5", label: "0.5" },
  { sec: "0.6", label: "0.6" },
  { sec: "0.7", label: "0.7" },
  { sec: "0.8", label: "0.8" },
  { sec: "0.9", label: "0.9 / 1.0" },
];

/** Sentinel id for an unsaved target produced by paste-in, manual edits, or a shared link. */
export const LIVE_TARGET_ID = "__custom_live__";

export interface LiveTarget {
  label: LocalizedText;
  defense: TargetDefense;
  shipTypeId?: number;
  category: TargetCategory;
  activeRep?: LocalRepairProfile;
  assumptions?: string;
}

export interface MixedFleetGroup {
  /** Stable React key so removing a row never shifts another row's in-progress input. */
  uid: number;
  attackerId: string;
  count: number;
}

let nextFleetGroupUid = 0;
export function createFleetGroup(attackerId: string, count: number): MixedFleetGroup {
  nextFleetGroupUid += 1;
  return { uid: nextFleetGroupUid, attackerId, count };
}
