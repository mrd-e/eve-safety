import { useMemo } from "react";
import { Plus, Trash2 } from "lucide-react";
import { resolveResponseWindow, solveMixedFleetFiller } from "../../engine";
import type {
  AttackerPreset,
  CalculationOptions,
  TargetDefense,
} from "../../engine/types";
import { ammoByTypeId, concordTimingPresets } from "../../data";
import { useAppState } from "../../i18n/context";
import { DamageProfileBar } from "../../components/DamageProfileBar";
import { NumberInput } from "../../components/NumberInput";
import { getAttackerBadge, ShipIcon } from "../../components/ShipIcon";
import { formatEhp, formatIsk } from "../../utils/format";
import { createFleetGroup, MATRIX_SECS, type MatrixSec, type MixedFleetGroup } from "./types";

interface Props {
  targetDefense: TargetDefense;
  attackers: readonly AttackerPreset[];
  allAttackers: readonly AttackerPreset[];
  baseOptions: Omit<CalculationOptions, "security" | "customResponseTimeSec">;
  /** Shared with the matrix so both tabs look at the same security level. */
  selectedSec: MatrixSec;
  onSelectSec: (sec: MatrixSec) => void;
  groups: readonly MixedFleetGroup[];
  onGroupsChange: (updater: (prev: MixedFleetGroup[]) => MixedFleetGroup[]) => void;
  fillerId: string;
  onFillerChange: (id: string) => void;
}

