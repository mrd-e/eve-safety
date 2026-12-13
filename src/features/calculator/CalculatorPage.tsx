import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Flame,
  Grid3X3,
  Info,
  Layers,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import { HIGH_SEC_RATINGS } from "../../engine";
import type {
  DamageModel,
  HighSecRating,
  TargetDefense,
  TargetPreset,
  TargetTankTier,
} from "../../engine/types";
import { attackerPresets, shipByTypeId, targetPresets } from "../../data";
import { useAppState } from "../../i18n/context";
import {
  getTargetBadge,
  resolveTargetIconTypeId,
  ShipIcon,
} from "../../components/ShipIcon";
import { SecurityMatrixTab } from "./SecurityMatrixTab";
import { TargetFitTab } from "./TargetFitTab";
import { MixedFleetTab } from "./MixedFleetTab";
import { GankFitsTab } from "./GankFitsTab";
import { TargetDefenseAuditCard } from "./TargetDefenseAuditCard";

type CalcTab = "matrix" | "target-fit" | "mixed" | "gank-fits";
type TargetGroupMode = "freighters" | "other";

const FREIGHTER_HULLS: Array<{
  typeId: number;
  group: "jf" | "freighter" | "bowhead";
}> = [
  { typeId: 28850, group: "jf" }, // Ark
  { typeId: 28844, group: "jf" }, // Rhea
  { typeId: 28848, group: "jf" }, // Anshar
  { typeId: 28846, group: "jf" }, // Nomad
  { typeId: 20185, group: "freighter" }, // Charon
  { typeId: 20187, group: "freighter" }, // Obelisk
  { typeId: 20183, group: "freighter" }, // Providence
  { typeId: 20189, group: "freighter" }, // Fenrir
  { typeId: 34328, group: "bowhead" }, // Bowhead
];

const FREIGHTER_TYPE_ID_SET = new Set(FREIGHTER_HULLS.map((h) => h.typeId));

function isFreighterPreset(preset: TargetPreset): boolean {
  return Boolean(
    preset.provenance.source !== "custom" &&
      preset.shipTypeId &&
      FREIGHTER_TYPE_ID_SET.has(preset.shipTypeId) &&
      preset.tankTier,
  );
}

