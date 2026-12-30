import Phaser from 'phaser';

export class Coin extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'coin', 0);
    this.isBonus = false;
    this.bobPhase = 0;
    this.baseY = y;
  }

  spawn(x, y, isBonus = false) {
    this.isBonus = isBonus;
    this.baseY = y;
    this.bobPhase = Math.random() * Math.PI * 2;

    this.setTexture(isBonus ? 'bonus_coin' : 'coin');
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setCircle(isBonus ? 13 : 11, 2, 2);
    this.setDepth(7);

    this.play(isBonus ? 'bonus_coin_spin' : 'coin_spin');
  }

  updateMovement(speedPxPerSec, deltaSeconds, magnetTarget = null, magnetRadius = 230) {
    if (!this.active) return;

    if (magnetTarget) {
      const dx = magnetTarget.x - this.x;
      const dy = (magnetTarget.y - 24) - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < magnetRadius && dist > 1) {
        const pullSpeed = Math.max(speedPxPerSec * 1.4, 520);
        this.x += (dx / dist) * pullSpeed * deltaSeconds;
        this.y += (dy / dist) * pullSpeed * deltaSeconds;
        this.body.updateFromGameObject();
        return;
      }
    }

    this.x -= speedPxPerSec * deltaSeconds;
    this.bobPhase += deltaSeconds * 5;
    this.y = this.baseY + Math.sin(this.bobPhase) * 4;
    this.body.updateFromGameObject();
  }

  deactivate() {
    this.setActive(false);
    this.setVisible(false);
    if (this.body) {
      this.body.enable = false;
    }
  }
}
