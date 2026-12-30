import { describe, it, expect, beforeEach } from 'vitest';
import {
  SaveManager,
  SAVE_STORAGE_KEY,
  SAVE_VERSION,
  calculateLevelFromXp,
} from '../src/systems/SaveManager.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('SaveManager', () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
  });

  it('initializes with safe defaults when storage is empty', () => {
    const sm = new SaveManager(storage);
    const data = sm.getData();
    expect(data.version).toBe(SAVE_VERSION);
    expect(data.bestScore).toBe(0);
    expect(data.totalCoins).toBe(0);
    expect(data.unlockedCharacters).toEqual(['byte']);
    expect(data.selectedCharacter).toBe('byte');
  });

  it('recovers gracefully from corrupted JSON in storage', () => {
    storage.setItem(SAVE_STORAGE_KEY, '{corrupted_json!!!');
    const sm = new SaveManager(storage);
    expect(sm.getData().version).toBe(SAVE_VERSION);
    expect(sm.getData().unlockedCharacters).toEqual(['byte']);
  });

  it('migrates legacy v0 save format and sanitizes invalid values', () => {
    storage.setItem(
      SAVE_STORAGE_KEY,
      JSON.stringify({
        highScore: 950,
        coins: 42,
        unlockedCharacters: ['unknown_char', 'nova'],
        selectedCharacter: 'unknown_char',
        settings: { musicVolume: 99, sfxEnabled: 'yes' },
      })
    );
    const sm = new SaveManager(storage);
    const data = sm.getData();
    expect(data.version).toBe(SAVE_VERSION);
    expect(data.bestScore).toBe(950);
    expect(data.totalCoins).toBe(42);
    expect(data.unlockedCharacters).toEqual(['byte', 'nova']);
    expect(data.selectedCharacter).toBe('byte');
    expect(data.settings.musicVolume).toBe(1);
    expect(data.settings.sfxEnabled).toBe(true);
  });

  it('handles coin spending, character unlocks, and persistence', () => {
    const sm = new SaveManager(storage);
    sm.addCoins(150);
    expect(sm.spendCoins(200)).toBe(false);
    expect(sm.spendCoins(120)).toBe(true);
    expect(sm.getData().totalCoins).toBe(30);

    expect(sm.unlockCharacter('nova')).toBe(true);
    expect(sm.selectCharacter('nova')).toBe(true);

    const reloaded = new SaveManager(storage);
    expect(reloaded.getData().totalCoins).toBe(30);
    expect(reloaded.getData().unlockedCharacters).toContain('nova');
    expect(reloaded.getData().selectedCharacter).toBe('nova');
  });

  it('records run statistics, best score, and XP leveling', () => {
    const sm = new SaveManager(storage);
    const res = sm.recordRun({
      score: 1200,
      coins: 20,
      distance: 450,
      jumps: 18,
      powerUps: 2,
      obstaclesCleared: 14,
    });
    expect(res.isNewBest).toBe(true);
    expect(res.leveledUp).toBe(true);
    expect(sm.getData().bestScore).toBe(1200);
    expect(sm.getData().stats.totalRuns).toBe(1);
    expect(sm.getData().stats.totalJumps).toBe(18);
    expect(calculateLevelFromXp(sm.getData().stats.xp).level).toBe(res.level);
  });
});
