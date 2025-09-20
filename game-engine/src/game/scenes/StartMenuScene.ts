import { BaseScene } from './BaseScene';
import { GAME_CONSTANTS } from '../config';
import { GameTimer } from '../systems/GameTimer';

export class StartMenuScene extends BaseScene {
  private startText!: Phaser.GameObjects.Text;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private isStarting = false;

  constructor() {
    super('StartMenuScene');
  }

  protected setupScene(): void {
    const gameTimer = GameTimer.getInstance();
    gameTimer.reset();
    this.add.rectangle(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 0x2c3e50)
      .setOrigin(0);

    // Game title
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 150, 'SUBNET SAGA', {
      fontSize: '48px',
      color: '#f39c12',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 200, 'Cross-Chain Survival Adventure', {
      fontSize: '18px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    this.startText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 300, 'Press SPACE to Start Game', {
      fontSize: '24px',
      color: '#3498db'
    }).setOrigin(0.5);
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 380, 'OBJECTIVE: Collect 100 points to access Victory Zone', {
      fontSize: '16px',
      color: '#e74c3c',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 420, 'CONTROLS:', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 445, 'WASD or Arrow Keys - Move', {
      fontSize: '12px',
      color: '#95a5a6'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 465, 'SPACE - Interact/Attack/Mine', {
      fontSize: '12px',
      color: '#95a5a6'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 485, 'Walk into portals to travel between zones', {
      fontSize: '12px',
      color: '#95a5a6'
    }).setOrigin(0.5);
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 520, 'ZONES:', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(250, 545, '🏠 HOME - Base operations', {
      fontSize: '11px',
      color: '#95a5a6'
    }).setOrigin(0);

    this.add.text(250, 560, '⛏️ MINING - Collect ore resources', {
      fontSize: '11px',
      color: '#95a5a6'
    }).setOrigin(0);

    this.add.text(550, 545, '🔨 FORGE - Craft equipment', {
      fontSize: '11px',
      color: '#95a5a6'
    }).setOrigin(0);

    this.add.text(550, 560, '⚔️ COMBAT - Fight enemies for points', {
      fontSize: '11px',
      color: '#95a5a6'
    }).setOrigin(0);
    this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.tweens.add({
      targets: this.startText,
      alpha: { from: 1, to: 0.5 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  update(): void {
    if (this.isStarting) return;

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.startGame();
    }
  }

  private startGame(): void {
    this.isStarting = true;
    this.tweens.killTweensOf(this.startText);
    this.startText.setAlpha(1);
    this.startText.setText('Starting Game...');
    const gameTimer = GameTimer.getInstance();
    gameTimer.startTimer();
    this.time.delayedCall(1000, () => {
      this.transitionToScene('HomeScene', {
        playerPosition: { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: GAME_CONSTANTS.CANVAS_CENTER_Y },
        playerHealth: GAME_CONSTANTS.PLAYER_MAX_HEALTH,
        playerInventory: {},
        playerStats: { weapon: 0, shield: 0, strength: 0, points: 0 }
      });
    });
  }
}