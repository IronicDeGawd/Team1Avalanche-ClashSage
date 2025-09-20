import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

export class ForgeScene extends BaseScene {
  private player!: Player;
  private weaponForgeStation!: Phaser.GameObjects.Rectangle;
  private shieldForgeStation!: Phaser.GameObjects.Rectangle;
  private portal!: Phaser.GameObjects.Arc;
  private craftingText!: Phaser.GameObjects.Text;
  private inventoryText!: Phaser.GameObjects.Text;
  private forgeInstructionsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private isCrafting = false;

  constructor() {
    super('ForgeScene');
  }

  protected setupScene(): void {
    // Create forge zone background
    this.add.tileSprite(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 'forge-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);

    // Create player
    const playerPos = this.sceneData.playerPosition || { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: GAME_CONSTANTS.CANVAS_CENTER_Y };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    // Create forge stations
    this.createForgeStations();

    // Create portal back to home
    this.createPortal();

    // Scene description
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 50, 'FORGE SUBNET - Craft Equipment', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 80, 'Press SPACE at forges to craft equipment\nWalk to portal to return home', {
      fontSize: '12px',
      color: '#95a5a6',
      align: 'center'
    }).setOrigin(0.5);

    // Crafting instructions
    this.forgeInstructionsText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 110, 'Weapon Forge: 3 Ore → +1 Weapon\nShield Forge: 2 Ore → +1 Shield', {
      fontSize: '11px',
      color: '#e67e22',
      align: 'center'
    }).setOrigin(0.5);

