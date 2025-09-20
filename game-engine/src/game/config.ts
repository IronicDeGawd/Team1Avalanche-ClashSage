import Phaser from 'phaser';
import { SceneRegistry } from './scenes/SceneRegistry';

// Game configuration for Subnet Saga
// Game constants (defined first for use in config)
export const GAME_CONSTANTS = {
  CANVAS_WIDTH: 1000,
  CANVAS_HEIGHT: 600,
  CANVAS_CENTER_X: 500,
  CANVAS_CENTER_Y: 300,
  PLAYER_SPEED: 200,
  MINING_DELAY: 2000,
  TELEPORT_DELAY: 3000,
  ZONE_SHRINK_INTERVAL: 10000,
  PLAYER_MAX_HEALTH: 100,
  ZONE_DAMAGE_RATE: 10,
  ATTACK_DAMAGE: 25
};

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_CONSTANTS.CANVAS_WIDTH,
  height: GAME_CONSTANTS.CANVAS_HEIGHT,
  parent: 'game-container',
  backgroundColor: '#2c3e50',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: SceneRegistry.getAllScenes(),
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    pixelArt: false,
    antialias: true
  }
};


// Color scheme for solid color assets
export const COLORS = {
  PLAYER: 0x3498db,      // Blue
  ORE_BLOCK: 0x8b4513,   // Brown
  PORTAL: 0xf39c12,      // Orange
  SAFE_ZONE: 0x27ae60,   // Green
  DANGER_ZONE: 0xe74c3c, // Red
  UI_PRIMARY: 0x34495e,  // Dark gray
  UI_SECONDARY: 0x95a5a6 // Light gray
};