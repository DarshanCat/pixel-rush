export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const GROUND_Y = 456;
export const GROUND_HEIGHT = GAME_HEIGHT - GROUND_Y;

export const BRANDING = {
  title: 'PIXEL RUSH',
  subtitle: 'NEON ARCADE RUNNER',
  version: '1.0.0',
  studio: 'Pixel Rush Studio',
  sponsorLabel: null, // Configurable for sponsored builds
};

export const PALETTE = {
  bgDeep: 0x0d0b1e,
  bgDeepHex: '#0d0b1e',
  bgMid: 0x1b1538,
  bgMidHex: '#1b1538',
  panel: 0x161230,
  panelHex: '#161230',
  panelBorder: 0x3b336b,
  neonCyan: 0x00f5d4,
  neonCyanHex: '#00f5d4',
  neonPink: 0xff2a85,
  neonPinkHex: '#ff2a85',
  neonGold: 0xffd166,
  neonGoldHex: '#ffd166',
  neonPurple: 0x9b5de5,
  neonPurpleHex: '#9b5de5',
  neonBlue: 0x00bbf9,
  neonBlueHex: '#00bbf9',
  neonGreen: 0x06d6a0,
  neonGreenHex: '#06d6a0',
  danger: 0xff4d6d,
  dangerHex: '#ff4d6d',
  textPrimary: '#f4f4ff',
  textMuted: '#a5a1c2',
};

export const PHYSICS = {
  gravity: 2250,
  jumpVelocity: -775,
  coyoteTimeMs: 95,
  jumpBufferMs: 120,
  playerX: 170,
};

export const DIFFICULTY = {
  baseSpeed: 340,
  maxSpeed: 760,
  speedRampPerSec: 6.5,
  minSpawnGapPx: 250,
  maxSpawnGapPx: 520,
  milestoneIntervalScore: 500,
};

export const POWERUP_TYPES = {
  SHIELD: 'shield',
  MAGNET: 'magnet',
  DOUBLE: 'double',
  SLOWMO: 'slowmo',
};

export const POWERUP_CONFIG = {
  [POWERUP_TYPES.SHIELD]: {
    id: POWERUP_TYPES.SHIELD,
    name: 'Aegis Shield',
    shortLabel: 'SHIELD',
    durationMs: 10000,
    color: PALETTE.neonBlue,
    colorHex: PALETTE.neonBlueHex,
    description: 'Absorbs one obstacle hit.',
  },
  [POWERUP_TYPES.MAGNET]: {
    id: POWERUP_TYPES.MAGNET,
    name: 'Coin Magnet',
    shortLabel: 'MAGNET',
    durationMs: 8500,
    radius: 230,
    color: PALETTE.neonPink,
    colorHex: PALETTE.neonPinkHex,
    description: 'Pulls nearby coins toward you.',
  },
  [POWERUP_TYPES.DOUBLE]: {
    id: POWERUP_TYPES.DOUBLE,
    name: '2x Score',
    shortLabel: '2X SCORE',
    durationMs: 9000,
    multiplier: 2,
    color: PALETTE.neonGold,
    colorHex: PALETTE.neonGoldHex,
    description: 'Doubles all distance and coin points.',
  },
  [POWERUP_TYPES.SLOWMO]: {
    id: POWERUP_TYPES.SLOWMO,
    name: 'Chrono Slow',
    shortLabel: 'SLOW-MO',
    durationMs: 6000,
    timeScale: 0.58,
    color: PALETTE.neonPurple,
    colorHex: PALETTE.neonPurpleHex,
    description: 'Slows world speed for precision jumps.',
  },
};

