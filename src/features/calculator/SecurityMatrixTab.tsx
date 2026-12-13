import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { evaluateSingleAttacker, resolveResponseWindow } from "../../engine";
import type {
  AttackerPreset,
  CalculationOptions,
  HighSecRating,
  TargetDefense,
} from "../../engine/types";
import { ammoByTypeId, concordTimingPresets } from "../../data";
import { useAppState } from "../../i18n/context";
import { DamageProfileBar } from "../../components/DamageProfileBar";
import { getAttackerBadge, ShipIcon } from "../../components/ShipIcon";
import { formatEhp, formatIsk, formatNumber, pilotHeatClass } from "../../utils/format";

type MatrixDisplayMode = "pilots" | "cost" | "breakeven";

interface MatrixColumn {
  key: string;
  sec: HighSecRating;
  label: string;
  windowSec: number;
}

const MATRIX_SECS: Array<{ sec: HighSecRating; label: string }> = [
  { sec: "0.5", label: "0.5" },
  { sec: "0.6", label: "0.6" },
  { sec: "0.7", label: "0.7" },
  { sec: "0.8", label: "0.8" },
  { sec: "0.9", label: "0.9 / 1.0" },
];

interface Props {
  targetDefense: TargetDefense;
  attackers: readonly AttackerPreset[];
  totalAttackerCount: number;
  editedAttackerIds: ReadonlySet<string>;
  baseOptions: Omit<CalculationOptions, "security" | "customResponseTimeSec">;
  initialSec?: HighSecRating;
  onOpenCustomizeFits: () => void;
}