export function CalculatorPage() {
  const { state, locale, t, updateState } = useAppState();
  const [searchParams] = useSearchParams();

  const allTargets = useMemo<TargetPreset[]>(
    () => [...state.customTargets, ...targetPresets],
    [state.customTargets],
  );

  const [activeTab, setActiveTab] = useState<CalcTab>("matrix");
  const [targetGroupMode, setTargetGroupMode] = useState<TargetGroupMode>("freighters");
  const [selectedFreighterTypeId, setSelectedFreighterTypeId] = useState<number>(28850);
  const [selectedFreighterTier, setSelectedFreighterTier] = useState<TargetTankTier>("max");
  const [selectedTargetId, setSelectedTargetId] = useState<string>("ark-coated-standard");
  const [activeDefense, setActiveDefense] = useState<TargetDefense>(
    () => targetPresets[0].defense,
  );
  const [activeTargetLabel, setActiveTargetLabel] = useState<string>(
    () => targetPresets[0].label[locale],
  );

  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [deepLinkSec, setDeepLinkSec] = useState<HighSecRating>("0.5");

  const concordState = state.preferences.defaultConcordState;
  const onStargate = state.preferences.defaultOnStargate;
  const safetyMarginSec = state.preferences.defaultSafetyMarginSec;
  const attritionPercent = state.preferences.defaultAttritionPercent;

  useEffect(() => {
    const qTarget = searchParams.get("target");
    const qSec = searchParams.get("sec") as HighSecRating | null;
    const qState = searchParams.get("state");

    if (qTarget) {
      const match = allTargets.find((item) => item.id === qTarget);
      if (match) {
        setSelectedTargetId(match.id);
        setActiveDefense(match.defense);
        setActiveTargetLabel(match.label[locale]);
        if (isFreighterPreset(match) && match.shipTypeId && match.tankTier) {
          setTargetGroupMode("freighters");
          setSelectedFreighterTypeId(match.shipTypeId);
          setSelectedFreighterTier(match.tankTier);
        } else {
          setTargetGroupMode("other");
        }
      }
    }
    if (qSec && HIGH_SEC_RATINGS.includes(qSec)) {
      setDeepLinkSec(qSec);
    }
    if (qState === "pulled" || qState === "unpulled") {
      updateState((prev) =>
        prev.preferences.defaultConcordState === qState
          ? prev
          : { ...prev, preferences: { ...prev.preferences, defaultConcordState: qState } },
      );
    }
  }, [searchParams, allTargets, locale, updateState]);

  useEffect(() => {
    const preset = allTargets.find((item) => item.id === selectedTargetId);
    if (preset) {
      setActiveTargetLabel(preset.label[locale]);
    }
  }, [locale, selectedTargetId, allTargets]);

  const effectiveAttackers = useMemo(
    () =>
      attackerPresets.map((preset) => {
        const override = state.attackerOverrides[preset.id];
        if (!override) return preset;
        const volley = override.volley ?? preset.volley;
        const cycleTimeSec = override.cycleTimeSec ?? preset.cycleTimeSec;
        const dps =
          override.dps ??
          (override.volley !== undefined || override.cycleTimeSec !== undefined
            ? Math.round((volley / cycleTimeSec) * 10) / 10
            : preset.dps);
        return {
          ...preset,
          ...override,
          volley,
          cycleTimeSec,
          dps,
        };
      }),
    [state.attackerOverrides],
  );

  const hiddenAttackerSet = useMemo(
    () => new Set(state.hiddenAttackerIds),
    [state.hiddenAttackerIds],
  );

  const visibleAttackers = useMemo(
    () => effectiveAttackers.filter((a) => !hiddenAttackerSet.has(a.id)),
    [effectiveAttackers, hiddenAttackerSet],
  );

  const editedAttackerIds = useMemo(
    () =>
      new Set(
        Object.entries(state.attackerOverrides)
          .filter(([, patch]) => patch && Object.keys(patch).length > 0)
          .map(([id]) => id),
      ),
    [state.attackerOverrides],
  );

  const handleSelectTargetPreset = (id: string) => {
    setSelectedTargetId(id);
    const preset = allTargets.find((item) => item.id === id);
    if (preset) {
      setActiveDefense(preset.defense);
      setActiveTargetLabel(preset.label[locale]);
      if (isFreighterPreset(preset) && preset.shipTypeId && preset.tankTier) {
        setTargetGroupMode("freighters");
        setSelectedFreighterTypeId(preset.shipTypeId);
        setSelectedFreighterTier(preset.tankTier);
      } else {
        setTargetGroupMode("other");
      }
    }
  };

  const handleSelectFreighter = (shipTypeId: number, tier: TargetTankTier) => {
    setTargetGroupMode("freighters");
    setSelectedFreighterTypeId(shipTypeId);
    setSelectedFreighterTier(tier);
    const match = targetPresets.find(
      (p) => p.shipTypeId === shipTypeId && p.tankTier === tier,
    );
    if (match) {
      setSelectedTargetId(match.id);
      setActiveDefense(match.defense);
      setActiveTargetLabel(match.label[locale]);
    }
  };

  const subcapAndCustomTargets = useMemo(
    () => allTargets.filter((p) => !isFreighterPreset(p)),
    [allTargets],
  );

  const baseOptions = useMemo(
    () => ({
      timingPresetId: "conservative" as const,
      concordState,
      safetyMarginSec,
      damageModel: state.preferences.defaultDamageModel,
      onStargate,
      attritionPercent,
      lootDropProbability: state.preferences.defaultLootDropProbability,
      supportCostIsk: 0,
    }),
    [
      concordState,
      state.preferences.defaultDamageModel,
      state.preferences.defaultLootDropProbability,
      onStargate,
      safetyMarginSec,
      attritionPercent,
    ],
  );

  const hasNonZeroMargins = safetyMarginSec > 0 || attritionPercent > 0;
  const activeTargetPreset = allTargets.find((item) => item.id === selectedTargetId);
  const activeTargetIconId = resolveTargetIconTypeId(
    activeTargetPreset?.shipTypeId,
    activeTargetPreset?.category ?? "jump-freighter",
  );
  const activeTargetBadge = getTargetBadge(
    activeTargetPreset?.category ?? "jump-freighter",
    activeTargetPreset?.tankTier,
  );

  const quickPickSubcapIds = [
    "orca-shield-tank",
    "orca-hull-brick",
    "paladin-mission-buffer",
    "golem-mission-buffer",
    "vargur-mission-buffer",
    "kronos-mission-buffer",
    "faction-bs-shield-mission",
    "nestor-armor-tank",
    "procurer-brick",
    "skiff-brick",
    "bustard-shield-dst",
  ];
  const quickPickSubcaps = quickPickSubcapIds
    .map((id) => subcapAndCustomTargets.find((item) => item.id === id))
    .filter((item): item is TargetPreset => Boolean(item));

  return (
    <div className="space-y-5">
      {/* Header + Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">{t.calc.title}</h1>
          <p className="text-sm text-slate-400 mt-1">{t.calc.subtitle}</p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-800 bg-[#0f1623] p-1 text-xs self-start">
          <button
            type="button"
            onClick={() => setActiveTab("matrix")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 font-medium transition-colors ${
              activeTab === "matrix"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            {t.calc.tabMatrix}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("target-fit")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 font-medium transition-colors ${
              activeTab === "target-fit"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            {t.calc.tabTargetFit}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mixed")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 font-medium transition-colors ${
              activeTab === "mixed"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {t.calc.tabMixedFleet}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("gank-fits")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 font-medium transition-colors ${
              activeTab === "gank-fits"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            {t.calc.tabGankFits}
            {(editedAttackerIds.size > 0 || hiddenAttackerSet.size > 0) && (
              <span className="rounded bg-cyan-500/25 px-1 text-[10px] num-mono text-cyan-200">
                {visibleAttackers.length}/{effectiveAttackers.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Streamlined Target & Model Bar */}
      <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 space-y-3.5">
        {/* Target Group Switcher: Freighters/JF/Bowhead vs Other Ships */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <div className="inline-flex rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => handleSelectFreighter(selectedFreighterTypeId, selectedFreighterTier)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                targetGroupMode === "freighters"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.calc.targetGroupFreighters}
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetGroupMode("other");
                if (isFreighterPreset(activeTargetPreset ?? targetPresets[0]) && subcapAndCustomTargets[0]) {
                  handleSelectTargetPreset(subcapAndCustomTargets[0].id);
                }
              }}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                targetGroupMode === "other"
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.calc.targetGroupOther}
            </button>
          </div>

          <div className="text-xs text-slate-400 truncate">
            {t.calc.targetInspector.activeTargetBadge}:{" "}
            <span className="font-semibold text-cyan-200">{activeTargetLabel}</span>
          </div>
        </div>

        {/* Dedicated Freighter / JF / Bowhead Selector OR Subcap Strip */}
        {targetGroupMode === "freighters" ? (
          <div className="flex flex-col md:flex-row md:items-end gap-3">
            <div className="flex items-end gap-2.5 flex-1 min-w-[260px]">
              <ShipIcon
                shipTypeId={activeTargetIconId}
                alt={activeTargetLabel}
                badge={activeTargetBadge}
                size="md"
              />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {t.calc.freighterHullLabel}
                </label>
                <select
                  value={selectedFreighterTypeId}
                  onChange={(e) =>
                    handleSelectFreighter(Number(e.target.value), selectedFreighterTier)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  <optgroup label={t.calc.optGroupJf}>
                    {FREIGHTER_HULLS.filter((h) => h.group === "jf").map((h) => {
                      const ship = shipByTypeId.get(h.typeId);
                      const name = ship
                        ? state.showDualNames
                          ? `${ship.names[locale]} (${ship.names[locale === "zh" ? "en" : "zh"]})`
                          : ship.names[locale]
                        : String(h.typeId);
                      return (
                        <option key={h.typeId} value={h.typeId}>
                          {name}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label={t.calc.optGroupFreighter}>
                    {FREIGHTER_HULLS.filter((h) => h.group === "freighter").map((h) => {
                      const ship = shipByTypeId.get(h.typeId);
                      const name = ship
                        ? state.showDualNames
                          ? `${ship.names[locale]} (${ship.names[locale === "zh" ? "en" : "zh"]})`
                          : ship.names[locale]
                        : String(h.typeId);
                      return (
                        <option key={h.typeId} value={h.typeId}>
                          {name}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label={t.calc.optGroupBowhead}>
                    {FREIGHTER_HULLS.filter((h) => h.group === "bowhead").map((h) => {
                      const ship = shipByTypeId.get(h.typeId);
                      const name = ship
                        ? state.showDualNames
                          ? `${ship.names[locale]} (${ship.names[locale === "zh" ? "en" : "zh"]})`
                          : ship.names[locale]
                        : String(h.typeId);
                      return (
                        <option key={h.typeId} value={h.typeId}>
                          {name}
                        </option>
                      );
                    })}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* 1-Click Max / Mid / Low Tank Tier Switcher */}
            <div>
              <div className="text-xs font-medium text-slate-400 mb-1">
                {t.calc.freighterTierLabel}
              </div>
              <div className="inline-flex rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs">
                {(
                  [
                    ["max", t.calc.tierMax, "bg-rose-500/25 text-rose-200 border border-rose-500/40"],
                    ["mid", t.calc.tierMid, "bg-sky-500/25 text-sky-200 border border-sky-500/40"],
                    [
                      "low",
                      t.calc.tierLow,
                      "bg-emerald-500/25 text-emerald-200 border border-emerald-500/40",
                    ],
                  ] as const
                ).map(([tier, label, activeClass]) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleSelectFreighter(selectedFreighterTypeId, tier)}
                    className={`rounded-md px-3 py-1.5 font-semibold transition-colors ${
                      selectedFreighterTier === tier
                        ? activeClass
                        : "text-slate-400 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Subcap Quick-Pick Icon Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {quickPickSubcaps.map((preset) => {
                const isSelected = preset.id === selectedTargetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectTargetPreset(preset.id)}
                    className={`group flex items-center gap-2 shrink-0 rounded-lg border px-2 py-1.5 text-left transition-all ${
                      isSelected
                        ? "border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50"
                        : "border-slate-800 bg-[#090d14] hover:border-slate-600"
                    }`}
                    title={preset.label[locale]}
                  >
                    <ShipIcon
                      shipTypeId={resolveTargetIconTypeId(preset.shipTypeId, preset.category)}
                      alt={preset.label[locale]}
                      badge={getTargetBadge(preset.category, preset.tankTier)}
                      size="sm"
                    />
                    <span className="max-w-[115px] truncate text-xs font-medium text-slate-200 group-hover:text-white">
                      {preset.label[locale].split("—")[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-end gap-2.5 max-w-xl">
              <ShipIcon
                shipTypeId={activeTargetIconId}
                alt={activeTargetLabel}
                badge={activeTargetBadge}
                size="md"
              />
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  {t.calc.targetSelect}
                </label>
                <select
                  value={selectedTargetId}
                  onChange={(e) => handleSelectTargetPreset(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-100 focus:border-cyan-500 focus:outline-none"
                >
                  {selectedTargetId === "__custom_live__" && (
                    <option value="__custom_live__">★ {activeTargetLabel}</option>
                  )}
                  {subcapAndCustomTargets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.provenance.source === "custom" ? "★ " : ""}
                      {preset.label[locale]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Compact Global Scenario Toggles Row */}
        <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-800/70">

          {/* CONCORD Pulled / Unpulled Toggle */}
          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.concordState}</div>
            <div className="inline-flex rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs">
              {(
                [
                  ["pulled", t.calc.pulled],
                  ["unpulled", t.calc.unpulled],
                ] as const
              ).map(([st, label]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      preferences: { ...prev.preferences, defaultConcordState: st },
                    }))
                  }
                  className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                    concordState === st
                      ? "bg-cyan-500/20 text-cyan-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Stargate Sentry Gun Toggle */}
          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.stargateLabel}</div>
            <div className="inline-flex rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, defaultOnStargate: false },
                  }))
                }
                className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  !onStargate
                    ? "bg-cyan-500/20 text-cyan-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t.calc.stargateOff}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, defaultOnStargate: true },
                  }))
                }
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  onStargate
                    ? "bg-orange-500/25 text-orange-200 border border-orange-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {t.calc.stargateOn}
              </button>
            </div>
          </div>

          {/* Damage Model Pill Toggle */}
          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.damageModel}</div>
            <div className="inline-flex rounded-lg border border-slate-700 bg-[#090d14] p-0.5 text-xs">
              {(
                [
                  ["discrete-volley", t.calc.modelDiscrete],
                  ["continuous-dps", t.calc.modelContinuous],
                ] as const
              ).map(([model, label]) => {
                const active = state.preferences.defaultDamageModel === model;
                return (
                  <button
                    key={model}
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          defaultDamageModel: model as DamageModel,
                        },
                      }))
                    }
                    className={`rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                      active
                        ? "bg-cyan-500/20 text-cyan-200"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collapsible Margins Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              hasNonZeroMargins || showAdvanced
                ? "border-amber-500/40 bg-amber-950/30 text-amber-200"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.calc.advancedMargins}</span>
            {hasNonZeroMargins && (
              <span className="num-mono text-[10px] text-amber-300">
                ({safetyMarginSec > 0 ? `-${safetyMarginSec}s` : ""}
                {safetyMarginSec > 0 && attritionPercent > 0 ? " " : ""}
                {attritionPercent > 0 ? `-${attritionPercent}%` : ""})
              </span>
            )}
            {showAdvanced ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Collapsible Safety Buffer & Attrition Sliders */}
        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800/80">
            <div>
              <label className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{t.calc.safetyMargin}</span>
                <span className="num-mono text-slate-200">{safetyMarginSec}s</span>
              </label>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={safetyMarginSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, defaultSafetyMarginSec: val },
                  }));
                }}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{t.calc.attrition}</span>
                <span className="num-mono text-slate-200">{attritionPercent}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={40}
                step={5}
                value={attritionPercent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateState((prev) => ({
                    ...prev,
                    preferences: { ...prev.preferences, defaultAttritionPercent: val },
                  }));
                }}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-lg border border-slate-800/80 bg-[#090d14] px-3 py-2 text-xs text-slate-400">
          <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
          <span>{onStargate ? t.calc.stargateHint : t.calc.skillBaselineBanner}</span>
        </div>
      </section>

      {/* Active Tab Content */}
      {activeTab === "matrix" && (
        <SecurityMatrixTab
          targetDefense={activeDefense}
          attackers={visibleAttackers}
          totalAttackerCount={effectiveAttackers.length}
          editedAttackerIds={editedAttackerIds}
          baseOptions={baseOptions}
          initialSec={deepLinkSec}
          onOpenCustomizeFits={() => setActiveTab("gank-fits")}
        />
      )}

      {activeTab === "target-fit" && (
        <TargetFitTab
          activeDefense={activeDefense}
          activeTargetLabel={activeTargetLabel}
          customTargets={state.customTargets}
          onApplyDefense={(defense, label) => {
            setTargetGroupMode("other");
            setActiveDefense(defense);
            setActiveTargetLabel(label);
            setSelectedTargetId("__custom_live__");
            setActiveTab("matrix");
          }}
          onSaveCustomTarget={(preset) => {
            updateState((prev) => ({
              ...prev,
              customTargets: [preset, ...prev.customTargets],
            }));
            setTargetGroupMode("other");
            setSelectedTargetId(preset.id);
          }}
          onDeleteCustomTarget={(id) => {
            updateState((prev) => ({
              ...prev,
              customTargets: prev.customTargets.filter((item) => item.id !== id),
            }));
          }}
        />
      )}

      {activeTab === "mixed" && (
        <MixedFleetTab
          targetDefense={activeDefense}
          attackers={visibleAttackers.length > 0 ? visibleAttackers : effectiveAttackers}
          allAttackers={effectiveAttackers}
          baseOptions={baseOptions}
        />
      )}

      {activeTab === "gank-fits" && (
        <GankFitsTab
          effectiveAttackers={effectiveAttackers}
          hiddenIds={hiddenAttackerSet}
          overrides={state.attackerOverrides}
          onToggleVisibility={(id) =>
            updateState((prev) => {
              const exists = prev.hiddenAttackerIds.includes(id);
              return {
                ...prev,
                hiddenAttackerIds: exists
                  ? prev.hiddenAttackerIds.filter((item) => item !== id)
                  : [...prev.hiddenAttackerIds, id],
              };
            })
          }
          onShowAll={() =>
            updateState((prev) => ({
              ...prev,
              hiddenAttackerIds: [],
            }))
          }
          onUpdateFit={(id, patch) =>
            updateState((prev) => ({
              ...prev,
              attackerOverrides: {
                ...prev.attackerOverrides,
                [id]: {
                  ...prev.attackerOverrides[id],
                  ...patch,
                },
              },
            }))
          }
          onResetFit={(id) =>
            updateState((prev) => {
              const next = { ...prev.attackerOverrides };
              delete next[id];
              return { ...prev, attackerOverrides: next };
            })
          }
          onResetAllFits={() =>
            updateState((prev) => ({
              ...prev,
              attackerOverrides: {},
            }))
          }
        />
      )}

      {/* Always-visible Target Stats & EHP Audit Table at bottom of page */}
      <TargetDefenseAuditCard
        defense={activeDefense}
        targetLabel={activeTargetLabel}
        targetPreset={activeTargetPreset}
        onEditTarget={() => setActiveTab("target-fit")}
      />
    </div>
  );
}
