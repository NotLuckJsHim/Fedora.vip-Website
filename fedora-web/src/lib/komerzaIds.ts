type FedoraProductId = 'script-hub' | 'external' | 'bundle';

/** From Komerza dashboard → product → variant (lifetime). Not secret — required for embed checkout. */
function env(id: string): string {
  return import.meta.env[id]?.trim() ?? '';
}

const KOMERZA_BY_PRODUCT: Record<FedoraProductId, { productId: string; variantId: string }> = {
  'script-hub': {
    productId: env('VITE_KOMERZA_SCRIPT_HUB_PRODUCT_ID'),
    variantId: env('VITE_KOMERZA_SCRIPT_HUB_VARIANT_ID'),
  },
  external: {
    productId: env('VITE_KOMERZA_EXTERNAL_PRODUCT_ID'),
    variantId: env('VITE_KOMERZA_EXTERNAL_VARIANT_ID'),
  },
  bundle: {
    productId: env('VITE_KOMERZA_BUNDLE_PRODUCT_ID'),
    variantId: env('VITE_KOMERZA_BUNDLE_VARIANT_ID'),
  },
};

export function getKomerzaIds(id: FedoraProductId) {
  return KOMERZA_BY_PRODUCT[id];
}
