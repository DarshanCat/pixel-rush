import Phaser from 'phaser';
import { CHARACTERS, GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.summary = data?.summary || {
      totalScore: 0,
      bestScore: 0,
      distanceMeters: 0,
      coinsCollected: 0,
      isNewBest: false,
    };
    this.runRecord = data?.runRecord || { xpEarned: 0, leveledUp: false, level: 1 };
    this.newAchievements = data?.newAchievements || [];
    this.challengeResult = data?.challengeResult || { newlyCompleted: false };
  }

  async create() {
    this.cameras.main.fadeIn(220, 9, 7, 20);
    const audioManager = this.registry.get('audioManager');
    const leaderboardService = this.registry.get('leaderboardService');
    const saveData = this.registry.get('saveManager').getData();

    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars');

    // Main Card
    const cardX = 80;
    const cardY = 48;
    const cardW = 460;
    const cardH = 444;

    const panel = this.add.graphics();
    panel.fillStyle(PALETTE.panel, 0.94);
    panel.fillRect(cardX, cardY, cardW, cardH);
    panel.lineStyle(3, PALETTE.neonPink, 1);
    panel.strokeRect(cardX, cardY, cardW, cardH);

    this.add
      .text(cardX + cardW / 2, cardY + 42, 'GAME OVER', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '38px',
        fontStyle: 'bold',
        color: PALETTE.dangerHex,
      })
      .setOrigin(0.5);

    if (this.summary.isNewBest) {
      const badge = this.add
        .text(cardX + cardW / 2, cardY + 78, 'NEW PERSONAL BEST!', {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '16px',
          fontStyle: 'bold',
          color: PALETTE.neonGoldHex,
        })
        .setOrigin(0.5);
      this.tweens.add({
        targets: badge,
        scale: 1.08,
        duration: 450,
        yoyo: true,
        repeat: -1,
      });
    }

    const rows = [
      ['FINAL SCORE', `${this.summary.totalScore}`, PALETTE.neonCyanHex],
      ['BEST SCORE', `${saveData.bestScore}`, PALETTE.neonGoldHex],
      ['DISTANCE', `${this.summary.distanceMeters}m`, PALETTE.textPrimary],
      ['COINS COLLECTED', `${this.summary.coinsCollected}`, PALETTE.neonGoldHex],
      ['XP GAINED', `+${this.runRecord.xpEarned} (LVL ${this.runRecord.level})`, PALETTE.neonGreenHex],
    ];

    rows.forEach(([label, val, color], idx) => {
      const y = cardY + 116 + idx * 36;
      this.add.text(cardX + 34, y, label, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '15px',
        color: PALETTE.textMuted,
      });
      this.add
        .text(cardX + cardW - 34, y, val, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '18px',
          fontStyle: 'bold',
          color,
        })
        .setOrigin(1, 0);
    });

    // Bonus unlock notifications
    let noteY = cardY + 305;
    if (this.newAchievements.length > 0) {
      const titles = this.newAchievements.map((a) => a.title).join(', ');
      this.add
        .text(cardX + cardW / 2, noteY, `ACHIEVEMENT: ${titles}`, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: PALETTE.neonGreenHex,
          wordWrap: { width: cardW - 40 },
          align: 'center',
        })
        .setOrigin(0.5);
      noteY += 28;
    }
    if (this.challengeResult.newlyCompleted) {
      this.add
        .text(
          cardX + cardW / 2,
          noteY,
          `DAILY CHALLENGE COMPLETE! +${this.challengeResult.rewardCoins} COINS`,
          {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '13px',
            fontStyle: 'bold',
            color: PALETTE.neonGoldHex,
          }
        )
        .setOrigin(0.5);
    }

    // Action Buttons
    new ArcadeButton(this, cardX + 125, cardY + 392, {
      width: 190,
      height: 48,
      label: 'RESTART',
      fontSize: '20px',
      borderColor: PALETTE.neonCyan,
      onClick: () => {
        audioManager.resumeMusic();
        this.scene.start('GameScene');
      },
    });

    new ArcadeButton(this, cardX + cardW - 125, cardY + 392, {
      width: 190,
      height: 48,
      label: 'MAIN MENU',
      fontSize: '18px',
      borderColor: PALETTE.neonPink,
      onClick: () => {
        audioManager.stopMusic();
        this.scene.start('MenuScene');
      },
    });

    // Local Leaderboard Panel (Right side)
    const lbX = 570;
    const lbY = 48;
    const lbW = 310;
    const lbH = 444;

    const lbPanel = this.add.graphics();
    lbPanel.fillStyle(PALETTE.panel, 0.94);
    lbPanel.fillRect(lbX, lbY, lbW, lbH);
    lbPanel.lineStyle(2, PALETTE.neonPurple, 1);
    lbPanel.strokeRect(lbX, lbY, lbW, lbH);

    this.add
      .text(lbX + lbW / 2, lbY + 32, leaderboardService.getScopeLabel(), {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.neonPurpleHex,
      })
      .setOrigin(0.5);

    const topScores = await leaderboardService.getTopScores(8);
    if (topScores.length === 0) {
      this.add
        .text(lbX + lbW / 2, lbY + 120, 'NO SCORES YET', {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '14px',
          color: PALETTE.textMuted,
        })
        .setOrigin(0.5);
    } else {
      topScores.forEach((entry, idx) => {
        const ey = lbY + 72 + idx * 42;
        const charName =
          CHARACTERS.find((c) => c.id === entry.character)?.name || entry.character;
        this.add.text(lbX + 20, ey, `#${idx + 1}  ${charName.toUpperCase()}`, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '14px',
          color: idx === 0 ? PALETTE.neonGoldHex : PALETTE.textPrimary,
        });
        this.add
          .text(lbX + lbW - 20, ey, `${entry.score}`, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '16px',
            fontStyle: 'bold',
            color: idx === 0 ? PALETTE.neonGoldHex : PALETTE.neonCyanHex,
          })
          .setOrigin(1, 0);
      });
    }
  }
}
