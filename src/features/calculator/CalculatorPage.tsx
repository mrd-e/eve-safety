import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Flame,
  Grid3X3,
  Info,
  Layers,
  Link2,
  ListFilter,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import type {
  DamageModel,
  LocalizedText,
  TargetDefense,
  TargetPreset,
} from "../../engine/types";
import { resolveResponseWindow } from "../../engine";
import {
  attackerPresets,
  concordTimingPresets,
  resolveTargetId,
  shipByTypeId,
  TARGET_GROUP_ORDER,
  targetPresets,
} from "../../data";
import { useAppState } from "../../i18n/context";
import { MESSAGES } from "../../i18n/messages";
import {
  getTargetBadge,
  resolveTargetIconTypeId,
  ShipIcon,
} from "../../components/ShipIcon";
import { Segmented } from "../../components/Segmented";
import {
  buildScenarioSearch,
  hasScenarioParams,
  parseScenarioParams,
  type ScenarioLink,
} from "../../storage/scenarioLink";
import { SecurityMatrixTab } from "./SecurityMatrixTab";
import { TargetFitTab } from "./TargetFitTab";
import { MixedFleetTab } from "./MixedFleetTab";
import { GankFitsTab } from "./GankFitsTab";
import { TargetDefenseAuditCard } from "./TargetDefenseAuditCard";
import { TargetSidebar } from "./TargetSidebar";
import {
  createFleetGroup,
  LIVE_TARGET_ID,
  type CalcTab,
  type LiveTarget,
  type MatrixSec,
  type MixedFleetGroup,
  type TargetFitMode,
} from "./types";

const DEFAULT_TARGET_ID = "ark-coated-standard";

function withSuffix(label: LocalizedText, suffix: LocalizedText): LocalizedText {
  const strip = (text: string, s: string) => (text.endsWith(s) ? text.slice(0, -s.length) : text);
  return {
    en: `${strip(label.en, suffix.en)}${suffix.en}`,
    zh: `${strip(label.zh, suffix.zh)}${suffix.zh}`,
  };
}

