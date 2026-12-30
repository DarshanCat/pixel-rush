import { describe, it, expect } from 'vitest';
import { ScoreManager } from '../src/systems/ScoreManager.js';
import { DifficultyManager } from '../src/systems/DifficultyManager.js';
import { DIFFICULTY, PHYSICS } from '../src/config/gameConfig.js';

describe('ScoreManager', () => {
  it('calculates distance score, coin score, and 2x multiplier', () => {
    const sm = new ScoreManager(100);
    sm.addDistance(240); // 10 meters -> 10 pts
    sm.addCoin(false); // +10 pts, +1 coin
    expect(sm.getTotalScore()).toBe(20);
    expect(sm.coinsCollected).toBe(1);

    sm.setMultiplier(2);
    sm.addCoin(true); // bonus coin: +3 coins, 30 * 2 = 60 pts
    expect(sm.coinsCollected).toBe(4);
    expect(sm.getTotalScore()).toBe(80);
  });

  it('detects score milestones and personal best', () => {
    const sm = new ScoreManager(400);
    const m1 = sm.addDistance(24 * 510); // 510 meters -> crosses 500 milestone
    expect(m1).toBe(DIFFICULTY.milestoneIntervalScore);
    expect(sm.getSummary().isNewBest).toBe(true);
  });
});

describe('DifficultyManager', () => {
  it('ramps speed over time and caps at maxSpeed', () => {
    const dm = new DifficultyManager();
    expect(dm.currentSpeed).toBe(DIFFICULTY.baseSpeed);
    dm.update(10);
    expect(dm.currentSpeed).toBeGreaterThan(DIFFICULTY.baseSpeed);
    dm.update(200);
    expect(dm.currentSpeed).toBe(DIFFICULTY.maxSpeed);
  });

  it('computes fair obstacle spawn gaps larger than jump airtime distance', () => {
    const dm = new DifficultyManager();
    dm.update(30);
    const minJumpAirTime = (2 * Math.abs(PHYSICS.jumpVelocity)) / PHYSICS.gravity;
    const gap = dm.getNextSpawnGapPx(() => 0);
    expect(gap).toBeGreaterThanOrEqual(DIFFICULTY.minSpawnGapPx);
    expect(gap).toBeGreaterThan(dm.currentSpeed * minJumpAirTime * 0.7);
  });

  it('progressively unlocks obstacle types', () => {
    const dm = new DifficultyManager();
    expect(dm.getAllowedObstacleTypes()).toEqual(['spike', 'barrier']);
    dm.update(20);
    expect(dm.getAllowedObstacleTypes()).toContain('drone');
    dm.update(15);
    expect(dm.getAllowedObstacleTypes()).toContain('tall_laser');
  });
});
