import { COLORS, GAME_CONSTANTS } from '../config';

export interface PlayerStats {
  weapon: number;
  shield: number;
  strength: number;
  points: number;
}

export interface PlayerState {
  health: number;
  inventory: Record<string, number>;
  position: { x: number; y: number };
  isAlive: boolean;
  stats: PlayerStats;
}

export class Player {
  private sprite!: Phaser.GameObjects.Rectangle;
  private body!: Phaser.Physics.Arcade.Body;
  private scene: Phaser.Scene;
  private state: PlayerState;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: Record<string, Phaser.Input.Keyboard.Key>;
  private spaceKey!: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene, x: number, y: number, initialState?: Partial<PlayerState>) {
    this.scene = scene;
    this.state = {
      health: GAME_CONSTANTS.PLAYER_MAX_HEALTH,
      inventory: {},
      position: { x, y },
      isAlive: true,
      stats: {
        weapon: 0,
        shield: 0,
        strength: 0,
        points: 0
      },
      ...initialState
    };

    this.createSprite();
    this.setupControls();
  }

  private createSprite(): void {
    this.sprite = this.scene.add.rectangle(
      this.state.position.x,
      this.state.position.y,
      32,
      32,
      COLORS.PLAYER
    );

    // Set player depth to ensure it appears above other game objects
    this.sprite.setDepth(100);

    this.scene.physics.add.existing(this.sprite);
    this.body = this.sprite.body as Phaser.Physics.Arcade.Body;
    this.body.setCollideWorldBounds(true);
  }

  private setupControls(): void {
    this.cursors = this.scene.input.keyboard!.createCursorKeys();
    this.wasdKeys = this.scene.input.keyboard!.addKeys('W,S,A,D') as Record<string, Phaser.Input.Keyboard.Key>;
    this.spaceKey = this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update(): void {
    this.handleMovement();
    this.updatePosition();
  }

  private handleMovement(): void {
    if (!this.state.isAlive) return;

    this.body.setVelocity(0);

    // WASD or Arrow key movement
    if (this.cursors.left.isDown || this.wasdKeys.A.isDown) {
      this.body.setVelocityX(-GAME_CONSTANTS.PLAYER_SPEED);
    } else if (this.cursors.right.isDown || this.wasdKeys.D.isDown) {
      this.body.setVelocityX(GAME_CONSTANTS.PLAYER_SPEED);
    }

    if (this.cursors.up.isDown || this.wasdKeys.W.isDown) {
      this.body.setVelocityY(-GAME_CONSTANTS.PLAYER_SPEED);
    } else if (this.cursors.down.isDown || this.wasdKeys.S.isDown) {
      this.body.setVelocityY(GAME_CONSTANTS.PLAYER_SPEED);
    }
  }

  private updatePosition(): void {
    this.state.position.x = this.sprite.x;
    this.state.position.y = this.sprite.y;
  }

  // Health management
  takeDamage(amount: number): void {
    this.state.health = Math.max(0, this.state.health - amount);
    if (this.state.health <= 0) {
      this.state.isAlive = false;
      this.sprite.setFillStyle(0x888888); // Gray out when dead
    }
  }

  heal(amount: number): void {
    this.state.health = Math.min(GAME_CONSTANTS.PLAYER_MAX_HEALTH, this.state.health + amount);
    if (this.state.health > 0 && !this.state.isAlive) {
      this.state.isAlive = true;
      this.sprite.setFillStyle(COLORS.PLAYER);
    }
  }

  // Inventory management
  addToInventory(item: string, quantity: number = 1): void {
    this.state.inventory[item] = (this.state.inventory[item] || 0) + quantity;
  }

  removeFromInventory(item: string, quantity: number = 1): boolean {
    if (!this.state.inventory[item] || this.state.inventory[item] < quantity) {
      return false;
    }
    this.state.inventory[item] -= quantity;
    if (this.state.inventory[item] <= 0) {
      delete this.state.inventory[item];
    }
    return true;
  }

  hasInInventory(item: string, quantity: number = 1): boolean {
    return (this.state.inventory[item] || 0) >= quantity;
  }

  // Collision detection
  checkCollisionWith(target: Phaser.GameObjects.GameObject): boolean {
    return this.scene.physics.overlap(this.sprite, target);
  }

  checkDistanceTo(x: number, y: number): number {
    return Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, x, y);
  }

  // Input detection
  isSpacePressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.spaceKey);
  }

  // Getters
  getSprite(): Phaser.GameObjects.Rectangle {
    return this.sprite;
  }

  getState(): PlayerState {
    return { ...this.state };
  }

  getPosition(): { x: number; y: number } {
    return { ...this.state.position };
  }

  isMoving(): boolean {
    return this.body.velocity.x !== 0 || this.body.velocity.y !== 0;
  }

  // Setters
  setPosition(x: number, y: number): void {
    this.sprite.setPosition(x, y);
    this.state.position = { x, y };
  }

  setState(newState: Partial<PlayerState>): void {
    this.state = { ...this.state, ...newState };
    if (newState.position) {
      this.setPosition(newState.position.x, newState.position.y);
    }
    if (newState.health !== undefined) {
      if (newState.health <= 0) {
        this.state.isAlive = false;
        this.sprite.setFillStyle(0x888888);
      } else if (!this.state.isAlive) {
        this.state.isAlive = true;
        this.sprite.setFillStyle(COLORS.PLAYER);
      }
    }
  }

  // Stat management methods
  addWeaponStat(amount: number = 1): void {
    const maxWeapon = 10; // Maximum weapon level
    this.state.stats.weapon = Math.min(maxWeapon, this.state.stats.weapon + amount);
  }

  addShieldStat(amount: number = 1): void {
    const maxShield = 10; // Maximum shield level
    this.state.stats.shield = Math.min(maxShield, this.state.stats.shield + amount);
  }

  addStrengthStat(amount: number = 1): void {
    const maxStrength = 10; // Maximum strength level
    this.state.stats.strength = Math.min(maxStrength, this.state.stats.strength + amount);
  }

  addPoints(amount: number): void {
    this.state.stats.points += amount;
  }

  getStats(): PlayerStats {
    return { ...this.state.stats };
  }

  hasMinimumPointsForVictory(): boolean {
    return this.state.stats.points >= 100; // Minimum 100 points needed
  }

  destroy(): void {
    this.sprite.destroy();
  }
}