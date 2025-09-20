import Phaser from 'phaser';
import { COLORS } from '../config';

export class AssetLoader {
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Create solid color sprites for game assets
   * Since we're using solid colors, we'll create simple geometric shapes
   */
  createSolidColorAssets(): void {
    // Create player sprite (blue rectangle)
    this.scene.add.graphics()
      .fillStyle(COLORS.PLAYER)
      .fillRect(0, 0, 32, 32)
      .generateTexture('player', 32, 32);

    // Create ore block sprite (brown rectangle)
    this.scene.add.graphics()
      .fillStyle(COLORS.ORE_BLOCK)
      .fillRect(0, 0, 40, 40)
      .generateTexture('ore-block', 40, 40);

    // Create portal sprite (orange circle with glow effect)
    this.scene.add.graphics()
      .fillStyle(COLORS.PORTAL)
      .fillCircle(25, 25, 25)
      .lineStyle(3, COLORS.PORTAL, 0.6)
      .strokeCircle(25, 25, 30)
      .generateTexture('portal', 60, 60);

    // Create safe zone background tile (green pattern)
    this.scene.add.graphics()
      .fillStyle(COLORS.SAFE_ZONE)
      .fillRect(0, 0, 64, 64)
      .fillStyle(0x2ecc71, 0.3)
      .fillRect(8, 8, 48, 48)
      .generateTexture('safe-zone-bg', 64, 64);

    // Create mining zone background tile (brown/earth pattern)
    this.scene.add.graphics()
      .fillStyle(0x8b4513)
      .fillRect(0, 0, 64, 64)
      .fillStyle(0x654321, 0.5)
      .fillRect(16, 16, 32, 32)
      .generateTexture('mining-zone-bg', 64, 64);

    // Create forge zone background tile (orange/fire pattern)
    this.scene.add.graphics()
      .fillStyle(0xd35400)
      .fillRect(0, 0, 64, 64)
      .fillStyle(COLORS.PORTAL, 0.4)
      .fillRect(12, 12, 40, 40)
      .generateTexture('forge-zone-bg', 64, 64);

    // Create combat zone background tile (red/danger pattern)
    this.scene.add.graphics()
      .fillStyle(0x7f1d1d)
      .fillRect(0, 0, 64, 64)
      .fillStyle(COLORS.DANGER_ZONE, 0.3)
      .fillRect(20, 20, 24, 24)
      .generateTexture('combat-zone-bg', 64, 64);

    // Create victory zone background tile (gold/victory pattern)
    this.scene.add.graphics()
      .fillStyle(0xf1c40f)
      .fillRect(0, 0, 64, 64)
      .fillStyle(0xf39c12, 0.4)
      .fillRect(10, 10, 44, 44)
      .generateTexture('victory-zone-bg', 64, 64);

    // Create danger zone background (red rectangle)
    this.scene.add.graphics()
      .fillStyle(COLORS.DANGER_ZONE, 0.3)
      .fillRect(0, 0, 64, 64)
      .generateTexture('danger-zone-bg', 64, 64);

    // Create enemy sprite (red rectangle with border)
    this.scene.add.graphics()
      .fillStyle(COLORS.DANGER_ZONE)
      .fillRect(0, 0, 28, 28)
      .lineStyle(2, 0xff0000)
      .strokeRect(0, 0, 28, 28)
      .generateTexture('enemy', 28, 28);

    // Create weapon sprite (silver/gray sword-like rectangle)
    this.scene.add.graphics()
      .fillStyle(0x95a5a6)
      .fillRect(0, 0, 24, 6)
      .fillRect(10, 6, 4, 12)
      .generateTexture('weapon', 24, 18);

    // Create health potion sprite (red circle)
    this.scene.add.graphics()
      .fillStyle(0xe74c3c)
      .fillCircle(12, 12, 12)
      .fillStyle(0xffffff, 0.3)
      .fillCircle(12, 8, 3)
      .generateTexture('health-potion', 24, 24);

    // Create UI health bar background
    this.scene.add.graphics()
      .fillStyle(COLORS.UI_PRIMARY)
      .fillRect(0, 0, 100, 10)
      .generateTexture('health-bar-bg', 100, 10);

    // Create UI health bar fill
    this.scene.add.graphics()
      .fillStyle(COLORS.SAFE_ZONE)
      .fillRect(0, 0, 100, 10)
      .generateTexture('health-bar-fill', 100, 10);
  }

  /**
   * Preload any external assets (if needed in future)
   */
  preloadAssets(): void {
    // For now, we're using only solid colors
    // This method can be extended for future sprite assets
  }

  /**
   * Get asset key by type for consistent naming
   */
  static getAssetKey(type: AssetType): string {
    const assetKeys: Record<AssetType, string> = {
      player: 'player',
      oreBlock: 'ore-block',
      portal: 'portal',
      safeZone: 'safe-zone-bg',
      miningZone: 'mining-zone-bg',
      forgeZone: 'forge-zone-bg',
      combatZone: 'combat-zone-bg',
      victoryZone: 'victory-zone-bg',
      dangerZone: 'danger-zone-bg',
      enemy: 'enemy',
      weapon: 'weapon',
      healthPotion: 'health-potion',
      healthBarBg: 'health-bar-bg',
      healthBarFill: 'health-bar-fill'
    };
    return assetKeys[type];
  }
}

export type AssetType =
  | 'player'
  | 'oreBlock'
  | 'portal'
  | 'safeZone'
  | 'miningZone'
  | 'forgeZone'
  | 'combatZone'
  | 'victoryZone'
  | 'dangerZone'
  | 'enemy'
  | 'weapon'
  | 'healthPotion'
  | 'healthBarBg'
  | 'healthBarFill';