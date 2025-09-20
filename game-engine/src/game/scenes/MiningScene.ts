import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

export class MiningScene extends BaseScene {
  private player!: Player;
  private oreBlocks: Array<{ block: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }> = [];
  private portal!: Phaser.GameObjects.Arc;
  private miningText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private isMining = false;

  constructor() {
    super('MiningScene');
  }

  protected setupScene(): void {
    // Create mining zone background
    this.add.tileSprite(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 'mining-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);

    // Create player
    const playerPos = this.sceneData.playerPosition || { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: GAME_CONSTANTS.CANVAS_CENTER_Y };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    // Create ore blocks
    this.createOreBlocks();

    // Create portal back to home
    this.createPortal();

    // Scene description
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 50, 'MINING SUBNET - Collect Resources', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 80, 'Press SPACE near ore blocks to mine\nWalk to portal to return home', {
      fontSize: '12px',
      color: '#95a5a6',
      align: 'center'
    }).setOrigin(0.5);

    // Mining status text
    this.miningText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 550, '', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    // Victory Zone Timer Header (top right)
    this.add.text(990, 20, 'Victory Zone Timer', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(1, 0);

    // Timer display (below header)
    this.timerText = this.add.text(990, 45, '', {
      fontSize: '14px',
      color: '#f39c12'
    }).setOrigin(1, 0);
  }

  private createOreBlocks(): void {
    const orePositions = [
      { x: 200, y: 200 },
      { x: 400, y: 150 },
      { x: 600, y: 200 },
      { x: 800, y: 180 },
      { x: 250, y: 350 },
      { x: 500, y: 400 },
      { x: 750, y: 380 },
      { x: 300, y: 450 },
      { x: 650, y: 500 },
      { x: 450, y: 480 }
    ];

    orePositions.forEach(pos => {
      const oreBlock = this.add.rectangle(pos.x, pos.y, 40, 40, COLORS.ORE_BLOCK);
      this.physics.add.existing(oreBlock, true); // Static body

      // Set ore block depth to be below player (player has depth 100)
      oreBlock.setDepth(10);

      // Add ore label
      const label = this.add.text(pos.x, pos.y - 30, 'ORE', {
        fontSize: '10px',
        color: '#ffffff'
      }).setOrigin(0.5);

      // Set label depth to be above ore block but below player
      label.setDepth(20);

      this.oreBlocks.push({ block: oreBlock, label: label });
    });
  }

  private createPortal(): void {
    // Move portal to bottom left to avoid stat bar clash
    this.portal = this.add.circle(70, 530, 25, COLORS.PORTAL);
    this.add.text(70, 570, 'HOME', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0.5);
  }

  update(): void {
    this.player.update();
    this.handleMining();
    this.checkPortalCollision();
    this.updateTimer();

    // Update scene data
    const playerState = this.player.getState();
    this.updateSceneData({
      playerPosition: playerState.position,
      playerHealth: playerState.health,
      playerInventory: playerState.inventory,
      playerStats: playerState.stats
    });

    // Update stat bars and health
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }
  }

  private handleMining(): void {
    if (this.isMining || !this.player.isSpacePressed()) return;

    // Find nearby ore blocks
    const nearbyOre = this.oreBlocks.find(oreData => {
      if (!oreData.block.active) return false;
      return this.player.checkDistanceTo(oreData.block.x, oreData.block.y) < 50;
    });

    if (nearbyOre) {
      this.startMining(nearbyOre);
    }
  }

  private startMining(oreData: { block: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }): void {
    this.isMining = true;
    this.miningText.setText('Mining ore...');

    // Visual feedback - make ore block pulse
    this.tweens.add({
      targets: oreData.block,
      scaleX: 1.2,
      scaleY: 1.2,
      duration: GAME_CONSTANTS.MINING_DELAY / 4,
      yoyo: true,
      repeat: 3
    });

    // Mining delay
    this.time.delayedCall(GAME_CONSTANTS.MINING_DELAY, () => {
      this.completeMining(oreData);
    });
  }

