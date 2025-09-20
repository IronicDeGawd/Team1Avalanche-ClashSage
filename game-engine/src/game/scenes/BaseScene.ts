import Phaser from 'phaser';
import { AssetLoader } from '../assets/AssetLoader';
import { GameStateManager } from '../systems/GameState';
import { StatBars } from '../ui/StatBars';
import { PlayerStats } from '../systems/Player';

export interface SceneData {
  playerHealth?: number;
  playerInventory?: { [key: string]: number };
  playerPosition?: { x: number; y: number };
  playerStats?: PlayerStats;
  fromScene?: string;
  autoTransfer?: boolean;
}

export abstract class BaseScene extends Phaser.Scene {
  protected assetLoader!: AssetLoader;
  protected sceneData: SceneData = {};
  protected gameStateManager: GameStateManager;
  protected statBars!: StatBars;

  constructor(key: string) {
    super({ key });
    this.gameStateManager = GameStateManager.getInstance();
  }

  init(data?: SceneData): void {
    this.sceneData = data || {};
  }

  create(): void {
    this.assetLoader = new AssetLoader(this);
    this.gameStateManager.setCurrentScene(this.scene.key);
    this.setupScene();
    this.createUI();
    this.createStatBars();
  }

  protected createStatBars(): void {
    if (this.scene.key !== 'BootScene' && this.scene.key !== 'StartMenuScene') {
      this.statBars = new StatBars(this);
    }
  }

  /**
   * Abstract method to be implemented by each scene
   */
  protected abstract setupScene(): void;

  /**
   * Create common UI elements
   */
  protected createUI(): void {
    // Scene label in bottom right
    this.add.text(990, 590, this.scene.key.toUpperCase(), {
      fontSize: '14px',
      color: '#ffffff'
    }).setOrigin(1, 1);
  }

  /**
   * Transition to another scene with data
   */
  protected transitionToScene(targetScene: string, data?: SceneData): void {
    const transitionData: SceneData = {
      ...this.sceneData,
      ...data,
      fromScene: this.scene.key
    };

    this.scene.start(targetScene, transitionData);
  }

  /**
   * Get current scene data
   */
  protected getSceneData(): SceneData {
    return this.sceneData;
  }

  /**
   * Update scene data
   */
  protected updateSceneData(data: Partial<SceneData>): void {
    this.sceneData = { ...this.sceneData, ...data };
  }
}