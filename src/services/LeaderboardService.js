import { toLocalDateKey } from '../systems/RewardManager.js';

/**
 * Leaderboard Service Interface.
 *
 * MVP uses LocalLeaderboardProvider (device-only top scores in LocalStorage).
 * Designed to swap in a remote backend provider with server-side score validation
 * and rate limiting in a future phase.
 */
export class LeaderboardService {
  constructor(saveManager, remoteEndpoint = null) {
    this.saveManager = saveManager;
    this.remoteEndpoint = remoteEndpoint;
  }

  isOnlineEnabled() {
    return Boolean(this.remoteEndpoint);
  }

  getScopeLabel() {
    return this.isOnlineEnabled() ? 'GLOBAL LEADERBOARD' : 'LOCAL DEVICE TOP 10';
  }

  async getTopScores(limit = 10) {
    const entries = this.saveManager.getData().localLeaderboard || [];
    return entries.slice(0, limit);
  }

  async submitScore({ score, character, coins }) {
    const safeScore = Math.max(0, Math.floor(Number(score) || 0));
    if (safeScore <= 0) {
      return this.getTopScores();
    }

    const data = this.saveManager.getData();
    const entry = {
      score: safeScore,
      character: character || 'byte',
      coins: Math.max(0, Math.floor(Number(coins) || 0)),
      date: toLocalDateKey(new Date()),
    };

    const updated = [...data.localLeaderboard, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    data.localLeaderboard = updated;
    this.saveManager.save();
    return updated;
  }
}
