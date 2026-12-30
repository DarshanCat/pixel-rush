import { DAILY_CHALLENGE_POOL, DAILY_REWARD_AMOUNTS } from '../config/gameConfig.js';

/**
 * Formats a Date into local YYYY-MM-DD string.
 */
export function toLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes whole calendar day difference between two YYYY-MM-DD strings.
 */
export function diffCalendarDays(fromKey, toKey) {
  if (!fromKey || !toKey) return Infinity;
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}

export class RewardManager {
  constructor(saveManager) {
    this.saveManager = saveManager;
  }

  /**
   * Checks if daily login reward is available for today.
   */
  getDailyRewardStatus(now = new Date()) {
    const todayKey = toLocalDateKey(now);
    const { lastClaimDate, streak } = this.saveManager.getData().dailyReward;

    if (!lastClaimDate) {
      return {
        canClaim: true,
        streakDay: 1,
        rewardAmount: DAILY_REWARD_AMOUNTS[0],
        todayKey,
      };
    }

    const dayDiff = diffCalendarDays(lastClaimDate, todayKey);
    if (dayDiff <= 0) {
      // Already claimed today (or clock moved backward)
      const currentDay = ((Math.max(1, streak) - 1) % DAILY_REWARD_AMOUNTS.length) + 1;
      return {
        canClaim: false,
        streakDay: currentDay,
        rewardAmount: DAILY_REWARD_AMOUNTS[currentDay - 1],
        todayKey,
      };
    }

    const nextStreak = dayDiff === 1 ? streak + 1 : 1;
    const cycleIndex = (nextStreak - 1) % DAILY_REWARD_AMOUNTS.length;
    return {
      canClaim: true,
      streakDay: nextStreak,
      rewardAmount: DAILY_REWARD_AMOUNTS[cycleIndex],
      todayKey,
    };
  }

  /**
   * Claims today's daily login reward if eligible.
   */
  claimDailyReward(now = new Date()) {
    const status = this.getDailyRewardStatus(now);
    if (!status.canClaim) {
      return { claimed: false, amount: 0, streakDay: status.streakDay };
    }

    const data = this.saveManager.getData();
    data.dailyReward.lastClaimDate = status.todayKey;
    data.dailyReward.streak = status.streakDay;
    data.totalCoins += status.rewardAmount;
    data.stats.totalCoinsEarned += status.rewardAmount;
    this.saveManager.save();

    return {
      claimed: true,
      amount: status.rewardAmount,
      streakDay: status.streakDay,
    };
  }

  /**
   * Ensures today's daily challenge is initialized deterministically by date.
   */
  getDailyChallenge(now = new Date()) {
    const todayKey = toLocalDateKey(now);
    const data = this.saveManager.getData();

    if (data.dailyChallenge.date !== todayKey || !data.dailyChallenge.challengeId) {
      const daySeed = Number(todayKey.replaceAll('-', ''));
      const chosen = DAILY_CHALLENGE_POOL[daySeed % DAILY_CHALLENGE_POOL.length];
      data.dailyChallenge = {
        date: todayKey,
        challengeId: chosen.id,
        progress: 0,
        completed: false,
        claimed: false,
      };
      this.saveManager.save();
    }

    const template =
      DAILY_CHALLENGE_POOL.find((c) => c.id === data.dailyChallenge.challengeId) ||
      DAILY_CHALLENGE_POOL[0];

    return {
      ...template,
      ...data.dailyChallenge,
    };
  }

  /**
   * Updates daily challenge progress after a run and auto-awards coins when completed.
   */
  recordRunForChallenge({ score, coins, jumps, powerUps }, now = new Date()) {
    const challenge = this.getDailyChallenge(now);
    const data = this.saveManager.getData();
    if (data.dailyChallenge.completed) {
      return { newlyCompleted: false, rewardCoins: 0, challenge };
    }

    let nextProgress = data.dailyChallenge.progress;
    switch (challenge.stat) {
      case 'coins':
        nextProgress += Math.max(0, coins);
        break;
      case 'jumps':
        nextProgress += Math.max(0, jumps);
        break;
      case 'powerUps':
        nextProgress += Math.max(0, powerUps);
        break;
      case 'runs':
        nextProgress += 1;
        break;
      case 'singleRunScore':
        nextProgress = Math.max(nextProgress, Math.max(0, score));
        break;
      default:
        break;
    }

    data.dailyChallenge.progress = Math.min(challenge.target, nextProgress);
    let newlyCompleted = false;
    if (data.dailyChallenge.progress >= challenge.target) {
      data.dailyChallenge.completed = true;
      data.dailyChallenge.claimed = true;
      data.totalCoins += challenge.rewardCoins;
      data.stats.totalCoinsEarned += challenge.rewardCoins;
      newlyCompleted = true;
    }

    this.saveManager.save();
    return {
      newlyCompleted,
      rewardCoins: newlyCompleted ? challenge.rewardCoins : 0,
      challenge: this.getDailyChallenge(now),
    };
  }
}
