import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

export class HomeScene extends BaseScene {
  private player!: Player;
  private portals: Array<{ portal: Phaser.GameObjects.Arc; target: string }> = [];
  private timerText!: Phaser.GameObjects.Text;
  private victoryPortalBlocked = true;

  constructor() {
    super('HomeScene');
  }

  protected setupScene(): void {
    // Create safe zone background
    this.add.tileSprite(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 'safe-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);

    // Create player with scene data
    const playerPos = this.sceneData.playerPosition || { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: GAME_CONSTANTS.CANVAS_CENTER_Y };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    // Create portals to other scenes
    this.createPortals();

    // Scene description
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 50, 'HOME SUBNET - Safe Spawn Area', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 80, 'Walk to portals to travel to other subnets', {
      fontSize: '12px',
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
  }

  private createPortals(): void {
    // Portal to Mining Scene (adjusted for 1000px width)
    const miningPortal = this.add.circle(200, 300, 30, COLORS.PORTAL);
    this.add.text(200, 350, 'MINING\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Portal to Forge Scene (adjusted for 1000px width)
    const forgePortal = this.add.circle(800, 300, 30, COLORS.PORTAL);
    this.add.text(800, 350, 'FORGE\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Portal to Combat Scene (moved down to avoid timer clash)
    const combatPortal = this.add.circle(GAME_CONSTANTS.CANVAS_CENTER_X, 200, 30, COLORS.PORTAL);
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 150, 'COMBAT\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    // Portal to Victory Scene (initially blocked)
    const victoryPortal = this.add.circle(GAME_CONSTANTS.CANVAS_CENTER_X, 450, 30, 0x555555); // Gray when blocked
    const victoryLabel = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 500, 'VICTORY\nSUBNET\n(LOCKED)', {
      fontSize: '12px',
      color: '#888888',
      align: 'center'
    }).setOrigin(0.5);

    // Store portals with their target scenes
    this.portals = [
      { portal: miningPortal, target: 'MiningScene' },
      { portal: forgePortal, target: 'ForgeScene' },
      { portal: combatPortal, target: 'CombatScene' },
      { portal: victoryPortal, target: 'VictoryScene', label: victoryLabel, blocked: true }
    ] as Array<{ portal: Phaser.GameObjects.Arc; target: string; label?: Phaser.GameObjects.Text; blocked?: boolean }>;
  }

  update(): void {
    this.player.update();
    this.updateTimer();
    this.checkPortalCollisions();

    // Update scene data with current player state
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory
    });

    // Update stat bars and health
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }
  }

  private updateTimer(): void {
    const gameTimer = GameTimer.getInstance();
    const timeRemaining = gameTimer.getTimeRemaining();

    if (gameTimer.isTimerActive()) {
      this.timerText.setText(gameTimer.formatTime(timeRemaining));

      // Check if we should unlock the victory portal
      if (timeRemaining <= 0 && this.victoryPortalBlocked) {
        this.unlockVictoryPortal();
      }
    } else if (!this.victoryPortalBlocked) {
      this.timerText.setText('Victory Zone: UNLOCKED');
    }
  }

  private unlockVictoryPortal(): void {
    this.victoryPortalBlocked = false;

    // Find victory portal and update its appearance
    const victoryPortalData = this.portals.find(p => p.target === 'VictoryScene');
    if (victoryPortalData) {
      victoryPortalData.blocked = false;
      victoryPortalData.portal.setFillStyle(COLORS.PORTAL);

      if (victoryPortalData.label) {
        victoryPortalData.label.setText('VICTORY\nSUBNET\n(UNLOCKED)');
        victoryPortalData.label.setColor('#ffffff');
      }

      // Add glow effect
      this.tweens.add({
        targets: victoryPortalData.portal,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 500,
        yoyo: true,
        repeat: 3
      });

      this.timerText.setText('Victory Zone: UNLOCKED - Auto-transfer in 5 seconds!');
      this.timerText.setColor('#00ff00');

      // Show countdown for auto-transfer
      let countdown = 5;
      const countdownTimer = this.time.addEvent({
        delay: 1000,
        callback: () => {
          countdown--;
          if (countdown > 0) {
            this.timerText.setText(`Victory Zone: Auto-transfer in ${countdown} seconds!`);
          } else {
            // Transfer to victory zone after countdown
            const playerState = this.player.getState();
            this.transitionToScene('VictoryScene', {
              ...this.sceneData,
              playerPosition: playerState.position,
              playerHealth: playerState.health,
              playerInventory: playerState.inventory,
              autoTransfer: true
            });
          }
        },
        repeat: 4
      });
    }
  }

  private checkPortalCollisions(): void {
    this.portals.forEach(({ portal, target, blocked }) => {
      const distance = this.player.checkDistanceTo(portal.x, portal.y);

      if (distance < 40) {
        // Block victory zone if timer is still active
        if (target === 'VictoryScene' && blocked) {
          this.showBlockedPortalMessage();
        } else {
          this.showTeleportUI(target);
        }
      }
    });
  }

  private showBlockedPortalMessage(): void {
    const gameTimer = GameTimer.getInstance();
    const timeRemaining = gameTimer.getTimeRemaining();

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 250, `Victory Zone locked for ${gameTimer.formatTime(timeRemaining)}`, {
      fontSize: '16px',
      color: '#ff4444'
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      // Find and remove the message
      this.children.list.forEach(child => {
        if (child instanceof Phaser.GameObjects.Text && child.text.includes('Victory Zone locked')) {
          child.destroy();
        }
      });
    });
  }

  private showTeleportUI(targetScene: string): void {
    // Simple teleport after 3 seconds
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 250, 'Teleporting in 3 seconds...', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    this.time.delayedCall(3000, () => {
      const playerState = this.player.getState();
      this.transitionToScene(targetScene, {
        ...this.sceneData,
        playerPosition: playerState.position,
        playerHealth: playerState.health,
        playerInventory: playerState.inventory
      });
    });
  }
}