import { CHARACTERS } from '../config/gameConfig.js';

export const SAVE_STORAGE_KEY = 'pixel_rush_save_v1';
export const SAVE_VERSION = 1;

/**
 * Returns a fresh default save object.
 */
export function createDefaultSaveData() {
  return {
    version: SAVE_VERSION,
    bestScore: 0,
    totalCoins: 0,
    unlockedCharacters: ['byte'],
    selectedCharacter: 'byte',
    achievements: [],
    settings: {
      musicVolume: 0.55,
      sfxEnabled: true,
      muted: false,
    },
    dailyReward: {
      lastClaimDate: null,
      streak: 0,
    },
    dailyChallenge: {
      date: null,
      challengeId: null,
      progress: 0,
      completed: false,
      claimed: false,
    },
    stats: {
      totalRuns: 0,
      totalJumps: 0,
      totalDistance: 0,
      totalCoinsEarned: 0,
      totalPowerUps: 0,
      totalObstaclesCleared: 0,
      xp: 0,
      level: 1,
    },
    localLeaderboard: [],
  };
}

/**
 * Computes player level from total XP.
 * Level 1 starts at 0 XP; each level requires progressively more XP.
 */
export function calculateLevelFromXp(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  let level = 1;
  let threshold = 100;
  let remaining = safeXp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.floor(threshold * 1.25);
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    progress: threshold > 0 ? remaining / threshold : 0,
  };
}

export class SaveManager {
  constructor(storage = null, storageKey = SAVE_STORAGE_KEY) {
    this.storageKey = storageKey;
    this.storage = storage || this.#resolveStorage();
    this.data = this.load();
  }

