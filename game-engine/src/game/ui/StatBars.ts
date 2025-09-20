import { COLORS } from '../config';
import { PlayerStats } from '../systems/Player';

export class StatBars {
  private scene: Phaser.Scene;
  private healthBar!: Phaser.GameObjects.Rectangle;
  private weaponBar!: Phaser.GameObjects.Rectangle;
  private shieldBar!: Phaser.GameObjects.Rectangle;
  private strengthBar!: Phaser.GameObjects.Rectangle;
  private pointsText!: Phaser.GameObjects.Text;
  private container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, x: number = 20, y: number = 70) {
    this.scene = scene;
    this.container = this.scene.add.container(x, y);
    this.createStatBars();
  }

  private createStatBars(): void {
    const barWidth = 150;
    const barHeight = 12;
    const spacing = 25;

    // Create health bar elements (at top)
    const healthBg = this.scene.add.rectangle(0, -spacing, barWidth, barHeight, 0x2c3e50).setOrigin(0);
    this.healthBar = this.scene.add.rectangle(0, -spacing, barWidth, barHeight, 0x27ae60).setOrigin(0);
    const healthLabel = this.scene.add.text(-5, -spacing - 15, 'HEALTH', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0);

    // Create weapon bar elements
    const weaponBg = this.scene.add.rectangle(0, 0, barWidth, barHeight, 0x2c3e50).setOrigin(0);
    this.weaponBar = this.scene.add.rectangle(0, 0, barWidth, barHeight, 0xe74c3c).setOrigin(0);
    const weaponLabel = this.scene.add.text(-5, -15, 'WEAPON', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0);

    // Create shield bar elements
    const shieldBg = this.scene.add.rectangle(0, spacing, barWidth, barHeight, 0x2c3e50).setOrigin(0);
    this.shieldBar = this.scene.add.rectangle(0, spacing, barWidth, barHeight, 0x3498db).setOrigin(0);
    const shieldLabel = this.scene.add.text(-5, spacing - 15, 'SHIELD', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0);

    // Create strength bar elements
    const strengthBg = this.scene.add.rectangle(0, spacing * 2, barWidth, barHeight, 0x2c3e50).setOrigin(0);
    this.strengthBar = this.scene.add.rectangle(0, spacing * 2, barWidth, barHeight, 0xf39c12).setOrigin(0);
    const strengthLabel = this.scene.add.text(-5, spacing * 2 - 15, 'STRENGTH', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0);

    // Create points display
    this.pointsText = this.scene.add.text(0, spacing * 3, 'POINTS: 0', {
      fontSize: '14px',
      color: '#f1c40f',
      fontStyle: 'bold'
    }).setOrigin(0);

    // Add all elements to container
    this.container.add([
      healthBg,
      this.healthBar,
      healthLabel,
      weaponBg,
      this.weaponBar,
      weaponLabel,
      shieldBg,
      this.shieldBar,
      shieldLabel,
      strengthBg,
      this.strengthBar,
      strengthLabel,
      this.pointsText
    ]);
  }

  updateStats(stats: PlayerStats): void {
    if (!this.weaponBar || !this.shieldBar || !this.strengthBar || !this.pointsText) {
      console.warn('StatBars not properly initialized');
      return;
    }

    const maxStat = 10;
    const barWidth = 150;

    // Update weapon bar
    const weaponPercent = stats.weapon / maxStat;
    this.weaponBar.scaleX = weaponPercent;

    // Update shield bar
    const shieldPercent = stats.shield / maxStat;
    this.shieldBar.scaleX = shieldPercent;

    // Update strength bar
    const strengthPercent = stats.strength / maxStat;
    this.strengthBar.scaleX = strengthPercent;

    // Update points
    this.pointsText.setText(`POINTS: ${stats.points}`);

    // Change points color based on victory requirement
    if (stats.points >= 100) {
      this.pointsText.setColor('#00ff00'); // Green when enough points
    } else {
      this.pointsText.setColor('#f1c40f'); // Yellow when not enough
    }
  }

  updateHealth(health: number, maxHealth: number = 100): void {
    if (!this.healthBar) {
      console.warn('Health bar not properly initialized');
      return;
    }

    const healthPercent = health / maxHealth;
    this.healthBar.scaleX = healthPercent;

    // Change health bar color based on health
    if (healthPercent > 0.6) {
      this.healthBar.setFillStyle(0x27ae60); // Green
    } else if (healthPercent > 0.3) {
      this.healthBar.setFillStyle(0xf39c12); // Orange
    } else {
      this.healthBar.setFillStyle(0xe74c3c); // Red
    }
  }

  setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  destroy(): void {
    this.container.destroy();
  }
}