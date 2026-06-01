type FedoraProductId = 'script-hub' | 'external' | 'bundle';

/** From Komerza dashboard → product → variant (lifetime). Not secret — required for embed checkout. */
function env(id: string): string {
  return import.meta.env[id]?.trim() ?? '';
}

/** Defaults from Komerza API (Fedora.vip store). Override with VITE_* env if needed. */
const DEFAULTS: Record<FedoraProductId, { productId: string; variantId: string }> = {
  'script-hub': {
    productId: '774e0d3b-e027-4ad1-adb1-4b355b23b9ae',
    variantId: '88ac428f-5d48-4526-9d48-104f848a5cbd',
  },
  external: {
    productId: '33781cde-1507-4322-aff5-e78e9ab185ed',
    variantId: '7724259a-7972-4622-9c81-68e1e988d6d0',
  },
  bundle: {
    productId: '',
    variantId: '',
  },
};

const KOMERZA_BY_PRODUCT: Record<FedoraProductId, { productId: string; variantId: string }> = {
  'script-hub': {
    productId: env('VITE_KOMERZA_SCRIPT_HUB_PRODUCT_ID') || DEFAULTS['script-hub'].productId,
    variantId: env('VITE_KOMERZA_SCRIPT_HUB_VARIANT_ID') || DEFAULTS['script-hub'].variantId,
  },
  external: {
    productId: env('VITE_KOMERZA_EXTERNAL_PRODUCT_ID') || DEFAULTS.external.productId,
    variantId: env('VITE_KOMERZA_EXTERNAL_VARIANT_ID') || DEFAULTS.external.variantId,
  },
  bundle: {
    productId: env('VITE_KOMERZA_BUNDLE_PRODUCT_ID') || DEFAULTS.bundle.productId,
    variantId: env('VITE_KOMERZA_BUNDLE_VARIANT_ID') || DEFAULTS.bundle.variantId,
  },
};

export function getKomerzaIds(id: FedoraProductId) {
  return KOMERZA_BY_PRODUCT[id];
}
