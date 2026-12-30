/**
 * In-Game Purchase Service Interface.
 *
 * Prepares the architecture for future premium skins, cosmetic bundles,
 * remove-ads, and optional coin packages without fake payment buttons
 * or simulated transactions.
 */
export class PurchaseService {
  constructor() {
    this.storeAvailable = false;
    this.entitlements = new Set();
  }

  isStoreAvailable() {
    return this.storeAvailable;
  }

  getCatalog() {
    return [
      {
        sku: 'remove_ads',
        type: 'non_consumable',
        title: 'Remove Ads',
        description: 'Disable interstitial and banner ads.',
        available: this.storeAvailable,
      },
      {
        sku: 'skin_bundle_neon',
        type: 'non_consumable',
        title: 'Neon Cosmetics Pack',
        description: 'Exclusive cosmetic trail and visor styles.',
        available: this.storeAvailable,
      },
      {
        sku: 'coin_pack_small',
        type: 'consumable',
        title: 'Starter Coin Pouch',
        description: 'Optional coin pack (requires configured payment provider).',
        available: this.storeAvailable,
      },
    ];
  }

  hasEntitlement(sku) {
    return this.entitlements.has(sku);
  }

  async purchaseItem(/* sku */) {
    return {
      success: false,
      reason: 'In-app purchases are not configured in this build.',
    };
  }

  async restorePurchases() {
    return {
      success: false,
      restored: [],
      reason: 'No payment provider configured.',
    };
  }
}
