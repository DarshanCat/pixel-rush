import Phaser from 'phaser';
import { CHARACTERS, GAME_HEIGHT, GAME_WIDTH, PALETTE } from '../config/gameConfig.js';
import { ArcadeButton } from '../ui/Button.js';

export class CharacterScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterScene' });
  }

  create() {
    this.cameras.main.fadeIn(180, 9, 7, 20);
    this.saveManager = this.registry.get('saveManager');
    this.audioManager = this.registry.get('audioManager');
    this.achievementManager = this.registry.get('achievementManager');

    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars');

    this.add
      .text(GAME_WIDTH / 2, 38, 'CHARACTERS', {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '32px',
        fontStyle: 'bold',
        color: PALETTE.neonPinkHex,
      })
      .setOrigin(0.5);

    this.coinText = this.add
      .text(GAME_WIDTH - 28, 38, `COINS: ${this.saveManager.getData().totalCoins}`, {
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: PALETTE.neonGoldHex,
      })
      .setOrigin(1, 0.5);

    this.cardsContainer = this.add.container(0, 0);
    this.renderCards();

    new ArcadeButton(this, 100, 496, {
      width: 150,
      height: 42,
      label: 'BACK',
      fontSize: '16px',
      borderColor: PALETTE.neonCyan,
      onClick: () => this.scene.start('MenuScene'),
    });
  }

  renderCards() {
    this.cardsContainer.removeAll(true);
    const save = this.saveManager.getData();

    const cardW = 168;
    const cardH = 340;
    const gap = 14;
    const totalW = CHARACTERS.length * cardW + (CHARACTERS.length - 1) * gap;
    const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;
    const cy = 262;

    CHARACTERS.forEach((char, idx) => {
      const x = startX + idx * (cardW + gap);
      const isUnlocked = save.unlockedCharacters.includes(char.id);
      const isSelected = save.selectedCharacter === char.id;

      const bg = this.add.graphics();
      bg.fillStyle(PALETTE.panel, 0.95);
      bg.fillRect(x - cardW / 2, cy - cardH / 2, cardW, cardH);
      const border = isSelected
        ? PALETTE.neonCyan
        : isUnlocked
        ? PALETTE.neonGreen
        : PALETTE.panelBorder;
      bg.lineStyle(isSelected ? 3 : 2, border, 1);
      bg.strokeRect(x - cardW / 2, cy - cardH / 2, cardW, cardH);
      this.cardsContainer.add(bg);

      // Character Name & Title
      const nameTxt = this.add
        .text(x, cy - 140, char.name.toUpperCase(), {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '18px',
          fontStyle: 'bold',
          color: char.colors.primary,
        })
        .setOrigin(0.5);

      const titleTxt = this.add
        .text(x, cy - 118, char.title, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '12px',
          color: PALETTE.textMuted,
        })
        .setOrigin(0.5);

      // Animated Sprite Preview
      const sprite = this.add.sprite(x, cy - 42, `char_${char.id}`, 0).setScale(1.8);
      sprite.play(`${char.id}_run`);
      if (!isUnlocked) {
        sprite.setTint(0x555577);
      }

      // Color Swatch Strip
      const swatch = this.add.graphics();
      swatch.fillStyle(Phaser.Display.Color.HexStringToColor(char.colors.primary).color, 1);
      swatch.fillRect(x - 30, cy + 16, 26, 8);
      swatch.fillStyle(Phaser.Display.Color.HexStringToColor(char.colors.secondary).color, 1);
      swatch.fillRect(x + 4, cy + 16, 26, 8);

      // Description
      const descTxt = this.add
        .text(x, cy + 54, char.description, {
          fontFamily: '"Courier New", Courier, monospace',
          fontSize: '11px',
          color: PALETTE.textPrimary,
          align: 'center',
          wordWrap: { width: cardW - 20 },
        })
        .setOrigin(0.5);

      this.cardsContainer.add([nameTxt, titleTxt, sprite, swatch, descTxt]);

      // Action Button
      let btnLabel = 'SELECT';
      let btnBorder = PALETTE.neonGreen;
      let disabled = false;

      if (isSelected) {
        btnLabel = 'EQUIPPED';
        btnBorder = PALETTE.neonCyan;
      } else if (!isUnlocked) {
        if (char.unlockType === 'coins') {
          btnLabel = `BUY ${char.cost}`;
          btnBorder = PALETTE.neonGold;
          disabled = save.totalCoins < char.cost;
        } else {
          btnLabel = 'LOCKED';
          btnBorder = PALETTE.panelBorder;
          disabled = true;
        }
      }

      if (!isUnlocked && char.unlockType === 'achievement') {
        const hint = this.add
          .text(x, cy + 98, char.unlockHint, {
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '10px',
            color: PALETTE.neonGoldHex,
            align: 'center',
            wordWrap: { width: cardW - 18 },
          })
          .setOrigin(0.5);
        this.cardsContainer.add(hint);
      }

      const btn = new ArcadeButton(this, x, cy + 134, {
        width: cardW - 26,
        height: 38,
        label: btnLabel,
        fontSize: '14px',
        borderColor: btnBorder,
        disabled,
        onClick: () => {
          if (isUnlocked) {
            this.saveManager.selectCharacter(char.id);
            this.renderCards();
          } else if (char.unlockType === 'coins') {
            if (this.saveManager.spendCoins(char.cost)) {
              this.saveManager.unlockCharacter(char.id);
              this.saveManager.selectCharacter(char.id);
              this.achievementManager.evaluate();
              this.audioManager.playAchievement();
              this.coinText.setText(`COINS: ${this.saveManager.getData().totalCoins}`);
              this.renderCards();
            }
          }
        },
      });
      this.cardsContainer.add(btn);
    });
  }
}
