import Phaser from 'phaser';
import {
  BRANDING,
  CHARACTERS,
  GAME_HEIGHT,
  GAME_WIDTH,
  GROUND_Y,
  PALETTE,
} from '../config/gameConfig.js';
import { calculateLevelFromXp } from '../systems/SaveManager.js';
import { ArcadeButton } from '../ui/Button.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    this.cameras.main.fadeIn(220, 9, 7, 20);
    const saveManager = this.registry.get('saveManager');
    const audioManager = this.registry.get('audioManager');
    const rewardManager = this.registry.get('rewardManager');
    const save = saveManager.getData();

    // Parallax background
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars');
    this.cityFar = this.add
      .tileSprite(0, GROUND_Y - 280, GAME_WIDTH, 280, 'bg_city_far')
      .setOrigin(0, 0);
    this.cityNear = this.add
      .tileSprite(0, GROUND_Y - 200, GAME_WIDTH, 200, 'bg_city_near')
      .setOrigin(0, 0);
    this.ground = this.add
      .tileSprite(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y, 'ground_tile')
      .setOrigin(0, 0);

    // Preview selected character running on the ground
    const selectedCharId = save.selectedCharacter || 'byte';
    this.previewSprite = this.add
      .sprite(150, GROUND_Y, `char_${selectedCharId}`, 0)
      .setOrigin(0.5, 1)
      .setScale(1.4);
    this.previewSprite.play(`${selectedCharId}_run`);

    // Top stats bar
    const levelInfo = calculateLevelFromXp(save.stats.xp);
    const topPanel = this.add.graphics();
    topPanel.fillStyle(0x090714, 0.7);
    topPanel.fillRect(0, 0, GAME_WIDTH, 48);
    topPanel.lineStyle(2, PALETTE.panelBorder, 0.8);
    topPanel.lineBetween(0, 48, GAME_WIDTH, 48);

    this.add
      .text(20, 24, `LVL ${levelInfo.level}  |  BEST: ${save.bestScore}`, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
      })
      .setOrigin(0, 0.5);

    this.coinText = this.add
      .text(GAME_WIDTH - 20, 24, `COINS: ${save.totalCoins}`, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      })
      .setOrigin(1, 0.5);

    // Title Logo
    const titleText = this.add
      .text(GAME_WIDTH / 2, 108, BRANDING.title, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '58px',
        fontStyle: 'bold',
        color: PALETTE.neonCyanHex,
        stroke: '#ff2a85',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: titleText,
      y: 114,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add
      .text(
        GAME_WIDTH / 2,
        152,
        BRANDING.sponsorLabel ? `${BRANDING.subtitle} • ${BRANDING.sponsorLabel}` : BRANDING.subtitle,
        {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '15px',
          fontStyle: 'bold',
          color: PALETTE.neonGoldHex,
          letterSpacing: 3,
        }
      )
      .setOrigin(0.5);

    // Main Menu Buttons
    const startPlay = () => {
      audioManager.startMusic();
      this.cameras.main.fadeOut(180, 9, 7, 20);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    };

    new ArcadeButton(this, GAME_WIDTH / 2, 224, {
      width: 280,
      height: 54,
      label: 'PLAY',
      fontSize: '24px',
      bgColor: 0x1b3a4b,
      borderColor: PALETTE.neonCyan,
      hoverColor: 0x22577a,
      onClick: startPlay,
    });

    const colLeft = GAME_WIDTH / 2 - 125;
    const colRight = GAME_WIDTH / 2 + 125;

    new ArcadeButton(this, colLeft, 294, {
      width: 230,
      height: 44,
      label: 'CHARACTERS',
      fontSize: '17px',
      borderColor: PALETTE.neonPink,
      onClick: () => this.scene.start('CharacterScene'),
    });

    new ArcadeButton(this, colRight, 294, {
      width: 230,
      height: 44,
      label: 'ACHIEVEMENTS',
      fontSize: '17px',
      borderColor: PALETTE.neonGold,
      onClick: () => this.scene.start('AchievementScene'),
    });

    new ArcadeButton(this, colLeft, 352, {
      width: 230,
      height: 44,
      label: 'HOW TO PLAY',
      fontSize: '17px',
      borderColor: PALETTE.neonPurple,
      onClick: () => this.scene.start('HowToPlayScene', { tab: 'howto' }),
    });

    new ArcadeButton(this, colRight, 352, {
      width: 230,
      height: 44,
      label: 'SETTINGS',
      fontSize: '17px',
      borderColor: PALETTE.neonBlue,
      onClick: () => this.scene.start('SettingsScene', { returnTo: 'MenuScene' }),
    });

    new ArcadeButton(this, GAME_WIDTH / 2, 410, {
      width: 200,
      height: 38,
      label: 'ABOUT',
      fontSize: '15px',
      borderColor: PALETTE.panelBorder,
      onClick: () => this.scene.start('HowToPlayScene', { tab: 'about' }),
    });

    // Selected character tag
    const charObj = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];
    this.add
      .text(150, GROUND_Y + 26, `RUNNER: ${charObj.name.toUpperCase()}`, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: PALETTE.textPrimary,
      })
      .setOrigin(0.5);

    // Daily Challenge Widget (Bottom Right)
    const dc = rewardManager.getDailyChallenge();
    const dcBox = this.add.graphics();
    dcBox.fillStyle(0x161230, 0.88);
    dcBox.fillRect(GAME_WIDTH - 295, GROUND_Y - 82, 275, 68);
    dcBox.lineStyle(2, dc.completed ? PALETTE.neonGreen : PALETTE.neonPurple, 1);
    dcBox.strokeRect(GAME_WIDTH - 295, GROUND_Y - 82, 275, 68);

    this.add.text(GAME_WIDTH - 283, GROUND_Y - 74, `DAILY: ${dc.title.toUpperCase()}`, {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: dc.completed ? PALETTE.neonGreenHex : PALETTE.neonCyanHex,
    });
    this.add.text(GAME_WIDTH - 283, GROUND_Y - 54, dc.description, {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '11px',
      color: PALETTE.textPrimary,
    });
    this.add.text(
      GAME_WIDTH - 283,
      GROUND_Y - 35,
      dc.completed
        ? `COMPLETED (+${dc.rewardCoins} COINS)`
        : `PROGRESS: ${dc.progress}/${dc.target}  (+${dc.rewardCoins} COINS)`,
      {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      }
    );

    // Daily Login Reward button/banner if claimable
    const dailyStatus = rewardManager.getDailyRewardStatus();
    if (dailyStatus.canClaim) {
      this.dailyBtn = new ArcadeButton(this, GAME_WIDTH - 158, 92, {
        width: 260,
        height: 44,
        label: `CLAIM DAILY +${dailyStatus.rewardAmount}`,
        fontSize: '15px',
        bgColor: 0x3b1d4a,
        borderColor: PALETTE.neonGold,
        onClick: () => {
          const res = rewardManager.claimDailyReward();
          if (res.claimed) {
            audioManager.playAchievement();
            this.coinText.setText(`COINS: ${saveManager.getData().totalCoins}`);
            this.dailyBtn.setLabel(`DAY ${res.streakDay} CLAIMED!`);
            this.dailyBtn.setDisabled(true);
          }
        },
      });
    }

    // Keyboard shortcut: Enter/Space to start
    this.input.keyboard?.on('keydown-ENTER', startPlay);
    this.events.once('shutdown', () => {
      this.input.keyboard?.off('keydown-ENTER', startPlay);
    });
  }

  update(_, delta) {
    const dt = delta / 1000;
    this.cityFar.tilePositionX += 35 * dt;
    this.cityNear.tilePositionX += 75 * dt;
    this.ground.tilePositionX += 200 * dt;
  }
}