export function MixedFleetTab({
  targetDefense,
  attackers,
  allAttackers,
  baseOptions,
  selectedSec,
  onSelectSec,
  groups: fixedGroups,
  onGroupsChange: setFixedGroups,
  fillerId,
  onFillerChange: setFillerId,
}: Props) {
  const { locale, t } = useAppState();
  const tm = t.calc.mixed;
  const setSelectedSec = onSelectSec;
  const SEC_CHOICES = MATRIX_SECS;

  const attackerMap = useMemo(
    () => new Map(allAttackers.map((a) => [a.id, a])),
    [allAttackers],
  );

  const effectiveFillerId = attackerMap.has(fillerId) ? fillerId : (attackers[0]?.id ?? allAttackers[0].id);

  const options: CalculationOptions = useMemo(
    () => ({
      ...baseOptions,
      security: selectedSec,
    }),
    [baseOptions, selectedSec],
  );

  const solveResult = useMemo(
    () =>
      solveMixedFleetFiller(
        targetDefense,
        fixedGroups,
        effectiveFillerId,
        attackerMap,
        ammoByTypeId,
        concordTimingPresets,
        options,
      ),
    [targetDefense, fixedGroups, effectiveFillerId, attackerMap, options],
  );

  const evalRes = solveResult.evaluationAtRequired;
  const fillerPreset = attackerMap.get(effectiveFillerId);

  const addGroup = () => {
    // Default to a ship not already in the fleet, so a new row is immediately useful.
    const used = new Set(fixedGroups.map((g) => g.attackerId));
    const pick = attackers.find((a) => !used.has(a.id)) ?? attackers[0];
    setFixedGroups((prev) => [...prev, createFleetGroup(pick?.id ?? "catalyst-t2", 5)]);
  };

  const updateGroup = (uid: number, patch: Partial<Omit<MixedFleetGroup, "uid">>) => {
    setFixedGroups((prev) => prev.map((g) => (g.uid === uid ? { ...g, ...patch } : g)));
  };

  const removeGroup = (uid: number) => {
    setFixedGroups((prev) => prev.filter((g) => g.uid !== uid));
  };

  const fixedPilots = fixedGroups.reduce((sum, g) => sum + Math.max(0, g.count), 0);
  const totalPilots = Number.isFinite(solveResult.fillerRequired)
    ? fixedPilots + solveResult.fillerRequired
    : Number.POSITIVE_INFINITY;

  const totalWindow = Math.max(0.01, evalRes.effectiveWindowSec);
  const shieldPct = Number.isFinite(evalRes.shield.timeToBreakSec ?? 0)
    ? Math.min(100, ((evalRes.shield.timeToBreakSec ?? 0) / totalWindow) * 100)
    : 0;
  const armorPct = Number.isFinite(evalRes.armor.timeToBreakSec ?? 0)
    ? Math.min(100 - shieldPct, ((evalRes.armor.timeToBreakSec ?? 0) / totalWindow) * 100)
    : 0;
  const hullPct = Number.isFinite(evalRes.hull.timeToBreakSec ?? 0)
    ? Math.min(100 - shieldPct - armorPct, ((evalRes.hull.timeToBreakSec ?? 0) / totalWindow) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* 1-Click Security Pill Strip synced with top Pulled/Unpulled toggle */}
      <div className="rounded-xl border border-slate-800 bg-[#0f1623] p-3.5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2">
          <span>{t.calc.windowSelect}</span>
          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[11px] text-cyan-200">
            {baseOptions.concordState === "pulled" ? t.calc.pulled : t.calc.unpulled}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SEC_CHOICES.map((choice) => {
            const active = choice.sec === selectedSec;
            const { effectiveWindowSec } = resolveResponseWindow(concordTimingPresets, {
              security: choice.sec,
              concordState: baseOptions.concordState,
              timingPresetId: baseOptions.timingPresetId,
              safetyMarginSec: baseOptions.safetyMarginSec,
            });
            return (
              <button
                key={choice.sec}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSec(choice.sec)}
                className={`rounded-md border px-3 py-1.5 text-xs num-mono transition-colors ${
                  active
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100 font-semibold"
                    : "border-slate-800 bg-[#090d14] text-slate-300 hover:border-slate-600"
                }`}
              >
                {choice.label} <span className="text-slate-400">({effectiveWindowSec}s)</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Fixed Fleet Groups + Filler Selector */}
        <div className="lg:col-span-6 space-y-4 rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-100">{tm.fixedGroupsHeading}</h2>
            <button
              type="button"
              onClick={addGroup}
              className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              {tm.addGroup}
            </button>
          </div>

          <div className="space-y-2.5">
            {fixedGroups.map((group) => {
              const groupShip = attackerMap.get(group.attackerId);
              return (
                <div
                  key={group.uid}
                  className="flex items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-800 bg-[#090d14] p-2 sm:p-2.5"
                >
                  {groupShip && (
                    <ShipIcon
                      shipTypeId={groupShip.shipTypeId}
                      alt={groupShip.label[locale]}
                      badge={getAttackerBadge(groupShip.tier)}
                      size="sm"
                    />
                  )}
                  <select
                    value={group.attackerId}
                    aria-label={tm.fixedGroupsHeading}
                    onChange={(e) => updateGroup(group.uid, { attackerId: e.target.value })}
                    className="flex-1 min-w-0 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  >
                    {groupShip && !attackers.some((a) => a.id === groupShip.id) && (
                      <option value={groupShip.id}>{groupShip.label[locale]}</option>
                    )}
                    {attackers.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label[locale]}
                      </option>
                    ))}
                  </select>
                  <NumberInput
                    min={0}
                    max={500}
                    step={1}
                    value={group.count}
                    aria-label={`${groupShip?.label[locale] ?? ""} ×`}
                    onCommit={(count) => updateGroup(group.uid, { count: Math.round(count) })}
                    className="w-14 sm:w-20 shrink-0 rounded border border-slate-700 bg-slate-900 px-2 sm:px-2.5 py-1.5 text-sm num-mono text-right text-slate-100 focus:border-cyan-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeGroup(group.uid)}
                    className="rounded p-1.5 text-slate-500 hover:bg-rose-950/60 hover:text-rose-300"
                    title={tm.remove}
                    aria-label={`${tm.remove}: ${groupShip?.label[locale] ?? ""}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-800">
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              {tm.fillerShip}
            </label>
            <select
              value={effectiveFillerId}
              onChange={(e) => setFillerId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              {fillerPreset && !attackers.some((a) => a.id === fillerPreset.id) && (
                <option value={fillerPreset.id}>{fillerPreset.label[locale]}</option>
              )}
              {attackers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label[locale]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Solved Result & Layer TTK */}
        <div className="lg:col-span-6 space-y-4 rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {fillerPreset && (
                <ShipIcon
                  shipTypeId={fillerPreset.shipTypeId}
                  alt={fillerPreset.label[locale]}
                  badge={getAttackerBadge(fillerPreset.tier)}
                  size="md"
                />
              )}
              <div>
                <div className="text-xs text-slate-400">{tm.fillerNeeded}</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-3xl font-bold num-mono text-cyan-300">
                    {Number.isFinite(solveResult.fillerRequired) ? solveResult.fillerRequired : "∞"}
                  </span>
                  <span className="text-sm text-slate-300">
                    {fillerPreset ? fillerPreset.label[locale] : ""}
                  </span>
                  {Number.isFinite(solveResult.fillerExact) && (
                    <span className="text-xs text-slate-500 num-mono">
                      ({solveResult.fillerExact.toFixed(2)})
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs text-slate-400 num-mono">
                  {tm.totalPilots}:{" "}
                  <span className="font-semibold text-slate-100">
                    {Number.isFinite(totalPilots) ? totalPilots : "∞"}
                  </span>
                  <span className="text-slate-500">
                    {" "}
                    ({fixedPilots} + {Number.isFinite(solveResult.fillerRequired) ? solveResult.fillerRequired : "∞"})
                  </span>
                  {evalRes.canKill && Number.isFinite(evalRes.timeMarginSec) && (
                    <>
                      {" • "}
                      {tm.timeMargin}:{" "}
                      <span className="text-emerald-300">{evalRes.timeMarginSec.toFixed(2)}s</span>
                    </>
                  )}
                </div>
              </div>
            </div>

          <div className="flex items-center gap-2">
            {baseOptions.onStargate && (
              <span className="rounded-md border border-orange-500/40 bg-orange-950/40 px-2 py-1 text-xs num-mono text-orange-200">
                {t.calc.gateGunLossLabel}: {evalRes.gateGunShipsKilled}{" "}
                {t.calc.gateGunKilledSuffix}
              </span>
            )}
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                evalRes.canKill
                  ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-300"
                  : "border-rose-500/40 bg-rose-950/50 text-rose-300"
              }`}
            >
              {evalRes.canKill
                ? tm.canKill
                : evalRes.tankHolds
                  ? t.calc.repair.tankHolds
                  : tm.cannotKill}
            </span>
          </div>
          </div>

          {evalRes.tankHolds && !evalRes.canKill && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-3 py-2 text-xs text-rose-200">
              {t.calc.repair.tankHoldsHint}
            </div>
          )}

          {evalRes.repair && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-xs">
              <span className="font-medium text-emerald-200">
                {t.calc.repair.heading} (
                {evalRes.repair.layer === "shield"
                  ? t.calc.repair.shieldRep
                  : t.calc.repair.armorRep}
                )
              </span>
              <span className="num-mono text-emerald-300">
                {evalRes.repair.rateHpS.toFixed(0)} {t.calc.repair.hpPerSec} • +
                {formatEhp(evalRes.repair.ehp)} EHP ({evalRes.repair.activeSec.toFixed(1)}s{" "}
                {t.calc.repair.activeSecSuffix})
              </span>
            </div>
          )}

          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#090d14] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">{tm.ttkVsWindow}</span>
              <span className="num-mono font-semibold text-slate-100">
                {Number.isFinite(evalRes.ttkSec) ? `${evalRes.ttkSec.toFixed(2)}s` : "∞"} /{" "}
                {evalRes.effectiveWindowSec}s
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="bg-sky-400" style={{ width: `${shieldPct.toFixed(1)}%` }} />
              <div className="bg-amber-400" style={{ width: `${armorPct.toFixed(1)}%` }} />
              <div className="bg-slate-300" style={{ width: `${hullPct.toFixed(1)}%` }} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] num-mono pt-1">
              <div className="text-sky-300">
                {t.calc.targetInspector.shield}:{" "}
                {Number.isFinite(evalRes.shield.timeToBreakSec ?? Infinity)
                  ? `${evalRes.shield.timeToBreakSec!.toFixed(2)}s`
                  : "∞"}
              </div>
              <div className="text-amber-300">
                {t.calc.targetInspector.armor}:{" "}
                {Number.isFinite(evalRes.armor.timeToBreakSec ?? Infinity)
                  ? `${evalRes.armor.timeToBreakSec!.toFixed(2)}s`
                  : "∞"}
              </div>
              <div className="text-slate-200">
                {t.calc.targetInspector.hull}:{" "}
                {Number.isFinite(evalRes.hull.timeToBreakSec ?? Infinity)
                  ? `${evalRes.hull.timeToBreakSec!.toFixed(2)}s`
                  : "∞"}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs text-slate-400">{tm.combinedProfile}</div>
            <DamageProfileBar profile={evalRes.combinedDamageProfile} />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div className="rounded-lg border border-slate-800 bg-[#090d14] p-3">
              <div className="text-[11px] text-slate-400">{tm.fleetCost}</div>
              <div className="text-sm font-semibold num-mono text-slate-100 mt-0.5">
                {formatIsk(evalRes.totalFleetCostIsk)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#090d14] p-3">
              <div className="text-[11px] text-slate-400">{tm.breakevenLoot}</div>
              <div className="text-sm font-semibold num-mono text-amber-300 mt-0.5">
                {formatIsk(evalRes.breakevenLootIsk)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
