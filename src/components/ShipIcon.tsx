import type { AttackerTier, TargetCategory, TargetTankTier } from "../engine/types";

export type ShipBadgeTone =
  | "t1"
  | "t2"
  | "pol"
  | "t3"
  | "fac"
  | "jf"
  | "frt"
  | "ind"
  | "max"
  | "mid"
  | "low";

export interface ShipBadge {
  label: string;
  tone: ShipBadgeTone;
}

const TONE_STYLES: Record<ShipBadgeTone, { badge: string; frame: string }> = {
  t1: {
    badge: "bg-slate-800/95 text-slate-100 border-slate-500/70",
    frame: "border-slate-700/90",
  },
  t2: {
    badge: "bg-amber-500 text-slate-950 border-amber-200/80",
    frame: "border-amber-500/45",
  },
  pol: {
    badge: "bg-purple-500 text-white border-purple-200/80",
    frame: "border-purple-500/60",
  },
  t3: {
    badge: "bg-cyan-400 text-slate-950 border-cyan-100/80",
    frame: "border-cyan-500/50",
  },
  fac: {
    badge: "bg-emerald-500 text-slate-950 border-emerald-200/80",
    frame: "border-emerald-500/50",
  },
  jf: {
    badge: "bg-amber-400 text-slate-950 border-amber-100/80",
    frame: "border-amber-400/50",
  },
  frt: {
    badge: "bg-sky-500 text-slate-950 border-sky-200/80",
    frame: "border-sky-500/45",
  },
  ind: {
    badge: "bg-indigo-400 text-slate-950 border-indigo-100/80",
    frame: "border-indigo-400/45",
  },
  max: {
    badge: "bg-rose-500 text-white border-rose-200/80",
    frame: "border-rose-500/55",
  },
  mid: {
    badge: "bg-sky-400 text-slate-950 border-sky-100/80",
    frame: "border-sky-400/50",
  },
  low: {
    badge: "bg-emerald-400 text-slate-950 border-emerald-100/80",
    frame: "border-emerald-400/50",
  },
};

export function getAttackerBadge(tier: AttackerTier): ShipBadge {
  switch (tier) {
    case "t2-polarized":
      return { label: "POL", tone: "pol" };
    case "t2":
      return { label: "T2", tone: "t2" };
    case "faction":
      return { label: "FAC", tone: "fac" };
    default:
      return { label: "T1", tone: "t1" };
  }
}

export function getTargetBadge(
  category: TargetCategory,
  tankTier?: TargetTankTier,
): ShipBadge {
  if (tankTier === "max") return { label: "Max", tone: "max" };
  if (tankTier === "mid") return { label: "Mid", tone: "mid" };
  if (tankTier === "low") return { label: "Low", tone: "low" };

  switch (category) {
    case "jump-freighter":
      return { label: "JF", tone: "jf" };
    case "freighter":
      return { label: "FRT", tone: "frt" };
    case "industrial-command":
      return { label: "IND", tone: "ind" };
    case "marauder":
    case "exhumer":
    case "deep-space-transport":
    case "blockade-runner":
      return { label: "T2", tone: "t2" };
    case "t3-cruiser":
      return { label: "T3", tone: "t3" };
    case "faction-battleship":
      return { label: "FAC", tone: "fac" };
    default:
      return { label: "T1", tone: "t1" };
  }
}

export function resolveTargetIconTypeId(
  shipTypeId: number | undefined,
  category: TargetCategory,
): number {
  if (shipTypeId) return shipTypeId;
  if (category === "faction-battleship") return 17918; // Rattlesnake representative icon
  return 28850;
}

interface ShipIconProps {
  shipTypeId: number;
  alt: string;
  badge?: ShipBadge;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-13 w-13",
};

export function ShipIcon({ shipTypeId, alt, badge, size = "md" }: ShipIconProps) {
  const tone = badge ? TONE_STYLES[badge.tone] : TONE_STYLES.t1;
  const src = `${import.meta.env.BASE_URL}ships/${shipTypeId}.png`;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-lg border bg-[#06090f] ${SIZE_CLASSES[size]} ${tone.frame}`}
    >
      <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      {badge && (
        <span
          className={`absolute top-0 right-0 rounded-bl-md border-b border-l px-1 py-[1px] text-[9px] font-extrabold leading-none tracking-tight shadow-sm ${tone.badge}`}
        >
          {badge.label}
        </span>
      )}
    </div>
  );
}
