import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

export class HomeScene extends BaseScene {
  private player!: Player;
  private portals: Array<{ portal: Phaser.GameObjects.Arc; target: string; label?: Phaser.GameObjects.Text; blocked?: boolean }> = [];
  private timerText!: Phaser.GameObjects.Text;
  private victoryPortalBlocked = true;

  constructor() {
    super('HomeScene');
  }

  protected setupScene(): void {
    this.add.tileSprite(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 'safe-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);
    const playerPos = this.sceneData.playerPosition || { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: GAME_CONSTANTS.CANVAS_CENTER_Y };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    this.createPortals();
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 50, 'HOME SUBNET - Safe Spawn Area', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 80, 'Walk to portals to travel to other subnets', {
      fontSize: '12px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    this.add.text(990, 20, 'Victory Zone Timer', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0);
    this.timerText = this.add.text(990, 45, '', {
      fontSize: '14px',
      color: '#f39c12'
    }).setOrigin(1, 0);
  }

  private createPortals(): void {
    const miningPortal = this.add.circle(200, 300, 30, COLORS.PORTAL);
    this.add.text(200, 350, 'MINING\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);
    const forgePortal = this.add.circle(800, 300, 30, COLORS.PORTAL);
    this.add.text(800, 350, 'FORGE\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);
    const combatPortal = this.add.circle(GAME_CONSTANTS.CANVAS_CENTER_X, 200, 30, COLORS.PORTAL);
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 150, 'COMBAT\nSUBNET', {
      fontSize: '12px',
      color: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);
    const victoryPortal = this.add.circle(GAME_CONSTANTS.CANVAS_CENTER_X, 450, 30, 0x555555); // Gray when blocked
    const victoryLabel = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 500, 'VICTORY\nSUBNET\n(LOCKED)', {
      fontSize: '12px',
      color: '#888888',
      align: 'center'
    }).setOrigin(0.5);
    this.portals = [
      { portal: miningPortal, target: 'MiningScene' },
      { portal: forgePortal, target: 'ForgeScene' },
      { portal: combatPortal, target: 'CombatScene' },
      { portal: victoryPortal, target: 'VictoryScene', label: victoryLabel, blocked: true }
    ];
  }

  update(): void {
    this.player.update();
    this.updateTimer();
    this.checkPortalCollisions();
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory
    });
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
      if (timeRemaining <= 0 && this.victoryPortalBlocked) {
        this.unlockVictoryPortal();
      }
    } else if (!this.victoryPortalBlocked) {
      this.timerText.setText('Victory Zone: UNLOCKED');
    }
  }

  private unlockVictoryPortal(): void {
    this.victoryPortalBlocked = false;
    const victoryPortalData = this.portals.find(p => p.target === 'VictoryScene');
    if (victoryPortalData) {
      victoryPortalData.blocked = false;
      victoryPortalData.portal.setFillStyle(COLORS.PORTAL);

      if (victoryPortalData.label) {
        victoryPortalData.label.setText('VICTORY\nSUBNET\n(UNLOCKED)');
        victoryPortalData.label.setColor('#ffffff');
      }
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
      let countdown = 5;
      const countdownTimer = this.time.addEvent({
        delay: 1000,
        callback: () => {
          countdown--;
          if (countdown > 0) {
            this.timerText.setText(`Victory Zone: Auto-transfer in ${countdown} seconds!`);
          } else {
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
      this.children.list.forEach(child => {
        if (child instanceof Phaser.GameObjects.Text && child.text.includes('Victory Zone locked')) {
          child.destroy();
        }
      });
    });
  }

  private showTeleportUI(targetScene: string): void {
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