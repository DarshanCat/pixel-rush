import { DIFFICULTY, PHYSICS } from '../config/gameConfig.js';

export class DifficultyManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.elapsedSeconds = 0;
    this.currentSpeed = DIFFICULTY.baseSpeed;
  }

  /**
   * Updates elapsed time and calculates the current world scroll speed.
   * @param {number} deltaSeconds - Unscaled or world-scaled delta in seconds.
   */
  update(deltaSeconds) {
    if (deltaSeconds <= 0) return this.currentSpeed;
    this.elapsedSeconds += deltaSeconds;
    const targetSpeed =
      DIFFICULTY.baseSpeed + this.elapsedSeconds * DIFFICULTY.speedRampPerSec;
    this.currentSpeed = Math.min(DIFFICULTY.maxSpeed, targetSpeed);
    return this.currentSpeed;
  }

  /**
   * Returns 0..1 normalized difficulty progress.
   */
  getDifficultyRatio() {
    const range = DIFFICULTY.maxSpeed - DIFFICULTY.baseSpeed;
    if (range <= 0) return 0;
    return Math.min(1, Math.max(0, (this.currentSpeed - DIFFICULTY.baseSpeed) / range));
  }

  /**
   * Computes a guaranteed-fair horizontal gap in pixels between consecutive obstacles
   * based on player jump airtime and current speed.
   */
  getNextSpawnGapPx(randomFn = Math.random) {
    // Full jump airtime = 2 * |jumpVelocity| / gravity (~0.69s)
    const jumpAirTime = (2 * Math.abs(PHYSICS.jumpVelocity)) / PHYSICS.gravity;
    // Minimum safe landing + reaction buffer increases with speed
    const safeMinGap = Math.max(
      DIFFICULTY.minSpawnGapPx,
      Math.ceil(this.currentSpeed * (jumpAirTime * 0.72 + 0.16))
    );

    const ratio = this.getDifficultyRatio();
    const maxGap = Math.max(
      safeMinGap + 80,
      Math.round(DIFFICULTY.maxSpawnGapPx - ratio * 120)
    );

    return Math.round(safeMinGap + randomFn() * (maxGap - safeMinGap));
  }

  /**
   * Determines which obstacle patterns can spawn at the current difficulty.
   */
  getAllowedObstacleTypes() {
    const types = ['spike', 'barrier'];
    if (this.elapsedSeconds >= 8) {
      types.push('crate_double');
    }
    if (this.elapsedSeconds >= 16) {
      types.push('drone');
    }
    if (this.elapsedSeconds >= 28) {
      types.push('tall_laser');
    }
    return types;
  }
}
