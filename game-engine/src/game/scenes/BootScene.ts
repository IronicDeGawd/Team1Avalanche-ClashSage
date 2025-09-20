import { BaseScene } from './BaseScene';
import { GameTimer } from '../systems/GameTimer';
import { GAME_CONSTANTS } from '../config';

export class BootScene extends BaseScene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    // Create loading text
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, GAME_CONSTANTS.CANVAS_CENTER_Y, 'Loading Subnet Saga...', {
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);
  }

  create(): void {
    super.create();

    // Generate all solid color assets
    this.assetLoader.createSolidColorAssets();

    // Initialize game timer
    const gameTimer = GameTimer.getInstance(this);
    gameTimer.start({
      onComplete: () => {
        // Auto-transfer to Victory zone after 2 minutes
        console.log('Auto-transferring to Victory zone');
      },
      onWarning: (timeRemaining) => {
        console.log(`Warning: ${GameTimer.getInstance().formatTime(timeRemaining)} until Victory zone`);
      }
    });

    // Add a brief delay then transition to home scene
    this.time.delayedCall(1000, () => {
      this.transitionToScene('HomeScene', {
        playerHealth: 100,
        playerInventory: {},
        playerPosition: { x: 400, y: 300 }
      });
    });
  }

  protected setupScene(): void {
    // Boot scene specific setup
    this.add.text(400, 350, 'Initializing game assets...', {
      fontSize: '16px',
      color: '#95a5a6'
    }).setOrigin(0.5);
  }
}