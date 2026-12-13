import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { evaluateSingleAttacker, resolveResponseWindow } from "../../engine";
import type {
  AttackerPreset,
  CalculationOptions,
  TargetDefense,
} from "../../engine/types";
import { ammoByTypeId, concordTimingPresets } from "../../data";
import { useAppState } from "../../i18n/context";
import { DamageProfileBar } from "../../components/DamageProfileBar";
import { getAttackerBadge, ShipIcon } from "../../components/ShipIcon";
import { Segmented } from "../../components/Segmented";
import { formatEhp, formatIsk, formatNumber, pilotHeatClass } from "../../utils/format";
import { MATRIX_SECS, type MatrixSec } from "./types";

type MatrixDisplayMode = "pilots" | "cost" | "breakeven";

interface MatrixColumn {
  key: string;
  sec: MatrixSec;
  label: string;
  windowSec: number;
}

interface Props {
  targetDefense: TargetDefense;
  attackers: readonly AttackerPreset[];
  totalAttackerCount: number;
  editedAttackerIds: ReadonlySet<string>;
  baseOptions: Omit<CalculationOptions, "security" | "customResponseTimeSec">;
  selectedSec: MatrixSec;
  selectedAttackerId: string;
  onSelectCell: (attackerId: string, sec: MatrixSec) => void;
  onOpenCustomizeFits: () => void;
}

export function SecurityMatrixTab({
  targetDefense,
  attackers,
  totalAttackerCount,
  editedAttackerIds,
  baseOptions,
  selectedSec,
  selectedAttackerId,
  onSelectCell,
  onOpenCustomizeFits,
}: Props) {
  const { locale, t, formatEntityName } = useAppState();

  const [displayMode, setDisplayMode] = useState<MatrixDisplayMode>("pilots");
  const selectedCell = { attackerId: selectedAttackerId, sec: selectedSec };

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
    const row = rows.find((r) => r.attacker.id === selectedAttackerId) ?? rows[0];
    const cell = row.cells.find((c) => c.col.sec === selectedSec) ?? row.cells[0];
    return { row, cell };
  }, [rows, selectedAttackerId, selectedSec]);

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

            <Segmented<MatrixDisplayMode>
              value={displayMode}
              onChange={setDisplayMode}
              options={[
                { value: "pilots", label: t.calc.matrixViewPilots },
                { value: "cost", label: t.calc.matrixViewCost },
                { value: "breakeven", label: t.calc.matrixViewBreakeven },
              ]}
            />
          </div>
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            {[
              ["≤5", 5],
              ["≤12", 12],
              ["≤25", 25],
              ["≤50", 50],
              [">50", 51],
            ].map(([label, value]) => (
              <span
                key={label}
                className={`rounded border px-1 num-mono ${pilotHeatClass(value as number)}`}
              >
                {label}
              </span>
            ))}
            <span>{t.calc.pilotsSuffix}</span>
          </span>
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
                      aria-sort="none"
                      className={`p-0 text-center whitespace-nowrap min-w-[104px] border-l border-slate-800/70 ${
                        isColSelected ? "bg-cyan-500/10 text-cyan-200" : "text-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectCell(selectedCell.attackerId, col.sec)}
                        className="w-full py-2.5 px-2 hover:bg-slate-800/40 transition-colors"
                        title={t.calc.colHeaderHint}
                      >
                        <div className="font-semibold text-xs">{col.label}</div>
                        <div className="text-[11px] font-normal num-mono text-slate-400 normal-case">
                          {col.windowSec}s
                        </div>
                      </button>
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
                      {referenceResult.repair && (
                        <div className="text-[10px] text-emerald-300">
                          +{formatEhp(referenceResult.repair.ehp)}
                        </div>
                      )}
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
                          className={`p-1.5 text-center border-l border-slate-800/60 ${
                            col.sec === selectedCell.sec ? "bg-cyan-500/[0.04]" : ""
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => onSelectCell(attacker.id, col.sec)}
                            className={`relative w-full rounded-lg border px-2 py-2 num-mono transition-all ${pilotHeatClass(
                              result.pilotsRequired,
                            )} ${
                              isSelected
                                ? "ring-2 ring-cyan-400 scale-[1.02]"
                                : "hover:brightness-125"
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

      {/* Selected cell breakdown */}
      <section aria-live="polite" className="rounded-xl border border-cyan-500/30 bg-[#0f1623] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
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
            {inspected.cell.result.repair && (
              <span className="rounded border border-emerald-500/40 bg-emerald-950/40 px-2 py-0.5 text-xs num-mono text-emerald-200">
                {inspected.cell.result.repair.layer === "shield"
                  ? t.calc.repair.shieldRep
                  : t.calc.repair.armorRep}
                : {inspected.cell.result.repair.rateHpS.toFixed(0)} {t.calc.repair.hpPerSec} • +
                {formatEhp(inspected.cell.result.repair.ehp)} EHP (
                {inspected.cell.result.repair.activeSec.toFixed(1)}s {t.calc.repair.activeSecSuffix})
              </span>
            )}
          </div>

          <div
            className="text-xs text-slate-400 num-mono"
            title={`${t.calc.fits.colDph} • ${t.calc.fits.colRof}`}
          >
            {formatNumber(inspected.row.attacker.volley)} α • {inspected.row.attacker.cycleTimeSec}s
            {inspected.row.attacker.flightTimeSec > 0
              ? ` • +${inspected.row.attacker.flightTimeSec}s ${t.calc.flightSuffix}`
              : ""}
          </div>
        </div>

        <div
          className={`grid grid-cols-2 sm:grid-cols-3 gap-2 ${
            inspected.cell.result.repair ? "lg:grid-cols-7" : "lg:grid-cols-6"
          }`}
        >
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
            label={inspected.cell.result.repair ? t.calc.repair.baseEhpLabel : t.calc.colTargetEhp}
            value={formatEhp(inspected.cell.result.totalEhp)}
            sub={`${t.calc.layerShort.shield} ${formatEhp(inspected.cell.result.shield.ehp)} / ${t.calc.layerShort.armor} ${formatEhp(
              inspected.cell.result.armor.ehp,
            )} / ${t.calc.layerShort.hull} ${formatEhp(inspected.cell.result.hull.ehp)}`}
          />
          {inspected.cell.result.repair && (
            <StatTile
              label={t.calc.repair.addedEhpLabel}
              value={`+${formatEhp(inspected.cell.result.repair.ehp)}`}
              sub={`${inspected.cell.result.repair.rateHpS.toFixed(0)} ${t.calc.repair.hpPerSec} • ${inspected.cell.result.repair.activeSec.toFixed(1)}s ${t.calc.repair.activeSecSuffix}`}
              accent="text-emerald-300"
            />
          )}
          <StatTile
            label={t.calc.colFleetCost}
            value={formatIsk(inspected.cell.result.totalFleetCostIsk)}
            sub={`${formatIsk(inspected.row.attacker.estimatedCostIsk)} ${t.calc.perShipSuffix}`}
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
    <div className="rounded-lg border border-slate-800 bg-[#090d14] px-2.5 py-2">
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className={`mt-0.5 text-sm font-semibold num-mono ${accent}`}>{value}</div>
      {sub && <div className="text-[10px] leading-snug text-slate-500 num-mono mt-0.5 break-words">{sub}</div>}
    </div>
  );
}