  private completeMining(oreData: { block: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }): void {
    // Add ore to inventory
    this.player.addToInventory('ore', 1);

    // Remove ore block and its label
    oreData.block.setActive(false).setVisible(false);
    oreData.label.setVisible(false);

    const index = this.oreBlocks.indexOf(oreData);
    if (index > -1) {
      this.oreBlocks.splice(index, 1);
    }

    // Update UI
    const playerState = this.player.getState();
    const oreCount = playerState.inventory.ore || 0;
    this.miningText.setText(`Ore collected! Total: ${oreCount}`);

    this.isMining = false;

    // Clear mining text after 2 seconds
    this.time.delayedCall(2000, () => {
      this.miningText.setText('');
    });
  }

  private checkPortalCollision(): void {
    const distance = this.player.checkDistanceTo(this.portal.x, this.portal.y);

    if (distance < 35) {
      this.showTeleportUI();
    }
  }

  private showTeleportUI(): void {
    this.add.text(500, 250, 'Teleporting to Home in 3 seconds...', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    this.time.delayedCall(GAME_CONSTANTS.TELEPORT_DELAY, () => {
      const playerState = this.player.getState();
      this.transitionToScene('HomeScene', {
        ...this.sceneData,
        playerPosition: { x: 500, y: 300 },
        playerHealth: playerState.health,
        playerInventory: playerState.inventory,
        playerStats: playerState.stats
      });
    });
  }

  private updateTimer(): void {
    const gameTimer = GameTimer.getInstance();
    const timeRemaining = gameTimer.getTimeRemaining();

    if (gameTimer.isTimerActive()) {
      this.timerText.setText(gameTimer.formatTime(timeRemaining));

      // Auto-transfer to victory zone when timer reaches zero
      if (timeRemaining <= 0) {
        this.autoTransferToVictoryZone();
      }
    } else {
      this.timerText.setText('Victory Zone: UNLOCKED');
    }
  }

  private autoTransferToVictoryZone(): void {
    const playerState = this.player.getState();

    // Check if player has enough points for victory zone
    if (playerState.stats.points < 100) {
      // Player fails - not enough points
      const failText = this.add.text(500, 200, 'MISSION FAILED!', {
        fontSize: '36px',
        color: '#ff0000',
        fontStyle: 'bold'
      }).setOrigin(0.5);

      const reasonText = this.add.text(500, 250, `Insufficient Points: ${playerState.stats.points}/100`, {
        fontSize: '18px',
        color: '#ffffff'
      }).setOrigin(0.5);

      const returnText = this.add.text(500, 280, 'Returning to Home Base in 5 seconds...', {
        fontSize: '14px',
        color: '#95a5a6'
      }).setOrigin(0.5);

      this.timerText.setText('Mission Failed - Returning Home');
      this.timerText.setColor('#ff0000');

      // Return to home after 5 seconds
      this.time.delayedCall(5000, () => {
        this.transitionToScene('HomeScene', {
          ...this.sceneData,
          playerPosition: { x: 500, y: 300 },
          playerHealth: GAME_CONSTANTS.PLAYER_MAX_HEALTH,
          playerInventory: {},
          playerStats: { weapon: 0, shield: 0, strength: 0, points: 0 } // Reset on failure
        });
      });
      return;
    }

    // Player has enough points - proceed to victory zone
    const transferText = this.add.text(500, 200, 'FINAL BATTLE BEGINS!', {
      fontSize: '36px',
      color: '#ff0000',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    const subText = this.add.text(500, 250, 'Auto-transferring to Victory Zone in 5 seconds!', {
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.timerText.setText('Victory Zone: Auto-transfer in 5s!');
    this.timerText.setColor('#00ff00');

    // Show countdown for auto-transfer
    let countdown = 5;
    const countdownTimer = this.time.addEvent({
      delay: 1000,
      callback: () => {
        countdown--;
        if (countdown > 0) {
          this.timerText.setText(`Victory Zone: Auto-transfer in ${countdown}s!`);
          subText.setText(`Auto-transferring to Victory Zone in ${countdown} seconds!`);
        } else {
          // Transfer to victory zone after countdown
          this.transitionToScene('VictoryScene', {
            ...this.sceneData,
            playerPosition: playerState.position,
            playerHealth: playerState.health,
            playerInventory: playerState.inventory,
            playerStats: playerState.stats,
            autoTransfer: true
          });
        }
      },
      repeat: 4
    });
  }
}