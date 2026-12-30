# Known Limitations — PIXEL RUSH (v1.0.0)

1. **Local-Only Persistence & Leaderboard**:
   Player progress, achievements, daily rewards, and the Top 10 leaderboard are stored in browser `localStorage` on the current device. Clearing browser site data resets local progress unless exported/backed up.
2. **Offline / Unconfigured Monetization**:
   `AdProvider` and `PurchaseService` are intentionally unconfigured (`NoOpAdProvider` / `storeAvailable = false`) until a target distribution platform and credentials are provided.
3. **Browser Autoplay Policy**:
   Background music and SFX initialize only after the player's first tap, click, or key press, per modern browser autoplay restrictions.
4. **Procedural Audio Synthesis**:
   All audio is synthesized via Web Audio API oscillators; browsers with Web Audio disabled will run silently without errors.
