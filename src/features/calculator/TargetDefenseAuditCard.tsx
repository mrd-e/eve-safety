import { useMemo } from "react";
import { Sliders } from "lucide-react";
import { computeTargetEhp, repairEhpForWindow, repairRate } from "../../engine";
import { shipByTypeId } from "../../data";
import type { TargetDefense, TargetPreset } from "../../engine/types";
import { useAppState } from "../../i18n/context";
import {
  getTargetBadge,
  resolveTargetIconTypeId,
  ShipIcon,
} from "../../components/ShipIcon";
import { formatEhp, formatNumber, formatPercent } from "../../utils/format";

interface Props {
  defense: TargetDefense;
  targetLabel: string;
  targetPreset?: TargetPreset;
  windowSec: number;
  onEditTarget: () => void;
}

const OMNI_PROFILE = { em: 0.25, thermal: 0.25, kinetic: 0.25, explosive: 0.25 };
const VOID_PROFILE = { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 };
const EM_PROFILE = { em: 1, thermal: 0, kinetic: 0, explosive: 0 };
const EXP_PROFILE = { em: 0, thermal: 0, kinetic: 0, explosive: 1 };

export function TargetDefenseAuditCard({
  defense,
  targetLabel,
  targetPreset,
  windowSec,
  onEditTarget,
}: Props) {
  const { t } = useAppState();
  const ta = t.calc.audit;
  const ti = t.calc.targetInspector;

  const { omni, voidEhp, emEhp, expEhp, totalRawHp, voidRepair } = useMemo(() => {
    const omniRes = computeTargetEhp(defense, OMNI_PROFILE);
    const voidRes = computeTargetEhp(defense, VOID_PROFILE);
    const emRes = computeTargetEhp(defense, EM_PROFILE);
    const expRes = computeTargetEhp(defense, EXP_PROFILE);
    const rep = targetPreset?.activeRep;
    const voidRep =
      rep && repairRate(rep) > 0
        ? repairEhpForWindow({
            repair: rep,
            windowSec,
            transmission: voidRes[rep.layer].transmissionFactor,
            shieldEhp: voidRes.shield.ehp,
            baseTotalEhp: voidRes.totalEhp,
          })
        : undefined;
    return {
      omni: omniRes,
      voidEhp: voidRes,
      emEhp: emRes,
      expEhp: expRes,
      totalRawHp: defense.shield.hp + defense.armor.hp + defense.hull.hp,
      voidRepair: voidRep,
    };
  }, [defense, targetPreset?.activeRep, windowSec]);

  const layers: Array<{
    key: keyof TargetDefense;
    label: string;
    color: string;
  }> = [
    { key: "shield", label: ti.shield, color: "text-sky-300" },
    { key: "armor", label: ti.armor, color: "text-amber-300" },
    { key: "hull", label: ti.hull, color: "text-slate-200" },
  ];

  const iconId = resolveTargetIconTypeId(
    targetPreset?.shipTypeId,
    targetPreset?.category ?? "jump-freighter",
  );
  const badge = getTargetBadge(
    targetPreset?.category ?? "jump-freighter",
    targetPreset?.variant,
  );
  const initialsFrom =
    (targetPreset?.shipTypeId ? shipByTypeId.get(targetPreset.shipTypeId)?.names.en : undefined) ??
    targetPreset?.label.en ??
    targetLabel;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <ShipIcon
            shipTypeId={iconId}
            alt={targetLabel}
            initialsFrom={initialsFrom}
            badge={badge}
            size="md"
          />
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-slate-100 truncate">
              {ta.heading}
            </h2>
            <p className="text-xs text-slate-400">
              <span className="text-cyan-300 font-medium">{targetLabel}</span>
              {" — "}
              {ta.subheading}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEditTarget}
          className="inline-flex items-center gap-1.5 self-start sm:self-center shrink-0 rounded-lg border border-slate-700 bg-[#090d14] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors"
        >
          <Sliders className="h-3.5 w-3.5" />
          {ta.editTargetBtn}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-2 px-2.5 text-left">{ta.colLayer}</th>
              <th className="py-2 px-2.5 text-right">{ta.colRawHp}</th>
              <th className="py-2 px-2 text-right text-sky-400">{t.calc.damageShort.em}</th>
              <th className="py-2 px-2 text-right text-rose-400">{t.calc.damageShort.thermal}</th>
              <th className="py-2 px-2 text-right text-slate-300">{t.calc.damageShort.kinetic}</th>
              <th className="py-2 px-2 text-right text-amber-400">{t.calc.damageShort.explosive}</th>
              <th className="py-2 px-2.5 text-right border-l border-slate-800/80">
                {ta.colOmniEhp}
              </th>
              <th className="py-2 px-2.5 text-right text-cyan-300">{ta.colVoidEhp}</th>
              <th className="py-2 px-2.5 text-right text-sky-300">{ta.colEmEhp}</th>
              <th className="py-2 px-2.5 text-right text-amber-300">{ta.colExpEhp}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 num-mono">
            {layers.map((item) => {
              const layer = defense[item.key];
              return (
                <tr key={item.key} className="hover:bg-slate-800/20">
                  <td className={`py-2.5 px-2.5 font-sans font-semibold ${item.color}`}>
                    {item.label}
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-semibold text-slate-100">
                    {formatNumber(Math.round(layer.hp))}
                  </td>
                  <td className="py-2.5 px-2 text-right text-sky-200">
                    {formatPercent(layer.resists.em)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-rose-200">
                    {formatPercent(layer.resists.thermal)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-slate-200">
                    {formatPercent(layer.resists.kinetic)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-amber-200">
                    {formatPercent(layer.resists.explosive)}
                  </td>
                  <td className="py-2.5 px-2.5 text-right border-l border-slate-800/80 text-slate-200">
                    {formatNumber(Math.round(omni[item.key].ehp))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right text-cyan-200">
                    {formatNumber(Math.round(voidEhp[item.key].ehp))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right text-sky-200">
                    {formatNumber(Math.round(emEhp[item.key].ehp))}
                  </td>
                  <td className="py-2.5 px-2.5 text-right text-amber-200">
                    {formatNumber(Math.round(expEhp[item.key].ehp))}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-700/90 bg-[#090d14]/70 num-mono font-bold">
              <td className="py-2.5 px-2.5 font-sans text-slate-100">{ta.totalRow}</td>
              <td className="py-2.5 px-2.5 text-right text-slate-100">
                {formatNumber(Math.round(totalRawHp))}
              </td>
              <td colSpan={4} className="py-2.5 px-2 text-right font-sans font-normal text-[11px] text-slate-500">
                EHP = HP / Σ pₖ(1 - rₖ)
              </td>
              <td className="py-2.5 px-2.5 text-right border-l border-slate-800/80 text-slate-100">
                {formatNumber(Math.round(omni.totalEhp))}
              </td>
              <td className="py-2.5 px-2.5 text-right text-cyan-300">
                {formatNumber(Math.round(voidEhp.totalEhp))}
              </td>
              <td className="py-2.5 px-2.5 text-right text-sky-300">
                {formatNumber(Math.round(emEhp.totalEhp))}
              </td>
              <td className="py-2.5 px-2.5 text-right text-amber-300">
                {formatNumber(Math.round(expEhp.totalEhp))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {targetPreset?.activeRep && voidRepair && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-emerald-200">{t.calc.repair.heading}:</span>
            <span className="text-slate-200">
              {targetPreset.activeRep.layer === "shield"
                ? t.calc.repair.shieldRep
                : t.calc.repair.armorRep}
            </span>
            <span className="num-mono text-emerald-300 font-semibold">
              {voidRepair.rateHpS.toFixed(1)} {t.calc.repair.hpPerSec}
            </span>
            <span className="num-mono text-slate-400">
              ({formatNumber(Math.round(targetPreset.activeRep.hpPerCycle))} HP /{" "}
              {targetPreset.activeRep.cycleTimeSec.toFixed(2)}s)
            </span>
          </div>
          <div className="num-mono text-emerald-200">
            +{formatEhp(voidRepair.ehp)} EHP ({t.calc.targetInspector.voidLabel},{" "}
            {voidRepair.activeSec.toFixed(1)}s {t.calc.repair.activeSecSuffix} / {windowSec}s)
          </div>
        </div>
      )}

      {(targetPreset?.provenance.sample || targetPreset?.provenance.assumptions) && (
        <div className="space-y-1 text-[11px] text-slate-500 pt-1">
          {targetPreset.provenance.sample && (
            <div className="num-mono text-slate-400">
              <span>{t.calc.repair.sampleWindowLabel}</span>{" "}
              <span className="text-slate-300">
                {targetPreset.provenance.sample.windowStart} →{" "}
                {targetPreset.provenance.sample.windowEnd}
              </span>{" "}
              ({targetPreset.provenance.sample.size} {t.calc.repair.sampleKillsSuffix}, p
              {targetPreset.provenance.sample.percentile}, km #
              {targetPreset.provenance.sample.killmailId})
            </div>
          )}
          {targetPreset.provenance.assumptions && (
            <div>
              <span className="text-slate-400">{t.calc.audit.assumptionsLabel}</span>{" "}
              {targetPreset.provenance.assumptions}
              {targetPreset.provenance.sdeBuild
                ? ` (SDE Build ${targetPreset.provenance.sdeBuild})`
                : ""}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
