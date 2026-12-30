import Phaser from 'phaser';
import { GROUND_Y } from '../config/gameConfig.js';

const OBSTACLE_SPECS = {
  spike: {
    texture: 'obs_spike',
    bodyW: 26,
    bodyH: 32,
    offsetX: 5,
    offsetY: 10,
    yOffset: 0,
    isAerial: false,
  },
  barrier: {
    texture: 'obs_barrier',
    bodyW: 24,
    bodyH: 48,
    offsetX: 5,
    offsetY: 8,
    yOffset: 0,
    isAerial: false,
  },
  crate_double: {
    texture: 'obs_crate_double',
    bodyW: 54,
    bodyH: 36,
    offsetX: 5,
    offsetY: 8,
    yOffset: 0,
    isAerial: false,
  },
  drone: {
    texture: 'obs_drone',
    bodyW: 34,
    bodyH: 24,
    offsetX: 5,
    offsetY: 6,
    yOffset: -64,
    isAerial: true,
  },
  tall_laser: {
    texture: 'obs_tall_laser',
    bodyW: 16,
    bodyH: 74,
    offsetX: 6,
    offsetY: 8,
    yOffset: 0,
    isAerial: false,
  },
};

export class Obstacle extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'obs_spike');
    this.obstacleType = 'spike';
    this.baseY = y;
    this.bobPhase = 0;
    this.scoredCleared = false;
    this.isAerial = false;
  }

  spawn(type, x) {
    const spec = OBSTACLE_SPECS[type] || OBSTACLE_SPECS.spike;
    this.obstacleType = type;
    this.isAerial = spec.isAerial;
    this.scoredCleared = false;
    this.bobPhase = Math.random() * Math.PI * 2;

    this.setTexture(spec.texture);
    this.setOrigin(0.5, 1);
    this.baseY = GROUND_Y + spec.yOffset;
    this.setPosition(x, this.baseY);

    this.setActive(true);
    this.setVisible(true);
    this.body.enable = true;
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(spec.bodyW, spec.bodyH);
    this.body.setOffset(spec.offsetX, spec.offsetY);
    this.setDepth(8);
  }

  updateMovement(speedPxPerSec, deltaSeconds) {
    if (!this.active) return;
    this.x -= speedPxPerSec * deltaSeconds;
    if (this.isAerial) {
      this.bobPhase += deltaSeconds * 4.5;
      this.y = this.baseY + Math.sin(this.bobPhase) * 16;
    }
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
