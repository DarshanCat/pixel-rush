import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager.js';
import { AudioManager } from '../systems/AudioManager.js';
import { AchievementManager } from '../systems/AchievementManager.js';
import { RewardManager } from '../systems/RewardManager.js';
import { LeaderboardService } from '../services/LeaderboardService.js';
import { createAdProvider } from '../services/AdProvider.js';
import { PurchaseService } from '../services/PurchaseService.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const saveManager = new SaveManager();
    const audioManager = new AudioManager(saveManager);
    const achievementManager = new AchievementManager(saveManager);
    const rewardManager = new RewardManager(saveManager);
    const leaderboardService = new LeaderboardService(saveManager);
    const adProvider = createAdProvider('none');
    const purchaseService = new PurchaseService();

    this.registry.set('saveManager', saveManager);
    this.registry.set('audioManager', audioManager);
    this.registry.set('achievementManager', achievementManager);
    this.registry.set('rewardManager', rewardManager);
    this.registry.set('leaderboardService', leaderboardService);
    this.registry.set('adProvider', adProvider);
    this.registry.set('purchaseService', purchaseService);

    // Unlock audio on first user interaction anywhere in the game
    const unlockOnce = () => {
      audioManager.unlock();
    };
    this.input.once('pointerdown', unlockOnce);
    if (this.input.keyboard) {
      this.input.keyboard.once('keydown', unlockOnce);
    }

    this.scene.start('PreloadScene');
  }
}
