import { useEffect, useId, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search, Star, X } from "lucide-react";
import { shipByTypeId } from "../../data";
import type {
  TargetCatalogGroupId,
  TargetPreset,
  TargetVariantId,
} from "../../engine/types";
import { useAppState } from "../../i18n/context";
import {
  getTargetBadge,
  resolveTargetIconTypeId,
  ShipIcon,
} from "../../components/ShipIcon";
import { LIVE_TARGET_ID } from "./types";

interface Props {
  presets: readonly TargetPreset[];
  groups: readonly TargetCatalogGroupId[];
  customTargets: readonly TargetPreset[];
  liveTarget: TargetPreset | null;
  activeTargetId: string;
  /** Last selected preset id per hull type id; a hull row click returns to it. */
  variantByHull?: Readonly<Record<number, string>>;
  onSelect: (id: string) => void;
  onClose?: () => void;
}

interface HullRow {
  shipTypeId: number;
  enName: string;
  zhName: string;
  category: TargetPreset["category"];
  defaultPreset: TargetPreset;
  variants: TargetPreset[];
}

const SAVED_GROUP_KEY = "__saved__";

function normalizeSearch(value: string): string {
  return value.normalize("NFKC").toLowerCase().trim();
}

const VARIANT_ACTIVE_CLASS: Record<TargetVariantId, string> = {
  max: "border-rose-500/60 bg-rose-500/25 text-rose-100",
  mid: "border-sky-500/60 bg-sky-500/25 text-sky-100",
  low: "border-emerald-500/60 bg-emerald-500/25 text-emerald-100",
  typical: "border-cyan-400/70 bg-cyan-500/25 text-cyan-100",
  tanked: "border-rose-500/60 bg-rose-500/25 text-rose-100",
};

