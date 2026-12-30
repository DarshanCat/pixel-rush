import { describe, it, expect, beforeEach } from 'vitest';
import { SaveManager } from '../src/systems/SaveManager.js';
import { RewardManager } from '../src/systems/RewardManager.js';
import { AchievementManager } from '../src/systems/AchievementManager.js';
import { LeaderboardService } from '../src/services/LeaderboardService.js';
import { createAdProvider } from '../src/services/AdProvider.js';
import { PurchaseService } from '../src/services/PurchaseService.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('RewardManager & Daily Progression', () => {
  let sm;
  let rm;

  beforeEach(() => {
    sm = new SaveManager(createMemoryStorage());
    rm = new RewardManager(sm);
  });

  it('awards daily login reward once per calendar day and increments streak', () => {
    const day1 = new Date(2026, 11, 15, 10, 0, 0);
    const first = rm.claimDailyReward(day1);
    expect(first.claimed).toBe(true);
    expect(first.streakDay).toBe(1);
    expect(first.amount).toBe(25);

    // Same day retry should fail
    const sameDay = rm.claimDailyReward(new Date(2026, 11, 15, 22, 0, 0));
    expect(sameDay.claimed).toBe(false);

    // Next consecutive day increments streak
    const day2 = new Date(2026, 11, 16, 9, 0, 0);
    const second = rm.claimDailyReward(day2);
    expect(second.claimed).toBe(true);
    expect(second.streakDay).toBe(2);
    expect(second.amount).toBe(40);

    // Missing a day resets streak to 1
    const day4 = new Date(2026, 11, 18, 9, 0, 0);
    const reset = rm.claimDailyReward(day4);
    expect(reset.claimed).toBe(true);
    expect(reset.streakDay).toBe(1);
  });

  it('tracks and completes daily challenge without fake timers', () => {
    const day = new Date(2026, 11, 15);
    const dc = rm.getDailyChallenge(day);
    expect(dc.completed).toBe(false);

    const res = rm.recordRunForChallenge(
      { score: 2000, coins: 100, jumps: 100, powerUps: 10 },
      day
    );
    expect(res.newlyCompleted).toBe(true);
    expect(res.rewardCoins).toBeGreaterThan(0);
  });
});

describe('AchievementManager & Services', () => {
  it('unlocks achievements and linked character Ember at 1500 score', () => {
    const sm = new SaveManager(createMemoryStorage());
    const am = new AchievementManager(sm);

    sm.recordRun({
      score: 1600,
      coins: 55,
      distance: 600,
      jumps: 105,
      powerUps: 2,
      obstaclesCleared: 20,
    });

    const unlocked = am.evaluate();
    const ids = unlocked.map((a) => a.id);
    expect(ids).toContain('first_run');
    expect(ids).toContain('score_1500');
    expect(sm.getData().unlockedCharacters).toContain('ember');
  });

  it('stores local leaderboard scores and keeps monetization interfaces non-fake', async () => {
    const sm = new SaveManager(createMemoryStorage());
    const lb = new LeaderboardService(sm);
    await lb.submitScore({ score: 500, character: 'byte', coins: 12 });
    await lb.submitScore({ score: 1200, character: 'nova', coins: 30 });

    const top = await lb.getTopScores();
    expect(top[0].score).toBe(1200);
    expect(lb.isOnlineEnabled()).toBe(false);

    const ads = createAdProvider('none');
    expect(ads.isReady()).toBe(false);
    const adRes = await ads.showRewarded('double_coins');
    expect(adRes.rewarded).toBe(false);

    const iap = new PurchaseService();
    expect(iap.isStoreAvailable()).toBe(false);
    const buyRes = await iap.purchaseItem('remove_ads');
    expect(buyRes.success).toBe(false);
  });
});
