
# ⚔️ Avalanche Siege: 2D Cross-Chain POC

## 🎮 Game Loop & Logic

### Session Setup (3–4 Players)

1. Players connect via **browser** → wallet login (Metamask / Core Wallet).
2. Game server spawns **1 shared map** (tile-based). Each **zone = subnet**:

   * **Home Zone (Safe)** – spawn, tutorial, free teleport (1x).
   * **Mining Zone** – dig tiles for tokenized resources.
   * **Forge Zone** – craft upgrades, no combat.
   * **Combat Zone** – PvP enabled.
   * **Victory Zone** – unlocks after 5 min, shrinking safe area.

### Core Loop

1. **Explore** map and travel between subnet zones using **ICM teleportation** (off-chain simulated, on-chain if time).
2. **Mine** resources in Mining Zone → trigger **on-chain mining contract** call.

   * UI: tile broken → animation.
   * Backend: server calls Avalanche Subnet contract → resource NFT/minted token assigned.
3. **Craft** upgrades in Forge Zone → consume resources via contract interaction.

   * Example: 3 Iron Ore → Sword NFT.
4. **Battle** in Combat Zone → off-chain combat (fast) but **results logged on-chain** when someone is eliminated.
5. **Finale**: enter Victory Zone → requires gas fee. Last survivor wins prize pool (from entry fees).

---

## 🏗️ Architecture

### Control Flow

* **On-Chain (Contracts on Subnet)**

  * Player registry (session join/leave).
  * Mining logic (resource mint).
  * Crafting logic (upgrade NFTs).
  * Prize pool contract (entry fee + payout).
  * ICM teleport contract (state sync).

* **Off-Chain (Game Server)**

  * Phaser.js client (browser UI).
  * Colyseus server (multiplayer sync, positions, combat resolution).
  * Resource state cache (mirror of on-chain, for speed).
  * Event listener for Avalanche contracts → broadcast to clients.

### Diagram (simplified flow)

```
[ Player Browser ]
   |   Wallet Connect
   v
[ Phaser.js Client ] <--> [ Colyseus Game Server ]
   |                        | 
   |                        |--- Combat, position sync (offchain)
   |                        |
   |-----> Avalanche Subnet Contracts (via ethers.js / avalanche.js)
             - Mining (NFT mint)
             - Crafting (item creation)
             - Teleportation (ICM simulation)
             - Prize Pool payout
```

---

## 🛠️ Tech Stack

### Frontend (Client)

* **Phaser.js** → 2D tile-based engine.
* **ethers.js / avalanche.js** → Web3 contract calls.
* **Metamask / Core Wallet** integration.

### Backend (Server)

* **Node.js + Colyseus** → multiplayer session handling.
* **WebSockets** → real-time communication with clients.
* **Avalanche Subnet RPC** → contract calls.

### Blockchain

* **Avalanche CLI** → create subnets.
* **ICM Teleporter** → simulate cross-chain zone jumps.
* **Smart Contracts (Solidity)**:

  * `PlayerRegistry` – join, leave, session.
  * `ResourceMine` – mine → token/NFT mint.
  * `Forge` – craft → consume resource + mint upgrade NFT.
  * `PrizePool` – collect entry fees + payout winner.
  * `Teleport` – cross-zone move.

---

## ✅ Hackathon Requirements (MVP Target)

* **3–4 players in single map session**.
* Zones mapped to different Avalanche subnets (at least **3 subnets**: Home, Mining, Combat).
* **Mining works on-chain** (resources minted).
* **Crafting works on-chain** (upgrade created).
* **Teleport works via ICM simulation** (event triggered).
* **Combat off-chain** (sync via Colyseus, results logged on-chain if player dies).
* **Victory payout** contract triggered by last survivor.

---

## 🎨 Assets Needed (Minimal Hackathon Scope)

### Visual Assets (2D, tile-based)

* **Tilesets**

  * Ground, rock, ore blocks (Mining Zone).
  * Grass/stone (Home Zone).
  * Forge background (Forge Zone).
  * Arena tiles (Combat Zone).
  * Special "portal" tile (Teleport spots).

* **Sprites**

  * Player avatar (simple 2D character, 4 directions).
  * Tools: pickaxe, sword, shield.
  * Items: ores, crafted weapons, health packs.

* **UI Elements**

  * Wallet connect button.
  * Resource inventory panel.
  * Teleport menu (zones + gas fee).
  * Health bar, status indicators.

### Audio (Optional for hackathon)

* Mining sound (pickaxe hit).
* Crafting sound (anvil).
* Battle sound (sword hit).
* Victory fanfare.

---

## 🏆 Hackathon Demo Flow

1. Players connect wallets → enter session.
2. Spawn in **Home Zone**.
3. Move to **Mining Zone** → break rocks → resources appear in wallet (NFTs).
4. Move to **Forge Zone** → craft sword using mined ore (contract interaction).
5. Move to **Combat Zone** → fight (off-chain resolution). Eliminated players’ state logged on-chain.
6. Final player teleports to **Victory Zone** → pays entry fee → prize pool distributed.

---

⚡ This keeps the **on-chain parts meaningful but lightweight** (mining, crafting, prize pool), while **off-chain parts handle real-time multiplayer** (combat, movement).
