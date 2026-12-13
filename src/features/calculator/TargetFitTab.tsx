import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, ClipboardPaste, Info, Save, Sliders, Trash2 } from "lucide-react";
import { calculateFittedTarget, computeRepairProfile, computeTargetEhp, repairRate } from "../../engine";
import type {
  AssumedRigPresetId,
  DefenseLayer,
  LocalizedText,
  TargetDefense,
  TargetPreset,
} from "../../engine/types";
import {
  defaultImplantSetId,
  implantEffectsById,
  implantSetById,
  implantSets,
  sdeRepairModules,
  sdeTankModules,
  targetHullArchetypes,
} from "../../data";
import { useAppState } from "../../i18n/context";
import {
  getTargetBadge,
  resolveTargetIconTypeId,
  ShipIcon,
} from "../../components/ShipIcon";
import { NumberInput } from "../../components/NumberInput";
import { Segmented } from "../../components/Segmented";
import { formatEhp, formatNumber, formatPercent } from "../../utils/format";
import { LIVE_TARGET_ID, type LiveTarget, type TargetFitMode } from "./types";

interface Props {
  mode: TargetFitMode;
  onModeChange: (mode: TargetFitMode) => void;
  activeTarget: TargetPreset;
  customTargets: readonly TargetPreset[];
  /** Use the parsed paste-in fit as the active (unsaved) target and jump to the matrix. */
  onUseFit: (target: LiveTarget) => void;
  /** Live manual edit of the active target's HP / resists (stays on this tab). */
  onEditDefense: (defense: TargetDefense) => void;
  onSaveCustomTarget: (preset: TargetPreset) => void;
  onSelectSavedTarget: (id: string) => void;
  onDeleteCustomTarget: (id: string) => void;
}

const SAMPLE_EN_SCAN = `Multispectrum Shield Hardener II
Multispectrum Shield Hardener II
Large Shield Extender II
Large Shield Extender II
Damage Control II
Reinforced Bulkheads II
500MN Microwarpdrive II`;

const SAMPLE_ZH_SCAN = `多谱式护盾增强器 II
多谱式护盾增强器 II
大型护盾扩展装置 II
大型护盾扩展装置 II
损伤控制 II
强化舱隔壁 II
500MN微型跃迁推进器 II`;

const WEAKNESS_PROFILES = [
  {
    id: "void",
    label: { en: "Void (50% Kin / 50% Thm — Catalyst / Talos)", zh: "涅槃（50% 动 / 50% 热 — 促进级 / 塔洛斯级）" },
    profile: { em: 0, thermal: 0.5, kinetic: 0.5, explosive: 0 },
  },
  {
    id: "explosive",
    label: { en: "Explosive (100% Exp — Hound)", zh: "爆炸（100% 爆 — 猎犬级）" },
    profile: { em: 0, thermal: 0, kinetic: 0, explosive: 1 },
  },
  {
    id: "conflag",
    label: { en: "Conflagration (50% EM / 50% Thm — Coercer / Oracle)", zh: "爆燃（50% 电 / 50% 热 — 强制者级 / 预言级）" },
    profile: { em: 0.5, thermal: 0.5, kinetic: 0, explosive: 0 },
  },
  {
    id: "em",
    label: { en: "EM (100% EM — Purifier)", zh: "电磁（100% 电 — 净化级）" },
    profile: { em: 1, thermal: 0, kinetic: 0, explosive: 0 },
  },
];