export function TargetSidebar({
  presets,
  groups,
  customTargets,
  liveTarget,
  activeTargetId,
  variantByHull,
  onSelect,
  onClose,
}: Props) {
  const { state, locale, t } = useAppState();
  const searchId = useId();
  const [searchText, setSearchText] = useState("");
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());

  const groupedHulls = useMemo(() => {
    return groups
      .map((groupId) => {
        const groupPresets = presets.filter((p) => p.group === groupId);
        const byHull = new Map<number, TargetPreset[]>();
        const hullOrder: number[] = [];

        for (const preset of groupPresets) {
          const tid = preset.shipTypeId ?? 0;
          if (!byHull.has(tid)) {
            byHull.set(tid, []);
            hullOrder.push(tid);
          }
          byHull.get(tid)!.push(preset);
        }

        const hulls: HullRow[] = hullOrder.map((shipTypeId) => {
          const variants = byHull.get(shipTypeId)!;
          const ship = shipByTypeId.get(shipTypeId);
          const defaultPreset = variants.find((v) => v.defaultVariant) ?? variants[0];
          return {
            shipTypeId,
            enName: ship?.names.en ?? defaultPreset.label.en,
            zhName: ship?.names.zh ?? defaultPreset.label.zh,
            category: defaultPreset.category,
            defaultPreset,
            variants,
          };
        });

        return { groupId, hulls };
      })
      .filter((g) => g.hulls.length > 0);
  }, [groups, presets]);

  // Auto-expand the group containing the active target whenever it changes.
  useEffect(() => {
    const activePreset = presets.find((p) => p.id === activeTargetId);
    const targetGroupKey = activePreset?.group
      ? activePreset.group
      : customTargets.some((c) => c.id === activeTargetId)
        ? SAVED_GROUP_KEY
        : null;
    if (!targetGroupKey) return;
    setCollapsed((prev) => {
      if (!prev.has(targetGroupKey)) return prev;
      const next = new Set(prev);
      next.delete(targetGroupKey);
      return next;
    });
  }, [activeTargetId, presets, customTargets]);

  const query = normalizeSearch(searchText);
  const isSearching = query.length > 0;

  const filteredSaved = useMemo(() => {
    if (!isSearching) return customTargets;
    return customTargets.filter(
      (ct) =>
        normalizeSearch(ct.label.en).includes(query) ||
        normalizeSearch(ct.label.zh).includes(query),
    );
  }, [customTargets, isSearching, query]);

  const filteredGroups = useMemo(() => {
    if (!isSearching) return groupedHulls;
    return groupedHulls
      .map((g) => ({
        ...g,
        hulls: g.hulls.filter(
          (h) =>
            normalizeSearch(h.enName).includes(query) ||
            normalizeSearch(h.zhName).includes(query),
        ),
      }))
      .filter((g) => g.hulls.length > 0);
  }, [groupedHulls, isSearching, query]);

  const toggleGroup = (key: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSelect = (id: string) => {
    onSelect(id);
    onClose?.();
  };

  const showLiveRow = Boolean(liveTarget && activeTargetId === LIVE_TARGET_ID);
  const hasAnyMatches = filteredSaved.length > 0 || filteredGroups.length > 0;

  return (
    <nav
      aria-label={t.calc.sidebar.heading}
      className="flex h-full flex-col rounded-xl border border-slate-800 bg-[#0f1623]"
    >
      {/* Header + Search */}
      <div className="shrink-0 space-y-2 border-b border-slate-800/80 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t.calc.sidebar.heading}
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.calc.sidebar.closeDrawer}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative">
          <label htmlFor={searchId} className="sr-only">
            {t.calc.sidebar.searchLabel}
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
          />
          <input
            id={searchId}
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={t.calc.sidebar.searchPlaceholder}
            className="w-full rounded-lg border border-slate-700 bg-[#090d14] py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText("")}
              aria-label={t.calc.sidebar.clearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable target list */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {/* Unsaved live target (pinned at top while active) */}
        {showLiveRow && liveTarget && (
          <div className="rounded-lg border border-amber-500/45 bg-amber-950/25 p-1.5">
            <button
              type="button"
              aria-pressed="true"
              onClick={() => handleSelect(LIVE_TARGET_ID)}
              className="flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left"
            >
              <ShipIcon
                shipTypeId={resolveTargetIconTypeId(liveTarget.shipTypeId, liveTarget.category)}
                alt={liveTarget.label[locale]}
                initialsFrom={liveTarget.label.en}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-amber-100">
                  {liveTarget.label[locale]}
                </div>
                <span className="mt-0.5 inline-block rounded border border-amber-500/40 bg-amber-950/60 px-1.5 py-0.2 text-[10px] font-medium text-amber-200">
                  {t.calc.unsavedTag}
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Saved custom targets */}
        {filteredSaved.length > 0 && (
          <div className="space-y-1">
            <button
              type="button"
              aria-expanded={isSearching || !collapsed.has(SAVED_GROUP_KEY)}
              onClick={() => toggleGroup(SAVED_GROUP_KEY)}
              className="flex w-full items-center justify-between rounded-md px-1.5 py-1 text-left text-[11px] font-semibold uppercase tracking-wider text-amber-300/90 hover:bg-slate-800/60"
            >
              <span className="inline-flex items-center gap-1 min-w-0 truncate">
                {isSearching || !collapsed.has(SAVED_GROUP_KEY) ? (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                )}
                <Star className="h-3 w-3 shrink-0" />
                <span className="truncate">{t.calc.sidebar.savedGroup}</span>
              </span>
              <span className="num-mono text-[10px] text-slate-400 shrink-0 ml-1">
                {filteredSaved.length}
              </span>
            </button>

            {(isSearching || !collapsed.has(SAVED_GROUP_KEY)) && (
              <div className="space-y-1">
                {filteredSaved.map((ct) => {
                  const isActive = ct.id === activeTargetId;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelect(ct.id)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                        isActive
                          ? "border-cyan-400/70 bg-cyan-500/15 text-cyan-100"
                          : "border-transparent bg-[#090d14]/70 text-slate-200 hover:border-slate-700 hover:bg-slate-800/50"
                      }`}
                    >
                      <ShipIcon
                        shipTypeId={resolveTargetIconTypeId(ct.shipTypeId, ct.category)}
                        alt={ct.label[locale]}
                        initialsFrom={ct.label.en}
                        size="sm"
                      />
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">
                        {ct.label[locale]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bundled catalog groups */}
        {filteredGroups.map(({ groupId, hulls }) => {
          const isExpanded = isSearching || !collapsed.has(groupId);
          return (
            <div key={groupId} className="space-y-1">
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleGroup(groupId)}
                className="flex w-full items-center justify-between rounded-md px-1.5 py-1 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              >
                <span className="inline-flex items-center gap-1 min-w-0 truncate">
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">{t.calc.targetGroups[groupId]}</span>
                </span>
                <span className="num-mono text-[10px] text-slate-500 shrink-0 ml-1">
                  {hulls.length}
                </span>
              </button>

              {isExpanded && (
                <div className="space-y-1">
                  {hulls.map((hull) => {
                    const activeVariantPreset = hull.variants.find((v) => v.id === activeTargetId);
                    const isHullActive = Boolean(activeVariantPreset);
                    const primaryName = locale === "zh" ? hull.zhName : hull.enName;
                    const secondaryName = locale === "zh" ? hull.enName : hull.zhName;
                    const badge = isHullActive
                      ? getTargetBadge(hull.category, activeVariantPreset?.variant)
                      : getTargetBadge(hull.category);

                    return (
                      <div
                        key={hull.shipTypeId}
                        className={`rounded-lg border transition-colors ${
                          isHullActive
                            ? "border-cyan-400/70 bg-cyan-500/12"
                            : "border-transparent bg-[#090d14]/65 hover:border-slate-700/80 hover:bg-slate-800/35"
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={isHullActive}
                          onClick={() => {
                            const remembered = variantByHull?.[hull.shipTypeId];
                            handleSelect(
                              remembered && hull.variants.some((v) => v.id === remembered)
                                ? remembered
                                : hull.defaultPreset.id,
                            );
                          }}
                          className="flex w-full items-center gap-2 px-2 py-1.5 text-left"
                        >
                          <ShipIcon
                            shipTypeId={hull.shipTypeId}
                            alt={primaryName}
                            initialsFrom={hull.enName}
                            badge={badge}
                            size="sm"
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-xs font-semibold leading-tight ${
                                isHullActive ? "text-cyan-100" : "text-slate-100"
                              }`}
                            >
                              {primaryName}
                            </span>
                            {state.showDualNames && secondaryName !== primaryName && (
                              <span className="block truncate text-[10px] leading-tight text-slate-500 mt-0.5">
                                {secondaryName}
                              </span>
                            )}
                          </span>
                        </button>

                        {hull.variants.length > 1 && (
                          <div
                            role="radiogroup"
                            aria-label={`${primaryName} — ${t.calc.sidebar.variantGroupLabel}`}
                            className="flex flex-wrap gap-1 px-2 pb-1.5 pl-12"
                          >
                            {hull.variants.map((variantPreset) => {
                              const variantId = variantPreset.variant;
                              if (!variantId) return null;
                              const isChecked = variantPreset.id === activeTargetId;
                              return (
                                <button
                                  key={variantPreset.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={isChecked}
                                  onClick={() => handleSelect(variantPreset.id)}
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none transition-colors ${
                                    isChecked
                                      ? VARIANT_ACTIVE_CLASS[variantId]
                                      : "border-slate-700/80 bg-[#090d14] text-slate-400 hover:border-slate-500 hover:text-slate-200"
                                  }`}
                                >
                                  {t.calc.variants[variantId]}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {!hasAnyMatches && (
          <div className="rounded-lg border border-slate-800/80 bg-[#090d14] px-3 py-6 text-center text-xs text-slate-400">
            {t.calc.sidebar.noMatches}
          </div>
        )}
      </div>
    </nav>
  );
}
