#!/usr/bin/env python3
"""
Recompute bundled attacker preset damage (volley, cycle time, DPS) from CCP SDE dogma.

Every preset is an explicit gank fit (FITS below) flown with the `gank-standard` skill profile
(All V except Weapon Specialization III, Surgical Strike III, Rigging IV; no implants) and with
ALL weapons overheated:
  - blasters, pulse lasers, autocannons: +overloadDamageModifier % damage;
  - artillery and torpedo launchers: overloadRofBonus % rate of fire.
Overload bonuses are not stacking-penalized; damage / rate-of-fire modules and rigs are
(one chain per attribute, strongest first, exp(-(i / 2.67)^2)).

Only dps, volley, cycleTimeSec, overheated, eftFitText and provenance are rewritten; labels, costs,
flight times and gate-gun data are kept.

Usage:
  python scripts/build_attacker_presets.py --sde-zip path/to/eve-online-static-data-jsonl.zip \
      [--presets src/data/attacker-presets.json] [--write] [--date YYYY-MM-DD]
  # or set EVE_SDE_ZIP
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
import zipfile
from datetime import date
from pathlib import Path
from typing import Any

# gank-standard skill levels (attacker side).
SKILL_LEVEL_DEFAULT = 5
SKILL_LEVEL_OVERRIDES = {"Surgical Strike": 3}
WEAPON_SPEC_LEVEL = 3  # every "... Specialization" weapon skill
SHIP_SKILL_LEVEL = 5

GUNNERY, MISSILE_LAUNCHER_OPERATION = "Gunnery", "Missile Launcher Operation"

# Torpedoes' damage effects carry no modifierInfo in the SDE (expression-based); its in-game
# bonus is +damageMultiplierBonus % torpedo damage per level, applied here explicitly.
MISSILE_DAMAGE_SKILLS = ("Torpedoes", "Warhead Upgrades")
MISSILE_ROF_SKILLS = (MISSILE_LAUNCHER_OPERATION, "Rapid Launch")

FITS: dict[str, dict[str, Any]] = {
    "catalyst-t1": {
        "hull": "Catalyst", "weapon": "Modal Light Neutron Particle Accelerator I", "count": 8,
        "ammo": "Caldari Navy Antimatter Charge S",
        "lows": [("Magnetic Field Stabilizer II", 3)],
        "rigs": [("Small Hybrid Burst Aerator I", 1), ("Small Hybrid Collision Accelerator I", 1)],
    },
    "catalyst-t2": {
        "hull": "Catalyst", "weapon": "Light Neutron Blaster II", "count": 8, "ammo": "Void S",
        "lows": [("Magnetic Field Stabilizer II", 3)],
        "rigs": [("Small Hybrid Burst Aerator I", 1), ("Small Hybrid Collision Accelerator I", 1)],
    },
    "coercer-t1": {
        "hull": "Coercer", "weapon": "Small Focused Modulated Pulse Energy Beam I", "count": 8,
        "ammo": "Multifrequency S",
        "lows": [("Heat Sink II", 3)],
        "rigs": [("Small Energy Burst Aerator I", 1), ("Small Energy Collision Accelerator I", 1)],
    },
    "coercer-t2": {
        "hull": "Coercer", "weapon": "Small Focused Pulse Laser II", "count": 8, "ammo": "Conflagration S",
        "lows": [("Heat Sink II", 3)],
        "rigs": [("Small Energy Burst Aerator I", 1), ("Small Energy Collision Accelerator I", 1)],
    },
    "thrasher-t1": {
        "hull": "Thrasher", "weapon": "200mm Light 'Scout' Autocannon I", "count": 7,
        "ammo": "Republic Fleet Phased Plasma S",
        "lows": [("Gyrostabilizer II", 2)],
        "rigs": [("Small Projectile Burst Aerator I", 1), ("Small Projectile Collision Accelerator I", 1)],
    },
    "purifier-t2": {
        "hull": "Purifier", "weapon": "Torpedo Launcher II", "count": 3, "ammo": "Mjolnir Rage Torpedo",
        "lows": [("Ballistic Control System II", 3)],
        "rigs": [("Small Warhead Calefaction Catalyst I", 1), ("Small Bay Loading Accelerator I", 1)],
    },
    "hound-t2": {
        "hull": "Hound", "weapon": "Torpedo Launcher II", "count": 3, "ammo": "Nova Rage Torpedo",
        "lows": [("Ballistic Control System II", 3)],
        "rigs": [("Small Warhead Calefaction Catalyst I", 1), ("Small Bay Loading Accelerator I", 1)],
    },
    "oracle-t2": {
        "hull": "Oracle", "weapon": "Mega Pulse Laser II", "count": 8, "ammo": "Conflagration L",
        "lows": [("Heat Sink II", 4), ("Tracking Enhancer II", 2)],
        "mids": ["Faint Scoped Warp Disruptor", "F-90 Compact Sensor Booster, Scan Resolution Script",
                 "Tracking Computer II, Tracking Speed Script"],
        "rigs": [("Medium Energy Burst Aerator II", 1), ("Medium Targeting System Subcontroller I", 1)],
        "note": " Fit and rounded ISK value from https://zkillboard.com/kill/140275449/. "
                "Full application assumed. Gate gun survival uses the standard battlecruiser estimate.",
    },
    "talos-t2": {
        "hull": "Talos", "weapon": "Neutron Blaster Cannon II", "count": 8, "ammo": "Void L",
        "lows": [("Magnetic Field Stabilizer II", 4)],
        "rigs": [("Medium Hybrid Burst Aerator I", 1), ("Medium Hybrid Collision Accelerator I", 1)],
    },
    "purifier-t2-pol": {
        "hull": "Purifier", "weapon": "Polarized Torpedo Launcher", "count": 3, "ammo": "Mjolnir Rage Torpedo",
        "lows": [("Ballistic Control System II", 3)],
        "rigs": [("Small Warhead Calefaction Catalyst I", 1), ("Small Bay Loading Accelerator I", 1)],
    },
    "hound-t2-pol": {
        "hull": "Hound", "weapon": "Polarized Torpedo Launcher", "count": 3, "ammo": "Nova Rage Torpedo",
        "lows": [("Ballistic Control System II", 3)],
        "rigs": [("Small Warhead Calefaction Catalyst I", 1), ("Small Bay Loading Accelerator I", 1)],
    },
    "talos-t2-pol": {
        "hull": "Talos", "weapon": "Polarized Neutron Blaster Cannon", "count": 8, "ammo": "Void L",
        "lows": [("Magnetic Field Stabilizer II", 4)],
        "rigs": [("Medium Hybrid Burst Aerator I", 1), ("Medium Hybrid Collision Accelerator I", 1)],
    },
    "tornado-t2-alpha": {
        "hull": "Tornado", "weapon": "1400mm Howitzer Artillery II", "count": 8, "ammo": "Domination EMP L",
        "lows": [("Gyrostabilizer II", 4)],
        "rigs": [("Medium Projectile Collision Accelerator I", 1), ("Medium Projectile Burst Aerator I", 1)],
    },
}

DAMAGE_ATTRS = ("emDamage", "thermalDamage", "kineticDamage", "explosiveDamage")


def stacking_penalty(index: int) -> float:
    return math.exp(-((index / 2.67) ** 2))


def penalized(percents: list[float]) -> float:
    """PostPercent bonuses with EVE stacking: bonuses and maluses chained separately, strongest first."""
    out = 1.0
    for sign in (1, -1):
        chain = sorted((p for p in percents if p * sign > 0), key=abs, reverse=True)
        for i, pct in enumerate(chain):
            out *= 1 + pct / 100 * stacking_penalty(i)
    return out


class Sde:
    def __init__(self, zip_path: str) -> None:
        z = zipfile.ZipFile(zip_path)

        def rows(name: str):
            with z.open(name) as f:
                for line in f:
                    yield json.loads(line)

        self.build = next(rows("_sde.jsonl")).get("buildNumber")
        attr_names = {r["_key"]: r["name"] for r in rows("dogmaAttributes.jsonl")}
        self.effects = {r["_key"]: r for r in rows("dogmaEffects.jsonl")}
        self.attr_names = attr_names
        self.by_name: dict[str, int] = {}
        self.type_names: dict[int, str] = {}
        self.group_of: dict[int, int] = {}
        for r in rows("types.jsonl"):
            en = r.get("name", {}).get("en")
            self.group_of[r["_key"]] = r.get("groupID")
            if en and r.get("published"):
                self.by_name.setdefault(en, r["_key"])
                self.type_names[r["_key"]] = en
        self.dogma: dict[int, dict[str, Any]] = {}
        for r in rows("typeDogma.jsonl"):
            self.dogma[r["_key"]] = {
                "attrs": {attr_names[a["attributeID"]]: a["value"] for a in r.get("dogmaAttributes", [])},
                "effects": [e["effectID"] for e in r.get("dogmaEffects", [])],
            }

    def type_id(self, name: str) -> int:
        if name not in self.by_name:
            raise KeyError(f"Published type not found in SDE: {name}")
        return self.by_name[name]

    def attrs(self, name: str) -> dict[str, float]:
        return self.dogma[self.type_id(name)]["attrs"]

    def modifiers(self, name: str) -> list[dict[str, Any]]:
        out = []
        for eid in self.dogma[self.type_id(name)]["effects"]:
            for m in self.effects.get(eid, {}).get("modifierInfo", []) or []:
                out.append(
                    {
                        **m,
                        "modified": self.attr_names.get(m.get("modifiedAttributeID")),
                        "modifying": self.attr_names.get(m.get("modifyingAttributeID")),
                    }
                )
        return out

    def required_skills(self, name: str) -> list[str]:
        a = self.attrs(name)
        ids = [int(a[k]) for k in ("requiredSkill1", "requiredSkill2", "requiredSkill3") if k in a]
        return [self.type_names[i] for i in ids]


def skill_level(skill: str) -> int:
    if skill.endswith("Specialization"):
        return WEAPON_SPEC_LEVEL
    return SKILL_LEVEL_OVERRIDES.get(skill, SKILL_LEVEL_DEFAULT)


def hull_bonus_percents(sde: Sde, hull: str, attribute: str, skill_ids: set[int]) -> list[float]:
    """Per-level ship bonuses (x ship skill V) and role bonuses on `attribute` for items requiring a skill."""
    a = sde.attrs(hull)
    out = []
    for m in sde.modifiers(hull):
        if m["modified"] != attribute or m.get("skillTypeID") not in skill_ids:
            continue
        value = a.get(m["modifying"], 0.0)
        role = m["modifying"].startswith(("shipBonusRole", "roleBonus")) or m["modifying"] == "maxRangeBonus"
        out.append(value * (1 if role else SHIP_SKILL_LEVEL))
    return out


def module_percents(sde: Sde, fitted: list[tuple[str, int]], attribute: str, weapon_group: int, weapon_skills: set[int]) -> list[float]:
    """Stacking-penalized PostMul/PreMul modifiers from low-slot modules and rigs, as percents."""
    out: list[float] = []
    for name, qty in fitted:
        a = sde.attrs(name)
        for m in sde.modifiers(name):
            if m["modified"] != attribute:
                continue
            applies = (
                m.get("func") == "ItemModifier"  # character missileDamageMultiplier
                or m.get("groupID") == weapon_group
                or m.get("skillTypeID") in weapon_skills
            )
            if applies and m.get("operation") in (0, 4):
                out.extend([(a[m["modifying"]] - 1) * 100] * qty)
    return out


def compute(sde: Sde, fit: dict[str, Any]) -> dict[str, Any]:
    hull, weapon, count, ammo = fit["hull"], fit["weapon"], fit["count"], fit["ammo"]
    hull_a = sde.attrs(hull)
    lows = sum(q for _, q in fit["lows"])
    rigs = sum(q for _, q in fit["rigs"])
    rig_cost = sum(sde.attrs(n).get("upgradeCost", 0) * q for n, q in fit["rigs"])
    if lows > hull_a["lowSlots"] or rigs > hull_a["rigSlots"] or rig_cost > hull_a["upgradeCapacity"]:
        raise ValueError(f"{hull}: fit exceeds low slots, rig slots or calibration")
    w = sde.attrs(weapon)
    weapon_group_id = sde.group_of[sde.type_id(weapon)]
    req = sde.required_skills(weapon)
    req_ids = {sde.type_id(s) for s in req}
    fitted = fit["lows"] + fit["rigs"]
    is_missile = MISSILE_LAUNCHER_OPERATION in req
    if not is_missile and count > hull_a["turretSlotsLeft"]:
        raise ValueError(f"{hull}: {count} turrets > {hull_a['turretSlotsLeft']} hardpoints")
    if is_missile and count > hull_a["launcherSlotsLeft"]:
        raise ValueError(f"{hull}: {count} launchers > {hull_a['launcherSlotsLeft']} hardpoints")

    charge = sde.attrs(ammo)
    speed = w["speed"] / 1000.0
    if not is_missile:
        dmg_mult = w["damageMultiplier"]
        for skill in req + ["Surgical Strike"]:
            bonus = sde.attrs(skill).get("damageMultiplierBonus")
            if bonus:
                dmg_mult *= 1 + bonus * skill_level(skill) / 100
        for skill in (GUNNERY, "Rapid Firing"):
            sa = sde.attrs(skill)
            per_level = sa.get("turretSpeeBonus", sa.get("rofBonus", 0.0))
            speed *= 1 + per_level * skill_level(skill) / 100
        for pct in hull_bonus_percents(sde, hull, "damageMultiplier", req_ids):
            dmg_mult *= 1 + pct / 100
        for pct in hull_bonus_percents(sde, hull, "speed", req_ids):
            speed *= 1 + pct / 100
        dmg_mult *= penalized(module_percents(sde, fitted, "damageMultiplier", weapon_group_id, req_ids))
        speed *= penalized(module_percents(sde, fitted, "speed", weapon_group_id, req_ids))
        dmg_mult *= 1 + w.get("overloadDamageModifier", 0.0) / 100
        speed *= 1 + w.get("overloadRofBonus", 0.0) / 100
        per_shot = {k: charge.get(k, 0.0) * dmg_mult for k in DAMAGE_ATTRS}
    else:
        charge_req = {sde.type_id(s) for s in sde.required_skills(ammo)}
        skill_mult = 1.0
        for skill in MISSILE_DAMAGE_SKILLS:
            skill_mult *= 1 + sde.attrs(skill)["damageMultiplierBonus"] * skill_level(skill) / 100
        missile_mult = penalized(module_percents(sde, fitted, "missileDamageMultiplier", weapon_group_id, req_ids))
        per_shot = {}
        for k in DAMAGE_ATTRS:
            hull_pct = hull_bonus_percents(sde, hull, k, charge_req)
            per_shot[k] = charge.get(k, 0.0) * skill_mult * missile_mult * math.prod(1 + p / 100 for p in hull_pct)
        rof_skills = list(MISSILE_ROF_SKILLS) + [s for s in req if s.endswith("Specialization")]
        for skill in rof_skills:
            speed *= 1 + sde.attrs(skill)["rofBonus"] * skill_level(skill) / 100
        speed *= penalized(module_percents(sde, fitted, "speed", weapon_group_id, req_ids))
        speed *= 1 + w.get("overloadRofBonus", 0.0) / 100

    volley = sum(per_shot.values()) * count
    return {"volley": volley, "cycle": speed, "dps": volley / speed}


def eft_text(fit: dict[str, Any], label: str) -> str:
    lines = [f"[{fit['hull']}, {label}]"]
    for name, qty in fit["lows"]:
        lines += [name] * qty
    lines.append("")
    if fit.get("mids"):
        lines.extend([*fit["mids"], ""])
    lines += [f"{fit['weapon']}, {fit['ammo']}"] * fit["count"]
    lines.append("")
    for name, qty in fit["rigs"]:
        lines += [name] * qty
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--sde-zip", default=os.environ.get("EVE_SDE_ZIP", ""))
    parser.add_argument("--presets", default="src/data/attacker-presets.json")
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--date", default=date.today().isoformat())
    args = parser.parse_args()
    if not args.sde_zip:
        print("Error: --sde-zip (or EVE_SDE_ZIP) is required.", file=sys.stderr)
        return 1

    sde = Sde(args.sde_zip)

    path = Path(args.presets)
    data = json.loads(path.read_text(encoding="utf-8"))
    rows = []
    for preset in data["presets"]:
        fit = FITS.get(preset["id"])
        if fit is None:
            raise KeyError(f"No fit defined for attacker preset {preset['id']}")
        if sde.type_id(fit["hull"]) != preset["shipTypeId"] or sde.type_id(fit["ammo"]) != preset["defaultAmmoTypeId"]:
            raise ValueError(f"{preset['id']}: hull or default ammo does not match the preset")
        out = compute(sde, fit)
        rows.append((preset["id"], preset["dps"], round(out["dps"]), preset["volley"], round(out["volley"]), preset["cycleTimeSec"], round(out["cycle"], 3)))
        preset["dps"] = round(out["dps"], 1)
        preset["volley"] = round(out["volley"], 1)
        preset["cycleTimeSec"] = round(out["cycle"], 3)
        preset["overheated"] = True
        preset["eftFitText"] = eft_text(fit, preset["label"]["en"])
        lows = ", ".join(f"{q}x {n}" for n, q in fit["lows"])
        rigs = " + ".join(n for n, _ in fit["rigs"])
        extra = f" Torpedo flight delay {preset['flightTimeSec']} s." if preset["flightTimeSec"] > 0 else ""
        preset["provenance"] = {
            "source": "sde-dogma",
            "sdeBuild": sde.build,
            "verifiedAt": args.date,
            "assumptions": (
                f"gank-standard skills (All V except Weapon Specialization III, Surgical Strike III; 0% implants); "
                f"{fit['count']}x {fit['weapon']}, {fit['ammo']}, {lows}, rigs {rigs}; "
                f"all weapons overheated. Computed by scripts/build_attacker_presets.py.{extra}{fit.get('note', '')}"
            ),
        }

    print(f"{'preset':18} {'dps':>11} {'volley':>13} {'cycle':>13}")
    for pid, d0, d1, v0, v1, c0, c1 in rows:
        print(f"{pid:18} {d0:>5}->{d1:<5} {v0:>6}->{v1:<6} {c0:>5}->{c1:<6}")
    if args.write:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
        print(f"Updated {path}")
    else:
        print("Dry run: pass --write to update the presets file.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
