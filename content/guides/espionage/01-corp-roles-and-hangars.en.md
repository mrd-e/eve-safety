---
slug: corp-roles-and-hangars
section: espionage
lang: en
order: 1
title: "EVE Corporation Role Trees, Hangar/Wallet Isolation & Blueprint Lockdown Manual"
summary: "A complete technical manual of EVE's corporation role matrix (CEO, Director, Hangar Query/Take 1–7, Wallet Divisions, Audit Log Containers, Structures, and Contract Manager), BPO lockdown votes, and remote heist mechanics."
difficulty: intermediate
tags:
  - corp-roles
  - director
  - hangar-isolation
  - blueprint-lockdown
updatedAt: "2026-12-13"
---

# EVE Corporation Role Trees, Hangar/Wallet Isolation & Blueprint Lockdown Manual

Almost every legendary heist in EVE Online history succeeded not through software exploits, but through total mastery of **corporation role trees, divisional hangar and wallet isolation, container locks, and blueprint voting mechanics.**

Whether you are mapping out which assets can be pulled instantly on Day 1, checking if prized BPOs are locked, or identifying the highest-leverage role combinations inside a target corp, start with this permissions blueprint.

---

## 1. Core Corporation Role Matrix

EVE's permissions are not a crude "Admin vs. Member" toggle—they are a granular tree spanning seven hangars, seven wallets, station containers, contracts, and structures:

| Role / Permission | Scope & Capabilities | Critical Limits & Blind Spots | Risk |
| :--- | :--- | :--- | :---: |
| **CEO** | Absolute top authority: kick Directors, transfer CEO, control unallocated shares/titles, disband corp | Can be ousted via a **Share Hostile Takeover** if they fail to hold majority shares (see our dedicated Share Takeover guide) | **Max** |
| **Director** | Near-CEO power: automatically inherits **Take on all 7 hangars & all 7 wallets**, grants/revokes member titles, manages Upwell structures, creates corp contracts | **Cannot kick the CEO or other Directors**; cannot move vote-locked BPOs; cannot stop the CEO from stripping their roles | **Extreme** |
| **Hangar Take (1–7)** | Directly remove unlocked ships, modules, and minerals from the assigned hangar division | Restricted strictly to the checked division(s); zero wallet access | **High** |
| **Hangar Query (1–7)** | View contents, deposit items, and reference BPOs read-only to launch industry jobs | Cannot withdraw items—the gold-standard safe role for industrialists | **Low** |
| **Container Take (1–7)** | Required to remove items from **Audit Log Secure Containers** inside corp hangars | Even with `Hangar Take`, locked containers remain untouchable without `Container Take` (or password) | **Med-High** |
| **Accountant / Junior Accountant** | Junior = read-only ledger; **Accountant** withdraws full ISK from assigned wallet divisions | Scoped per wallet division (`1–7`) | **High** |
| **Station / Equipment Config** | Manage Upwell fuel bays, online/offline service modules, gunner controls, and trigger unanchoring | Catastrophic leverage: can offline Clone Bays (destroying all resident jump clones & implants) or start a 7-day unanchor | **Extreme** |
| **Contract Manager** | Create and accept corp-owned Item Exchange, Auction, and Courier contracts | **Remote heist multiplier:** paired with `Hangar Take` or Director, enables **contracting entire hangars across New Eden to an external alt without ever docking!** | **High** |
| **Personnel Manager** | Accept applications, invite, and kick regular members | Cannot kick Directors or touch assets, but can admit spies or run internal recruitment cons | **Medium** |

---

## 2. Four Mechanical Nuances Veterans Exploit

### 1. Blueprint Original (BPO) Lockdown Voting
Why do some corporations get stripped bare by a rogue Director yet save tens of billions in researched capital BPOs?
- **How it works:** Shareholders (typically the CEO) can initiate a 24-hour **Blueprint Lockdown Vote** on any BPO inside a corp office hangar. Once passed, the BPO is permanently pinned to that station.
- **Protection:** Locked BPOs remain fully usable for manufacturing and copying, yet **not even a Director or the CEO can move, trade, or contract them** without running a visible **24-hour Unlock Vote** that alerts every shareholder.
- **Heist audit tip:** Always right-click expensive BPOs during reconnaissance to verify whether they are `Locked` or `Unlocked` before calculating your liquid haul.

### 2. Title vs. Direct-Role Overlap
Careless CEOs mix **Titles** (e.g., "Logistics Officer") with manually checked individual roles. When an officer goes inactive or leaves leadership, stripping their Title often leaves stray directly-assigned permissions behind. For patient infiltrators, these forgotten "ghost roles" can remain open long after leadership thinks access was revoked.

### 3. Remote Contracting (90-Second Heists Without Being in System)
With `Director` or `Contract Manager + Hangar Take`, a thief sitting 30 jumps away can open Corp Assets, select every unlocked ship and mineral stack in the home office, and fire a `0 ISK` private contract straight to an outside alt in under 90 seconds.

### 4. Upwell Fuel Bays vs. 7-Day Unanchoring
Fuel blocks and service modules can be pulled or offlined instantaneously, whereas **Unanchoring triggers a loud 7-day countdown and corp-wide notification**. Silent thieves always sweep liquid wallets and unlocked hangars first rather than tipping off leadership early with an unanchor alert.

---

## References

- **CCP Games Help Center:** [Corp Theft Policy](https://support.eveonline.com/hc/en-us/articles/4408459463442-Corp-Theft)
- **EVE University Wiki:** [Corporation Management](https://wiki.eveuniversity.org/Corporation_management) and [Corporation Theft](https://wiki.eveuniversity.org/Corporation_theft)
