import type { DamageProfile } from "../engine/types";
import { useAppState } from "../i18n/context";

interface Props {
  profile: DamageProfile;
  compact?: boolean;
}

export function DamageProfileBar({ profile, compact = false }: Props) {
  const { t } = useAppState();
  const short = t.calc.damageShort;
  const segments = [
    { key: "em", label: short.em, value: profile.em, bg: "bg-sky-400", text: "text-sky-300" },
    { key: "thermal", label: short.thermal, value: profile.thermal, bg: "bg-rose-400", text: "text-rose-300" },
    { key: "kinetic", label: short.kinetic, value: profile.kinetic, bg: "bg-slate-300", text: "text-slate-200" },
    { key: "explosive", label: short.explosive, value: profile.explosive, bg: "bg-amber-400", text: "text-amber-300" },
  ];

  return (
    <div className={compact ? "space-y-1 min-w-[110px]" : "space-y-1.5"}>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
        {segments.map(
          (seg) =>
            seg.value > 0.001 && (
              <div
                key={seg.key}
                className={seg.bg}
                style={{ width: `${(seg.value * 100).toFixed(1)}%` }}
                title={`${seg.label} ${(seg.value * 100).toFixed(1)}%`}
              />
            ),
        )}
      </div>
      <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] num-mono">
        {segments
          .filter((s) => s.value > 0.001)
          .map((s) => (
            <span key={s.key} className={s.text}>
              {s.label} {Math.round(s.value * 100)}%
            </span>
          ))}
      </div>
    </div>
  );
}
