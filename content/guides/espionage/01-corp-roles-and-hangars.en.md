---
slug: corp-roles-and-hangars
section: espionage
lang: en
order: 1
title: "Corporation Roles, Hangar Divisions & Security Audits"
summary: "How EVE Online corporation permissions actually work, why over-privileged roles lead to hangar heists, and how directors audit access safely."
difficulty: intermediate
tags:
  - roles
  - hangars
  - director
  - security
updatedAt: "2026-12-13"
---

# Corporation Roles, Hangar Divisions & Security Audits

Almost every famous EVE Online corporation heist comes down to **role hygiene** rather than technical exploits. Understanding EVE's corporation permission model is essential whether you study espionage mechanics or defend a corporation's assets.

## Core Permission Layers

| Role / Permission | What It Controls | Risk Level |
| :--- | :--- | :---: |
| **Director** | Near-CEO global power: all hangar divisions, all wallet divisions, role grants, structure permissions (except kicking the CEO or disbanding) | **Critical** |
| **Hangar Take (Div 1–7)** | Can remove unlocked items and ships from that specific office hangar division | **High** |
| **Hangar Query (Div 1–7)** | Can view contents and assemble/deliver into a hangar without taking items out | **Low** |
| **Container Take / Unlock** | Controls whether items locked inside station audit-log containers can be removed | **Medium–High** |
| **Accountant / Junior Accountant** | Controls corporate wallet divisions (Junior = view only; Accountant = withdraw) | **High** |

## Common Structural Weaknesses

1. **Title Bloat:** Handing out a single "Officer" or "Veteran" title that bundles `Hangar Take` across all 7 divisions instead of isolating high-value blueprints and capital parts.
2. **Blueprints Left Unlocked:** Storing BPOs (Blueprint Originals) in a shared manufacturing hangar without lockdown votes or a restricted division.
3. **Unchecked Director Sprawl:** Granting full `Director` to industrialists or FCs who only need specific hangar or structure-fuel roles.

## Director Defense & Audit Checklist

- Enforce **least privilege**: keep high-value BPOs, moon goo, and SRP reserves in dedicated divisions restricted to CEO/trusted senior leadership.
- Use **Audit Log Secure Containers** with separate `Query` vs. `Take` permissions for shared corp fittings and ammo.
- Audit ESI/corp role rosters monthly and strip dormant alts or retired officers promptly.
