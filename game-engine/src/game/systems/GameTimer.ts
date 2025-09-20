import { SceneData } from '../scenes/BaseScene';

export interface GameTimerEvents {
  onTick: (timeRemaining: number) => void;
  onComplete: () => void;
  onWarning: (timeRemaining: number) => void;
}

export class GameTimer {
  private static instance: GameTimer;
  private scene: Phaser.Scene;
  private timer: Phaser.Time.TimerEvent | null = null;
  private startTime: number = 0;
  private duration: number = 120000; // 2 minutes in milliseconds
  private isActive: boolean = false;
  private events: Partial<GameTimerEvents> = {};

  private constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  static getInstance(scene?: Phaser.Scene): GameTimer {
    if (!GameTimer.instance && scene) {
      GameTimer.instance = new GameTimer(scene);
    }
    return GameTimer.instance;
  }

  static reset(): void {
    if (GameTimer.instance) {
      GameTimer.instance.stop();
      GameTimer.instance = undefined as unknown as GameTimer;
    }
  }

  reset(): void {
    this.stop();
    this.startTime = 0;
    this.isActive = false;
    this.events = {};
  }

  startTimer(): void {
    this.start({
      onComplete: () => {
        // Timer completed - Victory zone is accessible
        console.log('Victory zone timer completed - auto-transfer enabled');
      },
      onWarning: (timeRemaining) => {
        console.log(`Warning: ${this.formatTime(timeRemaining)} until Victory zone auto-transfer`);
      }
    });
  }

  start(events?: Partial<GameTimerEvents>): void {
    if (this.isActive) return;

    this.events = events || {};
    this.startTime = Date.now();
    this.isActive = true;

    // Create timer that ticks every second
    this.timer = this.scene.time.addEvent({
      delay: 1000,
      callback: this.onTick,
      callbackScope: this,
      loop: true
    });

    console.log('Game timer started: 2 minutes until Victory zone opens');
  }

  private onTick(): void {
    const elapsed = Date.now() - this.startTime;
    const remaining = Math.max(0, this.duration - elapsed);

    if (this.events.onTick) {
      this.events.onTick(remaining);
    }

    // Warning at 30 seconds remaining
    if (remaining <= 30000 && remaining > 29000 && this.events.onWarning) {
      this.events.onWarning(remaining);
    }

    // Timer complete
    if (remaining <= 0) {
      this.complete();
    }
  }

  private complete(): void {
    this.isActive = false;
    if (this.timer) {
      this.timer.destroy();
      this.timer = null;
    }

    if (this.events.onComplete) {
      this.events.onComplete();
    }
  }

  private autoTransferToVictoryZone(): void {
    // Find the current scene and force transition to Victory zone
    const currentScene = this.scene.scene.manager.getScene(this.scene.scene.key);
    if (currentScene && currentScene.scene.key !== 'VictoryScene') {
      console.log('Auto-transferring to Victory zone');

      // Get player data from current scene if available
      const sceneData = (currentScene as { sceneData?: SceneData }).sceneData || {};

      currentScene.scene.start('VictoryScene', {
        ...sceneData,
        autoTransfer: true,
        fromScene: currentScene.scene.key
      });
    }
  }

  stop(): void {
    this.isActive = false;
    if (this.timer) {
      this.timer.destroy();
      this.timer = null;
    }
  }

  isTimerActive(): boolean {
    return this.isActive;
  }

  getTimeRemaining(): number {
    if (!this.isActive) return 0;
    const elapsed = Date.now() - this.startTime;
    return Math.max(0, this.duration - elapsed);
  }

  isVictoryZoneUnlocked(): boolean {
    return !this.isActive || this.getTimeRemaining() <= 0;
  }

  formatTime(milliseconds: number): string {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  // Static helper for scenes
  static isVictoryZoneAccessible(): boolean {
    return GameTimer.instance ? GameTimer.instance.isVictoryZoneUnlocked() : false;
  }
}