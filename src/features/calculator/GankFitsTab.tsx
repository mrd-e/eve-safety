import { Eye, EyeOff, RotateCcw } from "lucide-react";
import type { AttackerPreset } from "../../engine/types";
import { ammoByTypeId, attackerPresets } from "../../data";
import { useAppState } from "../../i18n/context";
import { getAttackerBadge, ShipIcon } from "../../components/ShipIcon";
import { formatNumber } from "../../utils/format";

interface Props {
  effectiveAttackers: readonly AttackerPreset[];
  hiddenIds: ReadonlySet<string>;
  overrides: Record<
    string,
    Partial<Pick<AttackerPreset, "dps" | "volley" | "cycleTimeSec" | "flightTimeSec" | "estimatedCostIsk">>
  >;
  onToggleVisibility: (id: string) => void;
  onShowAll: () => void;
  onUpdateFit: (
    id: string,
    patch: Partial<Pick<AttackerPreset, "dps" | "volley" | "cycleTimeSec" | "estimatedCostIsk">>,
  ) => void;
  onResetFit: (id: string) => void;
  onResetAllFits: () => void;
}

export function GankFitsTab({
  effectiveAttackers,
  hiddenIds,
  overrides,
  onToggleVisibility,
  onShowAll,
  onUpdateFit,
  onResetFit,
  onResetAllFits,
}: Props) {
  const { locale, t, formatEntityName } = useAppState();
  const tf = t.calc.fits;

  const baseById = new Map(attackerPresets.map((p) => [p.id, p]));
  const visibleCount = effectiveAttackers.length - hiddenIds.size;
  const hasAnyOverrides = Object.keys(overrides).length > 0;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">{tf.heading}</h2>
          <p className="text-xs text-slate-400 mt-0.5 max-w-3xl">{tf.subheading}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="rounded-md border border-slate-700 bg-[#090d14] px-2.5 py-1 text-xs num-mono text-slate-300">
            {visibleCount}/{effectiveAttackers.length} {tf.hiddenCount}
          </span>
          {hiddenIds.size > 0 && (
            <button
              type="button"
              onClick={onShowAll}
              className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
            >
              <Eye className="h-3.5 w-3.5" />
              {tf.showAll}
            </button>
          )}
          {hasAnyOverrides && (
            <button
              type="button"
              onClick={onResetAllFits}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-rose-500/50 hover:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {tf.resetAll}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-2.5 px-2 text-center w-14">{tf.colVisible}</th>
              <th className="py-2.5 px-3 text-left min-w-[220px]">{t.calc.colShip}</th>
              <th className="py-2.5 px-2 text-right min-w-[120px]">{tf.colDph}</th>
              <th className="py-2.5 px-2 text-right min-w-[110px]">{tf.colRof}</th>
              <th className="py-2.5 px-2 text-right min-w-[90px]">{tf.colDps}</th>
              <th className="py-2.5 px-2 text-right min-w-[120px]">{tf.colCostM}</th>
              <th className="py-2.5 px-2 text-center w-16">{tf.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {effectiveAttackers.map((attacker) => {
              const isHidden = hiddenIds.has(attacker.id);
              const base = baseById.get(attacker.id);
              const ammo = ammoByTypeId.get(attacker.defaultAmmoTypeId);
              const fitOverride = overrides[attacker.id];
              const isEdited = Boolean(fitOverride && Object.keys(fitOverride).length > 0);

              const handleDphChange = (raw: string) => {
                const nextVolley = Number(raw);
                if (!Number.isFinite(nextVolley) || nextVolley <= 0) return;
                const rof = attacker.cycleTimeSec > 0 ? attacker.cycleTimeSec : 1;
                onUpdateFit(attacker.id, {
                  volley: nextVolley,
                  dps: Math.round((nextVolley / rof) * 10) / 10,
                });
              };

              const handleRofChange = (raw: string) => {
                const nextRof = Number(raw);
                if (!Number.isFinite(nextRof) || nextRof < 0.2) return;
                onUpdateFit(attacker.id, {
                  cycleTimeSec: nextRof,
                  dps: Math.round((attacker.volley / nextRof) * 10) / 10,
                });
              };

              const handleCostMChange = (raw: string) => {
                const nextCostM = Number(raw);
                if (!Number.isFinite(nextCostM) || nextCostM < 0) return;
                onUpdateFit(attacker.id, {
                  estimatedCostIsk: Math.round(nextCostM * 1_000_000),
                });
              };

              return (
                <tr
                  key={attacker.id}
                  className={`transition-opacity ${
                    isHidden ? "opacity-45 bg-[#090d14]/60" : "hover:bg-slate-800/25"
                  }`}
                >
                  <td className="py-2.5 px-2 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleVisibility(attacker.id)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                        isHidden
                          ? "border-slate-700 bg-slate-900 text-slate-500 hover:text-slate-200"
                          : "border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                      }`}
                      title={isHidden ? "Show in matrix" : "Hide from matrix"}
                    >
                      {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </td>

                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <ShipIcon
                        shipTypeId={attacker.shipTypeId}
                        alt={attacker.label[locale]}
                        badge={getAttackerBadge(attacker.tier)}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-slate-100 truncate">
                            {attacker.label[locale]}
                          </span>
                          {isEdited && (
                            <span className="rounded bg-cyan-500/20 border border-cyan-500/40 px-1.5 py-0.2 text-[10px] font-medium text-cyan-200">
                              {tf.editedBadge}
                            </span>
                          )}
                        </div>
                        {ammo && (
                          <div className="text-[11px] text-slate-400 truncate">
                            {formatEntityName(ammo.names)}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-2 text-right">
                    <input
                      type="number"
                      min={1}
                      step={10}
                      value={attacker.volley}
                      onChange={(e) => handleDphChange(e.target.value)}
                      aria-label={`${attacker.label[locale]} DPH`}
                      className={`w-28 rounded-md border px-2 py-1.5 text-right num-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none ${
                        fitOverride?.volley !== undefined
                          ? "border-cyan-500/60 bg-cyan-950/30"
                          : "border-slate-700 bg-[#090d14]"
                      }`}
                    />
                    {base && fitOverride?.volley !== undefined && (
                      <div className="text-[10px] text-slate-500 num-mono mt-0.5">
                        def: {formatNumber(base.volley)}
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-2 text-right">
                    <input
                      type="number"
                      min={0.2}
                      max={60}
                      step={0.05}
                      value={attacker.cycleTimeSec}
                      onChange={(e) => handleRofChange(e.target.value)}
                      aria-label={`${attacker.label[locale]} ROF`}
                      className={`w-24 rounded-md border px-2 py-1.5 text-right num-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none ${
                        fitOverride?.cycleTimeSec !== undefined
                          ? "border-cyan-500/60 bg-cyan-950/30"
                          : "border-slate-700 bg-[#090d14]"
                      }`}
                    />
                    {base && fitOverride?.cycleTimeSec !== undefined && (
                      <div className="text-[10px] text-slate-500 num-mono mt-0.5">
                        def: {base.cycleTimeSec}s
                      </div>
                    )}
                  </td>

                  <td className="py-2.5 px-2 text-right num-mono font-semibold text-cyan-200 whitespace-nowrap">
                    {formatNumber(Math.round(attacker.dps))}
                  </td>

                  <td className="py-2.5 px-2 text-right">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={Number((attacker.estimatedCostIsk / 1_000_000).toFixed(2))}
                      onChange={(e) => handleCostMChange(e.target.value)}
                      aria-label={`${attacker.label[locale]} Cost M ISK`}
                      className={`w-24 rounded-md border px-2 py-1.5 text-right num-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none ${
                        fitOverride?.estimatedCostIsk !== undefined
                          ? "border-cyan-500/60 bg-cyan-950/30"
                          : "border-slate-700 bg-[#090d14]"
                      }`}
                    />
                  </td>

                  <td className="py-2.5 px-2 text-center">
                    {isEdited ? (
                      <button
                        type="button"
                        onClick={() => onResetFit(attacker.id)}
                        className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-rose-500/50 hover:text-rose-300"
                        title={tf.resetOne}
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
