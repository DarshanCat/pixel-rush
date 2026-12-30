import Phaser from 'phaser';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  GROUND_Y,
  PALETTE,
  PHYSICS,
  POWERUP_CONFIG,
  POWERUP_TYPES,
} from '../config/gameConfig.js';
import { Player } from '../entities/Player.js';
import { Obstacle } from '../entities/Obstacle.js';
import { Coin } from '../entities/Coin.js';
import { PowerUp } from '../entities/PowerUp.js';
import { ScoreManager } from '../systems/ScoreManager.js';
import { DifficultyManager } from '../systems/DifficultyManager.js';
import { HUD } from '../ui/HUD.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    this.cameras.main.fadeIn(180, 9, 7, 20);

    this.saveManager = this.registry.get('saveManager');
    this.audioManager = this.registry.get('audioManager');
    this.achievementManager = this.registry.get('achievementManager');
    this.rewardManager = this.registry.get('rewardManager');
    this.leaderboardService = this.registry.get('leaderboardService');

    const saveData = this.saveManager.getData();
    this.scoreManager = new ScoreManager(saveData.bestScore);
    this.difficultyManager = new DifficultyManager();

    this.isGameOver = false;
    this.powerUpsCollected = 0;
    this.obstaclesCleared = 0;
    this.activePowerUps = {
      [POWERUP_TYPES.SHIELD]: 0,
      [POWERUP_TYPES.MAGNET]: 0,
      [POWERUP_TYPES.DOUBLE]: 0,
      [POWERUP_TYPES.SLOWMO]: 0,
    };

    // World physics gravity
    this.physics.world.gravity.y = PHYSICS.gravity;

    // Parallax Layers
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg_stars').setDepth(0);
    this.cityFar = this.add
      .tileSprite(0, GROUND_Y - 280, GAME_WIDTH, 280, 'bg_city_far')
      .setOrigin(0, 0)
      .setDepth(1);
    this.cityNear = this.add
      .tileSprite(0, GROUND_Y - 200, GAME_WIDTH, 200, 'bg_city_near')
      .setOrigin(0, 0)
      .setDepth(2);
    this.groundVisual = this.add
      .tileSprite(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y, 'ground_tile')
      .setOrigin(0, 0)
      .setDepth(5);

    // Slow-Mo screen tint overlay
    this.slowMoOverlay = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, PALETTE.neonPurple, 0)
      .setDepth(40);

    // Static Ground Collider
    this.groundCollider = this.add.zone(GAME_WIDTH / 2, GROUND_Y + 42, GAME_WIDTH * 2, 84);
    this.physics.add.existing(this.groundCollider, true);

    // Player
    this.player = new Player(
      this,
      PHYSICS.playerX,
      GROUND_Y,
      saveData.selectedCharacter || 'byte'
    );
    this.physics.add.collider(this.player, this.groundCollider);

    // Particle Emitter (Phaser 3.60+ API)
    this.particles = this.add.particles(0, 0, 'px_particle', {
      speed: { min: 60, max: 220 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 360,
      gravityY: 400,
      emitting: false,
    });
    this.particles.setDepth(20);

    this.player.on('jumped', () => {
      this.audioManager.playJump();
      this.emitBurst(this.player.x, GROUND_Y - 4, PALETTE.neonCyan, 8);
    });
    this.player.on('landed', () => {
      this.audioManager.playLand();
      this.emitBurst(this.player.x, GROUND_Y - 2, 0xffffff, 5);
    });

    // Object Pools
    this.obstaclePool = this.physics.add.group({
      classType: Obstacle,
      maxSize: 16,
      runChildUpdate: false,
    });
    this.coinPool = this.physics.add.group({
      classType: Coin,
      maxSize: 40,
      runChildUpdate: false,
    });
    this.powerUpPool = this.physics.add.group({
      classType: PowerUp,
      maxSize: 8,
      runChildUpdate: false,
    });

    // Overlaps
    this.physics.add.overlap(this.player, this.obstaclePool, this.handleObstacleHit, null, this);
    this.physics.add.overlap(this.player, this.coinPool, this.handleCoinCollect, null, this);
    this.physics.add.overlap(this.player, this.powerUpPool, this.handlePowerUpCollect, null, this);

    // HUD
    this.hud = new HUD(this, () => this.pauseGame());

    // Spawner state (distance-based so gaps scale fairly with speed)
    this.nextObstacleDistPx = 420;
    this.nextPowerUpTimerMs = 9500;

    // Input Setup
    this.setupInputs();

    // Start music if not muted
    this.audioManager.resumeMusic();
  }

  setupInputs() {
    const onJumpDown = () => {
      if (this.isGameOver) return;
      this.audioManager.unlock();
      this.player.requestJump();
    };
    const onJumpUp = () => {
      if (this.isGameOver) return;
      this.player.releaseJump();
    };
    const onPauseKey = () => {
      if (!this.isGameOver) {
        this.pauseGame();
      }
    };

    const kb = this.input.keyboard;
    if (kb) {
      kb.on('keydown-SPACE', onJumpDown);
      kb.on('keyup-SPACE', onJumpUp);
      kb.on('keydown-UP', onJumpDown);
      kb.on('keyup-UP', onJumpUp);
      kb.on('keydown-ESC', onPauseKey);
      kb.on('keydown-P', onPauseKey);
    }

    const onPointerDown = (pointer, currentlyOver) => {
      // Ignore clicks on interactive UI buttons (like Pause)
      if (currentlyOver && currentlyOver.length > 0) return;
      onJumpDown();
    };
    const onPointerUp = () => {
      onJumpUp();
    };

    this.input.on('pointerdown', onPointerDown);
    this.input.on('pointerup', onPointerUp);

    this.events.once('shutdown', () => {
      if (kb) {
        kb.off('keydown-SPACE', onJumpDown);
        kb.off('keyup-SPACE', onJumpUp);
        kb.off('keydown-UP', onJumpDown);
        kb.off('keyup-UP', onJumpUp);
        kb.off('keydown-ESC', onPauseKey);
        kb.off('keydown-P', onPauseKey);
      }
      this.input.off('pointerdown', onPointerDown);
      this.input.off('pointerup', onPointerUp);
    });
  }

  emitBurst(x, y, tint, count = 10) {
    this.particles.setParticleTint(tint);
    this.particles.emitParticleAt(x, y, count);
  }

  pauseGame() {
    if (this.isGameOver || this.scene.isPaused()) return;
    this.audioManager.pauseMusic();
    this.scene.pause();
    this.scene.launch('PauseScene');
  }

  update(time, delta) {
    if (this.isGameOver) return;

    // Clamp delta to prevent huge physics jumps when tab loses focus
    const clampedDeltaMs = Math.min(delta, 50);
    const rawDt = clampedDeltaMs / 1000;

    // Update power-up timers
    for (const key of Object.keys(this.activePowerUps)) {
      if (this.activePowerUps[key] > 0) {
        this.activePowerUps[key] = Math.max(0, this.activePowerUps[key] - clampedDeltaMs);
      }
    }

    const hasShield = this.activePowerUps[POWERUP_TYPES.SHIELD] > 0;
    const hasMagnet = this.activePowerUps[POWERUP_TYPES.MAGNET] > 0;
    const hasDouble = this.activePowerUps[POWERUP_TYPES.DOUBLE] > 0;
    const hasSlowMo = this.activePowerUps[POWERUP_TYPES.SLOWMO] > 0;

    this.scoreManager.setMultiplier(
      hasDouble ? POWERUP_CONFIG[POWERUP_TYPES.DOUBLE].multiplier : 1
    );

    const worldScale = hasSlowMo ? POWERUP_CONFIG[POWERUP_TYPES.SLOWMO].timeScale : 1;
    this.slowMoOverlay.setAlpha(hasSlowMo ? 0.14 : 0);

    const baseSpeed = this.difficultyManager.update(rawDt);
    const effectiveSpeed = baseSpeed * worldScale;
    const worldDt = rawDt * worldScale;
    const stepDistPx = effectiveSpeed * rawDt;

    // Parallax scroll
    this.cityFar.tilePositionX += stepDistPx * 0.15;
    this.cityNear.tilePositionX += stepDistPx * 0.4;
    this.groundVisual.tilePositionX += stepDistPx;

    // Update player
    this.player.update(clampedDeltaMs, { hasShield, hasMagnet, time });

    // Distance & milestones
    const milestoneReached = this.scoreManager.addDistance(stepDistPx);
    if (milestoneReached) {
      this.audioManager.playAchievement();
      this.hud.showToast(
        `MILESTONE: ${milestoneReached}!`,
        'KEEP RUNNING!',
        PALETTE.neonCyan
      );
    }

    // Spawn Obstacles & Coins
    this.nextObstacleDistPx -= stepDistPx;
    if (this.nextObstacleDistPx <= 0) {
      this.spawnObstaclePattern();
      this.nextObstacleDistPx = this.difficultyManager.getNextSpawnGapPx();
    }

    // Spawn Power-Ups periodically
    this.nextPowerUpTimerMs -= clampedDeltaMs;
    if (this.nextPowerUpTimerMs <= 0) {
      this.spawnPowerUp();
      this.nextPowerUpTimerMs = Phaser.Math.Between(10500, 16000);
    }

    // Update pooled obstacles
    this.obstaclePool.getChildren().forEach((obs) => {
      if (!obs.active) return;
      obs.updateMovement(effectiveSpeed, rawDt);
      if (!obs.scoredCleared && obs.x < this.player.x - 35) {
        obs.scoredCleared = true;
        this.obstaclesCleared += 1;
      }
      if (obs.x < -100) {
        obs.deactivate();
      }
    });

    // Update pooled coins
    const magnetRadius = POWERUP_CONFIG[POWERUP_TYPES.MAGNET].radius;
    this.coinPool.getChildren().forEach((coin) => {
      if (!coin.active) return;
      coin.updateMovement(
        effectiveSpeed,
        rawDt,
        hasMagnet ? this.player : null,
        magnetRadius
      );
      if (coin.x < -60) {
        coin.deactivate();
      }
    });

    // Update pooled power-ups
    this.powerUpPool.getChildren().forEach((pu) => {
      if (!pu.active) return;
      pu.updateMovement(effectiveSpeed, rawDt);
      if (pu.x < -60) {
        pu.deactivate();
      }
    });

    // Update HUD
    this.hud.update({
      score: this.scoreManager.getTotalScore(),
      distanceMeters: this.scoreManager.distanceMeters,
      bestScore: this.scoreManager.getBestScore(),
      coins: this.scoreManager.coinsCollected,
      activePowerUps: this.activePowerUps,
    });
  }

  spawnObstaclePattern() {
    const allowed = this.difficultyManager.getAllowedObstacleTypes();
    const chosenType = Phaser.Utils.Array.GetRandom(allowed);
    const spawnX = GAME_WIDTH + 60;

    let obs = this.obstaclePool.getFirstDead(false);
    if (!obs) {
      obs = new Obstacle(this, spawnX, GROUND_Y);
      this.obstaclePool.add(obs, true);
    }
    obs.spawn(chosenType, spawnX);

    // Spawn coins either in an arc over the obstacle or in a trail after it
    if (Math.random() < 0.72) {
      const arcCount = Phaser.Math.Between(3, 5);
      const isArcOver = chosenType !== 'drone' && Math.random() < 0.6;
      for (let i = 0; i < arcCount; i++) {
        const cx = isArcOver
          ? spawnX - 40 + i * 28
          : spawnX + 110 + i * 34;
        const arcOffset = isArcOver ? Math.sin((i / (arcCount - 1)) * Math.PI) * 75 : 0;
        const cy = isArcOver ? GROUND_Y - 78 - arcOffset : GROUND_Y - 38;
        const isBonus = i === Math.floor(arcCount / 2) && Math.random() < 0.16;
        this.spawnCoin(cx, cy, isBonus);
      }
    }
  }

  spawnCoin(x, y, isBonus = false) {
    let coin = this.coinPool.getFirstDead(false);
    if (!coin) {
      coin = new Coin(this, x, y);
      this.coinPool.add(coin, true);
    }
    coin.spawn(x, y, isBonus);
  }

  spawnPowerUp() {
    const types = Object.values(POWERUP_TYPES);
    const type = Phaser.Utils.Array.GetRandom(types);
    const x = GAME_WIDTH + 90;
    const y = Phaser.Math.Between(GROUND_Y - 140, GROUND_Y - 68);

    let pu = this.powerUpPool.getFirstDead(false);
    if (!pu) {
      pu = new PowerUp(this, x, y);
      this.powerUpPool.add(pu, true);
    }
    pu.spawn(type, x, y);
  }

  handleCoinCollect(player, coin) {
    if (!coin.active || this.isGameOver) return;
    const isBonus = coin.isBonus;
    coin.deactivate();
    this.scoreManager.addCoin(isBonus);

    if (isBonus) {
      this.audioManager.playBonusCoin();
      this.emitBurst(coin.x, coin.y, PALETTE.neonPink, 14);
    } else {
      this.audioManager.playCoin();
      this.emitBurst(coin.x, coin.y, PALETTE.neonGold, 8);
    }
  }

  handlePowerUpCollect(player, pu) {
    if (!pu.active || this.isGameOver) return;
    const type = pu.powerUpType;
    pu.deactivate();

    const cfg = POWERUP_CONFIG[type];
    this.activePowerUps[type] = cfg.durationMs;
    this.powerUpsCollected += 1;
    this.scoreManager.addBonus(25);

    this.audioManager.playPowerUp();
    this.emitBurst(pu.x, pu.y, cfg.color, 16);
    this.hud.showToast(cfg.name.toUpperCase(), cfg.description, cfg.color);
  }

  handleObstacleHit(player, obs) {
    if (!obs.active || this.isGameOver || this.player.isInvulnerable) return;

    // Check Shield power-up
    if (this.activePowerUps[POWERUP_TYPES.SHIELD] > 0) {
      this.activePowerUps[POWERUP_TYPES.SHIELD] = 0;
      obs.deactivate();
      this.player.triggerInvulnerability(1100);
      this.audioManager.playShieldBreak();
      this.cameras.main.shake(180, 0.01);
      this.emitBurst(this.player.x, this.player.y - 24, PALETTE.neonBlue, 22);
      this.hud.showToast('SHIELD ABSORBED HIT!', 'INVULNERABLE FOR 1s', PALETTE.neonBlue);
      return;
    }

    // Fatal Collision -> Game Over
    this.isGameOver = true;
    this.player.die();
    this.audioManager.pauseMusic();
    this.audioManager.playHit();
    this.cameras.main.shake(280, 0.018);
    this.emitBurst(this.player.x, this.player.y - 24, PALETTE.danger, 28);

    const summary = this.scoreManager.getSummary();
    const runRecord = this.saveManager.recordRun({
      score: summary.totalScore,
      coins: summary.coinsCollected,
      distance: summary.distanceMeters,
      jumps: this.player.jumpCount,
      powerUps: this.powerUpsCollected,
      obstaclesCleared: this.obstaclesCleared,
    });

    const newAchievements = this.achievementManager.evaluate();
    const challengeResult = this.rewardManager.recordRunForChallenge({
      score: summary.totalScore,
      coins: summary.coinsCollected,
      jumps: this.player.jumpCount,
      powerUps: this.powerUpsCollected,
    });

    this.leaderboardService.submitScore({
      score: summary.totalScore,
      character: this.player.characterId,
      coins: summary.coinsCollected,
    });

    this.time.delayedCall(650, () => {
      this.scene.start('GameOverScene', {
        summary,
        runRecord,
        newAchievements,
        challengeResult,
      });
    });
  }
}