export const CHARACTERS = [
  {
    id: 'byte',
    name: 'Byte',
    title: 'Neon Runner',
    description: 'Agile cyber-sprinter built for the neon grid.',
    unlockType: 'free',
    cost: 0,
    unlockHint: 'Unlocked by default',
    colors: {
      primary: '#00f5d4',
      secondary: '#3a86ff',
      accent: '#ffffff',
      visor: '#0d0b1e',
    },
  },
  {
    id: 'nova',
    name: 'Nova',
    title: 'Cyber Fox',
    description: 'Swift rooftop phantom with twin-tail thrusters.',
    unlockType: 'coins',
    cost: 120,
    unlockHint: 'Unlock for 120 Coins',
    colors: {
      primary: '#ff2a85',
      secondary: '#ff9e00',
      accent: '#fff0f6',
      visor: '#2b0920',
    },
  },
  {
    id: 'volt',
    name: 'Volt',
    title: 'Arcade Bot',
    description: 'Retro-engineered automaton powered by 8-bit cores.',
    unlockType: 'coins',
    cost: 280,
    unlockHint: 'Unlock for 280 Coins',
    colors: {
      primary: '#ffd166',
      secondary: '#06d6a0',
      accent: '#ffffff',
      visor: '#132a13',
    },
  },
  {
    id: 'ember',
    name: 'Ember',
    title: 'Magma Knight',
    description: 'Armored forged-steel runner from the core sector.',
    unlockType: 'achievement',
    achievementId: 'score_1500',
    cost: 0,
    unlockHint: 'Achievement: Score 1,500 in one run',
    colors: {
      primary: '#ff4d6d',
      secondary: '#fb5607',
      accent: '#ffd166',
      visor: '#240008',
    },
  },
  {
    id: 'glitch',
    name: 'Glitch',
    title: 'Quantum Ghost',
    description: 'Phase-shifting legend of the high-score circuit.',
    unlockType: 'coins',
    cost: 500,
    unlockHint: 'Unlock for 500 Coins',
    colors: {
      primary: '#9b5de5',
      secondary: '#00bbf9',
      accent: '#f4f4ff',
      visor: '#120726',
    },
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'first_run',
    title: 'First Steps',
    description: 'Complete your first run.',
    rewardCoins: 25,
    stat: 'totalRuns',
    target: 1,
  },
  {
    id: 'coin_50',
    title: 'Pocket Change',
    description: 'Collect 50 total coins.',
    rewardCoins: 30,
    stat: 'totalCoinsEarned',
    target: 50,
  },
  {
    id: 'coin_300',
    title: 'Coin Hoarder',
    description: 'Collect 300 total coins.',
    rewardCoins: 75,
    stat: 'totalCoinsEarned',
    target: 300,
  },
  {
    id: 'score_500',
    title: 'Getting Warmed Up',
    description: 'Reach a score of 500 in a single run.',
    rewardCoins: 40,
    stat: 'bestScore',
    target: 500,
  },
  {
    id: 'score_1500',
    title: 'Neon Legend',
    description: 'Reach a score of 1,500 in a single run (Unlocks Ember).',
    rewardCoins: 100,
    stat: 'bestScore',
    target: 1500,
  },
  {
    id: 'score_3000',
    title: 'Overdrive',
    description: 'Reach a score of 3,000 in a single run.',
    rewardCoins: 180,
    stat: 'bestScore',
    target: 3000,
  },
  {
    id: 'jumps_100',
    title: 'Sky Hopper',
    description: 'Perform 100 total jumps.',
    rewardCoins: 40,
    stat: 'totalJumps',
    target: 100,
  },
  {
    id: 'powerups_10',
    title: 'Power Hungry',
    description: 'Collect 10 power-ups across runs.',
    rewardCoins: 50,
    stat: 'totalPowerUps',
    target: 10,
  },
  {
    id: 'runs_10',
    title: 'Arcade Regular',
    description: 'Play 10 runs.',
    rewardCoins: 60,
    stat: 'totalRuns',
    target: 10,
  },
  {
    id: 'chars_3',
    title: 'Squad Goals',
    description: 'Unlock 3 different characters.',
    rewardCoins: 80,
    stat: 'unlockedCharactersCount',
    target: 3,
  },
];

export const DAILY_REWARD_AMOUNTS = [25, 40, 60, 85, 110, 150, 250];

export const DAILY_CHALLENGE_POOL = [
  {
    id: 'dc_coins_25',
    title: 'Coin Dash',
    description: 'Collect 25 coins today.',
    stat: 'coins',
    target: 25,
    rewardCoins: 50,
  },
  {
    id: 'dc_score_800',
    title: 'Score Chaser',
    description: 'Score 800+ points in a single run today.',
    stat: 'singleRunScore',
    target: 800,
    rewardCoins: 65,
  },
  {
    id: 'dc_jumps_30',
    title: 'Leap Master',
    description: 'Perform 30 jumps today.',
    stat: 'jumps',
    target: 30,
    rewardCoins: 45,
  },
  {
    id: 'dc_powerups_3',
    title: 'Boosted',
    description: 'Collect 3 power-ups today.',
    stat: 'powerUps',
    target: 3,
    rewardCoins: 55,
  },
  {
    id: 'dc_runs_3',
    title: 'Triple Threat',
    description: 'Complete 3 runs today.',
    stat: 'runs',
    target: 3,
    rewardCoins: 50,
  },
];
