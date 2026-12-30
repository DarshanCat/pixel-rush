/**
 * Procedural Web Audio API synthesizer for PIXEL RUSH.
 * Respects browser autoplay restrictions by initializing/resuming AudioContext
 * only after a user gesture.
 */
export class AudioManager {
  constructor(saveManager) {
    this.saveManager = saveManager;
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.isMusicPlaying = false;
    this.isMusicPaused = false;
  }

  /**
   * Unlocks Web Audio on first user interaction. Safe to call repeatedly.
   */
  unlock() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  applySettings() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const { musicVolume, sfxEnabled, muted } = this.saveManager.getData().settings;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.02);
    this.musicGain.gain.setTargetAtTime(muted ? 0 : musicVolume * 0.35, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(muted || !sfxEnabled ? 0 : 0.45, now, 0.02);
  }

  #canPlaySfx() {
    if (!this.ctx || this.ctx.state !== 'running') return false;
    const { sfxEnabled, muted } = this.saveManager.getData().settings;
    return !muted && sfxEnabled;
  }

  #playTone({
    freqStart,
    freqEnd = freqStart,
    duration = 0.12,
    type = 'square',
    volume = 0.35,
    delay = 0,
    targetGain = null,
  }) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const startTime = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration);
    }

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(targetGain || this.sfxGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playJump() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 240, freqEnd: 620, duration: 0.13, type: 'square', volume: 0.32 });
  }

  playLand() {
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 140, freqEnd: 75, duration: 0.06, type: 'triangle', volume: 0.22 });
  }

  playCoin() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 880, freqEnd: 880, duration: 0.06, type: 'square', volume: 0.25 });
    this.#playTone({
      freqStart: 1318.5,
      freqEnd: 1318.5,
      duration: 0.12,
      type: 'square',
      volume: 0.28,
      delay: 0.055,
    });
  }

  playBonusCoin() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    [880, 1108.7, 1318.5, 1760].forEach((freq, idx) => {
      this.#playTone({
        freqStart: freq,
        duration: 0.09,
        type: 'square',
        volume: 0.26,
        delay: idx * 0.045,
      });
    });
  }

  playPowerUp() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.#playTone({
        freqStart: freq,
        duration: 0.1,
        type: 'sawtooth',
        volume: 0.22,
        delay: idx * 0.045,
      });
    });
  }

  playShieldBreak() {
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 520, freqEnd: 130, duration: 0.22, type: 'sawtooth', volume: 0.35 });
  }

  playHit() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 190, freqEnd: 55, duration: 0.28, type: 'sawtooth', volume: 0.45 });
    this.#playTone({
      freqStart: 130,
      freqEnd: 40,
      duration: 0.32,
      type: 'square',
      volume: 0.35,
      delay: 0.04,
    });
  }

  playButton() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    this.#playTone({ freqStart: 520, freqEnd: 700, duration: 0.055, type: 'triangle', volume: 0.28 });
  }

  playAchievement() {
    this.unlock();
    if (!this.#canPlaySfx()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this.#playTone({
        freqStart: freq,
        duration: 0.14,
        type: 'triangle',
        volume: 0.32,
        delay: idx * 0.07,
      });
    });
  }

  /**
   * Starts the upbeat 8-bit chiptune loop if unlocked and not already playing.
   */
  startMusic() {
    if (!this.unlock()) return;
    if (this.isMusicPlaying && !this.isMusicPaused) return;

    this.isMusicPlaying = true;
    this.isMusicPaused = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
    }

    // 16-step arcade synthwave/chiptune pattern (C minor pentatonic / Dorian feel)
    const melody = [
      523.25, 0, 622.25, 587.33, 523.25, 0, 783.99, 0,
      698.46, 0, 622.25, 587.33, 523.25, 587.33, 622.25, 392.0,
    ];
    const bass = [
      130.81, 130.81, 196.0, 130.81, 155.56, 155.56, 233.08, 155.56,
      174.61, 174.61, 261.63, 174.61, 196.0, 196.0, 293.66, 196.0,
    ];

    const stepMs = 150; // ~100 BPM 16th notes
    this.bgmTimer = setInterval(() => {
      if (!this.isMusicPlaying || this.isMusicPaused) return;
      if (!this.ctx || this.ctx.state !== 'running') return;
      const { muted, musicVolume } = this.saveManager.getData().settings;
      if (muted || musicVolume <= 0.01) return;

      const idx = this.bgmStep % melody.length;
      const melFreq = melody[idx];
      const bassFreq = bass[idx];

      if (melFreq > 0) {
        this.#playTone({
          freqStart: melFreq,
          duration: 0.11,
          type: 'square',
          volume: 0.14,
          targetGain: this.musicGain,
        });
      }
      this.#playTone({
        freqStart: bassFreq,
        duration: 0.12,
        type: 'triangle',
        volume: 0.24,
        targetGain: this.musicGain,
      });

      this.bgmStep += 1;
    }, stepMs);
  }

  pauseMusic() {
    this.isMusicPaused = true;
  }

  resumeMusic() {
    if (!this.isMusicPlaying) {
      this.startMusic();
      return;
    }
    this.isMusicPaused = false;
  }

  stopMusic() {
    this.isMusicPlaying = false;
    this.isMusicPaused = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
