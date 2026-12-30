import Phaser from 'phaser';
import { PALETTE } from '../config/gameConfig.js';

export class ArcadeButton extends Phaser.GameObjects.Container {
  constructor(scene, x, y, options = {}) {
    super(scene, x, y);

    const {
      width = 220,
      height = 48,
      label = 'BUTTON',
      bgColor = PALETTE.panel,
      borderColor = PALETTE.neonCyan,
      hoverColor = 0x262052,
      textColor = PALETTE.textPrimary,
      fontSize = '18px',
      onClick = null,
      disabled = false,
    } = options;

    this.btnWidth = width;
    this.btnHeight = height;
    this.bgColor = bgColor;
    this.borderColor = borderColor;
    this.hoverColor = hoverColor;
    this.isDisabled = disabled;
    this.onClick = onClick;

    this.bg = scene.add.graphics();
    this.add(this.bg);

    this.labelText = scene.add
      .text(0, 0, label, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize,
        fontStyle: 'bold',
        color: textColor,
        align: 'center',
      })
      .setOrigin(0.5);
    this.add(this.labelText);

    this.setSize(width, height);
    this.setInteractive({ useHandCursor: !disabled });

    this.#drawState(false);

    this.on('pointerover', () => {
      if (this.isDisabled) return;
      this.#drawState(true);
      scene.tweens.add({ targets: this, scale: 1.03, duration: 80, ease: 'Quad.easeOut' });
    });

    this.on('pointerout', () => {
      if (this.isDisabled) return;
      this.#drawState(false);
      scene.tweens.add({ targets: this, scale: 1, duration: 80, ease: 'Quad.easeOut' });
    });

    this.on('pointerdown', () => {
      if (this.isDisabled) return;
      scene.tweens.add({ targets: this, scale: 0.96, duration: 50 });
    });

    this.on('pointerup', () => {
      if (this.isDisabled) return;
      scene.tweens.add({ targets: this, scale: 1.03, duration: 60 });
      const audio = scene.registry.get('audioManager');
      if (audio) audio.playButton();
      if (this.onClick) this.onClick();
    });

    scene.add.existing(this);
  }

  #drawState(hovered) {
    const w = this.btnWidth;
    const h = this.btnHeight;
    const fill = this.isDisabled ? 0x1a1829 : hovered ? this.hoverColor : this.bgColor;
    const border = this.isDisabled ? 0x454166 : this.borderColor;

    this.bg.clear();
    // Pixel drop shadow
    this.bg.fillStyle(0x05040d, 0.75);
    this.bg.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);

    // Main body
    this.bg.fillStyle(fill, 1);
    this.bg.fillRect(-w / 2, -h / 2, w, h);

    // Crisp 2px pixel border
    this.bg.lineStyle(2, border, 1);
    this.bg.strokeRect(-w / 2, -h / 2, w, h);

    // Top inner highlight
    if (!this.isDisabled) {
      this.bg.fillStyle(0xffffff, 0.08);
      this.bg.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 4);
    }

    this.labelText.setAlpha(this.isDisabled ? 0.45 : 1);
  }

  setLabel(newLabel) {
    this.labelText.setText(newLabel);
  }

  setDisabled(disabled) {
    this.isDisabled = disabled;
    if (this.input) {
      this.input.cursor = disabled ? 'default' : 'pointer';
    }
    this.#drawState(false);
  }
}
