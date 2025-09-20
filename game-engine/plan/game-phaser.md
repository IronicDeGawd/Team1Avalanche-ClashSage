

# 🎮 Subnet Saga – Phaser.js Logic

## 1. Scene Flow

We’ll model **phases as Phaser Scenes**:

* `BootScene`: Load assets (sprites, tilesets, UI).
* `HomeScene`: Safe subnet, player spawn.
* `MiningScene`: Block mining, resource collection.
* `ForgeScene`: Crafting interactions.
* `CombatScene`: PvP enabled.
* `VictoryScene`: Final zone shrink + winner.

🔹 **Implementation:**

```js
class BootScene extends Phaser.Scene {
  preload() {
    this.load.image('tiles', 'assets/tiles.png');
    this.load.spritesheet('player', 'assets/player.png', { frameWidth: 32, frameHeight: 32 });
    this.load.image('ore', 'assets/ore.png');
    this.load.image('portal', 'assets/portal.png');
  }

  create() {
    this.scene.start('HomeScene');
  }
}
```

---

## 2. Player System (Movement + State)

* Top-down movement (WASD or arrows).
* Maintain **player state**: `health`, `inventory`, `position`, `currentSubnet`.
* Sync to Colyseus server at intervals.

```js
class Player {
  constructor(scene, x, y) {
    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.health = 100;
    this.inventory = {};
    this.currentSubnet = "home";
  }

  move(cursors) {
    if (cursors.left.isDown) this.sprite.setVelocityX(-160);
    else if (cursors.right.isDown) this.sprite.setVelocityX(160);
    else this.sprite.setVelocityX(0);

    if (cursors.up.isDown) this.sprite.setVelocityY(-160);
    else if (cursors.down.isDown) this.sprite.setVelocityY(160);
    else this.sprite.setVelocityY(0);
  }
}
```

---

## 3. Mining Logic

* Resources (ore blocks) = **interactive objects**.
* When mined, play animation → remove block → add resource to inventory → call **MiningContract.mint()** (via server).

```js
class MiningScene extends Phaser.Scene {
  create() {
    this.ores = this.physics.add.group({ key: 'ore', repeat: 10, setXY: { x: 100, y: 100, stepX: 70 } });
    this.input.keyboard.on('keydown-SPACE', () => {
      this.mineOre();
    });
  }

  mineOre() {
    const ore = this.physics.closest(this.player.sprite, this.ores.getChildren());
    if (Phaser.Math.Distance.BetweenPoints(this.player.sprite, ore) < 50) {
      ore.destroy();
      this.player.inventory['ore'] = (this.player.inventory['ore'] || 0) + 1;
      this.events.emit('mineEvent', { player: this.player.id, resource: 'ore' });
    }
  }
}
```

---

## 4. Teleportation Logic

* Portals = teleport triggers.
* When triggered → UI shows **“Teleporting…”** with delay.
* After delay → scene switches.

```js
class Portal {
  constructor(scene, x, y, targetScene) {
    this.sprite = scene.physics.add.sprite(x, y, 'portal');
    this.targetScene = targetScene;

    scene.physics.add.overlap(scene.player.sprite, this.sprite, () => {
      scene.time.delayedCall(3000, () => { // 3s teleport delay
        scene.scene.start(this.targetScene, { playerData: scene.player });
      });
    });
  }
}
```

---

## 5. PvP Combat Logic

* **Off-chain resolution** handled by server.
* Local Phaser handles hit detection + animation.
* Attacks: SPACE = melee, LEFT CLICK = ranged (if crafted).

```js
class CombatSystem {
  constructor(scene) {
    this.scene = scene;
    this.scene.input.keyboard.on('keydown-SPACE', () => this.attack());
  }

  attack() {
    const enemy = this.scene.physics.closest(this.scene.player.sprite, this.scene.otherPlayers);
    if (enemy && Phaser.Math.Distance.BetweenPoints(this.scene.player.sprite, enemy.sprite) < 50) {
      this.scene.events.emit('attackEvent', { attacker: this.scene.player.id, target: enemy.id, damage: 10 });
    }
  }
}
```

---

## 6. Survival (Shrinking Zone)

* Safe zone = circle shrinking over time.
* Player outside zone = HP drains.

```js
class VictoryScene extends Phaser.Scene {
  create() {
    this.safeZone = new Phaser.Geom.Circle(400, 300, 300);
    this.time.addEvent({
      delay: 5000,
      callback: () => { this.safeZone.radius -= 20; },
      loop: true
    });
  }

  update() {
    if (!this.safeZone.contains(this.player.sprite.x, this.player.sprite.y)) {
      this.player.health -= 1;
    }
  }
}
```

---

## 7. Server/Contract Sync (Off-chain vs On-chain)

* **Off-chain (fast):** movement, combat, animations.
* **On-chain (secure):** mining NFT mint, crafting, teleport logs, elimination, prize payout.
* Phaser events → send JSON → Colyseus → Avalanche contracts.

Example (mining):

```js
this.events.on('mineEvent', (data) => {
  socket.emit('mine', data); // Colyseus server
});
```

---

## 8. Assets Needed

* **Sprites**:

  * Player (idle, walk, attack, death).
  * Ore, wood, crystals.
  * Weapons (sword, bow).
  * Portals.
* **Tilesets**:

  * Home (safe village).
  * Mining caves.
  * Forge temple.
  * Combat plains.
  * Victory arena.
* **UI**:

  * Health bar.
  * Inventory panel.
  * Teleport delay progress bar.

---

✅ With this, you can implement **basic 3–4 player PoC**:

* Move around → mine → teleport → craft → fight → survive.
* Colyseus manages real-time multiplayer.
* Avalanche contracts track scarce resources + fairness.
