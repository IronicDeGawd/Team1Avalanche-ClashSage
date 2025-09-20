import { BootScene } from './BootScene';
import { StartMenuScene } from './StartMenuScene';
import { HomeScene } from './HomeScene';
import { MiningScene } from './MiningScene';
import { ForgeScene } from './ForgeScene';
import { CombatScene } from './CombatScene';
import { VictoryScene } from './VictoryScene';

export class SceneRegistry {
  /**
   * Get all scene classes for game configuration
   */
  static getAllScenes(): Array<new () => Phaser.Scene> {
    return [
      BootScene,
      StartMenuScene,
      HomeScene,
      MiningScene,
      ForgeScene,
      CombatScene,
      VictoryScene
    ];
  }

  /**
   * Get scene keys for navigation
   */
  static getSceneKeys(): string[] {
    return [
      'BootScene',
      'StartMenuScene',
      'HomeScene',
      'MiningScene',
      'ForgeScene',
      'CombatScene',
      'VictoryScene'
    ];
  }

  /**
   * Get initial scene key
   */
  static getInitialScene(): string {
    return 'BootScene';
  }

  /**
   * Scene transition mapping
   */
  static getSceneTransitions(): Record<string, string[]> {
    return {
      BootScene: ['StartMenuScene'],
      StartMenuScene: ['HomeScene'],
      HomeScene: ['MiningScene', 'ForgeScene', 'CombatScene', 'VictoryScene'],
      MiningScene: ['HomeScene', 'ForgeScene', 'StartMenuScene'],
      ForgeScene: ['HomeScene', 'CombatScene', 'StartMenuScene'],
      CombatScene: ['HomeScene', 'VictoryScene', 'StartMenuScene'],
      VictoryScene: ['StartMenuScene']
    };
  }

  /**
   * Check if scene transition is valid
   */
  static isValidTransition(fromScene: string, toScene: string): boolean {
    const transitions = this.getSceneTransitions();
    return transitions[fromScene]?.includes(toScene) || false;
  }
}