    // UI texts
    this.craftingText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 500, '', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    this.inventoryText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 530, '', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);

    // Victory Zone Timer Header (top right)
    this.add.text(990, 20, 'Victory Zone Timer', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0);

    // Timer display (below header)
    this.timerText = this.add.text(990, 45, '', {
      fontSize: '14px',
      color: '#f39c12'
    }).setOrigin(1, 0);

    this.updateInventoryDisplay();
  }

  private createForgeStations(): void {
    // Weapon Forge Station (left side)
    this.weaponForgeStation = this.add.rectangle(250, 300, 80, 60, 0x8b4513); // Brown
    this.physics.add.existing(this.weaponForgeStation, true);

    // Weapon forge flame effect (red/orange for weapons)
    this.add.rectangle(250, 280, 40, 20, 0xe74c3c);

    // Weapon forge label
    this.add.text(250, 350, 'WEAPON\nFORGE', {
      fontSize: '14px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Weapon forge anvil details
    this.add.rectangle(230, 320, 15, 15, 0x2c3e50);
    this.add.rectangle(270, 320, 15, 15, 0x2c3e50);

    // Shield Forge Station (right side)
    this.shieldForgeStation = this.add.rectangle(550, 300, 80, 60, 0x8b4513); // Brown
    this.physics.add.existing(this.shieldForgeStation, true);

    // Shield forge flame effect (blue for shields)
    this.add.rectangle(550, 280, 40, 20, 0x3498db);

    // Shield forge label
    this.add.text(550, 350, 'SHIELD\nFORGE', {
      fontSize: '14px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Shield forge anvil details
    this.add.rectangle(530, 320, 15, 15, 0x2c3e50);
    this.add.rectangle(570, 320, 15, 15, 0x2c3e50);
  }

  private createPortal(): void {
    // Move portal to bottom left to avoid stat bar clash
    this.portal = this.add.circle(70, 530, 25, COLORS.PORTAL);
    this.add.text(70, 570, 'HOME', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0.5);
  }

  update(): void {
    this.player.update();
    this.handleCrafting();
    this.checkPortalCollision();
    this.updateInventoryDisplay();
    this.updateTimer();

    // Update scene data
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory,
      playerStats: playerState.stats
    });

    // Update stat bars and health
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }
  }

  private handleCrafting(): void {
    if (this.isCrafting || !this.player.isSpacePressed()) return;

    const weaponDistance = this.player.checkDistanceTo(this.weaponForgeStation.x, this.weaponForgeStation.y);
    const shieldDistance = this.player.checkDistanceTo(this.shieldForgeStation.x, this.shieldForgeStation.y);

    if (weaponDistance < 60) {
      this.attemptWeaponCrafting();
    } else if (shieldDistance < 60) {
      this.attemptShieldCrafting();
    }
  }

  private attemptWeaponCrafting(): void {
    const playerState = this.player.getState();
    const oreCount = playerState.inventory.ore || 0;

    if (oreCount < 3) {
      this.craftingText.setText('Need 3 ore to craft a weapon!');
      this.time.delayedCall(2000, () => this.craftingText.setText(''));
      return;
    }

    if (playerState.stats.weapon >= 10) {
      this.craftingText.setText('Weapon stat is already at maximum (10)!');
      this.time.delayedCall(2000, () => this.craftingText.setText(''));
      return;
    }

    this.startWeaponCrafting();
  }

  private attemptShieldCrafting(): void {
    const playerState = this.player.getState();
    const oreCount = playerState.inventory.ore || 0;

    if (oreCount < 2) {
      this.craftingText.setText('Need 2 ore to craft a shield!');
      this.time.delayedCall(2000, () => this.craftingText.setText(''));
      return;
    }

    if (playerState.stats.shield >= 10) {
      this.craftingText.setText('Shield stat is already at maximum (10)!');
      this.time.delayedCall(2000, () => this.craftingText.setText(''));
      return;
    }

    this.startShieldCrafting();
  }

  private startWeaponCrafting(): void {
    this.isCrafting = true;
    this.craftingText.setText('Forging weapon...');

    // Visual feedback - make weapon forge glow
    this.tweens.add({
      targets: this.weaponForgeStation,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 500,
      yoyo: true,
      repeat: 3
    });

    // Crafting delay
    this.time.delayedCall(2000, () => {
      this.completeWeaponCrafting();
    });
  }

  private startShieldCrafting(): void {
    this.isCrafting = true;
    this.craftingText.setText('Forging shield...');

    // Visual feedback - make shield forge glow
    this.tweens.add({
      targets: this.shieldForgeStation,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 500,
      yoyo: true,
      repeat: 3
    });

    // Crafting delay
    this.time.delayedCall(2000, () => {
      this.completeShieldCrafting();
    });
  }

  private completeWeaponCrafting(): void {
    // Remove 3 ore from inventory
    this.player.removeFromInventory('ore', 3);

    // Add weapon stat
    this.player.addWeaponStat(1);

    // Update UI
    const playerState = this.player.getState();
    this.craftingText.setText(`Weapon upgraded! Weapon stat: ${playerState.stats.weapon}/10`);

    this.isCrafting = false;

    // Clear crafting text after 3 seconds
    this.time.delayedCall(3000, () => {
      this.craftingText.setText('');
    });
  }

  private completeShieldCrafting(): void {
    // Remove 2 ore from inventory
    this.player.removeFromInventory('ore', 2);

    // Add shield stat
    this.player.addShieldStat(1);

    // Update UI
    const playerState = this.player.getState();
    this.craftingText.setText(`Shield upgraded! Shield stat: ${playerState.stats.shield}/10`);

    this.isCrafting = false;

    // Clear crafting text after 3 seconds
    this.time.delayedCall(3000, () => {
      this.craftingText.setText('');
    });
  }

  private updateInventoryDisplay(): void {
    const playerState = this.player.getState();
    const oreCount = playerState.inventory.ore || 0;

    this.inventoryText.setText(`Inventory: ${oreCount} Ore | Stats: W:${playerState.stats.weapon} S:${playerState.stats.shield}`);

    // Update stat bars
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
    }
  }

  private checkPortalCollision(): void {
    const distance = this.player.checkDistanceTo(this.portal.x, this.portal.y);

    if (distance < 35) {
      this.showTeleportUI();
    }
  }

  private showTeleportUI(): void {
    this.add.text(500, 250, 'Teleporting to Home in 3 seconds...', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    this.time.delayedCall(GAME_CONSTANTS.TELEPORT_DELAY, () => {
      const playerState = this.player.getState();
      this.transitionToScene('HomeScene', {
        ...this.sceneData,
        playerPosition: { x: 500, y: 300 },
        playerHealth: playerState.health,
        playerInventory: playerState.inventory,
        playerStats: playerState.stats
      });
    });
  }

  private updateTimer(): void {
    const gameTimer = GameTimer.getInstance();
    const timeRemaining = gameTimer.getTimeRemaining();

    if (gameTimer.isTimerActive()) {
      this.timerText.setText(gameTimer.formatTime(timeRemaining));

      // Auto-transfer to victory zone when timer reaches zero
      if (timeRemaining <= 0) {
        this.autoTransferToVictoryZone();
      }
    } else {
      this.timerText.setText('Victory Zone: UNLOCKED');
    }
  }

  private autoTransferToVictoryZone(): void {
    const playerState = this.player.getState();

    // Check if player has enough points for victory zone
    if (playerState.stats.points < 100) {
      // Player fails - not enough points
      const failText = this.add.text(500, 200, 'MISSION FAILED!', {
        fontSize: '36px',
        color: '#ff0000',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const reasonText = this.add.text(500, 250, `Insufficient Points: ${playerState.stats.points}/100`, {
        fontSize: '18px',
        color: '#ffffff'
      }).setOrigin(0.5);

      const returnText = this.add.text(500, 280, 'Returning to Home Base in 5 seconds...', {
        fontSize: '14px',
        color: '#95a5a6'
      }).setOrigin(0.5);

      this.timerText.setText('Mission Failed - Returning Home');
      this.timerText.setColor('#ff0000');

      // Return to home after 5 seconds
      this.time.delayedCall(5000, () => {
        this.transitionToScene('HomeScene', {
          ...this.sceneData,
          playerPosition: { x: 500, y: 300 },
          playerHealth: GAME_CONSTANTS.PLAYER_MAX_HEALTH,
          playerInventory: {},
          playerStats: { weapon: 0, shield: 0, strength: 0, points: 0 } // Reset on failure
        });
      });
      return;
    }

    // Player has enough points - proceed to victory zone
    const transferText = this.add.text(500, 200, 'FINAL BATTLE BEGINS!', {
      fontSize: '36px',
      color: '#ff0000',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    const subText = this.add.text(500, 250, 'Auto-transferring to Victory Zone in 5 seconds!', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.timerText.setText('Victory Zone: Auto-transfer in 5s!');
    this.timerText.setColor('#00ff00');

    // Show countdown for auto-transfer
    let countdown = 5;
    const countdownTimer = this.time.addEvent({
      delay: 1000,
      callback: () => {
        countdown--;
        if (countdown > 0) {
          this.timerText.setText(`Victory Zone: Auto-transfer in ${countdown}s!`);
          subText.setText(`Auto-transferring to Victory Zone in ${countdown} seconds!`);
        } else {
          // Transfer to victory zone after countdown
          this.transitionToScene('VictoryScene', {
            ...this.sceneData,
            playerPosition: playerState.position,
            playerHealth: playerState.health,
            playerInventory: playerState.inventory,
            playerStats: playerState.stats,
            autoTransfer: true
          });
        }
      },
      repeat: 4
    });
  }
}