export function SecurityMatrixTab({
  targetDefense,
  attackers,
  totalAttackerCount,
  editedAttackerIds,
  baseOptions,
  initialSec = "0.5",
  onOpenCustomizeFits,
}: Props) {
  const { locale, t, formatEntityName } = useAppState();

  const [displayMode, setDisplayMode] = useState<MatrixDisplayMode>("pilots");
  const [selectedCell, setSelectedCell] = useState<{
    attackerId: string;
    sec: HighSecRating;
  }>({
    attackerId: "talos-t2-pol",
    sec: initialSec === "1.0" ? "0.9" : initialSec,
  });

  const stateLabel =
    baseOptions.concordState === "pulled" ? t.calc.pulled : t.calc.unpulled;

  const columns = useMemo<MatrixColumn[]>(() => {
    return MATRIX_SECS.map(({ sec, label }) => {
      const { effectiveWindowSec } = resolveResponseWindow(concordTimingPresets, {
        security: sec,
        concordState: baseOptions.concordState,
        timingPresetId: baseOptions.timingPresetId,
        safetyMarginSec: baseOptions.safetyMarginSec,
      });
      return {
        key: sec,
        sec,
        label,
        windowSec: effectiveWindowSec,
      };
    });
  }, [baseOptions.concordState, baseOptions.timingPresetId, baseOptions.safetyMarginSec]);

  const rows = useMemo(() => {
    return attackers.map((attacker) => {
      const cells = columns.map((col) => {
        const result = evaluateSingleAttacker(
          targetDefense,
          attacker,
          ammoByTypeId,
          concordTimingPresets,
          {
            ...baseOptions,
            security: col.sec,
          },
        );
        return { col, result };
      });
      return {
        attacker,
        ammo: ammoByTypeId.get(attacker.defaultAmmoTypeId),
        referenceResult: cells[0].result,
        cells,
      };
    });
  }, [attackers, columns, targetDefense, baseOptions]);

  const inspected = useMemo(() => {
    if (rows.length === 0) return null;
    const row = rows.find((r) => r.attacker.id === selectedCell.attackerId) ?? rows[0];
    const cell = row.cells.find((c) => c.col.sec === selectedCell.sec) ?? row.cells[0];
    return { row, cell };
  }, [rows, selectedCell]);

  if (rows.length === 0 || !inspected) {
    return (
      <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-8 text-center space-y-3">
        <p className="text-sm text-slate-300">{t.calc.fitsEmptyWarning}</p>
        <button
          type="button"
          onClick={onOpenCustomizeFits}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {t.calc.customizeFitsBtn}
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {/* Unified All-Ships × 5 Security Columns Matrix */}
      <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-100">{t.calc.matrixHeading}</h2>
              <span className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-200">
                {stateLabel}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{t.calc.cellDetailHint}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start">
            <button
              type="button"
              onClick={onOpenCustomizeFits}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090d14] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t.calc.customizeFitsBtn}</span>
              <span className="num-mono text-[10px] text-slate-400">
                ({attackers.length}/{totalAttackerCount})
              </span>
            </button>

            <div className="inline-flex rounded-lg border border-slate-700/80 bg-[#090d14] p-0.5 text-xs">
              {(
                [
                  ["pilots", t.calc.matrixViewPilots],
                  ["cost", t.calc.matrixViewCost],
                  ["breakeven", t.calc.matrixViewBreakeven],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDisplayMode(mode)}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    displayMode === mode
                      ? "bg-cyan-500/20 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3 text-left sticky left-0 z-10 bg-[#0f1623] min-w-[235px]">
                  {t.calc.colShip}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap min-w-[96px]">
                  {t.calc.colTargetEhp}
                </th>
                {columns.map((col) => {
                  const isColSelected = col.sec === selectedCell.sec;
                  return (
                    <th
                      key={col.key}
                      className={`py-2.5 px-2 text-center whitespace-nowrap min-w-[104px] border-l border-slate-800/70 ${
                        isColSelected ? "bg-cyan-500/10 text-cyan-200" : "text-slate-200"
                      }`}
                    >
                      <div className="font-semibold text-xs">{col.label}</div>
                      <div className="text-[11px] font-normal num-mono text-slate-400">
                        {col.windowSec}s
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map(({ attacker, ammo, referenceResult, cells }) => {
                const isRowSelected = attacker.id === selectedCell.attackerId;
                return (
                  <tr
                    key={attacker.id}
                    className={isRowSelected ? "bg-slate-800/35" : "hover:bg-slate-800/20"}
                  >
                    <td className="py-2.5 px-3 sticky left-0 z-10 bg-[#0f1623] border-r border-slate-800/70">
                      <div className="flex items-center gap-2.5">
                        <ShipIcon
                          shipTypeId={attacker.shipTypeId}
                          alt={attacker.label[locale]}
                          badge={getAttackerBadge(attacker.tier)}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-100 truncate">
                              {attacker.label[locale]}
                            </span>
                            {editedAttackerIds.has(attacker.id) && (
                              <span className="shrink-0 rounded bg-cyan-500/20 border border-cyan-500/40 px-1 py-0.2 text-[9px] font-medium text-cyan-200">
                                {t.calc.fits.editedBadge}
                              </span>
                            )}
                          </div>
                          {ammo && (
                            <div className="text-[10px] text-slate-400 truncate">
                              {formatEntityName(ammo.names)}
                            </div>
                          )}
                          <div className="mt-1">
                            <DamageProfileBar profile={referenceResult.damageProfile} compact />
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-right num-mono whitespace-nowrap">
                      <div className="font-semibold text-slate-200">
                        {formatEhp(referenceResult.totalEhp)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {formatNumber(attacker.dps)} DPS
                      </div>
                    </td>

                    {cells.map(({ col, result }) => {
                      const impossible = !Number.isFinite(result.pilotsRequired);
                      const isSelected =
                        attacker.id === selectedCell.attackerId && col.sec === selectedCell.sec;

                      return (
                        <td
                          key={col.key}
                          className="p-1.5 text-center border-l border-slate-800/60"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCell({
                                attackerId: attacker.id,
                                sec: col.sec,
                              })
                            }
                            className={`w-full rounded-lg border px-2 py-2 num-mono transition-all ${pilotHeatClass(
                              result.pilotsRequired,
                            )} ${
                              isSelected
                                ? "ring-2 ring-cyan-400 scale-[1.02]"
                                : "hover:brightness-115"
                            }`}
                            title={`${attacker.label[locale]} • ${col.label} ${stateLabel} (${col.windowSec}s): ${
                              impossible
                                ? t.calc.impossibleFlight
                                : `${result.pilotsRequired} (${result.pilotsExact.toFixed(2)}) • ${formatIsk(
                                    result.totalFleetCostIsk,
                                  )}`
                            }`}
                          >
                            {impossible ? (
                              <div className="text-xs font-semibold">—</div>
                            ) : displayMode === "pilots" ? (
                              <div className="flex items-baseline justify-center gap-1.5">
                                <span className="text-base font-bold leading-tight">
                                  {result.pilotsRequired}
                                </span>
                                <span className="text-[11px] opacity-75 leading-tight">
                                  ({result.pilotsExact.toFixed(1)})
                                </span>
                              </div>
                            ) : displayMode === "cost" ? (
                              <div className="text-xs font-semibold leading-tight">
                                {formatIsk(result.totalFleetCostIsk).replace(" ISK", "")}
                              </div>
                            ) : (
                              <div className="text-xs font-semibold leading-tight">
                                {formatIsk(result.breakevenLootIsk).replace(" ISK", "")}
                              </div>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Cell Tactical Breakdown Strip */}
      <section className="rounded-xl border border-cyan-500/30 bg-[#0f1623] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <ShipIcon
              shipTypeId={inspected.row.attacker.shipTypeId}
              alt={inspected.row.attacker.label[locale]}
              badge={getAttackerBadge(inspected.row.attacker.tier)}
              size="sm"
            />
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              {t.calc.selectedCellHeading}
            </span>
            <span className="text-sm font-bold text-slate-100">
              {inspected.row.attacker.label[locale]}
            </span>
            {inspected.row.ammo && (
              <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                {formatEntityName(inspected.row.ammo.names)}
              </span>
            )}
            <span className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 text-xs num-mono text-cyan-200">
              {inspected.cell.col.label} • {stateLabel} ({inspected.cell.col.windowSec}s)
            </span>
            {baseOptions.onStargate && (
              <span className="rounded border border-orange-500/40 bg-orange-950/40 px-2 py-0.5 text-xs num-mono text-orange-200">
                {t.calc.gateGunLossLabel}: {inspected.cell.result.gateGunShipsKilled}{" "}
                {t.calc.gateGunKilledSuffix} (-
                {inspected.cell.result.gateGunDamageLostPercent.toFixed(1)}% DPS)
              </span>
            )}
          </div>

          <div className="text-xs text-slate-400 num-mono">
            {formatNumber(inspected.row.attacker.volley)} α • {inspected.row.attacker.cycleTimeSec}s
            {inspected.row.attacker.flightTimeSec > 0
              ? ` • +${inspected.row.attacker.flightTimeSec}s flight`
              : ""}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatTile
            label={t.calc.colPilots}
            value={
              Number.isFinite(inspected.cell.result.pilotsRequired)
                ? `${inspected.cell.result.pilotsRequired} (${inspected.cell.result.pilotsExact.toFixed(2)})`
                : t.calc.impossibleFlight
            }
            sub={
              Number.isFinite(inspected.cell.result.pilotsRequired)
                ? `${t.calc.overkillLabel} +${inspected.cell.result.overkillPercent.toFixed(1)}%`
                : undefined
            }
            accent="text-cyan-300"
          />
          <StatTile
            label={t.calc.colDmgPerShip}
            value={formatNumber(Math.round(inspected.cell.result.damagePerShip))}
            sub={
              inspected.cell.result.shotsLanded !== undefined
                ? `${inspected.cell.result.shotsLanded} ${t.calc.shotsSuffix}`
                : `${formatNumber(inspected.row.attacker.dps)} DPS`
            }
          />
          <StatTile
            label={t.calc.colTargetEhp}
            value={formatEhp(inspected.cell.result.totalEhp)}
            sub={`S ${formatEhp(inspected.cell.result.shield.ehp)} / A ${formatEhp(
              inspected.cell.result.armor.ehp,
            )} / H ${formatEhp(inspected.cell.result.hull.ehp)}`}
          />
          <StatTile
            label={t.calc.colFleetCost}
            value={formatIsk(inspected.cell.result.totalFleetCostIsk)}
            sub={`${formatIsk(inspected.row.attacker.estimatedCostIsk)} / ship`}
          />
          <StatTile
            label={t.calc.colIskPerMehp}
            value={formatIsk(inspected.cell.result.iskPerMillionEhp)}
          />
          <StatTile
            label={t.calc.colBreakeven}
            value={formatIsk(inspected.cell.result.breakevenLootIsk)}
            accent="text-amber-300"
          />
        </div>
      </section>
    </div>
  );
}

function StatTile({
  label,
  value,
  sub,
  accent = "text-slate-100",
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-[#090d14] p-2.5">
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className={`mt-0.5 text-sm font-semibold num-mono ${accent}`}>{value}</div>
      {sub && <div className="text-[10px] text-slate-500 num-mono mt-0.5 truncate">{sub}</div>}
    </div>
  );
}
