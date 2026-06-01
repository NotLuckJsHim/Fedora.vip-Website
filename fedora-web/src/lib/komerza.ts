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
}

export interface KomerzaOpenResult {
  success?: boolean;
  message?: string;
}

interface KomerzaSdk {
  init?: (options?: { nonce?: string }) => void;
  open(options: KomerzaOpenOptions & { email?: string; couponCode?: string }): Promise<KomerzaOpenResult | void>;
  close?: () => void;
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

/** Komerza reads coupon/affiliate from URL and cookies — causes stuck invalid coupon in embed. */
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
      if (key && /coupon|promo|discount|affiliate|komerza|kmrza/i.test(key)) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {
    /* ignore */
  }

  try {
    const expires = 'Thu, 01 Jan 1970 00:00:00 GMT';
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0]?.trim();
      if (!name || !/kmrza|komerza/i.test(name)) continue;
      document.cookie = `${name}=; expires=${expires}; path=/`;
      document.cookie = `${name}=; expires=${expires}; path=/; domain=${window.location.hostname}`;
    }
  } catch {
    /* ignore */
  }
}

/** Hosted checkout page — avoids embed coupon-field bug (single item). */
export function buildHostedCheckoutUrl(
  item: KomerzaCheckoutItem,
  options?: { returnUrl?: string },
) {
  const qty = item.quantity ?? 1;
  const url = new URL(
    `https://checkout.komerza.com/product/${item.productId}/${item.variantId}`,
  );
  url.searchParams.set('qty', String(qty));
  if (options?.returnUrl) {
    url.searchParams.set('returnUrl', options.returnUrl);
  }
  return url.toString();
}

export async function openKomerzaCheckout(options: KomerzaOpenOptions) {
  clearKomerzaCheckoutArtifacts();

  const returnUrl = options.returnUrl ?? `${window.location.origin}/dashboard`;
  const theme = options.theme ?? 'dark';

  // Single product: full-page Komerza checkout (no broken embed coupon field).
  if (options.items.length === 1) {
    window.location.assign(buildHostedCheckoutUrl(options.items[0], { returnUrl }));
    return;
  }

  const sdk = await loadKomerzaEmbed();
  sdk.init?.();

  // Multi-item cart: embed modal. Do not pass email or couponCode.
  return sdk.open({
    items: options.items,
    theme,
    returnUrl,
  });
}

export function isKomerzaConfigured(productId: string, variantId: string) {
  return Boolean(productId?.trim() && variantId?.trim());
}
