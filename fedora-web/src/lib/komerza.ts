/** Komerza embed checkout — matches Unique Reborned cart.js */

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
  open(options: {
    items: KomerzaCheckoutItem[];
    theme?: 'dark' | 'light';
    returnUrl?: string;
  }): Promise<KomerzaOpenResult | void>;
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

/** Same loader pattern as Unique Reborned — defer script, init() after load. */
export function loadKomerzaEmbed(): Promise<KomerzaSdk> {
  const ready = getSdk();
  if (ready && typeof ready.open === 'function') {
    return Promise.resolve(ready);
  }

  if (window.__fedoraKomerzaLoader) {
    return window.__fedoraKomerzaLoader;
  }

  window.__fedoraKomerzaLoader = new Promise<KomerzaSdk>((resolve, reject) => {
    const finalize = () => {
      const sdk = getSdk();
      if (!sdk || typeof sdk.open !== 'function') {
        reject(new Error('Checkout failed to load.'));
        return;
      }
      try {
        sdk.init?.();
      } catch {
        /* ignore */
      }
      resolve(sdk);
    };

    const existing = document.querySelector(`script[src="${KOMERZA_EMBED_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', finalize, { once: true });
      existing.addEventListener('error', () => reject(new Error('Checkout failed to load.')), {
        once: true,
      });
      setTimeout(() => {
        if (getSdk()) finalize();
      }, 0);
      return;
    }

    const script = document.createElement('script');
    script.src = KOMERZA_EMBED_SRC;
    script.defer = true;
    script.onload = finalize;
    script.onerror = () => reject(new Error('Checkout failed to load.'));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    window.__fedoraKomerzaLoader = undefined;
    throw error;
  });

  return window.__fedoraKomerzaLoader!;
}

export async function openKomerzaCheckout(options: KomerzaOpenOptions) {
  const sdk = await loadKomerzaEmbed();

  let returnUrl = window.location.href;
  try {
    if (window.top?.location) returnUrl = window.top.location.href;
  } catch {
    /* cross-origin */
  }

  return sdk.open({
    items: options.items,
    theme: options.theme ?? 'dark',
    returnUrl: options.returnUrl ?? returnUrl,
  });
}

export function isKomerzaConfigured(productId: string, variantId: string) {
  return Boolean(productId?.trim() && variantId?.trim());
}
