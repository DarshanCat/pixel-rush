import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create() {
    const audioManager = this.registry.get('audioManager');

    // Dimmed overlay
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x090714, 0.72);

    const panel = this.add.graphics();
    panel.fillStyle(PALETTE.panel, 0.96);
    panel.fillRect(GAME_WIDTH / 2 - 180, GAME_HEIGHT / 2 - 165, 360, 330);
    panel.lineStyle(3, PALETTE.neonCyan, 1);
    panel.strokeRect(GAME_WIDTH / 2 - 180, GAME_HEIGHT / 2 - 165, 360, 330);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 120, 'PAUSED', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '34px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
      })
      .setOrigin(0.5);

    const resumeGame = () => {
      audioManager.resumeMusic();
      this.scene.stop();
      this.scene.resume('GameScene');
    };

    new ArcadeButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, {
      width: 240,
      height: 46,
      label: 'RESUME',
      borderColor: PALETTE.neonGreen,
      onClick: resumeGame,
    });

    new ArcadeButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12, {
      width: 240,
      height: 46,
      label: 'RESTART',
      borderColor: PALETTE.neonGold,
      onClick: () => {
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('GameScene');
      },
    });

    new ArcadeButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 74, {
      width: 240,
      height: 46,
      label: 'SETTINGS',
      borderColor: PALETTE.neonBlue,
      onClick: () => {
        this.scene.launch('SettingsScene', { returnTo: 'PauseScene' });
        this.scene.pause();
      },
    });

    new ArcadeButton(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 136, {
      width: 240,
      height: 42,
      label: 'MAIN MENU',
      borderColor: PALETTE.neonPink,
      onClick: () => {
        audioManager.stopMusic();
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('MenuScene');
      },
    });

    this.input.keyboard?.on('keydown-ESC', resumeGame);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown-ESC', resumeGame);
    });
  }
}
