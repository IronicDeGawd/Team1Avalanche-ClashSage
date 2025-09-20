import { BaseScene } from './BaseScene';
import { GameTimer } from '../systems/GameTimer';
import { GAME_CONSTANTS } from '../config';

export class BootScene extends BaseScene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, GAME_CONSTANTS.CANVAS_CENTER_Y, 'Loading Subnet Saga...', {
      fontSize: '24px',
      color: '#ffffff'
    }).setOrigin(0.5);
  }

  create(): void {
    super.create();
    this.assetLoader.createSolidColorAssets();
    GameTimer.getInstance(this);
    this.time.delayedCall(1000, () => {
      this.transitionToScene('StartMenuScene', {});
    });
  }

  protected setupScene(): void {
    this.add.text(400, 350, 'Initializing game assets...', {
      fontSize: '16px',
      color: '#95a5a6'
    }).setOrigin(0.5);
  }
}