import type { Env } from './index';
import { extractLicenseKeys, normalizeOrder, type KomerzaOrder } from './orderNormalize';

export async function fetchKomerzaOrdersForEmail(
  env: Env,
  email: string,
): Promise<ReturnType<typeof normalizeOrder>[]> {
  if (!env.KOMERZA_API_KEY || !env.KOMERZA_STORE_ID) {
    return [];
  }

  const url = new URL(`https://api.komerza.com/stores/${env.KOMERZA_STORE_ID}/orders`);
  url.searchParams.set('email', email);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${env.KOMERZA_API_KEY}`,
      Accept: 'application/json',
      'User-Agent': 'FedoraVip-Website/1.0',
    },
  });

  if (!res.ok) return [];

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    return [];
  }

  const list =
    (body as { data?: KomerzaOrder[] })?.data ??
    (body as { orders?: KomerzaOrder[] })?.orders ??
    (Array.isArray(body) ? body : []);

  return (list as KomerzaOrder[])
    .slice(0, 100)
    .map(normalizeOrder);
}

export function collectLicenseKeysFromOrders(
  orders: ReturnType<typeof normalizeOrder>[],
): string[] {
  const keys: string[] = [];
  for (const order of orders) {
    keys.push(...order.licenseKeys);
  }
  return keys;
}

export { extractLicenseKeys };
