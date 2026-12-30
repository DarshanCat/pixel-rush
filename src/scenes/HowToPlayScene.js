import Phaser from 'phaser';
import {
  BRANDING,
  GAME_HEIGHT,
  GAME_WIDTH,
  PALETTE,
  POWERUP_CONFIG,
  POWERUP_TYPES,
} from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HowToPlayScene' });
  }

  init(data) {
    this.activeTab = data?.tab || 'howto';
  }

  create() {
    this.cameras.main.fadeIn(180, 9, 7, 20);
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars');

    this.contentContainer = this.add.container(0, 0);

    new ArcadeButton(this, GAME_WIDTH / 2 - 110, 44, {
      width: 200,
      height: 40,
      label: 'HOW TO PLAY',
      fontSize: '16px',
      borderColor: PALETTE.neonCyan,
      onClick: () => {
        this.activeTab = 'howto';
        this.renderContent();
      },
    });

    new ArcadeButton(this, GAME_WIDTH / 2 + 110, 44, {
      width: 200,
      height: 40,
      label: 'ABOUT',
      fontSize: '16px',
      borderColor: PALETTE.neonPurple,
      onClick: () => {
        this.activeTab = 'about';
        this.renderContent();
      },
    });

    new ArcadeButton(this, GAME_WIDTH / 2, 496, {
      width: 180,
      height: 42,
      label: 'BACK',
      fontSize: '16px',
      borderColor: PALETTE.neonPink,
      onClick: () => this.scene.start('MenuScene'),
    });

    this.renderContent();
  }

  renderContent() {
    this.contentContainer.removeAll(true);

    const panel = this.add.graphics();
    panel.fillStyle(PALETTE.panel, 0.94);
    panel.fillRect(70, 84, GAME_WIDTH - 140, 376);
    panel.lineStyle(2, PALETTE.panelBorder, 1);
    panel.strokeRect(70, 84, GAME_WIDTH - 140, 376);
    this.contentContainer.add(panel);

    if (this.activeTab === 'howto') {
      const leftTitle = this.add.text(105, 106, 'CONTROLS', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
      });

      const controlsText = this.add.text(
        105,
        140,
        [
          'DESKTOP:',
          '  SPACE / UP ARROW  - Jump (Hold for higher)',
          '  ESC / P           - Pause Game',
          '  MOUSE             - Menu & Tap-to-Jump',
          '',
          'MOBILE / TOUCH:',
          '  TAP ANYWHERE      - Jump',
          '  TOP-RIGHT BUTTON  - Pause',
          '',
          'GOAL:',
          '  Dodge spikes, barriers & drones.',
          '  Collect Gold Coins & Ruby Gems.',
          '  Unlock 5 characters & beat your best!',
        ].join('\n'),
        {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '14px',
          color: PALETTE.textPrimary,
          lineSpacing: 5,
        }
      );

      const rightTitle = this.add.text(520, 106, 'POWER-UPS', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      });

      this.contentContainer.add([leftTitle, controlsText, rightTitle]);

      Object.values(POWERUP_TYPES).forEach((type, idx) => {
        const cfg = POWERUP_CONFIG[type];
        const py = 154 + idx * 70;
        const icon = this.add.image(542, py + 12, `powerup_${type}`).setScale(1.1);
        const name = this.add.text(576, py - 4, cfg.name.toUpperCase(), {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '15px',
          fontStyle: 'bold',
          color: cfg.colorHex,
        });
        const desc = this.add.text(576, py + 16, cfg.description, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '13px',
          color: PALETTE.textMuted,
        });
        this.contentContainer.add([icon, name, desc]);
      });
    } else {
      const title = this.add
        .text(GAME_WIDTH / 2, 128, `${BRANDING.title} v${BRANDING.version}`, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '28px',
          fontStyle: 'bold',
          color: PALETTE.neonCyanHex,
        })
        .setOrigin(0.5);

      const body = this.add
        .text(
          GAME_WIDTH / 2,
          268,
          [
            `Developed by ${BRANDING.studio}`,
            'Built with Phaser 3, Vite, HTML5 Canvas & Web Audio API.',
            '',
            'ALL VISUALS & AUDIO:',
            '100% original procedural pixel art and synthesized chiptune audio.',
            'No external copyrighted assets or tracking scripts.',
            '',
            'PRIVACY & SAVE DATA:',
            'All scores, characters, and settings are stored locally',
            'in your browser via LocalStorage. No account required.',
          ].join('\n'),
          {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '15px',
            color: PALETTE.textPrimary,
            align: 'center',
            lineSpacing: 7,
          }
        )
        .setOrigin(0.5);

      this.contentContainer.add([title, body]);
    }
  }
}
