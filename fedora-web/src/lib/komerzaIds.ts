type FedoraProductId = 'premium';

/** From Komerza dashboard → product → variant (lifetime). Not secret — required for embed checkout. */
function env(id: string): string {
  return import.meta.env[id]?.trim() ?? '';
}

/** Defaults from Komerza API (Fedora.vip store). Override with VITE_* env if needed. */
const DEFAULTS: Record<FedoraProductId, { productId: string; variantId: string }> = {
  premium: {
    productId: '774e0d3b-e027-4ad1-adb1-4b355b23b9ae',
    variantId: '88ac428f-5d48-4526-9d48-104f848a5cbd',
  },
};

const KOMERZA_BY_PRODUCT: Record<FedoraProductId, { productId: string; variantId: string }> = {
  premium: {
    productId: env('VITE_KOMERZA_PREMIUM_PRODUCT_ID') || DEFAULTS.premium.productId,
    variantId: env('VITE_KOMERZA_PREMIUM_VARIANT_ID') || DEFAULTS.premium.variantId,
  },
};

export function getKomerzaIds(id: FedoraProductId) {
  return KOMERZA_BY_PRODUCT[id];
}
