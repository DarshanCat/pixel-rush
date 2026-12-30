/**
 * Advertising Provider Abstraction.
 *
 * Designed for future HTML5 ad network integrations (e.g. CrazyGames SDK, Poki, AdSense).
 * IMPORTANT: Never simulates ad views or grants fake rewards.
 */
export class BaseAdProvider {
  get name() {
    return 'none';
  }

  isReady() {
    return false;
  }

  async showRewarded(/* placement */) {
    return {
      supported: false,
      rewarded: false,
      reason: 'No approved ad provider configured.',
    };
  }

  async showInterstitial(/* placement */) {
    return {
      supported: false,
      shown: false,
      reason: 'No approved ad provider configured.',
    };
  }

  showBanner(/* containerId */) {
    return false;
  }

  hideBanner() {
    return false;
  }
}

/**
 * Default No-Op Ad Provider used when no ad SDK is active.
 */
export class NoOpAdProvider extends BaseAdProvider {}

/**
 * Example CrazyGames SDK Adapter (inactive until CrazyGames SDK script is loaded).
 */
export class CrazyGamesAdProvider extends BaseAdProvider {
  get name() {
    return 'crazygames';
  }

  isReady() {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad)
    );
  }

  async showRewarded() {
    if (!this.isReady()) {
      return { supported: false, rewarded: false, reason: 'CrazyGames SDK not loaded.' };
    }
    return new Promise((resolve) => {
      window.CrazyGames.SDK.ad.requestAd('rewarded', {
        adFinished: () => resolve({ supported: true, rewarded: true }),
        adError: (err) => resolve({ supported: true, rewarded: false, reason: String(err) }),
      });
    });
  }

  async showInterstitial() {
    if (!this.isReady()) {
      return { supported: false, shown: false, reason: 'CrazyGames SDK not loaded.' };
    }
    return new Promise((resolve) => {
      window.CrazyGames.SDK.ad.requestAd('midgame', {
        adFinished: () => resolve({ supported: true, shown: true }),
        adError: (err) => resolve({ supported: true, shown: false, reason: String(err) }),
      });
    });
  }
}

export function createAdProvider(providerType = 'none') {
  if (providerType === 'crazygames') {
    return new CrazyGamesAdProvider();
  }
  return new NoOpAdProvider();
}
