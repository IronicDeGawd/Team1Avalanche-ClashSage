import { PlayerState } from './Player';

export interface GameSession {
  sessionId: string;
  startTime: number;
  currentScene: string;
  totalPlayTime: number;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlockedAt: number;
  icon?: string;
}

export interface GameStats {
  oresMined: number;
  weaponsCrafted: number;
  enemiesDefeated: number;
  timesDefeated: number;
  zonesVisited: Set<string>;
  totalDamageTaken: number;
  totalDamageDealt: number;
  longestSurvivalTime: number;
}

export interface GameState {
  player: PlayerState;
  session: GameSession;
  stats: GameStats;
  settings: GameSettings;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  difficulty: 'easy' | 'normal' | 'hard';
  showTutorial: boolean;
}

export class GameStateManager {
  private static instance: GameStateManager;
  private gameState: GameState;
  private readonly STORAGE_KEY = 'subnet-saga-game-state';

  private constructor() {
    this.gameState = this.loadGameState();
  }

  static getInstance(): GameStateManager {
    if (!GameStateManager.instance) {
      GameStateManager.instance = new GameStateManager();
    }
    return GameStateManager.instance;
  }

  private createDefaultGameState(): GameState {
    return {
      player: {
        health: 100,
        inventory: {},
        position: { x: 400, y: 300 },
        isAlive: true,
        stats: { weapon: 0, shield: 0, strength: 0, points: 0 }
      },
      session: {
        sessionId: this.generateSessionId(),
        startTime: Date.now(),
        currentScene: 'BootScene',
        totalPlayTime: 0,
        achievements: []
      },
      stats: {
        oresMined: 0,
        weaponsCrafted: 0,
        enemiesDefeated: 0,
        timesDefeated: 0,
        zonesVisited: new Set(['HomeScene']),
        totalDamageTaken: 0,
        totalDamageDealt: 0,
        longestSurvivalTime: 0
      },
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        difficulty: 'normal',
        showTutorial: true
      }
    };
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadGameState(): GameState {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Convert zonesVisited back to Set
        parsed.stats.zonesVisited = new Set(parsed.stats.zonesVisited);
        return parsed;
      }
    } catch (error) {
      console.warn('Failed to load game state:', error);
    }
    return this.createDefaultGameState();
  }

  saveGameState(): void {
    try {
      // Convert Set to Array for JSON serialization
      const stateToSave = {
        ...this.gameState,
        stats: {
          ...this.gameState.stats,
          zonesVisited: Array.from(this.gameState.stats.zonesVisited)
        }
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (error) {
      console.warn('Failed to save game state:', error);
    }
  }

  // Player state management
  updatePlayerState(newState: Partial<PlayerState>): void {
    this.gameState.player = { ...this.gameState.player, ...newState };
    this.saveGameState();
  }

  getPlayerState(): PlayerState {
    return { ...this.gameState.player };
  }

  // Scene management
  setCurrentScene(sceneName: string): void {
    this.gameState.session.currentScene = sceneName;
    this.gameState.stats.zonesVisited.add(sceneName);
    this.saveGameState();
  }

  getCurrentScene(): string {
    return this.gameState.session.currentScene;
  }

  // Statistics tracking
  incrementStat(stat: keyof Omit<GameStats, 'zonesVisited'>): void {
    if (typeof this.gameState.stats[stat] === 'number') {
      (this.gameState.stats[stat] as number)++;
      this.saveGameState();
    }
  }

  addToStat(stat: keyof Omit<GameStats, 'zonesVisited'>, value: number): void {
    if (typeof this.gameState.stats[stat] === 'number') {
      (this.gameState.stats[stat] as number) += value;
      this.saveGameState();
    }
  }

  getStats(): GameStats {
    return { ...this.gameState.stats };
  }

  // Achievements
  unlockAchievement(achievementId: string): boolean {
    if (this.gameState.session.achievements.some(a => a.id === achievementId)) {
      return false; // Already unlocked
    }

    const achievement = this.getAchievementDefinition(achievementId);
    if (achievement) {
      this.gameState.session.achievements.push({
        ...achievement,
        unlockedAt: Date.now()
      });
      this.saveGameState();
      return true;
    }
    return false;
  }

  private getAchievementDefinition(id: string): Omit<Achievement, 'unlockedAt'> | null {
    const achievements: Record<string, Omit<Achievement, 'unlockedAt'>> = {
      'first-ore': {
        id: 'first-ore',
        name: 'First Miner',
        description: 'Mine your first ore block'
      },
      'first-weapon': {
        id: 'first-weapon',
        name: 'Blacksmith',
        description: 'Forge your first weapon'
      },
      'first-kill': {
        id: 'first-kill',
        name: 'Warrior',
        description: 'Defeat your first enemy'
      },
      'explorer': {
        id: 'explorer',
        name: 'Explorer',
        description: 'Visit all zones'
      },
      'survivor': {
        id: 'survivor',
        name: 'Survivor',
        description: 'Survive the victory zone for 5 minutes'
      },
      'collector': {
        id: 'collector',
        name: 'Collector',
        description: 'Mine 50 ore blocks'
      },
      'veteran': {
        id: 'veteran',
        name: 'Veteran',
        description: 'Defeat 25 enemies'
      }
    };

    return achievements[id] || null;
  }

  checkAchievements(): void {
    const stats = this.gameState.stats;

    // Check various achievement conditions
    if (stats.oresMined >= 1) {
      this.unlockAchievement('first-ore');
    }
    if (stats.weaponsCrafted >= 1) {
      this.unlockAchievement('first-weapon');
    }
    if (stats.enemiesDefeated >= 1) {
      this.unlockAchievement('first-kill');
    }
    if (stats.zonesVisited.size >= 6) {
      this.unlockAchievement('explorer');
    }
    if (stats.oresMined >= 50) {
      this.unlockAchievement('collector');
    }
    if (stats.enemiesDefeated >= 25) {
      this.unlockAchievement('veteran');
    }
  }

  getAchievements(): Achievement[] {
    return [...this.gameState.session.achievements];
  }

  // Settings management
  updateSettings(newSettings: Partial<GameSettings>): void {
    this.gameState.settings = { ...this.gameState.settings, ...newSettings };
    this.saveGameState();
  }

  getSettings(): GameSettings {
    return { ...this.gameState.settings };
  }

  // Session management
  startNewSession(): void {
    this.gameState.session = {
      sessionId: this.generateSessionId(),
      startTime: Date.now(),
      currentScene: 'BootScene',
      totalPlayTime: this.gameState.session.totalPlayTime,
      achievements: this.gameState.session.achievements
    };
    this.saveGameState();
  }

  updatePlayTime(): void {
    const currentTime = Date.now();
    const sessionTime = currentTime - this.gameState.session.startTime;
    this.gameState.session.totalPlayTime += sessionTime;
    this.gameState.session.startTime = currentTime;
    this.saveGameState();
  }

  getPlayTime(): number {
    return this.gameState.session.totalPlayTime;
  }

  // Utility methods
  resetGameState(): void {
    this.gameState = this.createDefaultGameState();
    this.saveGameState();
  }

  exportGameState(): string {
    return JSON.stringify(this.gameState, null, 2);
  }

  importGameState(stateJson: string): boolean {
    try {
      const imported = JSON.parse(stateJson);
      // Validate structure (basic validation)
      if (imported.player && imported.session && imported.stats && imported.settings) {
        imported.stats.zonesVisited = new Set(imported.stats.zonesVisited);
        this.gameState = imported;
        this.saveGameState();
        return true;
      }
    } catch (error) {
      console.error('Failed to import game state:', error);
    }
    return false;
  }
}