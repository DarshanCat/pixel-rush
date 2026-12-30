import { ACHIEVEMENTS, CHARACTERS } from '../config/gameConfig.js';

export class AchievementManager {
  constructor(saveManager) {
    this.saveManager = saveManager;
  }

  /**
   * Evaluates all achievements against current save data & stats.
   * Unlocks newly satisfied achievements, awards coins, and unlocks linked characters.
   * @returns {Array<object>} Newly unlocked achievement objects.
   */
  evaluate() {
    const data = this.saveManager.getData();
    const unlockedSet = new Set(data.achievements);
    const newlyUnlocked = [];

    for (const ach of ACHIEVEMENTS) {
      if (unlockedSet.has(ach.id)) continue;

      const currentValue = this.getStatValue(ach.stat, data);
      if (currentValue >= ach.target) {
        data.achievements.push(ach.id);
        unlockedSet.add(ach.id);
        data.totalCoins += ach.rewardCoins;
        data.stats.totalCoinsEarned += ach.rewardCoins;
        newlyUnlocked.push(ach);

        // Unlock any character tied to this achievement
        for (const char of CHARACTERS) {
          if (
            char.unlockType === 'achievement' &&
            char.achievementId === ach.id &&
            !data.unlockedCharacters.includes(char.id)
          ) {
            data.unlockedCharacters.push(char.id);
          }
        }
      }
    }

    if (newlyUnlocked.length > 0) {
      this.saveManager.save();
    }

    return newlyUnlocked;
  }

  getStatValue(statKey, data) {
    if (statKey === 'bestScore') return data.bestScore;
    if (statKey === 'unlockedCharactersCount') return data.unlockedCharacters.length;
    return data.stats[statKey] || 0;
  }

  getAllWithProgress() {
    const data = this.saveManager.getData();
    const unlockedSet = new Set(data.achievements);
    return ACHIEVEMENTS.map((ach) => {
      const current = this.getStatValue(ach.stat, data);
      const unlocked = unlockedSet.has(ach.id);
      return {
        ...ach,
        unlocked,
        current: Math.min(current, ach.target),
        progress: unlocked ? 1 : Math.min(1, current / ach.target),
      };
    });
  }
}
