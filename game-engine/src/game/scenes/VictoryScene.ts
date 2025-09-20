import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';

export class VictoryScene extends BaseScene {
  private player!: Player;
  private safeZone!: Phaser.GameObjects.Arc;
  private shrinkTimer!: Phaser.Time.TimerEvent;
  private zoneRadius = 200;
  private isInSafeZone = true;
  private damageTimer!: Phaser.Time.TimerEvent;
  private timerText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private zoneRadiusText!: Phaser.GameObjects.Text;

  constructor() {
    super('VictoryScene');
  }

  protected setupScene(): void {
    // Create victory zone background
    this.add.tileSprite(0, 0, 1000, 600, 'victory-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);

    // Create player
    const playerPos = this.sceneData.playerPosition || { x: 500, y: 400 };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    // Check if this was an auto-transfer
    if ((this.sceneData as any).autoTransfer) {
      this.showAutoTransferMessage();
    }

    // Create shrinking safe zone
    this.createSafeZone();


    // Create UI
    this.createVictoryUI();

    // Start zone shrinking mechanics
    this.startZoneShrinking();

    // Scene description
    this.add.text(500, 50, 'VICTORY SUBNET - Survive the Shrinking Zone', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(500, 80, 'Stay in the green zone or take damage! Zone shrinks every 30 seconds', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);
  }

  private showAutoTransferMessage(): void {
    // Show dramatic auto-transfer message
    const transferText = this.add.text(500, 200, 'FINAL BATTLE BEGINS!', {
      fontSize: '36px',
      color: '#ff0000',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    const subText = this.add.text(500, 250, 'You have been automatically transferred to the Victory Zone', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);

    const statsText = this.add.text(500, 280, 'Survive as long as possible to win!', {
      fontSize: '14px',
      color: '#f39c12'
    }).setOrigin(0.5);

    // Fade out the messages after 5 seconds
    this.time.delayedCall(5000, () => {
      this.tweens.add({
        targets: [transferText, subText, statsText],
        alpha: 0,
        duration: 1000,
        onComplete: () => {
          transferText.destroy();
          subText.destroy();
          statsText.destroy();
        }
      });
    });

    // Add dramatic camera shake
    this.cameras.main.shake(1000, 0.02);
  }

  private createSafeZone(): void {
    // Safe zone visualization (green circle)
    this.safeZone = this.add.circle(500, 300, this.zoneRadius, COLORS.SAFE_ZONE);
    this.safeZone.setAlpha(0.3);
    this.safeZone.setStrokeStyle(4, COLORS.SAFE_ZONE);

    // Danger zone (everything outside safe zone)
    const dangerZone = this.add.circle(500, 300, 400, COLORS.DANGER_ZONE);
    dangerZone.setAlpha(0.1);

    // Zone center marker
    this.add.circle(500, 300, 5, 0xffffff);
  }


  private createVictoryUI(): void {
    // Timer display
    this.timerText = this.add.text(500, 120, '', {
      fontSize: '18px',
      color: '#f39c12'
    }).setOrigin(0.5);

    // Status text
    this.statusText = this.add.text(500, 150, '', {
      fontSize: '14px',
      color: '#e74c3c'
    }).setOrigin(0.5);


    // Zone radius display
    this.zoneRadiusText = this.add.text(700, 120, '', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);
  }

  private startZoneShrinking(): void {
    // Shrink zone every 30 seconds
    this.shrinkTimer = this.time.addEvent({
      delay: GAME_CONSTANTS.ZONE_SHRINK_INTERVAL,
      callback: this.shrinkZone,
      callbackScope: this,
      loop: true
    });

    // Damage timer for being outside safe zone
    this.damageTimer = this.time.addEvent({
      delay: 1000, // Every second
      callback: this.checkZoneDamage,
      callbackScope: this,
      loop: true
    });
  }

  private shrinkZone(): void {
    if (this.zoneRadius <= 50) return; // Minimum zone size

    this.zoneRadius -= 30;

    // Animate zone shrinking
    this.tweens.add({
      targets: this.safeZone,
      radius: this.zoneRadius,
      duration: 2000,
      ease: 'Power2'
    });

    this.statusText.setText('Zone is shrinking!');
    this.time.delayedCall(3000, () => {
      this.statusText.setText('');
    });
  }

  private checkZoneDamage(): void {
    const playerPos = this.player.getPosition();
    const distanceFromCenter = Phaser.Math.Distance.Between(
      playerPos.x, playerPos.y,
      500, 300
    );

    this.isInSafeZone = distanceFromCenter <= this.zoneRadius;

    if (!this.isInSafeZone) {
      this.player.takeDamage(GAME_CONSTANTS.ZONE_DAMAGE_RATE);
      this.statusText.setText('Taking damage outside safe zone!');
      this.statusText.setColor('#e74c3c');
    } else {
      if (this.statusText.text === 'Taking damage outside safe zone!') {
        this.statusText.setText('');
      }
    }
  }

  update(): void {
    this.player.update();
    this.updateUI();
    this.checkVictoryCondition();

    // Update scene data
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory
    });
  }

  private updateUI(): void {
    // Update timer
    const nextShrink = this.shrinkTimer.getRemaining();
    this.timerText.setText(`Next zone shrink: ${Math.ceil(nextShrink / 1000)}s`);

    // Update zone radius display
    this.zoneRadiusText.setText(`Zone Radius: ${this.zoneRadius}m`);

    // Update stat bars and health
    const playerState = this.player.getState();
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }

    // Zone status indicator
    if (this.isInSafeZone) {
      this.statusText.setColor('#27ae60');
      if (this.statusText.text === '') {
        this.statusText.setText('Safe Zone');
      }
    }

    // Check if player is dead
    if (!playerState.isAlive) {
      this.gameOver();
    }
  }

  private checkVictoryCondition(): void {
    // Victory condition: survive with zone radius <= 50
    if (this.zoneRadius <= 50 && this.player.getState().isAlive) {
      this.victory();
    }
  }

  private victory(): void {
    // Stop all timers
    this.shrinkTimer.destroy();
    this.damageTimer.destroy();

    // Victory text
    this.add.text(500, 200, 'VICTORY!', {
      fontSize: '48px',
      color: '#f1c40f'
    }).setOrigin(0.5);

    this.add.text(500, 250, 'You survived the shrinking zone!', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.statusText.setText('You are the champion!');
    this.statusText.setColor('#f1c40f');

    // Victory animation
    this.tweens.add({
      targets: this.player.getSprite(),
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1
    });
  }

  private gameOver(): void {
    this.shrinkTimer.destroy();
    this.damageTimer.destroy();

    this.statusText.setText('Game Over! Returning to Home...');

    this.time.delayedCall(3000, () => {
      this.transitionToScene('HomeScene', {
        ...this.sceneData,
        playerPosition: { x: 500, y: 300 },
        playerHealth: GAME_CONSTANTS.PLAYER_MAX_HEALTH,
        playerInventory: {},
        playerStats: { weapon: 0, shield: 0, strength: 0, points: 0 } // Reset stats on death
      });
    });
  }

}