  #resolveStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        return globalThis.localStorage;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return null;
  }

  /**
   * Loads and validates save data from LocalStorage, migrating or recovering if needed.
   */
  load() {
    const defaults = createDefaultSaveData();
    if (!this.storage) {
      return defaults;
    }

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) {
        return defaults;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return defaults;
      }
      const migrated = this.#migrate(parsed);
      return this.#sanitize(migrated, defaults);
    } catch {
      // Corrupted JSON -> recover safely with defaults
      return defaults;
    }
  }

  /**
   * Migrates older save schemas to SAVE_VERSION.
   */
  #migrate(raw) {
    const data = { ...raw };
    const version = Number.isFinite(data.version) ? data.version : 0;

    if (version < 1) {
      // Legacy v0 migration: map flat highScore or coins if present
      if (typeof data.highScore === 'number' && typeof data.bestScore !== 'number') {
        data.bestScore = data.highScore;
      }
      if (typeof data.coins === 'number' && typeof data.totalCoins !== 'number') {
        data.totalCoins = data.coins;
      }
      data.version = 1;
    }

    return data;
  }

  /**
   * Sanitizes every field so malformed values cannot break gameplay.
   */
  #sanitize(raw, defaults) {
    const validCharIds = new Set(CHARACTERS.map((c) => c.id));
    const unlockedRaw = Array.isArray(raw.unlockedCharacters)
      ? raw.unlockedCharacters.filter((id) => validCharIds.has(id))
      : [];
    if (!unlockedRaw.includes('byte')) {
      unlockedRaw.unshift('byte');
    }
    const unlockedCharacters = Array.from(new Set(unlockedRaw));

    const selectedCharacter =
      typeof raw.selectedCharacter === 'string' &&
      unlockedCharacters.includes(raw.selectedCharacter)
        ? raw.selectedCharacter
        : 'byte';

    const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const musicVolume = this.#clampNumber(rawSettings.musicVolume, 0, 1, defaults.settings.musicVolume);

    const rawDaily = raw.dailyReward && typeof raw.dailyReward === 'object' ? raw.dailyReward : {};
    const rawChallenge =
      raw.dailyChallenge && typeof raw.dailyChallenge === 'object' ? raw.dailyChallenge : {};
    const rawStats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};

    const xp = this.#nonNegativeInt(rawStats.xp, 0);
    const levelInfo = calculateLevelFromXp(xp);

    const leaderboard = Array.isArray(raw.localLeaderboard)
      ? raw.localLeaderboard
          .filter(
            (entry) =>
              entry &&
              typeof entry === 'object' &&
              Number.isFinite(entry.score) &&
              entry.score >= 0
          )
          .map((entry) => ({
            score: Math.floor(entry.score),
            character: validCharIds.has(entry.character) ? entry.character : 'byte',
            coins: this.#nonNegativeInt(entry.coins, 0),
            date: typeof entry.date === 'string' ? entry.date : '',
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 10)
      : [];

    return {
      version: SAVE_VERSION,
      bestScore: this.#nonNegativeInt(raw.bestScore, 0),
      totalCoins: this.#nonNegativeInt(raw.totalCoins, 0),
      unlockedCharacters,
      selectedCharacter,
      achievements: Array.isArray(raw.achievements)
        ? Array.from(new Set(raw.achievements.filter((a) => typeof a === 'string')))
        : [],
      settings: {
        musicVolume,
        sfxEnabled:
          typeof rawSettings.sfxEnabled === 'boolean'
            ? rawSettings.sfxEnabled
            : defaults.settings.sfxEnabled,
        muted:
          typeof rawSettings.muted === 'boolean'
            ? rawSettings.muted
            : defaults.settings.muted,
      },
      dailyReward: {
        lastClaimDate:
          typeof rawDaily.lastClaimDate === 'string' ? rawDaily.lastClaimDate : null,
        streak: this.#nonNegativeInt(rawDaily.streak, 0),
      },
      dailyChallenge: {
        date: typeof rawChallenge.date === 'string' ? rawChallenge.date : null,
        challengeId:
          typeof rawChallenge.challengeId === 'string' ? rawChallenge.challengeId : null,
        progress: this.#nonNegativeInt(rawChallenge.progress, 0),
        completed: Boolean(rawChallenge.completed),
        claimed: Boolean(rawChallenge.claimed),
      },
      stats: {
        totalRuns: this.#nonNegativeInt(rawStats.totalRuns, 0),
        totalJumps: this.#nonNegativeInt(rawStats.totalJumps, 0),
        totalDistance: this.#nonNegativeInt(rawStats.totalDistance, 0),
        totalCoinsEarned: this.#nonNegativeInt(rawStats.totalCoinsEarned, 0),
        totalPowerUps: this.#nonNegativeInt(rawStats.totalPowerUps, 0),
        totalObstaclesCleared: this.#nonNegativeInt(rawStats.totalObstaclesCleared, 0),
        xp,
        level: levelInfo.level,
      },
      localLeaderboard: leaderboard,
    };
  }

  #nonNegativeInt(value, fallback = 0) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      return fallback;
    }
    return Math.floor(value);
  }

  #clampNumber(value, min, max, fallback) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return fallback;
    }
    return Math.min(max, Math.max(min, value));
  }

  save() {
    if (!this.storage) {
      return false;
    }
    try {
      this.storage.setItem(this.storageKey, JSON.stringify(this.data));
      return true;
    } catch {
      return false;
    }
  }

  getData() {
    return this.data;
  }

  reset() {
    this.data = createDefaultSaveData();
    this.save();
    return this.data;
  }

  addCoins(amount) {
    const safeAmount = this.#nonNegativeInt(amount, 0);
    if (safeAmount <= 0) return this.data.totalCoins;
    this.data.totalCoins += safeAmount;
    this.data.stats.totalCoinsEarned += safeAmount;
    this.save();
    return this.data.totalCoins;
  }

  spendCoins(amount) {
    const safeAmount = this.#nonNegativeInt(amount, 0);
    if (safeAmount <= 0 || this.data.totalCoins < safeAmount) {
      return false;
    }
    this.data.totalCoins -= safeAmount;
    this.save();
    return true;
  }

  unlockCharacter(characterId) {
    const exists = CHARACTERS.some((c) => c.id === characterId);
    if (!exists) return false;
    if (!this.data.unlockedCharacters.includes(characterId)) {
      this.data.unlockedCharacters.push(characterId);
      this.save();
      return true;
    }
    return false;
  }

  selectCharacter(characterId) {
    if (!this.data.unlockedCharacters.includes(characterId)) {
      return false;
    }
    this.data.selectedCharacter = characterId;
    this.save();
    return true;
  }

  updateSettings(partial) {
    if (!partial || typeof partial !== 'object') return this.data.settings;
    if (typeof partial.musicVolume === 'number') {
      this.data.settings.musicVolume = this.#clampNumber(partial.musicVolume, 0, 1, 0.55);
    }
    if (typeof partial.sfxEnabled === 'boolean') {
      this.data.settings.sfxEnabled = partial.sfxEnabled;
    }
    if (typeof partial.muted === 'boolean') {
      this.data.settings.muted = partial.muted;
    }
    this.save();
    return this.data.settings;
  }

  recordRun({ score, coins, distance, jumps, powerUps, obstaclesCleared }) {
    const safeScore = this.#nonNegativeInt(score, 0);
    const safeCoins = this.#nonNegativeInt(coins, 0);
    const safeDist = this.#nonNegativeInt(distance, 0);
    const safeJumps = this.#nonNegativeInt(jumps, 0);
    const safePowerUps = this.#nonNegativeInt(powerUps, 0);
    const safeObstacles = this.#nonNegativeInt(obstaclesCleared, 0);

    const isNewBest = safeScore > this.data.bestScore;
    if (isNewBest) {
      this.data.bestScore = safeScore;
    }

    this.data.totalCoins += safeCoins;
    this.data.stats.totalRuns += 1;
    this.data.stats.totalJumps += safeJumps;
    this.data.stats.totalDistance += safeDist;
    this.data.stats.totalCoinsEarned += safeCoins;
    this.data.stats.totalPowerUps += safePowerUps;
    this.data.stats.totalObstaclesCleared += safeObstacles;

    const xpEarned = Math.max(10, Math.floor(safeScore / 10) + safeCoins * 2);
    this.data.stats.xp += xpEarned;
    const prevLevel = this.data.stats.level;
    const levelInfo = calculateLevelFromXp(this.data.stats.xp);
    this.data.stats.level = levelInfo.level;

    this.save();
    return {
      isNewBest,
      xpEarned,
      leveledUp: levelInfo.level > prevLevel,
      level: levelInfo.level,
    };
  }
}
