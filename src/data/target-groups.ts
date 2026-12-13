import type { TargetCatalogGroupId } from "../engine/types";

/**
 * Sidebar order of the bundled target groups (short labels by design, 2026-12-14 review):
 * Freighters (incl. jump freighters, Bowhead), Barges (mining barges, exhumers),
 * Industrial (Orca, Porpoise, deep space transports), Battleships (marauders, faction BS incl.
 * Rattlesnake, Nestor, Leshak) and Cruisers (Gila, Tengu, Loki).
 * Labels are UI copy in src/i18n/messages.ts (`calc.targetGroups`), not SDE names.
 */
export const TARGET_GROUP_ORDER: readonly TargetCatalogGroupId[] = [
  "freighters",
  "barges",
  "industrial",
  "battleships",
  "cruisers",
];
