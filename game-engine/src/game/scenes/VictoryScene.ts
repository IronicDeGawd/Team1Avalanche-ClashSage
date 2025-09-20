import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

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
    this.add.tileSprite(0, 0, 1000, 600, 'victory-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);
    const playerPos = this.sceneData.playerPosition || { x: 500, y: 400 };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });
    if (this.sceneData.autoTransfer) {
      this.showAutoTransferMessage();
    }

    this.createSafeZone();
    this.createVictoryUI();
    this.startZoneShrinking();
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
    this.cameras.main.shake(1000, 0.02);
  }

  private createSafeZone(): void {
    this.safeZone = this.add.circle(500, 300, this.zoneRadius, COLORS.SAFE_ZONE);
    this.safeZone.setAlpha(0.3);
    this.safeZone.setStrokeStyle(4, COLORS.SAFE_ZONE);
    const dangerZone = this.add.circle(500, 300, 400, COLORS.DANGER_ZONE);
    dangerZone.setAlpha(0.1);
    this.add.circle(500, 300, 5, 0xffffff);
  }


  private createVictoryUI(): void {
    this.timerText = this.add.text(500, 120, '', {
      fontSize: '18px',
      color: '#f39c12'
    }).setOrigin(0.5);
    this.statusText = this.add.text(500, 150, '', {
      fontSize: '14px',
      color: '#e74c3c'
    }).setOrigin(0.5);
    this.zoneRadiusText = this.add.text(700, 120, '', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);
  }

  private startZoneShrinking(): void {
    this.shrinkTimer = this.time.addEvent({
      delay: GAME_CONSTANTS.ZONE_SHRINK_INTERVAL,
      callback: this.shrinkZone,
      callbackScope: this,
      loop: true
    });
    this.damageTimer = this.time.addEvent({
      delay: 1000, // Every second
      callback: this.checkZoneDamage,
      callbackScope: this,
      loop: true
    });
  }

  private shrinkZone(): void {
    if (this.zoneRadius <= 50) return;

    this.zoneRadius -= 30;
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
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory
    });
  }

  private updateUI(): void {
    const nextShrink = this.shrinkTimer.getRemaining();
    this.timerText.setText(`Next zone shrink: ${Math.ceil(nextShrink / 1000)}s`);
    this.zoneRadiusText.setText(`Zone Radius: ${this.zoneRadius}m`);
    const playerState = this.player.getState();
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }
    if (this.isInSafeZone) {
      this.statusText.setColor('#27ae60');
      if (this.statusText.text === '') {
        this.statusText.setText('Safe Zone');
      }
    }
    if (!playerState.isAlive) {
      this.gameOver();
    }
  }

  private checkVictoryCondition(): void {
    if (this.zoneRadius <= 50 && this.player.getState().isAlive) {
      this.victory();
    }
  }

  private victory(): void {
    this.shrinkTimer.destroy();
    this.damageTimer.destroy();
    this.add.text(500, 200, 'VICTORY!', {
      fontSize: '48px',
      color: '#f1c40f'
    }).setOrigin(0.5);

    this.add.text(500, 250, 'You survived the shrinking zone!', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(500, 300, 'Returning to Start Menu in 5 seconds...', {
      fontSize: '14px',
      color: '#95a5a6'
    }).setOrigin(0.5);

    this.statusText.setText('You are the champion!');
    this.statusText.setColor('#f1c40f');
    this.tweens.add({
      targets: this.player.getSprite(),
      scaleX: 1.2,
      scaleY: 1.2,
      duration: 500,
      yoyo: true,
      repeat: 4
    });
    const gameTimer = GameTimer.getInstance();
    gameTimer.reset();

    this.time.delayedCall(5000, () => {
      this.transitionToScene('StartMenuScene', {});
    });
  }

  private gameOver(): void {
    this.shrinkTimer.destroy();
    this.damageTimer.destroy();

    this.statusText.setText('Game Over! Returning to Start Menu...');
    const gameTimer = GameTimer.getInstance();
    gameTimer.reset();

    this.time.delayedCall(3000, () => {
      this.transitionToScene('StartMenuScene', {});
    });
  }

}