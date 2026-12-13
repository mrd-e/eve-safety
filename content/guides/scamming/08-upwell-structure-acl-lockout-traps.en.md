---
slug: upwell-structure-acl-lockout-traps
section: scamming
lang: en
order: 8
title: "Upwell Structure ACL Lockout Traps: Mechanics & Corp-Only Lockdown Mastery"
summary: "A deep technical breakdown of modern high-sec's cleanest non-violent courier trap—revoking Upwell Structure docking ACLs mid-contract—including the neutral-alt 'Deliver To' rescue trick, why corp-only locks defeat it."
difficulty: intermediate
tags:
  - upwell-structures
  - acl-lockout
  - courier-scam
  - docking-access
updatedAt: "2026-12-13"
---

# Upwell Structure ACL Lockout Traps: Mechanics & Corp-Only Lockdown Mastery

Before CCP introduced **Upwell Structures** (Raitarus, Athanors, Astrahuses, Fortizars, Keepstars) in 2016, finishing a high-sec courier contract was straightforward: dodge gankers, reach the NPC station, dock, and collect your pay.

Upwell structures handed **docking permissions** directly to players—and birthed modern high-sec's most surgical, zero-violence, zero-sec-status-loss trap: the **Upwell Structure ACL Lockout Scam**.

---

## 1. Under the Hood: How Access Control Lists (ACLs) Slam the Door in One Second

1. **Instantaneous Profile Updates:** A structure owner (or authorized corp member) can edit the citadel's docking **Access Control List (ACL)** at any moment. Banning a specific pilot, banning their corporation, or removing `Public` docking takes effect **within seconds**.
2. **Couriers Require Items Inside the Target Structure:** To complete a courier contract, the courier package must sit inside the accepting pilot's hangar (or Deliveries hangar) at the destination citadel. If docking access is revoked mid-transit, flying to `0 km` on the tether simply flashes: **`Access Denied.`**
3. **No Unwrapping, No Rerouting:** You cannot break the courier wrap (instant failure + collateral loss) and you cannot divert to a nearby NPC station. When the timer runs out, your **`2B–5B ISK` collateral** transfers cleanly to the scammer—without a single shot fired.

---

## 2. How the Trap Is Built (Operator Playbook)

1. **Anchor a Cheap Bait Structure:** Drop an inexpensive **Raitaru** or **Astrahus** (`1B–2B` hull) 1–3 jumps from Jita 4-4 inside cozy `0.8–0.9` high-sec (higher security lowers hauler suspicion) and set docking to **Public** so pre-accept checks look completely safe.
2. **Post an Irresistible Short-Hop Contract:** Jita 4-4 → that `0.8` citadel, **`30M–80M` reward**, **`2B–5B` collateral**, `1` unit of Carbon inside, and a short completion timer (hours to 1 day) to limit rescue attempts.
3. **Revoke Docking the Moment It's Accepted:** Once the hauler clicks Accept, the issuer immediately either blacklists the hauler's character/corp—or switches the entire structure to **Corp-Only Docking**.
4. **Collect Collateral (Plus Optional "Unlock Fee" Double-Dip):** When the stranded hauler messages in panic, some scammers even offer to "fix the ACL bug" for an extra `500M` fee—pocket the `500M`, and keep the door welded shut anyway.

---

## 3. Sealing the Neutral-Alt Loophole: Why Veteran Operators Lock to `Corp-Only`

Before hitting Fail Contract, immediately test whether the scammer left public docking open for other pilots:

1. Fly a **completely unaffiliated neutral alt** (different NPC corp, no shared affiliation) to the destination system and attempt to dock at the bait citadel.
2. **Case A — Your neutral alt CAN dock (the scammer only blacklisted your hauler/corp):** **You can rescue your collateral!**
   - Hand the **unopened courier wrap** to your neutral alt at an NPC station (via Direct Trade or sub-contract).
   - Dock your neutral alt inside the bait Upwell structure, right-click the courier wrap in inventory, and choose **`Deliver To...` → enter your main hauler's character name**.
   - The wrap now sits inside your hauler's **Deliveries hangar** at the destination! Your hauler can then open the contract remotely (even from space or another station) and click **`Complete Contract`**—rescuing **100% of your collateral**!
3. **Case B — The scammer flipped the entire structure to `Corp-Only` docking:** **Game over.** No neutral alt can dock to run `Deliver To...`. Write off the collateral immediately and **never pay a single ISK in "unlock ransom."**

> **Operator Rule:** Blocking only the hauler's character leaves the neutral-alt `Deliver To` loophole open. Flipping the docking profile to `Corp-Only` seals the structure against every external character.

---

## References

- **Haulers Channel Safety Manual:** Upwell ACL lockout audits and the neutral-alt `Deliver To` rescue workflow
- **EVE University Wiki:** [Upwell Structures — Access Lists](https://wiki.eveuniversity.org/Upwell_structures) and [Hauling](https://wiki.eveuniversity.org/Hauling)
- **CCP Games Help Center:** [Scams Policy](https://support.eveonline.com/hc/en-us/articles/203218892-Scams)