export function TargetFitTab({
  mode,
  onModeChange,
  activeTarget,
  customTargets,
  onUseFit,
  onEditDefense,
  onSaveCustomTarget,
  onSelectSavedTarget,
  onDeleteCustomTarget,
}: Props) {
  const { locale, t, formatEntityName } = useAppState();
  const ti = t.calc.targetInspector;
  const activeDefense = activeTarget.defense;
  const activeTargetLabel = activeTarget.label[locale];

  const [selectedHullId, setSelectedHullId] = useState<string>("orca");
  const [subsystemTypeId, setSubsystemTypeId] = useState<number | undefined>(undefined);
  const [targetSkillLevel, setTargetSkillLevel] = useState<4 | 5>(5);
  // Catalog presets assume every module active with hardeners overheated.
  const [activeHardeners, setActiveHardeners] = useState<"on" | "overheated" | "off">("overheated");
  const [assumedRigPresetId, setAssumedRigPresetId] = useState<AssumedRigPresetId>("none");
  const [implantChoice, setImplantChoice] = useState<string>("auto");
  const [pasteText, setPasteText] = useState<string>(SAMPLE_EN_SCAN);
  const [customName, setCustomName] = useState<string>("");
  const [savedFlash, setSavedFlash] = useState<boolean>(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  const deleteTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(flashTimer.current);
      window.clearTimeout(deleteTimer.current);
    },
    [],
  );

  const selectedHull = useMemo(
    () => targetHullArchetypes.find((h) => h.id === selectedHullId) ?? targetHullArchetypes[0],
    [selectedHullId],
  );

  // "Auto" follows the catalog rule, which depends on the layer the pasted fit repairs.
  const unimplantedRepairLayer = useMemo(
    () =>
      computeRepairProfile(pasteText, selectedHull, sdeRepairModules, {
        targetSkillLevel,
        activeHardeners,
        subsystemTypeId,
      })?.layer,
    [pasteText, selectedHull, targetSkillLevel, activeHardeners, subsystemTypeId],
  );
  const autoImplantSetId = defaultImplantSetId(selectedHull.category, unimplantedRepairLayer, selectedHull);
  const implantSetId =
    implantChoice === "auto" ? autoImplantSetId : implantChoice === "none" ? undefined : implantChoice;
  const implants = useMemo(
    () => (implantSetId ? implantEffectsById(implantSetId) : undefined),
    [implantSetId],
  );

  const fitResult = useMemo(
    () =>
      calculateFittedTarget(pasteText, selectedHull, sdeTankModules, {
        hullArchetypeId: selectedHull.id,
        subsystemTypeId,
        targetSkillLevel,
        activeHardeners,
        assumedRigPresetId,
        implants,
      }),
    [pasteText, selectedHull, subsystemTypeId, targetSkillLevel, activeHardeners, assumedRigPresetId, implants],
  );

  const pastedRepair = useMemo(
    () =>
      computeRepairProfile(pasteText, selectedHull, sdeRepairModules, {
        targetSkillLevel,
        activeHardeners,
        subsystemTypeId,
        implants,
      }),
    [pasteText, selectedHull, targetSkillLevel, activeHardeners, subsystemTypeId, implants],
  );

  const previewDefense = mode === "paste" ? fitResult.defense : activeDefense;

  const weaknessRows = useMemo(() => {
    const rows = WEAKNESS_PROFILES.map((item) => ({
      ...item,
      ehp: computeTargetEhp(previewDefense, item.profile),
    }));
    const minEhp = Math.min(...rows.map((r) => r.ehp.totalEhp));
    const maxEhp = Math.max(...rows.map((r) => r.ehp.totalEhp));
    return { rows, minEhp, maxEhp };
  }, [previewDefense]);

  const pastedFitLabel = (): LocalizedText => {
    const name = customName.trim();
    if (name) return { en: name, zh: name };
    const state = activeHardeners.toUpperCase();
    return { en: `${selectedHull.names.en} (${state})`, zh: `${selectedHull.names.zh}（${state}）` };
  };

  const pastedFitAssumptions = () =>
    `Parsed from pasted equipment on ${selectedHull.names.en} (skills L${targetSkillLevel}, hardeners ${activeHardeners}, rigs ${assumedRigPresetId}, implants ${implantSetId ?? "none"}).`;

  const handleApplyFit = () => {
    onUseFit({
      label: pastedFitLabel(),
      defense: fitResult.defense,
      shipTypeId: selectedHull.shipTypeId,
      category: selectedHull.category,
      activeRep: pastedRepair,
      assumptions: pastedFitAssumptions(),
    });
  };

  const handleSaveCustom = () => {
    const name = customName.trim();
    const label: LocalizedText =
      mode === "paste"
        ? pastedFitLabel()
        : name
          ? { en: name, zh: name }
          : activeTarget.label;
    const savedRepair = mode === "paste" ? pastedRepair : activeTarget.activeRep;
    const newPreset: TargetPreset = {
      id: `custom-${Date.now()}`,
      shipTypeId: mode === "paste" ? selectedHull.shipTypeId : activeTarget.shipTypeId,
      category: mode === "paste" ? selectedHull.category : activeTarget.category,
      label,
      tankStyle: savedRepair ? savedRepair.layer : "mixed",
      defense: previewDefense,
      ...(savedRepair ? { activeRep: savedRepair } : {}),
      provenance: {
        source: "custom",
        verifiedAt: new Date().toISOString().slice(0, 10),
        assumptions:
          mode === "paste" ? pastedFitAssumptions() : "Manually edited target defense profile.",
      },
    };
    onSaveCustomTarget(newPreset);
    setCustomName("");
    setSavedFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setSavedFlash(false), 1800);
  };

  const handleDeleteClick = (id: string) => {
    if (pendingDeleteId === id) {
      setPendingDeleteId(null);
      onDeleteCustomTarget(id);
      return;
    }
    setPendingDeleteId(id);
    window.clearTimeout(deleteTimer.current);
    deleteTimer.current = window.setTimeout(() => setPendingDeleteId(null), 3000);
  };

  const updateManualLayer = (
    layerKey: keyof TargetDefense,
    updater: (layer: DefenseLayer) => DefenseLayer,
  ) => {
    onEditDefense({
      ...activeDefense,
      [layerKey]: updater(activeDefense[layerKey]),
    });
  };

  const saveButton = (
    <button
      type="button"
      onClick={handleSaveCustom}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
        savedFlash
          ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-200"
          : "border-cyan-500/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
      }`}
    >
      {savedFlash ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
      {savedFlash ? ti.savedFlash : ti.saveCustomTarget}
    </button>
  );

  return (
    <div className="space-y-6">
      {/* Mode switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented<TargetFitMode>
          value={mode}
          onChange={onModeChange}
          options={[
            {
              value: "paste",
              label: (
                <>
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  {ti.modePaste}
                </>
              ),
            },
            {
              value: "manual",
              label: (
                <>
                  <Sliders className="h-3.5 w-3.5" />
                  {ti.modeManual}
                </>
              ),
            },
          ]}
        />

        <div className="text-xs text-slate-400">
          {ti.activeTargetBadge}: <span className="text-cyan-300 font-medium">{activeTargetLabel}</span>
        </div>
      </div>

      {mode === "paste" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Hull & Scanner Paste Inputs */}
          <div className="lg:col-span-7 space-y-4 rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {ti.hullSelect}
                </label>
                <select
                  value={selectedHullId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedHullId(nextId);
                    const nextHull = targetHullArchetypes.find((h) => h.id === nextId);
                    setSubsystemTypeId(nextHull?.subsystems?.[0]?.typeId);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  {targetHullArchetypes.map((hull) => (
                    <option key={hull.id} value={hull.id}>
                      {formatEntityName(hull.names)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedHull.subsystems && selectedHull.subsystems.length > 0 ? (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {ti.subsystemSelect}
                  </label>
                  <select
                    value={subsystemTypeId ?? selectedHull.subsystems[0].typeId}
                    onChange={(e) => setSubsystemTypeId(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  >
                    {selectedHull.subsystems.map((sub) => (
                      <option key={sub.typeId} value={sub.typeId}>
                        {formatEntityName(sub.names)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    {ti.targetSkillLabel}
                  </label>
                  <select
                    value={targetSkillLevel}
                    onChange={(e) => setTargetSkillLevel(Number(e.target.value) as 4 | 5)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                  >
                    <option value={5}>{ti.skillLvl5}</option>
                    <option value={4}>{ti.skillLvl4}</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {ti.activeHardeners}
                </label>
                <select
                  value={activeHardeners}
                  onChange={(e) =>
                    setActiveHardeners(e.target.value as "on" | "overheated" | "off")
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="on">{ti.hardenerOn}</option>
                  <option value="overheated">{ti.hardenerHeated}</option>
                  <option value="off">{ti.hardenerOff}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {ti.assumedRigs}
                </label>
                <select
                  value={assumedRigPresetId}
                  onChange={(e) => setAssumedRigPresetId(e.target.value as AssumedRigPresetId)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="none">{ti.rigNone}</option>
                  <option value="3x-cdfe-t2">{ti.rigCdfe}</option>
                  <option value="3x-trimark-t2">{ti.rigTrimark}</option>
                  <option value="3x-bulkhead-t2">{ti.rigBulkhead}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {ti.implants}
                </label>
                <select
                  value={implantChoice}
                  onChange={(e) => setImplantChoice(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="auto">
                    {ti.implantAuto}: {autoImplantSetId ? formatEntityName(implantSetById.get(autoImplantSetId)!.names) : ti.implantNone}
                  </option>
                  <option value="none">{ti.implantNone}</option>
                  {implantSets.map((set) => (
                    <option key={set.id} value={set.id}>
                      {formatEntityName(set.names)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-medium text-slate-300">{ti.pasteLabel}</label>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPasteText(SAMPLE_EN_SCAN)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200"
                  >
                    {ti.loadSampleEn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasteText(SAMPLE_ZH_SCAN)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200"
                  >
                    {ti.loadSampleZh}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPasteText("")}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-400 hover:text-rose-300"
                  >
                    {ti.clearPaste}
                  </button>
                </div>
              </div>
              <textarea
                rows={8}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={ti.pastePlaceholder}
                className="w-full rounded-lg border border-slate-700 bg-[#090d14] p-3 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {fitResult.warnings.length > 0 && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                <div className="space-y-1">
                  {fitResult.warnings.map((w, i) => (
                    <div key={i}>{w[locale]}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={ti.customNamePlaceholder}
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyFit}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
              >
                {ti.applyToCalc}
              </button>
              {saveButton}
            </div>
          </div>

          {/* Right: Parsed Breakdown & Fitted Stats */}
          <div className="lg:col-span-5 space-y-4 rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <ShipIcon
                shipTypeId={resolveTargetIconTypeId(
                  selectedHull.shipTypeId,
                  selectedHull.category,
                )}
                alt={formatEntityName(selectedHull.names)}
                initialsFrom={selectedHull.names.en}
                badge={getTargetBadge(selectedHull.category)}
                size="md"
              />
              <h3 className="text-sm font-semibold text-slate-100">
                {formatEntityName(selectedHull.names)}
              </h3>
            </div>

            <DefenseSummaryTable defense={fitResult.defense} />

            {pastedRepair && (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-emerald-200">
                    {t.calc.repair.pastedRepairBadge}
                  </span>
                  <span className="num-mono font-semibold text-emerald-300">
                    {repairRate(pastedRepair).toFixed(1)} {t.calc.repair.hpPerSec}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 num-mono">
                  {pastedRepair.layer === "shield"
                    ? t.calc.repair.shieldRep
                    : t.calc.repair.armorRep}
                  {" • "}
                  {formatNumber(Math.round(pastedRepair.hpPerCycle))} HP /{" "}
                  {pastedRepair.cycleTimeSec.toFixed(2)}s
                </div>
              </div>
            )}

            <div className="space-y-3 text-xs pt-2 border-t border-slate-800">
              <div>
                <div className="font-medium text-emerald-300 mb-1">
                  {ti.appliedModules} ({fitResult.appliedModules.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fitResult.appliedModules.map((entry) => (
                    <span
                      key={entry.module.typeId}
                      className="rounded border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-emerald-200"
                    >
                      {entry.quantity > 1 ? `${entry.quantity}× ` : ""}
                      {formatEntityName(entry.module.names)}
                    </span>
                  ))}
                </div>
              </div>

              {fitResult.ignoredNonTankLines.length > 0 && (
                <div>
                  <div className="font-medium text-slate-400 mb-1">
                    {ti.ignoredModules} ({fitResult.ignoredNonTankLines.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fitResult.ignoredNonTankLines.map((line, i) => (
                      <span
                        key={i}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-400"
                      >
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {fitResult.unrecognizedLines.length > 0 && (
                <div>
                  <div className="font-medium text-rose-300 mb-1">
                    {ti.unrecognizedLines} ({fitResult.unrecognizedLines.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fitResult.unrecognizedLines.map((line, i) => (
                      <span
                        key={i}
                        className="rounded border border-rose-500/40 bg-rose-950/40 px-2 py-0.5 text-rose-200"
                      >
                        {line}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Manual 3-layer HP & 12-Resist Editor */
        <div className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-2 text-xs text-slate-400">
            <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
            <span>{ti.manualHint}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                ["shield", ti.shield, "text-sky-300"],
                ["armor", ti.armor, "text-amber-300"],
                ["hull", ti.hull, "text-slate-200"],
              ] as const
            ).map(([key, label, accent]) => {
              const layer = activeDefense[key];
              return (
                <div
                  key={key}
                  className="rounded-lg border border-slate-800 bg-[#090d14] p-3.5 space-y-3"
                >
                  <div className={`text-sm font-semibold ${accent}`}>{label}</div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">{ti.rawHp}</label>
                    <NumberInput
                      id={`manual-${key}-hp`}
                      aria-label={`${label} ${ti.rawHp}`}
                      min={0}
                      step={500}
                      value={Math.round(layer.hp)}
                      onCommit={(hp) => updateManualLayer(key, (prev) => ({ ...prev, hp }))}
                      className="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm num-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(["em", "thermal", "kinetic", "explosive"] as const).map((dmg) => (
                      <div key={dmg}>
                        <label
                          htmlFor={`manual-${key}-${dmg}`}
                          className="block text-[11px] uppercase text-slate-400 mb-0.5"
                        >
                          {t.calc.damageShort[dmg]} %
                        </label>
                        <NumberInput
                          id={`manual-${key}-${dmg}`}
                          min={0}
                          max={99.9}
                          step={0.5}
                          value={Number((layer.resists[dmg] * 100).toFixed(1))}
                          onCommit={(pct) =>
                            updateManualLayer(key, (prev) => ({
                              ...prev,
                              resists: { ...prev.resists, [dmg]: pct / 100 },
                            }))
                          }
                          className="w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs num-mono text-slate-100 focus:border-cyan-500 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder={ti.customNamePlaceholder}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
            />
            {saveButton}
          </div>
        </div>
      )}

      {/* Damage-Type Weakness Comparison */}
      <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-100 mb-3">{ti.weaknessHeading}</h3>
        <div className="space-y-3">
          {weaknessRows.rows.map((row) => {
            const widthPct =
              weaknessRows.maxEhp > 0 ? (row.ehp.totalEhp / weaknessRows.maxEhp) * 100 : 0;
            const isWeakest = Math.abs(row.ehp.totalEhp - weaknessRows.minEhp) < 1;
            return (
              <div key={row.id} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className={isWeakest ? "text-emerald-300 font-semibold" : "text-slate-300"}>
                    {row.label[locale]}
                  </span>
                  <span className="num-mono text-slate-200 font-semibold">
                    {formatEhp(row.ehp.totalEhp)} EHP{" "}
                    <span className="text-slate-500 font-normal">
                      ({t.calc.layerShort.shield} {formatEhp(row.ehp.shield.ehp)} / {t.calc.layerShort.armor}{" "}
                      {formatEhp(row.ehp.armor.ehp)} / {t.calc.layerShort.hull}{" "}
                      {formatEhp(row.ehp.hull.ehp)})
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isWeakest ? "bg-emerald-400" : "bg-cyan-500/70"
                    }`}
                    style={{ width: `${widthPct.toFixed(1)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Saved Custom Targets */}
      {customTargets.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-100 mb-3">{ti.savedTargets}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {customTargets.map((ct) => {
              const ehpVoid = computeTargetEhp(ct.defense, {
                em: 0,
                thermal: 0.5,
                kinetic: 0.5,
                explosive: 0,
              });
              const isActive = ct.id === activeTarget.id && activeTarget.id !== LIVE_TARGET_ID;
              const confirmingDelete = pendingDeleteId === ct.id;
              return (
                <div
                  key={ct.id}
                  className={`rounded-lg border p-3 flex items-center justify-between gap-2 ${
                    isActive ? "border-cyan-500/50 bg-cyan-500/10" : "border-slate-800 bg-[#090d14]"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectSavedTarget(ct.id)}
                    className="text-left min-w-0 flex-1 hover:text-cyan-300"
                  >
                    <div className="text-sm font-medium text-slate-100 truncate">
                      {ct.label[locale]}
                    </div>
                    <div className="text-xs text-slate-400 num-mono">
                      {formatEhp(ehpVoid.totalEhp)} EHP ({ti.voidLabel})
                      {ct.activeRep && (
                        <span className="ml-1.5 text-emerald-300">
                          • {repairRate(ct.activeRep).toFixed(0)} {t.calc.repair.hpPerSec}
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(ct.id)}
                    className={`inline-flex items-center gap-1 rounded p-1.5 text-xs transition-colors ${
                      confirmingDelete
                        ? "bg-rose-950/70 text-rose-200 border border-rose-500/50 px-2"
                        : "text-slate-500 hover:bg-rose-950/60 hover:text-rose-300"
                    }`}
                    title={ti.deleteTarget}
                    aria-label={`${ti.deleteTarget}: ${ct.label[locale]}`}
                  >
                    <Trash2 className="h-4 w-4" />
                    {confirmingDelete && <span>{ti.confirmDelete}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function DefenseSummaryTable({ defense }: { defense: TargetDefense }) {
  const { t } = useAppState();
  const ti = t.calc.targetInspector;
  const rows: Array<{ key: keyof TargetDefense; label: string; color: string }> = [
    { key: "shield", label: ti.shield, color: "text-sky-300" },
    { key: "armor", label: ti.armor, color: "text-amber-300" },
    { key: "hull", label: ti.hull, color: "text-slate-200" },
  ];

  return (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr className="border-b border-slate-800 text-slate-400">
          <th className="py-1.5 text-left">{t.calc.audit.colLayer}</th>
          <th className="py-1.5 text-right">HP</th>
          <th className="py-1.5 text-right text-sky-400">{t.calc.damageShort.em}</th>
          <th className="py-1.5 text-right text-rose-400">{t.calc.damageShort.thermal}</th>
          <th className="py-1.5 text-right text-slate-300">{t.calc.damageShort.kinetic}</th>
          <th className="py-1.5 text-right text-amber-400">{t.calc.damageShort.explosive}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-800/70 num-mono">
        {rows.map((r) => {
          const layer = defense[r.key];
          return (
            <tr key={r.key}>
              <td className={`py-2 font-medium font-sans ${r.color}`}>{r.label}</td>
              <td className="py-2 text-right text-slate-100">{formatNumber(Math.round(layer.hp))}</td>
              <td className="py-2 text-right text-slate-300">{formatPercent(layer.resists.em)}</td>
              <td className="py-2 text-right text-slate-300">{formatPercent(layer.resists.thermal)}</td>
              <td className="py-2 text-right text-slate-300">{formatPercent(layer.resists.kinetic)}</td>
              <td className="py-2 text-right text-slate-300">{formatPercent(layer.resists.explosive)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
