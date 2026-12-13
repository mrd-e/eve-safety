---
slug: contract-ui-and-trade-window-traps
section: scamming
lang: en
order: 2
title: "Contract UI Anatomy & Direct Trade Window Traps"
summary: "A deep dive into EVE's Item Exchange contract traps, Fake Contract Chains, packaged-hull blind spots, and Direct Trade last-second edits."
difficulty: beginner
tags:
  - contracts
  - trade-window
  - contract-chain
  - checklist
updatedAt: "2026-12-13"
---

# Contract UI Anatomy & Direct Trade Window Traps

If New Eden's commercial scams are stage magic, then the **Contract Window** and **Direct Trade Window** are the magician's primary props. Most veteran capsuleers who lose billions in Jita aren't ignorant of market prices—they fall victim to high-density UI layouts and muscle memory firing two seconds faster than their eyes.

Below, we dissect the six core UI traps in contracts and direct trades, then distill everything into a zero-miss **8-step checklist** before clicking Accept.

---

## 1. Separating the "Lie Zone" from the "Truth Zone"

Every **Item Exchange Contract** splits cleanly into two parts:

- **The Lie Zone (100% unverified free text):**
  - **Description:** The issuer can write *"5B Quitting EVE Sale — 80% Off!"* or *"Full Deadspace Gila"* with zero validation from the game server.
- **The Truth Zone (System-enforced ground truth):**
  - **Red Text — `You Will Pay`:** Every ISK deducted from your wallet **plus** any item pulled directly out of your current station hangar upon acceptance.
  - **Green Text — `You Will Receive`:** The exact ISK and item manifest you will actually get—including exact quantities, full item names, and `[COPY]` tags.
  - **Location:** The real solar system, security status, and docking facility (NPC station vs. player Upwell structure).

> **UI Principle:** Every contract trap revolves around anchoring the target's eyes on the free-text Description while hiding the real payload inside the system-generated Red Text, Green Text, and Location fields.

---

## 2. Five Classic Contract UI Traps Dissected

### 1. Reversed WTB / WTS Direction ("You Will Pay" Hijack)
- **The Pitch:** Local chat screams *"Fire-selling Gila in Jita 4-4, only `200M`!"*
- **The Trap:** You open the contract, see `200M` and a Gila on screen, and smash Accept—only to realize **`You Will Receive` was empty (or 1 unit of Carbon)** while **`You Will Pay` demanded `200,000,000 ISK` PLUS a Gila (or 500 PLEX) from your own hangar!**
- **Targeted Hangar Sniping Variant:** In Jita 4-4, where thousands of pilots keep PLEX, Skill Injectors, or popular hulls sitting in their hangars, scammers post public contracts demanding `1 × Large Skill Injector` in `You Will Pay` for `100,000 ISK` in `You Will Receive`. If you happen to own one in station, accepting hands it straight over.

### 2. Extra-Zero & Decimal Misdirection (`M` vs. `B`)
- **The Mechanism:** Writing **`1,500,000,000`** (`1.50 Billion`) inside a stream of `150,000,000` (`150.00 Million`) ads. Under countdown pressure, the human brain reads the leading `15` and misses the trailing word or third comma.
- **Instant Counter:** Count commas out loud—two commas = Millions (`M`), three commas = Billions (`B`)—and read the bold unit label in parentheses.

### 3. Fake Contract Chains ("Double-Contract Arbitrage Trap")
Designed specifically for clever traders who think they spotted free money:
1. **Two public contracts drop back-to-back:**
   - **Contract A (Sell):** Alt #1 sells obscure item X for `800M ISK` (real value under `10M`).
   - **Contract B (Want-to-Buy):** Alt #2 simultaneously posts a WTB contract paying **`1.2B ISK`** for item X!
2. **The Bait:** A bystander thinks *"Neither of these idiots checked local—I'll buy A for 800M, fill B for 1.2B, and pocket 400M in ten seconds!"*
3. **The Snap (Two Classic Endings):**
   - **Ending A (Pre-accepted WTB):** The instant you buy Contract A—or a heartbeat before—the scammer's own third alt accepts Contract B, leaving you holding an `800M` paperweight.
   - **Ending B (Quantity or Location Lock):** Contract A sells **1 unit**, while Contract B requires **2 units** (with no second unit available anywhere on the market) or sets delivery at a locked private citadel or deep null-sec station.

### 4. Packaged vs. Assembled Ship Blind Spots
- **Packaged Hulls:** A packaged ship in a contract **cannot contain fitted modules or rigs**. Any contract claiming *"Packaged Officer-Fit Ship — Unpack and Fly!"* is a 100% lie.
- **Assembled Hulls:** Always expand the fitted item tree and inspect high/mid/low slots, rigs, and cargo line by line. Common tricks include swapping a single flagship deadspace module (`Pith X-Type`) for a cheap lookalike (`Pith C-Type` or meta T1) amid a wall of real T2 modules.

### 5. Auction Buyout & 14-Day Escrow Traps
- Advertising *"100M Battleship!"* while linking an **Auction Contract** with a `100M` starting bid, a **`10B` Buyout**, and a 14-day timer. Hasty clicks hit Buyout for `10B`, while normal bidders lock their ISK for two weeks only to be outbid by the scammer's alt before expiry.

---

## 3. Four Old-School Direct Trade Window Tricks

Because station **Direct Trade** (Right-click pilot → Trade) lacks permanent searchable records and clear summary panes, it remains a favorite for close-quarters sleight of hand:

1. **The Last-Second Zero Drop:** Agreeing to `1,000,000,000 ISK`, entering it cleanly, then unchecking Accept with an excuse (*"Oops, forgot to throw in some ammo"*), deleting one zero to **`100,000,000`**, and re-checking while rushing you (*"Hurry, fleet's leaving!"*).
2. **The Lookalike Swap:** Placing a genuine BPO or Large Skill Injector first, then unchecking (*"Wrong container, one sec"*) and dropping back a **BPC** or **Small Skill Injector**.
3. **Twin-Window Baiting:** Negotiating with Pilot A while lookalike Pilot B opens a simultaneous trade window so a distracted player drops valuable cargo into an empty trade box.
4. **Two-Step Split Trades:** EVE's trade window natively supports simultaneous item-for-ISK exchange. Anyone claiming *"My cargo is full / ISK is on my alt, let's do two separate one-way trades"* is 100% scamming.

> **Modern UI Mechanics:** CCP added auto-uncheck and a brief lock cooldown whenever either side edits a Direct Trade window, so direct-trade traps today rely heavily on impatient double-clicking and social distraction.

---

## References

- **EVE University Wiki:** [Contracts](https://wiki.eveuniversity.org/Contracts) and [Scams in EVE Online](https://wiki.eveuniversity.org/Scams_in_EVE_Online)
- **CCP Games Help Center:** [Scams Policy](https://support.eveonline.com/hc/en-us/articles/203218892-Scams)
