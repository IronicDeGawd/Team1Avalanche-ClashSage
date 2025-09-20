import { BaseScene } from './BaseScene';
import { COLORS, GAME_CONSTANTS } from '../config';
import { Player } from '../systems/Player';
import { GameTimer } from '../systems/GameTimer';

export class CombatScene extends BaseScene {
  private player!: Player;
  private enemies: Array<{ enemy: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }> = [];
  private portal!: Phaser.GameObjects.Arc;
  private combatText!: Phaser.GameObjects.Text;
  private pointsText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private enemySpawnTimer!: Phaser.Time.TimerEvent;
  private lastAttackTime = 0;
  private attackCooldown = 1000; // 1 second cooldown
  private enemiesKilled = 0;
  private maxEnemiesOnScreen = 8;

  constructor() {
    super('CombatScene');
  }

  protected setupScene(): void {
    // Create combat zone background
    this.add.tileSprite(0, 0, GAME_CONSTANTS.CANVAS_WIDTH, GAME_CONSTANTS.CANVAS_HEIGHT, 'combat-zone-bg')
      .setOrigin(0)
      .setAlpha(0.3);

    // Create player
    const playerPos = this.sceneData.playerPosition || { x: GAME_CONSTANTS.CANVAS_CENTER_X, y: 500 };
    this.player = new Player(this, playerPos.x, playerPos.y, {
      health: this.sceneData.playerHealth || 100,
      inventory: this.sceneData.playerInventory || {},
      position: playerPos,
      stats: this.sceneData.playerStats || { weapon: 0, shield: 0, strength: 0, points: 0 }
    });

    // Create initial enemies
    this.createInitialEnemies();

    // Start enemy spawn timer
    this.startEnemySpawning();

    // Create portal back to home only
    this.createPortal();

    // Create UI
    this.createCombatUI();

    // Scene description
    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 50, 'COMBAT SUBNET - Defeat All Enemies', {
      fontSize: '20px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 80, 'Press SPACE to attack | Defeat enemies for points\n100 points needed for Victory', {
      fontSize: '11px',
      color: '#95a5a6',
      align: 'center'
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

  private createInitialEnemies(): void {
    const enemyPositions = [
      { x: 200, y: 200 },
      { x: 600, y: 200 },
      { x: 300, y: 150 },
      { x: 500, y: 150 }
    ];

    enemyPositions.forEach((pos) => {
      this.spawnEnemyAt(pos.x, pos.y);
    });
  }

  private spawnEnemyAt(x: number, y: number): void {
    if (this.enemies.length >= this.maxEnemiesOnScreen) return;

    const enemy = this.add.rectangle(x, y, 28, 28, 0xe74c3c); // Red enemies
    this.physics.add.existing(enemy);

    // Add enemy health (stored as custom property)
    (enemy as unknown as { health: number; maxHealth: number }).health = 50;
    (enemy as unknown as { health: number; maxHealth: number }).maxHealth = 50;

    // Create enemy label that follows the enemy
    const label = this.add.text(x, y - 25, 'ENEMY', {
      fontSize: '10px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.enemies.push({ enemy, label });

    // Enemy spawn effect
    this.tweens.add({
      targets: enemy,
      scaleX: { from: 0, to: 1 },
      scaleY: { from: 0, to: 1 },
      duration: 300,
      ease: 'Back.easeOut'
    });
  }

  private spawnEnemyWave(): void {
    const currentEnemies = this.enemies.length;
    const spaceAvailable = this.maxEnemiesOnScreen - currentEnemies;

    if (spaceAvailable <= 0) return;

    // Spawn 4-5 enemies at once (wave)
    const enemiesToSpawn = Math.min(4 + Math.floor(Math.random() * 2), spaceAvailable);

    // Random spawn positions around the edges
    const spawnPositions = [
      { x: 100, y: 150 + Math.random() * 300 },
      { x: 700, y: 150 + Math.random() * 300 },
      { x: 150 + Math.random() * 500, y: 100 },
      { x: 150 + Math.random() * 500, y: 500 },
      { x: 120, y: 120 },
      { x: 680, y: 120 },
      { x: 120, y: 480 },
      { x: 680, y: 480 }
    ];

    for (let i = 0; i < enemiesToSpawn; i++) {
      const randomPos = spawnPositions[Math.floor(Math.random() * spawnPositions.length)];
      // Add slight variation to avoid exact overlap
      const offsetX = (Math.random() - 0.5) * 40;
      const offsetY = (Math.random() - 0.5) * 40;
      this.spawnEnemyAt(randomPos.x + offsetX, randomPos.y + offsetY);
    }

    this.combatText.setText(`Enemy wave spawned! (+${enemiesToSpawn} enemies)`);
    this.time.delayedCall(2000, () => {
      if (this.combatText.text.includes('Enemy wave spawned!')) {
        this.combatText.setText('');
      }
    });
  }

  private startEnemySpawning(): void {
    // Spawn enemy waves every 10 seconds
    this.enemySpawnTimer = this.time.addEvent({
      delay: 10000, // 10 seconds
      callback: this.spawnEnemyWave,
      callbackScope: this,
      loop: true
    });
  }

  private createPortal(): void {
    // Move portal to bottom left and change to home portal
    this.portal = this.add.circle(70, 530, 25, COLORS.PORTAL);

    this.add.text(70, 570, 'HOME', {
      fontSize: '12px',
      color: '#ffffff'
    }).setOrigin(0.5);
  }

  private createCombatUI(): void {
    // Combat status text
    this.combatText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 450, '', {
      fontSize: '16px',
      color: '#f39c12'
    }).setOrigin(0.5);

    // Points display
    this.pointsText = this.add.text(GAME_CONSTANTS.CANVAS_CENTER_X, 480, '', {
      fontSize: '14px',
      color: '#f1c40f'
    }).setOrigin(0.5);
  }

  update(): void {
    this.player.update();
    this.handleCombat();
    this.updateEnemyAI();
    this.updateUI();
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
  }

  private handleCombat(): void {
    if (!this.player.isSpacePressed()) return;

    const currentTime = this.time.now;
    if (currentTime - this.lastAttackTime < this.attackCooldown) return;

    this.lastAttackTime = currentTime;

    // Find nearby enemies to attack
    const nearbyEnemies = this.enemies.filter(enemyData => {
      if (!enemyData.enemy.active) return false;
      return this.player.checkDistanceTo(enemyData.enemy.x, enemyData.enemy.y) < 50;
    });

    if (nearbyEnemies.length > 0) {
      this.attackEnemy(nearbyEnemies[0]);
    }
  }

  private attackEnemy(enemyData: { enemy: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }): void {
    const playerState = this.player.getState();
    const weaponStat = playerState.stats.weapon || 0;

    // Base damage + weapon stat bonus
    const damage = GAME_CONSTANTS.ATTACK_DAMAGE + (weaponStat * 15);

    // Deal damage to enemy
    (enemyData.enemy as unknown as { health: number }).health -= damage;

    // Visual feedback
    this.tweens.add({
      targets: enemyData.enemy,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 100,
      yoyo: true
    });

    // Flash enemy red
    enemyData.enemy.setFillStyle(0xff0000);
    this.time.delayedCall(200, () => {
      if (enemyData.enemy.active) enemyData.enemy.setFillStyle(0xe74c3c);
    });

    this.combatText.setText(`Dealt ${damage} damage!`);

    // Check if enemy is defeated
    if ((enemyData.enemy as unknown as { health: number }).health <= 0) {
      this.defeatEnemy(enemyData);
    }

    // Clear combat text
    this.time.delayedCall(1000, () => {
      this.combatText.setText('');
    });
  }

  private defeatEnemy(enemyData: { enemy: Phaser.GameObjects.Rectangle; label: Phaser.GameObjects.Text }): void {
    enemyData.enemy.setActive(false).setVisible(false);
    enemyData.label.setVisible(false);

    // Remove from enemies array
    const enemyIndex = this.enemies.indexOf(enemyData);
    if (enemyIndex > -1) {
      this.enemies.splice(enemyIndex, 1);
    }

    // Award points and strength
    this.player.addPoints(20); // 20 points per enemy
    this.player.addStrengthStat(1); // +1 strength per enemy

    this.enemiesKilled++;

    const playerState = this.player.getState();
    this.combatText.setText(`Enemy defeated! +20 points, +1 strength`);

    // Update stat bars
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
    }

    // Clear combat text after delay
    this.time.delayedCall(2000, () => {
      if (this.combatText.text.includes('Enemy defeated!')) {
        this.combatText.setText('');
      }
    });
  }

  // Remove the allEnemiesDefeated method as portal is always visible now

  private updateEnemyAI(): void {
    // Simple enemy AI - move towards player slowly
    this.enemies.forEach(enemyData => {
      if (!enemyData.enemy.active) return;

      const playerPos = this.player.getPosition();
      const distance = Phaser.Math.Distance.Between(
        enemyData.enemy.x, enemyData.enemy.y,
        playerPos.x, playerPos.y
      );

      // Update label position to follow enemy
      enemyData.label.setPosition(enemyData.enemy.x, enemyData.enemy.y - 25);

      // Move towards player when in range, but slow down when very close
      if (distance < 200) {
        const angle = Phaser.Math.Angle.Between(
          enemyData.enemy.x, enemyData.enemy.y,
          playerPos.x, playerPos.y
        );

        const body = enemyData.enemy.body as Phaser.Physics.Arcade.Body;

        // Slow down when close but keep moving
        const speed = distance < 50 ? 25 : 50;
        body.setVelocity(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed
        );
      } else {
        const body = enemyData.enemy.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(0, 0);
      }

      // Enemy attack when close enough
      if (distance < 45) {
        this.enemyAttackPlayer(enemyData.enemy);
      }
    });
  }

  private enemyAttackPlayer(_enemy: Phaser.GameObjects.Rectangle): void {
    // More reliable damage over time when touching enemy
    if (Math.random() < 0.08) { // 8% chance per frame (4x more likely)
      this.player.takeDamage(5);
      this.combatText.setText('Enemy hit you!');

      this.time.delayedCall(1000, () => {
        if (this.combatText.text === 'Enemy hit you!') {
          this.combatText.setText('');
        }
      });
    }
  }

  private updateUI(): void {
    const playerState = this.player.getState();

    // Update points display
    const hasEnoughPoints = playerState.stats.points >= 100;
    this.pointsText.setText(`Points: ${playerState.stats.points}/100 ${hasEnoughPoints ? '✓' : ''}`);
    this.pointsText.setColor(hasEnoughPoints ? '#00ff00' : '#f1c40f');

    // Update stat bars and health
    if (this.statBars) {
      this.statBars.updateStats(playerState.stats);
      this.statBars.updateHealth(playerState.health);
    }

    // Check if player is dead
    if (!playerState.isAlive) {
      this.gameOver();
    }
  }

  private gameOver(): void {
    this.combatText.setText('Game Over! Returning to Home...');

    this.time.delayedCall(3000, () => {
      this.transitionToScene('HomeScene', {
        ...this.sceneData,
        playerPosition: { x: 500, y: 300 },
        playerHealth: GAME_CONSTANTS.PLAYER_MAX_HEALTH, // Respawn with full health
        playerInventory: {}, // Lose inventory on death
        playerStats: { weapon: 0, shield: 0, strength: 0, points: 0 } // Reset stats on death
      });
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