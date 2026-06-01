/** Komerza embed checkout — same pattern as Unique Reborned */

export const KOMERZA_EMBED_SRC = 'https://checkout.komerza.com/embed/embed.iife.js';

export interface KomerzaCheckoutItem {
  productId: string;
  variantId: string;
  quantity?: number;
}

export interface KomerzaOpenOptions {
  items: KomerzaCheckoutItem[];
  theme?: 'dark' | 'light';
  returnUrl?: string;
  /** Prefills email in Komerza so customers don't type it twice */
  email?: string;
}

export interface KomerzaOpenResult {
  success?: boolean;
  message?: string;
}

interface KomerzaSdk {
  open(options: KomerzaOpenOptions): Promise<KomerzaOpenResult | void>;
}

declare global {
  interface Window {
    Komerza?: KomerzaSdk;
    KomerzaEmbed?: KomerzaSdk;
    __fedoraKomerzaLoader?: Promise<KomerzaSdk>;
  }
}

function getSdk(): KomerzaSdk | null {
  return window.Komerza ?? window.KomerzaEmbed ?? null;
}

export function loadKomerzaEmbed(): Promise<KomerzaSdk> {
  const ready = getSdk();
  if (ready) return Promise.resolve(ready);

  if (window.__fedoraKomerzaLoader) {
    return window.__fedoraKomerzaLoader;
  }

  window.__fedoraKomerzaLoader = new Promise((resolve, reject) => {
    const finalize = () => {
      const sdk = getSdk();
      if (sdk) resolve(sdk);
      else reject(new Error('Komerza SDK failed to load.'));
    };

    const existing = document.querySelector(`script[src="${KOMERZA_EMBED_SRC}"]`);
    if (existing) {
      if (getSdk()) finalize();
      else existing.addEventListener('load', finalize, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = KOMERZA_EMBED_SRC;
    script.async = true;
    script.onload = finalize;
    script.onerror = () => reject(new Error('Could not load Komerza checkout.'));
    document.head.appendChild(script);
  });

  window.__fedoraKomerzaLoader.catch(() => {
    window.__fedoraKomerzaLoader = undefined;
  });

  return window.__fedoraKomerzaLoader;
}

export async function openKomerzaCheckout(options: KomerzaOpenOptions) {
  const sdk = await loadKomerzaEmbed();

  // Drop URL/session coupon crumbs so Komerza doesn't open with a stuck invalid code.
  clearKomerzaCheckoutArtifacts();

  // Only pass what we need. No couponCode / affiliateCode — customers apply coupons
  // inside the Komerza embed only.
  return sdk.open({
    items: options.items,
    theme: options.theme ?? 'dark',
    returnUrl: options.returnUrl ?? `${window.location.origin}/dashboard`,
    ...(options.email?.trim() ? { email: options.email.trim() } : {}),
  });
}

export function isKomerzaConfigured(productId: string, variantId: string) {
  return Boolean(productId?.trim() && variantId?.trim());
}

/** Komerza reads coupon/affiliate from the page URL — stale values block checkout until cleared. */
const CHECKOUT_QUERY_KEYS = [
  'coupon',
  'couponCode',
  'coupon_code',
  'promo',
  'promocode',
  'promo_code',
  'discount',
  'discount_code',
  'code',
  'ref',
  'affiliate',
  'affiliateCode',
];

export function clearKomerzaCheckoutArtifacts() {
  if (typeof window === 'undefined') return;

  try {
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of CHECKOUT_QUERY_KEYS) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(window.history.state, '', next);
    }
  } catch {
    /* ignore */
  }

  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key && /coupon|promo|discount|affiliate|komerza/i.test(key)) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {
    /* ignore */
  }
}
