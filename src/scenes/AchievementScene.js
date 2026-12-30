import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class AchievementScene extends Phaser.Scene {
  constructor() {
    super({ key: 'AchievementScene' });
  }

  create() {
    this.cameras.main.fadeIn(180, 9, 7, 20);
    const saveManager = this.registry.get('saveManager');
    const achievementManager = this.registry.get('achievementManager');
    const list = achievementManager.getAllWithProgress();
    const stats = saveManager.getData().stats;

    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars');

    this.add
      .text(GAME_WIDTH / 2, 36, 'ACHIEVEMENTS & STATS', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '30px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      })
      .setOrigin(0.5);

    // Compact Stats Bar
    const statsBar = `RUNS: ${stats.totalRuns}   |   JUMPS: ${stats.totalJumps}   |   DIST: ${stats.totalDistance}m   |   POWER-UPS: ${stats.totalPowerUps}`;
    this.add
      .text(GAME_WIDTH / 2, 68, statsBar, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        color: PALETTE.neonCyanHex,
      })
      .setOrigin(0.5);

    // 2-column grid of 10 achievements
    const colW = 420;
    const rowH = 68;
    const startX = 48;
    const startY = 92;

    list.forEach((ach, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (colW + 24);
      const y = startY + row * (rowH + 10);

      const box = this.add.graphics();
      box.fillStyle(PALETTE.panel, 0.92);
      box.fillRect(x, y, colW, rowH);
      box.lineStyle(2, ach.unlocked ? PALETTE.neonGreen : PALETTE.panelBorder, 1);
      box.strokeRect(x, y, colW, rowH);

      this.add.text(x + 14, y + 10, ach.title.toUpperCase(), {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: ach.unlocked ? PALETTE.neonGreenHex : PALETTE.textPrimary,
      });

      this.add
        .text(x + colW - 14, y + 10, ach.unlocked ? 'UNLOCKED' : `+${ach.rewardCoins} COINS`, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: ach.unlocked ? PALETTE.neonGreenHex : PALETTE.neonGoldHex,
        })
        .setOrigin(1, 0);

      this.add.text(x + 14, y + 30, ach.description, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '11px',
        color: PALETTE.textMuted,
      });

      // Mini progress bar
      const barW = colW - 100;
      const progBg = this.add.graphics();
      progBg.fillStyle(0x28214d, 1);
      progBg.fillRect(x + 14, y + 50, barW, 8);
      progBg.fillStyle(ach.unlocked ? PALETTE.neonGreen : PALETTE.neonCyan, 1);
      progBg.fillRect(x + 14, y + 50, Math.round(barW * ach.progress), 8);

      this.add
        .text(x + colW - 14, y + 47, `${ach.current}/${ach.target}`, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '11px',
          color: PALETTE.textPrimary,
        })
        .setOrigin(1, 0);
    });

    new ArcadeButton(this, GAME_WIDTH / 2, 502, {
      width: 180,
      height: 40,
      label: 'BACK',
      fontSize: '16px',
      borderColor: PALETTE.neonCyan,
      onClick: () => this.scene.start('MenuScene'),
    });
  }
}