export function CalculatorPage() {
  const { state, locale, t, updateState } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefs = state.preferences;

  const allTargets = useMemo<TargetPreset[]>(
    () => [...state.customTargets, ...targetPresets],
    [state.customTargets],
  );

  // ── Scenario state (kept here so it survives tab switches) ──────────────────────────
  const [activeTab, setActiveTab] = useState<CalcTab>("matrix");
  const [targetFitMode, setTargetFitMode] = useState<TargetFitMode>("paste");
  const [selectedTargetId, setSelectedTargetId] = useState<string>(() => {
    const stored = state.selectedTargetId ? resolveTargetId(state.selectedTargetId) : undefined;
    if (stored && (state.customTargets.some((c) => c.id === stored) || targetPresets.some((p) => p.id === stored))) {
      return stored;
    }
    return DEFAULT_TARGET_ID;
  });
  const [liveTarget, setLiveTarget] = useState<LiveTarget | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  /** Last variant picked per hull, so clicking a hull row returns to it (e.g. Charon Low). */
  const [variantByHull, setVariantByHull] = useState<Readonly<Record<number, string>>>({});
  const [selectedSec, setSelectedSec] = useState<MatrixSec>("0.5");
  const [selectedAttackerId, setSelectedAttackerId] = useState<string>("talos-t2-pol");
  const [fleetGroups, setFleetGroups] = useState<MixedFleetGroup[]>(() => [
    createFleetGroup("talos-t2-pol", 6),
    createFleetGroup("hound-t2-pol", 4),
  ]);
  const [fillerId, setFillerId] = useState<string>("catalyst-t2");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [shareState, setShareState] = useState<{ status: "idle" | "copied" } | { status: "manual"; url: string }>({
    status: "idle",
  });
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  // ── Active target: one source of truth (preset / saved id, or the unsaved live target) ──
  const liveTargetPreset = useMemo<TargetPreset | null>(
    () =>
      liveTarget
        ? {
            id: LIVE_TARGET_ID,
            shipTypeId: liveTarget.shipTypeId,
            category: liveTarget.category,
            label: liveTarget.label,
            tankStyle: liveTarget.activeRep ? liveTarget.activeRep.layer : "mixed",
            defense: liveTarget.defense,
            ...(liveTarget.activeRep ? { activeRep: liveTarget.activeRep } : {}),
            provenance: {
              source: "custom",
              verifiedAt: "",
              assumptions: liveTarget.assumptions,
            },
          }
        : null,
    [liveTarget],
  );

  const activeTarget: TargetPreset =
    (selectedTargetId === LIVE_TARGET_ID
      ? liveTargetPreset
      : allTargets.find((item) => item.id === selectedTargetId)) ??
    targetPresets.find((p) => p.id === DEFAULT_TARGET_ID) ??
    targetPresets[0];
  const activeDefense = activeTarget.defense;
  const activeTargetLabel = activeTarget.label[locale];

  useEffect(() => {
    const { id, group, shipTypeId } = activeTarget;
    if (!group || !shipTypeId) return;
    setVariantByHull((prev) => (prev[shipTypeId] === id ? prev : { ...prev, [shipTypeId]: id }));
  }, [activeTarget]);

  const selectTarget = (id: string) => {
    if (id === LIVE_TARGET_ID) {
      if (liveTarget) setSelectedTargetId(LIVE_TARGET_ID);
      return;
    }
    const resolved = resolveTargetId(id);
    const preset = allTargets.find((item) => item.id === resolved);
    if (!preset) return;
    setSelectedTargetId(resolved);
    updateState((prev) =>
      prev.selectedTargetId === resolved ? prev : { ...prev, selectedTargetId: resolved },
    );
  };

  const applyLiveTarget = (target: LiveTarget) => {
    setLiveTarget(target);
    setSelectedTargetId(LIVE_TARGET_ID);
  };

  // ── Deep links: apply ?target=&sec=&state=… once, then strip them from the URL so later
  //    in-page changes (hull, variant, CONCORD toggle) are never overridden by stale params. ──
  useEffect(() => {
    if (!hasScenarioParams(searchParams)) return;
    const link = parseScenarioParams(searchParams);

    if (link.customTarget) {
      applyLiveTarget({
        label: { en: link.customTarget.name, zh: link.customTarget.name },
        defense: link.customTarget.defense,
        activeRep: link.customTarget.activeRep,
        category: "custom",
      });
    } else if (link.targetId) {
      selectTarget(link.targetId);
    }
    if (link.sec) setSelectedSec(link.sec === "1.0" ? "0.9" : link.sec);
    if (link.concordState || link.onStargate !== undefined || link.damageModel) {
      updateState((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          defaultConcordState: link.concordState ?? prev.preferences.defaultConcordState,
          defaultOnStargate: link.onStargate ?? prev.preferences.defaultOnStargate,
          defaultDamageModel: link.damageModel ?? prev.preferences.defaultDamageModel,
        },
      }));
    }
    setActiveTab("matrix");
    setSearchParams({}, { replace: true });
    // Intentionally keyed on the URL only: re-running on state changes caused the old
    // "hull / CONCORD toggle snaps back" bug.
  }, [searchParams]);

  // ── Attackers with local DPH / ROF / cost overrides ──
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

  const concordState = prefs.defaultConcordState;
  const onStargate = prefs.defaultOnStargate;
  const safetyMarginSec = prefs.defaultSafetyMarginSec;
  const attritionPercent = prefs.defaultAttritionPercent;
  const timingPresetId = prefs.defaultTimingPresetId;

  const baseOptions = useMemo(
    () => ({
      timingPresetId,
      concordState,
      safetyMarginSec,
      damageModel: prefs.defaultDamageModel,
      onStargate,
      attritionPercent,
      lootDropProbability: prefs.defaultLootDropProbability,
      supportCostIsk: 0,
      targetRepair: activeTarget.activeRep,
    }),
    [
      timingPresetId,
      concordState,
      prefs.defaultDamageModel,
      prefs.defaultLootDropProbability,
      onStargate,
      safetyMarginSec,
      attritionPercent,
      activeTarget.activeRep,
    ],
  );

  const setPreference = <K extends keyof typeof prefs>(key: K, value: (typeof prefs)[K]) =>
    updateState((prev) =>
      prev.preferences[key] === value
        ? prev
        : { ...prev, preferences: { ...prev.preferences, [key]: value } },
    );

  const timingPreset =
    concordTimingPresets.find((p) => p.id === timingPresetId) ?? concordTimingPresets[0];
  const { effectiveWindowSec: activeWindowSec } = useMemo(
    () =>
      resolveResponseWindow(concordTimingPresets, {
        security: selectedSec,
        concordState,
        timingPresetId,
        safetyMarginSec,
      }),
    [selectedSec, concordState, timingPresetId, safetyMarginSec],
  );
  const hasNonZeroMargins =
    safetyMarginSec > 0 || attritionPercent > 0 || timingPresetId !== "conservative";

  const activeTargetIconId = resolveTargetIconTypeId(activeTarget.shipTypeId, activeTarget.category);
  const activeTargetBadge = getTargetBadge(activeTarget.category, activeTarget.variant);
  const activeTargetInitialsFrom =
    (activeTarget.shipTypeId ? shipByTypeId.get(activeTarget.shipTypeId)?.names.en : undefined) ??
    activeTarget.label.en;

  const handleCopyLink = async () => {
    const link: ScenarioLink = {
      sec: selectedSec,
      concordState,
      onStargate,
      damageModel: prefs.defaultDamageModel,
    };
    if (activeTarget.provenance.source === "custom") {
      link.customTarget = {
        name: activeTargetLabel,
        defense: activeDefense,
        activeRep: activeTarget.activeRep,
      };
    } else {
      link.targetId = activeTarget.id;
    }
    const url = `${window.location.origin}${window.location.pathname}#/calculator?${buildScenarioSearch(link)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareState({ status: "copied" });
      window.setTimeout(() => setShareState({ status: "idle" }), 2200);
    } catch {
      setShareState({ status: "manual", url });
    }
  };

  const openTargetEditor = () => {
    setTargetFitMode("manual");
    setActiveTab("target-fit");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tabs: Array<{ id: CalcTab; label: string; icon: typeof Grid3X3; badge?: string }> = [
    { id: "matrix", label: t.calc.tabMatrix, icon: Grid3X3 },
    { id: "target-fit", label: t.calc.tabTargetFit, icon: ClipboardPaste },
    { id: "mixed", label: t.calc.tabMixedFleet, icon: Layers },
    {
      id: "gank-fits",
      label: t.calc.tabGankFits,
      icon: Wrench,
      badge:
        editedAttackerIds.size > 0 || hiddenAttackerSet.size > 0
          ? `${visibleAttackers.length}/${effectiveAttackers.length}`
          : undefined,
    },
  ];

  const sidebarProps = {
    presets: targetPresets,
    groups: TARGET_GROUP_ORDER,
    customTargets: state.customTargets,
    liveTarget: liveTargetPreset,
    activeTargetId: activeTarget.id,
    variantByHull,
    onSelect: selectTarget,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">{t.calc.title}</h1>
        <p className="text-sm text-slate-400 mt-1">{t.calc.subtitle}</p>
      </div>

      {/* Narrow-screen modal target picker */}
      <dialog
        ref={drawerRef}
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) setDrawerOpen(false);
        }}
        aria-label={t.calc.sidebar.heading}
        className="w-[min(22rem,calc(100vw-1.5rem))] h-[min(85vh,680px)] m-auto p-0 bg-transparent text-slate-100 backdrop:bg-slate-950/75"
      >
        {drawerOpen && (
          <div className="h-full w-full">
            <TargetSidebar {...sidebarProps} onClose={() => setDrawerOpen(false)} />
          </div>
        )}
      </dialog>

      <div className="grid grid-cols-1 lg:grid-cols-[13rem_minmax(0,1fr)] gap-5 items-start">
        {/* Desktop persistent target sidebar */}
        <aside className="hidden lg:block lg:sticky lg:top-32 xl:top-20 lg:h-[calc(100vh-9rem)] xl:h-[calc(100vh-6rem)]">
          <TargetSidebar {...sidebarProps} />
        </aside>

        {/* Main calculator column */}
        <div className="min-w-0 space-y-5">
          {/* Narrow-screen target trigger above the scenario bar */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex lg:hidden w-full items-center justify-between gap-3 rounded-xl border border-slate-700 bg-[#0f1623] px-3.5 py-2.5 text-left hover:border-cyan-500/60 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShipIcon
                shipTypeId={activeTargetIconId}
                alt={activeTargetLabel}
                initialsFrom={activeTargetInitialsFrom}
                badge={activeTargetBadge}
                size="sm"
              />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  {t.calc.targetInspector.activeTargetBadge}
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate text-sm font-semibold text-cyan-200">
                    {activeTargetLabel}
                  </span>
                  {selectedTargetId === LIVE_TARGET_ID && (
                    <span className="shrink-0 rounded border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                      {t.calc.unsavedTag}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200">
              <ListFilter className="h-3.5 w-3.5" />
              {t.calc.sidebar.changeTarget}
            </span>
          </button>

          {/* Scenario Bar */}
          <section className="rounded-xl border border-slate-800 bg-[#0f1623] p-4 space-y-3.5">
            {shareState.status === "manual" && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 shrink-0">{t.calc.linkCopyFailed}</span>
                <input
                  readOnly
                  value={shareState.url}
                  onFocus={(e) => e.currentTarget.select()}
                  autoFocus
                  className="flex-1 min-w-0 rounded border border-slate-700 bg-[#090d14] px-2 py-1 num-mono text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setShareState({ status: "idle" })}
                  className="rounded px-2 py-1 text-slate-400 hover:text-slate-200"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Global scenario toggles */}
            <div className="flex flex-wrap items-end gap-3">
          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.concordState}</div>
            <Segmented
              value={concordState}
              ariaLabel={t.calc.concordState}
              onChange={(st) => setPreference("defaultConcordState", st)}
              options={[
                { value: "pulled", label: t.calc.pulled },
                { value: "unpulled", label: t.calc.unpulled },
              ]}
            />
          </div>

          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.stargateLabel}</div>
            <Segmented
              value={onStargate ? "gate" : "off"}
              ariaLabel={t.calc.stargateLabel}
              onChange={(v) => setPreference("defaultOnStargate", v === "gate")}
              options={[
                { value: "off", label: t.calc.stargateOff },
                {
                  value: "gate",
                  label: (
                    <>
                      <Flame className="h-3.5 w-3.5" />
                      {t.calc.stargateOn}
                    </>
                  ),
                  activeClass: "bg-orange-500/25 text-orange-200 border-orange-500/40",
                },
              ]}
            />
          </div>

          <div>
            <div className="text-xs text-slate-400 mb-1">{t.calc.damageModel}</div>
            <Segmented<DamageModel>
              value={prefs.defaultDamageModel}
              ariaLabel={t.calc.damageModel}
              onChange={(model) => setPreference("defaultDamageModel", model)}
              options={[
                { value: "discrete-volley", label: t.calc.modelDiscrete },
                { value: "continuous-dps", label: t.calc.modelContinuous },
              ]}
            />
          </div>

          <button
            type="button"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced((v) => !v)}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
              hasNonZeroMargins || showAdvanced
                ? "border-amber-500/40 bg-amber-950/30 text-amber-200"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.calc.advancedMargins}</span>
            {hasNonZeroMargins && (
              <span className="num-mono text-[10px] text-amber-300">
                (
                {[
                  timingPresetId !== "conservative" ? "+6s" : "",
                  safetyMarginSec > 0 ? `-${safetyMarginSec}s` : "",
                  attritionPercent > 0 ? `-${attritionPercent}%` : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                )
              </span>
            )}
            {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          <div className="ml-auto flex min-w-0 items-center gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="min-w-0 text-right">
                <div className="text-[11px] text-slate-400">
                  {t.calc.targetInspector.activeTargetBadge}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5 min-w-0">
                  {selectedTargetId === LIVE_TARGET_ID && (
                    <span className="rounded border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                      {t.calc.unsavedTag}
                    </span>
                  )}
                  <span className="truncate text-sm font-semibold text-cyan-200">
                    {activeTargetLabel}
                  </span>
                </div>
              </div>
              <ShipIcon
                shipTypeId={activeTargetIconId}
                alt={activeTargetLabel}
                initialsFrom={activeTargetInitialsFrom}
                badge={activeTargetBadge}
                size="sm"
              />
            </div>

            <div className="group relative">
              <button
                type="button"
                aria-label={`${timingPreset.label[locale]} • ${onStargate ? t.calc.stargateHint : t.calc.skillBaselineBanner}`}
                className="flex rounded-full p-1 text-slate-500 hover:text-cyan-400 focus:text-cyan-400 focus:outline-none focus-visible:ring-1 focus-visible:ring-cyan-500/60"
              >
                <Info className="h-4 w-4" />
              </button>
              <div
                role="tooltip"
                className="pointer-events-none invisible absolute right-0 top-full z-20 mt-1 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-800/80 bg-[#090d14] px-3 py-2 text-xs text-slate-400 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                <span className="text-slate-300">{timingPreset.label[locale]}</span>
                {" • "}
                {onStargate ? t.calc.stargateHint : t.calc.skillBaselineBanner}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              title={t.calc.copyLinkHint}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                shareState.status === "copied"
                  ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-200"
                  : "border-slate-700 bg-[#090d14] text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200"
              }`}
            >
              {shareState.status === "copied" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              {shareState.status === "copied" ? t.calc.linkCopied : t.calc.copyLink}
            </button>
          </div>
        </div>

        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80">
            <div>
              <div className="text-xs text-slate-400 mb-1">{t.calc.timingPreset}</div>
              <Segmented<"conservative" | "theoretical">
                value={timingPresetId}
                ariaLabel={t.calc.timingPreset}
                onChange={(id) => setPreference("defaultTimingPresetId", id)}
                options={concordTimingPresets
                  .filter((p) => p.id === "conservative" || p.id === "theoretical")
                  .map((p) => ({
                    value: p.id as "conservative" | "theoretical",
                    label: p.label[locale],
                    title: p.description[locale],
                  }))}
              />
            </div>

            <div>
              <label htmlFor="safety-margin" className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{t.calc.safetyMargin}</span>
                <span className="num-mono text-slate-200">{safetyMarginSec}s</span>
              </label>
              <input
                id="safety-margin"
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={safetyMarginSec}
                onChange={(e) => setPreference("defaultSafetyMarginSec", Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label htmlFor="attrition" className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{t.calc.attrition}</span>
                <span className="num-mono text-slate-200">{attritionPercent}%</span>
              </label>
              <input
                id="attrition"
                type="range"
                min={0}
                max={40}
                step={5}
                value={attritionPercent}
                onChange={(e) => setPreference("defaultAttritionPercent", Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>
        )}

      </section>

      {/* Tabs */}
      <div ref={tabsRef} className="scroll-mt-24 overflow-x-auto">
        <div
          role="tablist"
          aria-label={t.calc.title}
          className="inline-flex min-w-max rounded-lg border border-slate-800 bg-[#0f1623] p-1 text-xs"
        >
          {tabs.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-2 font-medium transition-colors ${
                activeTab === id
                  ? "bg-cyan-500/20 text-cyan-200 border-cyan-500/40"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
              {badge && (
                <span className="rounded bg-cyan-500/25 px-1 text-[10px] num-mono text-cyan-200">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "matrix" && (
        <SecurityMatrixTab
          targetDefense={activeDefense}
          attackers={visibleAttackers}
          totalAttackerCount={effectiveAttackers.length}
          editedAttackerIds={editedAttackerIds}
          baseOptions={baseOptions}
          selectedSec={selectedSec}
          selectedAttackerId={selectedAttackerId}
          onSelectCell={(attackerId, sec) => {
            setSelectedAttackerId(attackerId);
            setSelectedSec(sec);
          }}
          onOpenCustomizeFits={() => setActiveTab("gank-fits")}
        />
      )}

      {activeTab === "target-fit" && (
        <TargetFitTab
          mode={targetFitMode}
          onModeChange={setTargetFitMode}
          activeTarget={activeTarget}
          customTargets={state.customTargets}
          onUseFit={(target) => {
            applyLiveTarget(target);
            setActiveTab("matrix");
          }}
          onEditDefense={(defense: TargetDefense) => {
            const base = activeTarget;
            applyLiveTarget({
              label:
                selectedTargetId === LIVE_TARGET_ID && liveTarget
                  ? liveTarget.label
                  : withSuffix(base.label, {
                      en: MESSAGES.en.calc.editedSuffix,
                      zh: MESSAGES.zh.calc.editedSuffix,
                    }),
              defense,
              shipTypeId: base.shipTypeId,
              category: base.category,
              activeRep: base.activeRep,
              assumptions: MESSAGES.en.calc.manualEditAssumption,
            });
          }}
          onSaveCustomTarget={(preset) => {
            updateState((prev) => ({
              ...prev,
              customTargets: [preset, ...prev.customTargets],
              selectedTargetId: preset.id,
            }));
            setSelectedTargetId(preset.id);
            if (selectedTargetId === LIVE_TARGET_ID) setLiveTarget(null);
          }}
          onSelectSavedTarget={(id) => {
            selectTarget(id);
            setActiveTab("matrix");
          }}
          onDeleteCustomTarget={(id) => {
            if (selectedTargetId === id) {
              // Keep the numbers on screen instead of jumping to another target.
              applyLiveTarget({
                label: activeTarget.label,
                defense: activeTarget.defense,
                shipTypeId: activeTarget.shipTypeId,
                category: activeTarget.category,
                activeRep: activeTarget.activeRep,
                assumptions: activeTarget.provenance.assumptions,
              });
            }
            updateState((prev) => ({
              ...prev,
              customTargets: prev.customTargets.filter((item) => item.id !== id),
              selectedTargetId: prev.selectedTargetId === id ? undefined : prev.selectedTargetId,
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
          selectedSec={selectedSec}
          onSelectSec={setSelectedSec}
          groups={fleetGroups}
          onGroupsChange={setFleetGroups}
          fillerId={fillerId}
          onFillerChange={setFillerId}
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
          onShowAll={() => updateState((prev) => ({ ...prev, hiddenAttackerIds: [] }))}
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
          onResetAllFits={() => updateState((prev) => ({ ...prev, attackerOverrides: {} }))}
        />
      )}

          {/* Always-visible target stats audit */}
          <TargetDefenseAuditCard
            defense={activeDefense}
            targetLabel={activeTargetLabel}
            targetPreset={activeTarget}
            windowSec={activeWindowSec}
            onEditTarget={openTargetEditor}
          />
        </div>
      </div>
    </div>
  );
}
