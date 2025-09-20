

# 🌀 Subnet Saga – Game Phases & Core Mechanics

## 🎯 Phase-Based Game Flow

1. **Phase 1: Spawn & Exploration (Safe Start)**

   * Players spawn on **Home Subnet**.
   * Can explore, move around, and **learn mechanics safely**.
   * Each player gets **1 free teleport** to any other subnet.
   * No combat in this phase.

2. **Phase 2: Mining & Resource Gathering**

   * **Mining Subnet opens** → players teleport to mine ores/resources.
   * Breaking blocks = resource mint → on-chain (contract call).
   * Resources (e.g., Ore, Wood, Crystals) are stored in player wallet (ERC-1155 or ERC-721).
   * **Gas fees** for mining actions are tied into gameplay (strategic decision: mine more vs save for later).

3. **Phase 3: Crafting & Upgrading**

   * **Forge Subnet opens** → players teleport with mined resources.
   * On-chain crafting contract consumes raw resources → mints upgraded tools/weapons/armor NFTs.
   * Example: 3 Iron Ore + 1 Wood → Iron Sword NFT.
   * Limited slots (max N players at a time) = **scarcity & tension**.
   * Still **no PvP** in Forge subnet → forces trade-off: upgrade vs risk being hunted elsewhere.

4. **Phase 4: Combat & Survival**

   * **Combat Subnet opens**.
   * PvP enabled → fast **off-chain combat logic** for smooth gameplay.
   * Each player attack is resolved by the Colyseus game server (off-chain) but logged on-chain when a player dies.
   * Example:

     * Attack event = (attacker ID, weapon type, damage).
     * Server updates health → when <= 0, call `PlayerRegistry.eliminatePlayer()` contract.
   * Survival pressure = resources deplete faster, no safe zones except Forge.

5. **Phase 5: Endgame – Victory Subnet**

   * **Victory Subnet opens (last 5 min)**.
   * Teleportation requires high **gas fee** (entry cost).
   * Zone shrinks over time (shrinking map mechanic).
   * Last player alive → triggers **Prize Pool payout**.
   * Winner gets **100% of pooled entry fees** (minus gas).

---

## 🌉 Teleportation Logic (ICM Simulation)

* **Teleport Types**

  * **Standard Jump:** 15–30s delay, base gas cost.
  * **Express Jump:** 5–10s delay, 2x gas.
  * **Emergency Jump:** Instant, 5x gas.

* **Implementation Flow**

  1. Player clicks “Teleport” in UI.
  2. Client sends request → Colyseus server.
  3. Server validates request → triggers `TeleportContract` on Avalanche subnet (ICM simulation).
  4. Player avatar disappears → shows “Teleporting…” animation.
  5. After delay → reappears in destination subnet.
  6. On-chain: contract logs teleport event for auditability.

* **Tactical Layer:**

  * Players are **vulnerable during teleport delay** (can’t move/attack).
  * Smart timing = survival edge.

---

## ⚔️ PvP Combat Logic

* **Off-Chain Resolution (Fast & Fair)**

  * Colyseus server manages: player positions, hit detection, damage resolution.
  * Example combat flow:

    1. Player A swings sword → server checks range + cooldown.
    2. If hit → reduce Player B’s health.
    3. Health sync broadcasted to all clients.
    4. If Player B’s health ≤ 0 → elimination triggered.

* **On-Chain Logging**

  * Server calls `PlayerRegistry.eliminatePlayer(address)` when a death occurs.
  * Updates global game state (alive players count).
  * Optional: Reward NFTs/tokens for kills.

---

## 🛡️ Survival Mechanics

* **Health System**

  * Base health = 100 HP.
  * Damage based on weapon NFT tier (wood = 10 dmg, iron = 20, etc.).
  * Healing consumables (Health Potions) craftable/lootable.

* **Resource Management**

  * Gas (AVAX) is not just fees → treated as a **survival resource**.
  * Players without gas = stuck in subnet = higher elimination chance.

* **Shrinking Safe Zone (Victory Subnet)**

  * Map reduces in radius every 60s.
  * Standing outside safe zone = continuous HP drain (to force confrontation).

---

## 🧩 Example Game Session (3–4 Players)

1. **All spawn in Home Subnet** (safe).
2. Players teleport to **Mining Subnet** → mine ores → minted as NFTs.
3. Two players move to **Forge** → craft stronger gear.
4. Another stays in **Mining** too long → ambushed in **Combat Subnet**.
5. Survivors teleport to **Victory Subnet** (paying high gas).
6. Final fight in shrinking map → 1 player remains → triggers **prize payout contract**.

---

👉 This creates **meaningful gameplay phases** (explore → mine → craft → fight → survive), each tethered to **subnet/contract mechanics**, while keeping fast-paced actions (movement & combat) off-chain for performance.

