import { GAME_WIDTH, PALETTE, POWERUP_CONFIG } from '../config/gameConfig.js';
import { ArcadeButton } from './Button.js';

export class HUD {
  constructor(scene, onPauseClick) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setDepth(50).setScrollFactor(0);

    // Top bar translucent backing
    const barBg = scene.add.graphics();
    barBg.fillStyle(0x090714, 0.55);
    barBg.fillRect(0, 0, GAME_WIDTH, 66);
    barBg.lineStyle(2, PALETTE.panelBorder, 0.7);
    barBg.lineBetween(0, 66, GAME_WIDTH, 66);
    this.container.add(barBg);

    // Score & Distance (Left)
    this.scoreText = scene.add.text(20, 10, 'SCORE 0', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '24px',
      fontStyle: 'bold',
      color: PALETTE.neonCyanHex,
    });
    this.metaText = scene.add.text(20, 40, '0m  |  BEST 0', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: PALETTE.textMuted,
    });
    this.container.add([this.scoreText, this.metaText]);

    // Coins & Pause Button (Right)
    this.coinText = scene.add
      .text(GAME_WIDTH - 130, 22, 'COINS: 0', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      })
      .setOrigin(1, 0.5);
    this.container.add(this.coinText);

    this.pauseBtn = new ArcadeButton(scene, GAME_WIDTH - 64, 33, {
      width: 96,
      height: 40,
      label: 'PAUSE',
      fontSize: '15px',
      borderColor: PALETTE.neonPink,
      onClick: onPauseClick,
    });
    this.pauseBtn.setDepth(51);
    this.container.add(this.pauseBtn);

    // Active Power-Up container (Top Center)
    this.powerUpContainer = scene.add.container(GAME_WIDTH / 2, 33);
    this.container.add(this.powerUpContainer);
    this.powerUpGraphics = scene.add.graphics();
    this.powerUpLabel = scene.add
      .text(0, -8, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.powerUpContainer.add([this.powerUpGraphics, this.powerUpLabel]);

    // Toast banner for Milestones / Achievements / New Best
    this.toastContainer = scene.add.container(GAME_WIDTH / 2, -60).setDepth(60);
    this.toastBg = scene.add.graphics();
    this.toastTitle = scene.add
      .text(0, -8, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      })
      .setOrigin(0.5);
    this.toastSub = scene.add
      .text(0, 11, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '12px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastTitle, this.toastSub]);
    this.toastQueue = [];
    this.isShowingToast = false;
  }

  update({ score, distanceMeters, bestScore, coins, activePowerUps }) {
    this.scoreText.setText(`SCORE ${score}`);
    this.metaText.setText(`${distanceMeters}m  |  BEST ${bestScore}`);
    this.coinText.setText(`COINS: ${coins}`);

    this.powerUpGraphics.clear();
    const entries = Object.entries(activePowerUps || {}).filter(([, rem]) => rem > 0);
    if (entries.length === 0) {
      this.powerUpLabel.setText('');
      return;
    }

    // Show primary active power-up with progress bar, plus count if multiple
    const [type, remainingMs] = entries[0];
    const cfg = POWERUP_CONFIG[type];
    const ratio = Math.min(1, Math.max(0, remainingMs / cfg.durationMs));
    const extra = entries.length > 1 ? ` (+${entries.length - 1})` : '';
    this.powerUpLabel.setText(`${cfg.shortLabel} ${(remainingMs / 1000).toFixed(1)}s${extra}`);

    this.powerUpGraphics.fillStyle(0x161230, 0.9);
    this.powerUpGraphics.fillRect(-90, -20, 180, 40);
    this.powerUpGraphics.lineStyle(2, cfg.color, 1);
    this.powerUpGraphics.strokeRect(-90, -20, 180, 40);

    this.powerUpGraphics.fillStyle(0x2d2654, 1);
    this.powerUpGraphics.fillRect(-76, 6, 152, 8);
    this.powerUpGraphics.fillStyle(cfg.color, 1);
    this.powerUpGraphics.fillRect(-76, 6, Math.round(152 * ratio), 8);
  }

  showToast(title, subtitle = '', borderColor = PALETTE.neonGold) {
    this.toastQueue.push({ title, subtitle, borderColor });
    if (!this.isShowingToast) {
      this.#nextToast();
    }
  }

  #nextToast() {
    if (this.toastQueue.length === 0) {
      this.isShowingToast = false;
      return;
    }
    this.isShowingToast = true;
    const { title, subtitle, borderColor } = this.toastQueue.shift();

    this.toastTitle.setText(title);
    this.toastSub.setText(subtitle);
    this.toastBg.clear();
    this.toastBg.fillStyle(0x161230, 0.95);
    this.toastBg.fillRect(-170, -24, 340, 48);
    this.toastBg.lineStyle(2, borderColor, 1);
    this.toastBg.strokeRect(-170, -24, 340, 48);

    this.toastContainer.y = -50;
    this.scene.tweens.add({
      targets: this.toastContainer,
      y: 98,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(1800, () => {
          if (!this.scene || !this.scene.sys.isActive()) return;
          this.scene.tweens.add({
            targets: this.toastContainer,
            y: -60,
            duration: 220,
            ease: 'Quad.easeIn',
            onComplete: () => this.#nextToast(),
          });
        });
      },
    });
  }
}
