import Phaser from 'phaser';

export class PowerUp extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'powerup_shield');
    this.powerUpType = 'shield';
    this.baseY = y;
    this.bobPhase = 0;
  }

  spawn(type, x, y) {
    this.powerUpType = type;
    this.baseY = y;
    this.bobPhase = 0;

    this.setTexture(`powerup_${type}`);
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setSize(28, 28);
    this.body.setOffset(3, 3);
    this.setDepth(8);
  }

  updateMovement(speedPxPerSec, deltaSeconds) {
    if (!this.active) return;
    this.x -= speedPxPerSec * deltaSeconds;
    this.bobPhase += deltaSeconds * 4.5;
    this.y = this.baseY + Math.sin(this.bobPhase) * 7;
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
