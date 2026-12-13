---
slug: thin-market-appraisal-and-margin-trading
section: scamming
lang: en
order: 5
title: "Thin-Market Appraisal Traps & the History of Margin Trading Scams"
summary: "How scammers inflate EVE's in-game Estimated Price and third-party appraisals using illiquid items, a retrospective on the legendary Margin Trading scam removed in 2020."
difficulty: intermediate
tags:
  - appraisal-trap
  - market-manipulation
  - margin-trading
  - liquidity
updatedAt: "2026-12-13"
---

# Thin-Market Appraisal Traps & the History of Margin Trading Scams

What catches seasoned capsuleers and aspiring station traders off guard isn't clumsy local spam—it is **blind trust in EVE's market UI and automated appraisal numbers.**

In New Eden's player-driven economy, an item's *asking price* and its *actual liquidation value* can sit worlds apart. Below, we examine the classic **Margin Trading Scam** (retired by CCP in 2020 yet still foundational to understanding fake-arbitrage psychology) and dissect its thriving modern successor: **Thin-Market Price Anchoring**.

---

## 1. History Lesson: The Decade-Long Reign of Margin Trading Scams

Although CCP retired the underlying mechanic in **March 2020**, understanding how Margin Trading scams worked inoculates you against every "guaranteed arbitrage" illusion still active today:

### 1. The Pre-2020 Mechanic
Before the *Broker Relations* update, the **Margin Trading** skill (at Level V) allowed buyers to post public buy orders while putting only **~24% ISK into escrow**—drawing the remaining 76% straight from their wallet only when a seller fulfilled the order.
- **The catch:** If the buyer's wallet lacked the remaining 76% at the moment of sale, **the transaction failed immediately and the buy order self-canceled.**

### 2. The Classic Arbitrage Ambush
1. The scammer picked an obscure, near-worthless storyline or low-tier officer module worth ~`5M ISK`.
2. They posted a **`500M ISK` public Buy Order** in Jita 4-4 with **`Minimum Volume = 2`** (preventing single-unit probes), then transferred all liquid ISK off the character—turning the buy order into a rubber check.
3. Simultaneously, an alt posted two units for sale at **`300M ISK`** each and advertised *"Selling rare deadspace 40% below Jita Buy!"*
4. **The snap:** An eager trader saw `300M Sell` vs. `500M Buy`, bought both units for `600M`, and clicked Sell—only to be greeted by *"Buyer has insufficient funds; order canceled."*

### 3. Scambusting & the March 2020 Patch
Reverse-scammers (*scambusters*) famously farmed Margin Trading scammers by hoarding obscure junk and dumping onto fresh fake buy orders before the scammer emptied their wallet. Ultimately, CCP's **March 2020 *Broker Relations* update** removed *Margin Trading* (converting it into *Advanced Broker Relations*) and required **100% upfront escrow on all buy orders**, ending rubber-check buy orders forever.

---

## 2. The Modern Powerhouse: Thin-Market Price Anchoring

With fake buy orders gone, scammers pivoted to an equally potent illusion: **inflating EVE's Estimated Price and third-party `Jita Sell` appraisals on illiquid items.**

### How the Illusion Is Engineered

1. **Pick Zero-Liquidity Targets:**
   - Liquid staples (PLEX, Gilas, T2 modules) trade thousands of units daily and cannot be cheaply manipulated.
   - Operators select items trading `0–1` units per day: obscure storyline modules, obsolete event collectibles, unpopular low-tier deadspace gear, or niche SKINs.
2. **Corner Supply & Wash-Trade the History:**
   - First, buy out the handful of cheap Jita sell orders for a few million ISK and relist at **`500M–1.5B ISK`**.
   - Second, wash-trade a few units between alts on the open market (paying only modest market taxes) to drag both CCP's **Estimated Price** and 30-day historical averages skyward.
   - Within days, a `3M` paperweight proudly displays **`Estimated Price: 850,000,000 ISK`** in-game and lights up `Jita Sell`-based appraisal tools.
3. **Four Monetization Channels:**
   - **Single-Item "50% Off" Contracts:** *"Est. 850M rare module, urgent sale for 350M!"*
   - **Trojan Horse Inside Fire-Sale Bundles:** Hiding two wash-traded items inside a 60-line hangar dump to bloat the headline appraisal from `200M` to `2.5B`.
   - **Trade-In Collateral:** Offering two *"1.4B est. collector modules"* to cover a `1B` shortfall when buying a real capital ship or faction hull from another player.
   - **Paired With Fake Contract Chains:** Selling the inflated junk on Contract A while an alt waves a fake high-value WTB Contract B beside it.

---

## References

- **CCP Games Dev Blog (March 2020):** *Broker Relations* patch notes (removal of *Margin Trading* partial escrow)
- **EVE University Wiki:** [Scams in EVE Online](https://wiki.eveuniversity.org/Scams_in_EVE_Online) and [Market Guide](https://wiki.eveuniversity.org/Market_guide)
- **r/Eve Archives:** Historical Margin Trading scambusting and thin-market valuation breakdowns
