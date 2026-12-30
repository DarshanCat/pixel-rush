import { DIFFICULTY } from '../config/gameConfig.js';

export class ScoreManager {
  constructor(initialBestScore = 0) {
    this.initialBestScore = Math.max(0, Math.floor(initialBestScore));
    this.reset();
  }

  reset() {
    this.distancePx = 0;
    this.distanceMeters = 0;
    this.distanceScore = 0;
    this.coinScore = 0;
    this.bonusScore = 0;
    this.coinsCollected = 0;
    this.multiplier = 1;
    this.nextMilestone = DIFFICULTY.milestoneIntervalScore;
    this.newBestTriggered = false;
  }

  setMultiplier(multiplier) {
    this.multiplier = Math.max(1, Number(multiplier) || 1);
  }

  /**
   * Advances distance and returns any newly crossed milestone score.
   */
  addDistance(deltaPx) {
    if (deltaPx <= 0) return null;
    this.distancePx += deltaPx;
    const newMeters = Math.floor(this.distancePx / 24);
    const deltaMeters = newMeters - this.distanceMeters;
    if (deltaMeters > 0) {
      this.distanceMeters = newMeters;
      this.distanceScore += deltaMeters * this.multiplier;
    }

    const total = this.getTotalScore();
    if (total > this.initialBestScore && this.initialBestScore > 0 && !this.newBestTriggered) {
      this.newBestTriggered = true;
    }

    if (total >= this.nextMilestone) {
      const reached = this.nextMilestone;
      while (this.nextMilestone <= total) {
        this.nextMilestone += DIFFICULTY.milestoneIntervalScore;
      }
      return reached;
    }
    return null;
  }

  addCoin(isBonus = false) {
    const coinCount = isBonus ? 3 : 1;
    const basePoints = isBonus ? 30 : 10;
    this.coinsCollected += coinCount;
    this.coinScore += basePoints * this.multiplier;
    return basePoints * this.multiplier;
  }

  addBonus(points) {
    const safe = Math.max(0, Math.floor(points));
    this.bonusScore += safe * this.multiplier;
    return safe * this.multiplier;
  }

  getTotalScore() {
    return Math.floor(this.distanceScore + this.coinScore + this.bonusScore);
  }

  getBestScore() {
    return Math.max(this.initialBestScore, this.getTotalScore());
  }

  getSummary() {
    return {
      totalScore: this.getTotalScore(),
      bestScore: this.getBestScore(),
      distanceMeters: this.distanceMeters,
      distanceScore: this.distanceScore,
      coinScore: this.coinScore,
      bonusScore: this.bonusScore,
      coinsCollected: this.coinsCollected,
      isNewBest: this.getTotalScore() > this.initialBestScore,
    };
  }
}
