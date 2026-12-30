import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  init(data) {
    this.returnTo = data?.returnTo || 'MenuScene';
  }

  create() {
    this.saveManager = this.registry.get('saveManager');
    this.audioManager = this.registry.get('audioManager');
    this.confirmReset = false;

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x090714, 0.92);

    const panel = this.add.graphics();
    panel.fillStyle(PALETTE.panel, 0.98);
    panel.fillRect(GAME_WIDTH / 2 - 260, 56, 520, 428);
    panel.lineStyle(3, PALETTE.neonBlue, 1);
    panel.strokeRect(GAME_WIDTH / 2 - 260, 56, 520, 428);

    this.add
      .text(GAME_WIDTH / 2, 98, 'SETTINGS', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '32px',
        fontStyle: 'bold',
        color: PALETTE.neonBlueHex,
      })
      .setOrigin(0.5);

    // Music Volume Control
    this.add.text(GAME_WIDTH / 2 - 210, 158, 'MUSIC VOLUME', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: PALETTE.textPrimary,
    });

    this.volText = this.add
      .text(GAME_WIDTH / 2 + 125, 168, '', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
      })
      .setOrigin(0.5);

    new ArcadeButton(this, GAME_WIDTH / 2 + 45, 168, {
      width: 44,
      height: 36,
      label: '-',
      borderColor: PALETTE.neonCyan,
      onClick: () => this.adjustVolume(-0.1),
    });

    new ArcadeButton(this, GAME_WIDTH / 2 + 205, 168, {
      width: 44,
      height: 36,
      label: '+',
      borderColor: PALETTE.neonCyan,
      onClick: () => this.adjustVolume(0.1),
    });

    // SFX Toggle
    this.add.text(GAME_WIDTH / 2 - 210, 232, 'SOUND EFFECTS', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: PALETTE.textPrimary,
    });

    this.sfxBtn = new ArcadeButton(this, GAME_WIDTH / 2 + 125, 242, {
      width: 160,
      height: 40,
      label: 'ON',
      borderColor: PALETTE.neonGreen,
      onClick: () => {
        const cur = this.saveManager.getData().settings.sfxEnabled;
        this.saveManager.updateSettings({ sfxEnabled: !cur });
        this.audioManager.applySettings();
        this.refreshLabels();
      },
    });

    // Mute All Toggle
    this.add.text(GAME_WIDTH / 2 - 210, 304, 'MUTE ALL AUDIO', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: PALETTE.textPrimary,
    });

    this.muteBtn = new ArcadeButton(this, GAME_WIDTH / 2 + 125, 314, {
      width: 160,
      height: 40,
      label: 'OFF',
      borderColor: PALETTE.neonPink,
      onClick: () => {
        const cur = this.saveManager.getData().settings.muted;
        this.saveManager.updateSettings({ muted: !cur });
        this.audioManager.applySettings();
        this.refreshLabels();
      },
    });

    // Reset Save Data (2-step confirm)
    this.resetBtn = new ArcadeButton(this, GAME_WIDTH / 2 - 110, 424, {
      width: 210,
      height: 42,
      label: 'RESET PROGRESS',
      fontSize: '14px',
      borderColor: PALETTE.danger,
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          this.resetBtn.setLabel('CONFIRM RESET?');
          return;
        }
        this.saveManager.reset();
        this.audioManager.applySettings();
        this.confirmReset = false;
        this.resetBtn.setLabel('PROGRESS RESET!');
        this.refreshLabels();
      },
    });

    // Back Button
    new ArcadeButton(this, GAME_WIDTH / 2 + 130, 424, {
      width: 180,
      height: 42,
      label: 'BACK',
      fontSize: '16px',
      borderColor: PALETTE.neonCyan,
      onClick: () => {
        if (this.returnTo === 'PauseScene') {
          this.scene.stop();
          this.scene.resume('PauseScene');
        } else {
          this.scene.start('MenuScene');
        }
      },
    });

    this.refreshLabels();
  }

  adjustVolume(delta) {
    const cur = this.saveManager.getData().settings.musicVolume;
    const next = Math.round(Math.min(1, Math.max(0, cur + delta)) * 10) / 10;
    this.saveManager.updateSettings({ musicVolume: next });
    this.audioManager.applySettings();
    this.refreshLabels();
  }

  refreshLabels() {
    const { musicVolume, sfxEnabled, muted } = this.saveManager.getData().settings;
    this.volText.setText(`${Math.round(musicVolume * 100)}%`);
    this.sfxBtn.setLabel(sfxEnabled ? 'ON' : 'OFF');
    this.muteBtn.setLabel(muted ? 'MUTED' : 'UNMUTED');
  }
}
