# Monetization & Online Services Integration Guide

PIXEL RUSH ships with clean, non-fake service abstractions in `src/services/` so future monetization or online leaderboards can be enabled without rewriting core gameplay.

## 1. Advertising (`src/services/AdProvider.js`)

The default build uses `NoOpAdProvider`, which never simulates ad views or grants unverified rewards.

### Enabling CrazyGames SDK (Example)
1. Include the CrazyGames SDK script in `index.html` only when deploying to CrazyGames:
   ```html
   <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
   ```
2. In `src/scenes/BootScene.js`, switch:
   ```js
   const adProvider = createAdProvider('crazygames');
   ```
3. Only grant rewards (such as a post-run bonus) inside the `rewarded: true` callback returned by `adProvider.showRewarded(placement)`. Never interrupt active gameplay with ads.

## 2. In-Game Purchases (`src/services/PurchaseService.js`)

`PurchaseService` defines the catalog and entitlement interface (`remove_ads`, `skin_bundle_neon`, `coin_pack_small`).
- By default, `storeAvailable` is `false` and `purchaseItem()` returns `{ success: false }`.
- To enable real purchases, integrate a platform billing SDK (e.g., CrazyGames / Xsolla / Stripe / Google Play Billing for TWA) and verify receipts server-side before unlocking entitlements.

## 3. Sponsorship & White-Label Branding

Edit `BRANDING` in `src/config/gameConfig.js`:
```js
export const BRANDING = {
  title: 'PIXEL RUSH',
  subtitle: 'NEON ARCADE RUNNER',
  version: '1.0.0',
  studio: 'Pixel Rush Studio',
  sponsorLabel: 'Presented by ACME', // Appears on the Main Menu
};
```

## 4. Online Leaderboard (`src/services/LeaderboardService.js`)

Currently stores the **Local Device Top 10** in LocalStorage. When connecting a remote backend:
1. Pass `remoteEndpoint` to `LeaderboardService`.
2. Implement **server-side score validation** (run duration, max plausible score rate, HMAC/session token) and **rate limiting** on the API. Never trust raw client-submitted scores.
