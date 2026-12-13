#!/usr/bin/env python3
"""Offline CCP SDE extractor for EVE Safety.

Reads an official CCP Static Data Export (JSONL zip archive) and generates compact,
versioned JSON datasets in src/data/:
  - sde-ships.json
  - sde-ammo.json
  - sde-tank-modules.json

Usage:
  python scripts/sync_sde.py --sde-zip path/to/eve-online-static-data-jsonl.zip --out-dir src/data
  # or via environment variable EVE_SDE_ZIP
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CURATED_SHIPS: dict[int, str] = {
    # Gank hulls
    16240: "destroyer",  # Catalyst
    16236: "destroyer",  # Coercer
    16242: "destroyer",  # Thrasher
    12038: "stealth-bomber",  # Purifier
    12034: "stealth-bomber",  # Hound
    4308: "attack-battlecruiser",  # Talos
    4310: "attack-battlecruiser",  # Tornado
    # Jump Freighters
    28850: "jump-freighter",  # Ark
    28844: "jump-freighter",  # Rhea
    28848: "jump-freighter",  # Anshar
    28846: "jump-freighter",  # Nomad
    # Freighters
    20183: "freighter",  # Providence
    20185: "freighter",  # Charon
    20187: "freighter",  # Obelisk
    20189: "freighter",  # Fenrir
    # Industrial Command / Ship Hauler
    28606: "industrial-command",  # Orca
    42244: "industrial-command",  # Porpoise
    34328: "hauler",  # Bowhead
    # Mining Barges & Exhumers
    17476: "mining-barge",  # Covetor
    17478: "mining-barge",  # Retriever
    17480: "mining-barge",  # Procurer
    22544: "exhumer",  # Hulk
    22548: "exhumer",  # Mackinaw
    22546: "exhumer",  # Skiff
    # Deep Space Transports & Blockade Runners
    12753: "deep-space-transport",  # Impel
    12731: "deep-space-transport",  # Bustard
    12745: "deep-space-transport",  # Occator
    12747: "deep-space-transport",  # Mastodon
    12729: "blockade-runner",  # Crane
    12733: "blockade-runner",  # Prorator
    12735: "blockade-runner",  # Prowler
    12743: "blockade-runner",  # Viator
    # Marauders
    28659: "marauder",  # Paladin
    28661: "marauder",  # Kronos
    28665: "marauder",  # Vargur
    28710: "marauder",  # Golem
    # Strategic Cruisers (T3C)
    29984: "t3-cruiser",  # Tengu
    29986: "t3-cruiser",  # Legion
    29988: "t3-cruiser",  # Proteus
    29990: "t3-cruiser",  # Loki
    # Faction Battleships (Nestor dedicated + representative faction BS)
    33472: "faction-battleship",  # Nestor
    17918: "faction-battleship",  # Rattlesnake
    17636: "faction-battleship",  # Raven Navy Issue
    17738: "faction-battleship",  # Machariel
    17736: "faction-battleship",  # Nightmare
    17740: "faction-battleship",  # Vindicator
    17920: "faction-battleship",  # Bhaalgorn
    33820: "faction-battleship",  # Barghest
    32311: "faction-battleship",  # Typhoon Fleet Issue
    17726: "faction-battleship",  # Apocalypse Navy Issue
    17728: "faction-battleship",  # Megathron Navy Issue
}

CURATED_AMMO: dict[int, tuple[str, str]] = {
    # Hybrid S / L
    222: ("hybrid", "S"),  # Antimatter Charge S
    23009: ("hybrid", "S"),  # Caldari Navy Antimatter Charge S
    12612: ("hybrid", "S"),  # Void S
    238: ("hybrid", "L"),  # Antimatter Charge L
    21740: ("hybrid", "L"),  # Caldari Navy Antimatter Charge L
    12791: ("hybrid", "L"),  # Void L
    # Energy S
    246: ("energy", "S"),  # Multifrequency S
    23071: ("energy", "S"),  # Imperial Navy Multifrequency S
    12565: ("energy", "S"),  # Conflagration S
    # Projectile S / L
    185: ("projectile", "S"),  # EMP S
    184: ("projectile", "S"),  # Phased Plasma S
    183: ("projectile", "S"),  # Fusion S
    12608: ("projectile", "S"),  # Hail S
    21898: ("projectile", "S"),  # Republic Fleet EMP S
    21924: ("projectile", "S"),  # Republic Fleet Phased Plasma S
    21906: ("projectile", "S"),  # Republic Fleet Fusion S
    201: ("projectile", "L"),  # EMP L
    200: ("projectile", "L"),  # Phased Plasma L
    199: ("projectile", "L"),  # Fusion L
    12761: ("projectile", "L"),  # Quake L
    21894: ("projectile", "L"),  # Republic Fleet EMP L
    21918: ("projectile", "L"),  # Republic Fleet Phased Plasma L
    21902: ("projectile", "L"),  # Republic Fleet Fusion L
    # Torpedoes
    2506: ("torpedo", "L"),  # Mjolnir Torpedo
    2508: ("torpedo", "L"),  # Nova Torpedo
    24523: ("torpedo", "L"),  # Mjolnir Rage Torpedo
    24519: ("torpedo", "L"),  # Nova Rage Torpedo
    24521: ("torpedo", "L"),  # Scourge Rage Torpedo
    2811: ("torpedo", "L"),  # Inferno Rage Torpedo
    27339: ("torpedo", "L"),  # Caldari Navy Mjolnir Torpedo
    27359: ("torpedo", "L"),  # Caldari Navy Nova Torpedo
}

# CCP SDE groupID -> (category, slot, isActive, stackingExempt)
TANK_GROUP_META: dict[int, tuple[str, str, bool, bool]] = {
    38: ("shield-extender", "mid", False, False),
    77: ("shield-hardener", "mid", True, False),
    295: ("shield-amp", "mid", False, False),
    774: ("shield-rig", "rig", False, False),
    329: ("armor-plate", "low", False, False),
    328: ("armor-hardener", "low", True, False),
    326: ("armor-membrane", "low", False, False),
    98: ("armor-coating", "low", False, False),
    1150: ("armor-hardener", "low", True, False),  # Reactive Armor Hardener
    773: ("armor-rig", "rig", False, False),  # Includes Transverse Bulkhead rigs
    60: ("damage-control", "low", False, True),
    78: ("bulkhead", "low", False, False),
    766: ("hybrid-tank", "low", False, False),  # Power Diagnostic System
    765: ("hybrid-tank", "low", False, False),  # Expanded Cargohold (hull HP penalty)
    770: ("hybrid-tank", "low", False, False),  # Shield Flux Coil (shield HP penalty)
    954: ("t3-defensive-subsystem", "subsystem", False, True),
}


def round6(val: float) -> float:
    return round(float(val), 6)


def extract_resists_from_resonances(
    attr_values: dict[str, float], prefix: str
) -> dict[str, float]:
    def get_resist(key: str) -> float:
        resonance = attr_values.get(key, 1.0)
        return round6(max(0.0, min(0.9999, 1.0 - resonance)))

    if prefix == "hull":
        return {
            "em": get_resist("emDamageResonance"),
            "thermal": get_resist("thermalDamageResonance"),
            "kinetic": get_resist("kineticDamageResonance"),
            "explosive": get_resist("explosiveDamageResonance"),
        }
    return {
        "em": get_resist(f"{prefix}EmDamageResonance"),
        "thermal": get_resist(f"{prefix}ThermalDamageResonance"),
        "kinetic": get_resist(f"{prefix}KineticDamageResonance"),
        "explosive": get_resist(f"{prefix}ExplosiveDamageResonance"),
    }


def extract_tank_module(
    tid: int,
    group_id: int,
    names: dict[str, str],
    attr_values: dict[str, float],
) -> dict[str, Any] | None:
    category, slot, is_active, stacking_exempt = TANK_GROUP_META[group_id]

    flat_hp: dict[str, float] = {}
    hp_mult: dict[str, float] = {}
    resist_bonus: dict[str, dict[str, float]] = {}

    # Flat HP additions
    if group_id in (38, 954):  # Shield Extender or T3 Defensive Subsystem
        cap_add = attr_values.get("capacityBonus", 0.0) or attr_values.get("shieldCapacity", 0.0)
        if cap_add > 0:
            flat_hp["shield"] = round6(cap_add)
    if group_id in (329, 954):  # Armor Plate or T3 Defensive Subsystem
        arm_add = attr_values.get("armorHPBonusAdd", 0.0)
        if arm_add > 0:
            flat_hp["armor"] = round6(arm_add)

    # Multiplicative HP modifiers
    if "shieldCapacityMultiplier" in attr_values and abs(attr_values["shieldCapacityMultiplier"] - 1.0) > 1e-6:
        hp_mult["shield"] = round6(attr_values["shieldCapacityMultiplier"])
    if "armorHPMultiplier" in attr_values and abs(attr_values["armorHPMultiplier"] - 1.0) > 1e-6:
        hp_mult["armor"] = round6(attr_values["armorHPMultiplier"])
    if "structureHPMultiplier" in attr_values and abs(attr_values["structureHPMultiplier"] - 1.0) > 1e-6:
        hp_mult["hull"] = round6(attr_values["structureHPMultiplier"])

    # Rig percentage HP bonuses (+15 / +20 / +25 -> 1.15 / 1.20 / 1.25)
    if "shieldCapacityBonus" in attr_values and abs(attr_values["shieldCapacityBonus"]) > 1e-6:
        hp_mult["shield"] = round6(1.0 + attr_values["shieldCapacityBonus"] / 100.0)
    if "armorHpBonus" in attr_values and abs(attr_values["armorHpBonus"]) > 1e-6:
        hp_mult["armor"] = round6(1.0 + attr_values["armorHpBonus"] / 100.0)
    if "hullHpBonus" in attr_values and abs(attr_values["hullHpBonus"]) > 1e-6:
        hp_mult["hull"] = round6(1.0 + attr_values["hullHpBonus"] / 100.0)
        if group_id == 773:
            category = "hull-rig"

    # Resistance bonuses
    if group_id == 60:  # Damage Control / Assault Damage Control (stored as resonances)
        for layer, attr_prefix in (("shield", "shield"), ("armor", "armor"), ("hull", "hull")):
            layer_res: dict[str, float] = {}
            for dmg, dmg_cap in (
                ("em", "Em"),
                ("thermal", "Thermal"),
                ("kinetic", "Kinetic"),
                ("explosive", "Explosive"),
            ):
                res_val = attr_values.get(f"{attr_prefix}{dmg_cap}DamageResonance")
                if res_val is not None and res_val < 1.0:
                    layer_res[dmg] = round6(1.0 - res_val)
            if layer_res:
                resist_bonus[layer] = layer_res
    elif group_id == 1150:  # Reactive Armor Hardener (starts 15% uniform)
        layer_res = {}
        for dmg, dmg_cap in (
            ("em", "Em"),
            ("thermal", "Thermal"),
            ("kinetic", "Kinetic"),
            ("explosive", "Explosive"),
        ):
            res_val = attr_values.get(f"armor{dmg_cap}DamageResonance")
            if res_val is not None and res_val < 1.0:
                layer_res[dmg] = round6(1.0 - res_val)
        if layer_res:
            resist_bonus["armor"] = layer_res
    else:
        # Standard shield / armor hardeners, membranes, coatings, amps, resist rigs
        target_layer = (
            "shield"
            if group_id in (77, 295, 774)
            else ("armor" if group_id in (328, 326, 98, 773) else None)
        )
        if target_layer:
            layer_res = {}
            for dmg in ("em", "thermal", "kinetic", "explosive"):
                raw_bonus = attr_values.get(f"{dmg}DamageResistanceBonus", 0.0)
                if raw_bonus < 0:
                    layer_res[dmg] = round6(abs(raw_bonus) / 100.0)
            if layer_res:
                resist_bonus[target_layer] = layer_res

    # Skip rigs/modules in these groups that do not affect static HP or resists
    # (e.g. Shield Purger, Auxiliary Nano Pump, Salvage Tackle, etc.)
    if not flat_hp and not hp_mult and not resist_bonus:
        return None

    record: dict[str, Any] = {
        "typeId": tid,
        "names": names,
        "category": category,
        "slot": slot,
        "isActive": is_active,
        "stackingExempt": stacking_exempt,
    }
    if flat_hp:
        record["flatHpBonus"] = flat_hp
    if hp_mult:
        record["hpMultiplier"] = hp_mult
    if resist_bonus:
        record["resistBonus"] = resist_bonus

    overload_bonus = attr_values.get("overloadHardeningBonus", 0.0)
    if is_active and overload_bonus > 0:
        record["overheatResistMultiplier"] = round6(1.0 + overload_bonus / 100.0)

    return record


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract curated EVE SDE datasets for EVE Safety.")
    parser.add_argument(
        "--sde-zip",
        default=os.environ.get("EVE_SDE_ZIP", ""),
        help="Path to official CCP SDE JSONL zip archive (or set EVE_SDE_ZIP).",
    )
    parser.add_argument(
        "--out-dir",
        default="src/data",
        help="Destination directory for generated JSON files (default: src/data).",
    )
    parser.add_argument(
        "--sde-build",
        type=int,
        default=None,
        help="Optional explicit CCP SDE build number to record in metadata.",
    )
    args = parser.parse_args()

    if not args.sde_zip:
        print("Error: --sde-zip (or EVE_SDE_ZIP) is required.", file=sys.stderr)
        return 2

    sde_path = Path(args.sde_zip)
    if not sde_path.is_file():
        print(f"Error: SDE archive not found: {sde_path}", file=sys.stderr)
        return 2

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(sde_path) as zf:
        sde_build = args.sde_build
        if sde_build is None and "_sde.jsonl" in zf.namelist():
            meta_line = json.loads(zf.open("_sde.jsonl").readline().decode("utf-8"))
            sde_build = meta_line.get("buildNumber")

        # 1. Resolve dogma attribute ID -> canonical name
        attr_names: dict[int, str] = {}
        with zf.open("dogmaAttributes.jsonl") as f:
            for line in f:
                row = json.loads(line)
                attr_names[row["_key"]] = row.get("name", "")

        # 2. Scan types.jsonl for curated ships, curated ammo, and all published tank modules
        wanted_ship_ids = set(CURATED_SHIPS.keys())
        wanted_ammo_ids = set(CURATED_AMMO.keys())
        type_info: dict[int, dict[str, Any]] = {}
        tank_candidate_ids: set[int] = set()

        with zf.open("types.jsonl") as f:
            for line in f:
                row = json.loads(line)
                tid = row["_key"]
                gid = row.get("groupID")
                published = bool(row.get("published", False))
                name_obj = row.get("name", {})
                en = name_obj.get("en", "")
                zh = name_obj.get("zh", "") or en

                if tid in wanted_ship_ids or tid in wanted_ammo_ids:
                    type_info[tid] = {"groupId": gid, "names": {"en": en, "zh": zh}}
                elif published and gid in TANK_GROUP_META:
                    type_info[tid] = {"groupId": gid, "names": {"en": en, "zh": zh}}
                    tank_candidate_ids.add(tid)

        # 3. Scan typeDogma.jsonl for attributes of all matched typeIds
        dogma_map: dict[int, dict[str, float]] = {}
        needed_ids = set(type_info.keys())
        with zf.open("typeDogma.jsonl") as f:
            for line in f:
                row = json.loads(line)
                tid = row["_key"]
                if tid in needed_ids:
                    attrs: dict[str, float] = {}
                    for entry in row.get("dogmaAttributes", []):
                        aname = attr_names.get(entry["attributeID"])
                        if aname:
                            attrs[aname] = float(entry["value"])
                    dogma_map[tid] = attrs

    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    # Build sde-ships.json
    ships: list[dict[str, Any]] = []
    for tid in sorted(CURATED_SHIPS.keys()):
        info = type_info.get(tid)
        attrs = dogma_map.get(tid, {})
        if not info:
            continue
        ship_entry: dict[str, Any] = {
            "typeId": tid,
            "groupId": info["groupId"],
            "names": info["names"],
            "roleClass": CURATED_SHIPS[tid],
            "baseDefense": {
                "shield": {
                    "hp": round6(attrs.get("shieldCapacity", 0.0)),
                    "resists": extract_resists_from_resonances(attrs, "shield"),
                },
                "armor": {
                    "hp": round6(attrs.get("armorHP", 0.0)),
                    "resists": extract_resists_from_resonances(attrs, "armor"),
                },
                "hull": {
                    "hp": round6(attrs.get("hp", 0.0)),
                    "resists": extract_resists_from_resonances(attrs, "hull"),
                },
            },
        }
        if "signatureRadius" in attrs:
            ship_entry["signatureRadiusM"] = round6(attrs["signatureRadius"])
        if "shieldRechargeRate" in attrs:
            ship_entry["shieldRechargeRateMs"] = round6(attrs["shieldRechargeRate"])
        if "battleshipPlateHPBonus" in attrs:
            ship_entry["battleshipPlateHPBonus"] = round6(attrs["battleshipPlateHPBonus"])
        if "battleshipExtenderHPBonus" in attrs:
            ship_entry["battleshipExtenderHPBonus"] = round6(attrs["battleshipExtenderHPBonus"])
        if "battleshipBulkheadHPModifierBonus" in attrs:
            ship_entry["battleshipBulkheadHPModifierBonus"] = round6(
                attrs["battleshipBulkheadHPModifierBonus"]
            )
        ships.append(ship_entry)

    # Build sde-ammo.json
    ammo_list: list[dict[str, Any]] = []
    for tid in sorted(CURATED_AMMO.keys()):
        info = type_info.get(tid)
        attrs = dogma_map.get(tid, {})
        if not info:
            continue
        weapon_family, charge_size = CURATED_AMMO[tid]
        em = attrs.get("emDamage", 0.0)
        th = attrs.get("thermalDamage", 0.0)
        ki = attrs.get("kineticDamage", 0.0)
        ex = attrs.get("explosiveDamage", 0.0)
        total = em + th + ki + ex
        profile = (
            {
                "em": round6(em / total),
                "thermal": round6(th / total),
                "kinetic": round6(ki / total),
                "explosive": round6(ex / total),
            }
            if total > 0
            else {"em": 0.25, "thermal": 0.25, "kinetic": 0.25, "explosive": 0.25}
        )
        ammo_entry: dict[str, Any] = {
            "typeId": tid,
            "names": info["names"],
            "weaponFamily": weapon_family,
            "chargeSize": charge_size,
            "rawDamage": {
                "em": round6(em),
                "thermal": round6(th),
                "kinetic": round6(ki),
                "explosive": round6(ex),
            },
            "damageProfile": profile,
        }
        if "aoeCloudSize" in attrs:
            ammo_entry["explosionRadiusM"] = round6(attrs["aoeCloudSize"])
        if "aoeVelocity" in attrs:
            ammo_entry["explosionVelocityMs"] = round6(attrs["aoeVelocity"])
        ammo_list.append(ammo_entry)

    # Build sde-tank-modules.json
    tank_modules: list[dict[str, Any]] = []
    for tid in sorted(tank_candidate_ids):
        info = type_info[tid]
        attrs = dogma_map.get(tid, {})
        mod = extract_tank_module(tid, info["groupId"], info["names"], attrs)
        if mod is not None:
            tank_modules.append(mod)

    meta = {
        "source": "sde-base",
        "sdeBuild": sde_build,
        "verifiedAt": generated_at,
    }

    (out_dir / "sde-ships.json").write_text(
        json.dumps({"meta": meta, "ships": ships}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (out_dir / "sde-ammo.json").write_text(
        json.dumps({"meta": meta, "ammo": ammo_list}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (out_dir / "sde-tank-modules.json").write_text(
        json.dumps({"meta": meta, "modules": tank_modules}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Build target-hull-archetypes.json for the Equipment Paste-In EHP Calculator dropdown
    ships_by_id = {s["typeId"]: s for s in ships}
    subsystems_by_prefix: dict[str, list[dict[str, Any]]] = {
        "Tengu": [],
        "Legion": [],
        "Proteus": [],
        "Loki": [],
    }
    for mod in tank_modules:
        if mod["category"] == "t3-defensive-subsystem":
            for hull_prefix in subsystems_by_prefix:
                if mod["names"]["en"].startswith(f"{hull_prefix} "):
                    sub_opt: dict[str, Any] = {
                        "typeId": mod["typeId"],
                        "names": mod["names"],
                    }
                    if "flatHpBonus" in mod:
                        sub_opt["flatHpBonus"] = mod["flatHpBonus"]
                    if "hpMultiplier" in mod:
                        sub_opt["hpMultiplier"] = mod["hpMultiplier"]
                    if "resistBonus" in mod:
                        sub_opt["resistBonus"] = mod["resistBonus"]
                    subsystems_by_prefix[hull_prefix].append(sub_opt)

    def make_hull_archetype(
        archetype_id: str,
        ship_id: int,
        extra_bonuses: dict[str, Any] | None = None,
        subsystems: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        ship = ships_by_id[ship_id]
        bonuses: dict[str, Any] = dict(extra_bonuses or {})
        if ship.get("battleshipPlateHPBonus"):
            bonuses["plateHpBonusMultiplier"] = round6(1.0 + ship["battleshipPlateHPBonus"] / 100.0)
        if ship.get("battleshipExtenderHPBonus"):
            bonuses["extenderHpBonusMultiplier"] = round6(
                1.0 + ship["battleshipExtenderHPBonus"] / 100.0
            )
        if ship.get("battleshipBulkheadHPModifierBonus"):
            bonuses["bulkheadExtraBonus"] = round6(ship["battleshipBulkheadHPModifierBonus"])

        entry: dict[str, Any] = {
            "id": archetype_id,
            "shipTypeId": ship_id,
            "category": ship["roleClass"],
            "names": ship["names"],
            "baseDefense": ship["baseDefense"],
            "provenance": meta,
        }
        if bonuses:
            entry["hullBonuses"] = bonuses
        if subsystems:
            entry["subsystems"] = subsystems
        return entry

    exhumer_shield_bonus = {
        "shieldResistBonus": {"em": 0.2, "thermal": 0.2, "kinetic": 0.2, "explosive": 0.2}
    }
    nestor_armor_bonus = {
        "armorResistBonus": {"em": 0.2, "thermal": 0.2, "kinetic": 0.2, "explosive": 0.2}
    }

    # Grouped Faction Battleship baseline (mean of 10 non-Nestor faction BS hulls from SDE)
    non_nestor_fbs = [
        s for s in ships if s["roleClass"] == "faction-battleship" and s["typeId"] != 33472
    ]
    fbs_shield_hp = round(
        sum(s["baseDefense"]["shield"]["hp"] for s in non_nestor_fbs) / len(non_nestor_fbs)
    )
    fbs_armor_hp = round(
        sum(s["baseDefense"]["armor"]["hp"] for s in non_nestor_fbs) / len(non_nestor_fbs)
    )
    fbs_hull_hp = round(
        sum(s["baseDefense"]["hull"]["hp"] for s in non_nestor_fbs) / len(non_nestor_fbs)
    )

    grouped_fbs: dict[str, Any] = {
        "id": "faction-battleship-generic",
        "category": "faction-battleship",
        "names": {
            "en": "Faction Battleship (Grouped — excl. Nestor)",
            "zh": "势力战列舰（通用基准，不含涅斯托级）",
        },
        "baseDefense": {
            "shield": {
                "hp": fbs_shield_hp,
                "resists": {"em": 0.0, "thermal": 0.2, "kinetic": 0.4, "explosive": 0.5},
            },
            "armor": {
                "hp": fbs_armor_hp,
                "resists": {"em": 0.5, "thermal": 0.35, "kinetic": 0.35, "explosive": 0.1},
            },
            "hull": {
                "hp": fbs_hull_hp,
                "resists": {"em": 0.33, "thermal": 0.33, "kinetic": 0.33, "explosive": 0.33},
            },
        },
        "hullBonuses": {
            "plateHpBonusMultiplier": 1.5,
            "extenderHpBonusMultiplier": 2.0,
            "bulkheadExtraBonus": 0.05,
        },
        "provenance": {
            **meta,
            "assumptions": "Mean SDE base stats across 10 Faction Battleships (Rattlesnake, Raven Navy, Nightmare, Machariel, Vindicator, Bhaalgorn, Barghest, Typhoon Fleet, Apocalypse Navy, Megathron Navy) with standard BS role bonuses.",
        },
    }

    archetypes: list[dict[str, Any]] = [
        # Industrial Command
        make_hull_archetype("orca", 28606),
        make_hull_archetype("porpoise", 42244),
        # T3 Cruisers
        make_hull_archetype("tengu", 29984, subsystems=subsystems_by_prefix["Tengu"]),
        make_hull_archetype("legion", 29986, subsystems=subsystems_by_prefix["Legion"]),
        make_hull_archetype("proteus", 29988, subsystems=subsystems_by_prefix["Proteus"]),
        make_hull_archetype("loki", 29990, subsystems=subsystems_by_prefix["Loki"]),
        # Mining Barges & Exhumers
        make_hull_archetype("covetor", 17476),
        make_hull_archetype("retriever", 17478),
        make_hull_archetype("procurer", 17480),
        make_hull_archetype("hulk", 22544, extra_bonuses=exhumer_shield_bonus),
        make_hull_archetype("mackinaw", 22548, extra_bonuses=exhumer_shield_bonus),
        make_hull_archetype("skiff", 22546, extra_bonuses=exhumer_shield_bonus),
        # Marauders
        make_hull_archetype("paladin", 28659),
        make_hull_archetype("kronos", 28661),
        make_hull_archetype("vargur", 28665),
        make_hull_archetype("golem", 28710),
        # Faction Battleships (grouped + Nestor dedicated)
        grouped_fbs,
        make_hull_archetype("nestor", 33472, extra_bonuses=nestor_armor_bonus),
        # Freighters / Jump Freighters / DSTs
        make_hull_archetype("ark", 28850),
        make_hull_archetype("charon", 20185),
        make_hull_archetype("bustard", 12731),
        make_hull_archetype("impel", 12753),
    ]

    (out_dir / "target-hull-archetypes.json").write_text(
        json.dumps({"meta": meta, "archetypes": archetypes}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(
        json.dumps(
            {
                "sdeBuild": sde_build,
                "ships": len(ships),
                "ammo": len(ammo_list),
                "tankModules": len(tank_modules),
                "targetHullArchetypes": len(archetypes),
                "outDir": str(out_dir),
            }
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
