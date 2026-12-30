import Phaser from 'phaser';
import { GROUND_Y, PHYSICS } from '../config/gameConfig.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, characterId = 'byte') {
    super(scene, x, y, `char_${characterId}`, 0);
    this.characterId = characterId;
    this.isDead = false;
    this.wasGrounded = true;
    this.coyoteTimerMs = 0;
    this.jumpBufferTimerMs = 0;
    this.isInvulnerable = false;
    this.jumpCount = 0;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.setDepth(10);

    // Forgiving arcade hitbox centered on torso/legs
    this.body.setSize(24, 38);
    this.body.setOffset(12, 10);
    this.body.setCollideWorldBounds(false);

    // Visual aura graphics for active power-ups
    this.auraGraphics = scene.add.graphics().setDepth(9);

    this.play(`${this.characterId}_run`);
  }

  requestJump() {
    if (this.isDead) return false;
    this.jumpBufferTimerMs = PHYSICS.jumpBufferMs;
    return this.#tryExecuteJump();
  }

  releaseJump() {
    if (this.isDead) return;
    if (this.body.velocity.y < -260) {
      this.body.setVelocityY(this.body.velocity.y * 0.58);
    }
  }

  #tryExecuteJump() {
    const grounded = this.body.blocked.down || this.body.touching.down;
    if (grounded || this.coyoteTimerMs > 0) {
      this.body.setVelocityY(PHYSICS.jumpVelocity);
      this.coyoteTimerMs = 0;
      this.jumpBufferTimerMs = 0;
      this.wasGrounded = false;
      this.jumpCount += 1;
      this.play(`${this.characterId}_jump`, true);
      this.emit('jumped');
      return true;
    }
    return false;
  }

  update(deltaMs, { hasShield = false, hasMagnet = false, time = 0 } = {}) {
    if (this.isDead) {
      this.auraGraphics.clear();
      return;
    }

    const grounded = this.body.blocked.down || this.body.touching.down;

    if (grounded) {
      this.coyoteTimerMs = PHYSICS.coyoteTimeMs;
      if (!this.wasGrounded) {
        this.wasGrounded = true;
        this.play(`${this.characterId}_land`, true);
        this.emit('landed');
        this.scene.time.delayedCall(75, () => {
          if (!this.isDead && (this.body.blocked.down || this.body.touching.down)) {
            this.play(`${this.characterId}_run`, true);
          }
        });
      } else if (
        this.anims.currentAnim &&
        this.anims.currentAnim.key !== `${this.characterId}_run` &&
        this.anims.currentAnim.key !== `${this.characterId}_land`
      ) {
        this.play(`${this.characterId}_run`, true);
      }
    } else {
      this.wasGrounded = false;
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - deltaMs);
      if (this.anims.currentAnim?.key !== `${this.characterId}_jump`) {
        this.play(`${this.characterId}_jump`, true);
      }
    }

    if (this.jumpBufferTimerMs > 0) {
      this.jumpBufferTimerMs = Math.max(0, this.jumpBufferTimerMs - deltaMs);
      if (grounded) {
        this.#tryExecuteJump();
      }
    }

    // Clamp to ground safety net
    if (this.y > GROUND_Y) {
      this.y = GROUND_Y;
      this.body.setVelocityY(0);
    }

    // Draw shield / magnet auras
    this.auraGraphics.clear();
    const cx = this.x;
    const cy = this.y - 24;
    if (hasShield) {
      const pulse = 28 + Math.sin(time * 0.01) * 2;
      this.auraGraphics.lineStyle(3, 0x00bbf9, 0.85);
      this.auraGraphics.strokeCircle(cx, cy, pulse);
      this.auraGraphics.fillStyle(0x00bbf9, 0.14);
      this.auraGraphics.fillCircle(cx, cy, pulse);
    }
    if (hasMagnet) {
      const pulse = 34 + Math.cos(time * 0.012) * 3;
      this.auraGraphics.lineStyle(2, 0xff2a85, 0.7);
      this.auraGraphics.strokeCircle(cx, cy, pulse);
    }
  }

  triggerInvulnerability(durationMs = 1100) {
    this.isInvulnerable = true;
    this.scene.tweens.add({
      targets: this,
      alpha: 0.35,
      duration: 90,
      yoyo: true,
      repeat: Math.floor(durationMs / 180),
      onComplete: () => {
        this.alpha = 1;
        this.isInvulnerable = false;
      },
    });
  }

  die() {
    if (this.isDead) return;
    this.isDead = true;
    this.auraGraphics.clear();
    this.play(`${this.characterId}_hurt`, true);
    this.body.setVelocity(0, -340);
  }

  destroy(fromScene) {
    if (!fromScene && this.auraGraphics) {
      this.auraGraphics.destroy();
    }
    this.auraGraphics = null;
    super.destroy(fromScene);
  }
}
