import Phaser from 'phaser';
import { BRANDING, GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { generateAllTextures } from '../graphics/PixelArtGenerator.js';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeepHex);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add
      .text(cx, cy - 70, BRANDING.title, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '46px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
      })
      .setOrigin(0.5);

    const statusText = this.add
      .text(cx, cy - 20, 'GENERATING PIXEL ASSETS...', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '15px',
        color: PALETTE.textMuted,
      })
      .setOrigin(0.5);

    const barWidth = 360;
    const barHeight = 22;
    const barBg = this.add.graphics();
    barBg.fillStyle(PALETTE.panel, 1);
    barBg.fillRect(cx - barWidth / 2, cy + 14, barWidth, barHeight);
    barBg.lineStyle(2, PALETTE.neonCyan, 1);
    barBg.strokeRect(cx - barWidth / 2, cy + 14, barWidth, barHeight);

    const barFill = this.add.graphics();
    const drawProgress = (pct) => {
      barFill.clear();
      barFill.fillStyle(PALETTE.neonPink, 1);
      barFill.fillRect(
        cx - barWidth / 2 + 4,
        cy + 18,
        Math.round((barWidth - 8) * pct),
        barHeight - 8
      );
    };

    drawProgress(0.25);

    // Generate procedural pixel art textures on next tick so loading UI renders cleanly
    this.time.delayedCall(60, () => {
      generateAllTextures(this);
      drawProgress(0.85);
      statusText.setText('READY!');

      this.time.delayedCall(180, () => {
        drawProgress(1);
        this.cameras.main.fadeOut(200, 9, 7, 20);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('MenuScene');
        });
      });
    });
  }
}
