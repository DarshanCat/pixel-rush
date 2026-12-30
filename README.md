# PIXEL RUSH

A fast-paced, neon pixel-art 2D endless runner arcade game built with **Phaser 3**, **ES Modules**, **Vite**, **HTML5 Canvas**, and **Web Audio API**.

## Features

- **5 Original Playable Characters**: Byte, Nova, Volt, Ember, and Glitch — each with unique pixel-art silhouettes, color palettes, and run/jump/land/hurt animations.
- **Responsive Controls**:
  - **Desktop**: `Space` or `Arrow Up` to Jump (hold for variable height), `Esc` or `P` to Pause, Mouse for menus and click-to-jump.
  - **Mobile**: Tap anywhere to Jump, touch-friendly Pause button, `touch-action: none` to prevent accidental browser scrolling.
- **4 Power-Ups**: Aegis Shield, Coin Magnet, 2x Score, and Chrono Slow-Mo.
- **Dynamic Difficulty & Fairness**: Gradual speed ramping with jump-airtime-aware obstacle spacing so every pattern remains possible to clear.
- **Progression & Rewards**:
  - 10 Achievements with coin rewards (including achievement-unlocked character **Ember**)
  - Player XP & Leveling
  - Calendar-accurate Daily Login Rewards (7-day streak cycle)
  - Daily Challenges
  - Local Device Top 10 Leaderboard
- **Procedural Visuals & Audio**: 100% original procedural pixel-art sprites, parallax cityscapes, particle bursts, screen shake, and Web Audio API chiptune music + SFX (autoplay-compliant).

## Installation & Local Development

### Prerequisites
- Node.js 18+ (tested on Node v24.18.0)
- npm 9+

### Setup
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
Open the local URL printed by Vite (default `http://localhost:5173`) in your browser.

### Run Automated Tests
```bash
npm test
```

## Production Build & Deployment

### Build
```bash
npm run build
```
The production-ready static bundle is output to `dist/`.

### Preview Production Build Locally
```bash
npm run preview
```

### Deploy
Upload the contents of `dist/` to any static web host:
- **Netlify / Vercel / Cloudflare Pages**: Set build command to `npm run build` and output directory to `dist`.
- **GitHub Pages**: Deploy `dist/` (note `vite.config.js` uses `base: './'` for relative asset paths).
- **itch.io / CrazyGames / Poki**: Zip the contents of `dist/` so `index.html` is at the archive root.

## Project Structure

```text
pixel-rush/
  src/
    main.js
    config/gameConfig.js
    graphics/PixelArtGenerator.js
    scenes/
      BootScene.js, PreloadScene.js, MenuScene.js,
      CharacterScene.js, GameScene.js, PauseScene.js,
      GameOverScene.js, SettingsScene.js, AchievementScene.js,
      HowToPlayScene.js
    entities/
      Player.js, Obstacle.js, Coin.js, PowerUp.js
    systems/
      SaveManager.js, ScoreManager.js, DifficultyManager.js,
      AudioManager.js, AchievementManager.js, RewardManager.js
    services/
      AdProvider.js, LeaderboardService.js, PurchaseService.js
    ui/
      Button.js, HUD.js
    styles/main.css
  tests/
  docs/
```
