export interface Env {
  ASSETS: Fetcher;
  KOMERZA_API_KEY: string;
  KOMERZA_STORE_ID: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
}

type KomerzaOrder = {
  id?: string;
  status?: string;
  dateCreated?: string;
  amount?: number;
  currencyCode?: string;
  gateway?: string;
  items?: Array<{
    name?: string;
    productName?: string;
    quantity?: number;
    variantName?: string;
  }>;
  deliveredItems?: Array<{
    content?: string;
    licenseKey?: string;
    key?: string;
    value?: string;
  }>;
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

async function getUserEmail(request: Request, env: Env): Promise<string | null> {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ') || !env.SUPABASE_ANON_KEY) return null;

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: auth,
      apikey: env.SUPABASE_ANON_KEY,
    },
  });

  if (!res.ok) return null;
  const user = (await res.json()) as { email?: string };
  return user.email ?? null;
}

function extractLicenseKeys(order: KomerzaOrder): string[] {
  const keys: string[] = [];
  for (const item of order.deliveredItems ?? []) {
    const k = item.licenseKey ?? item.key ?? item.content ?? item.value;
    if (k && typeof k === 'string') keys.push(k);
  }
  return keys;
}

function normalizeOrder(raw: KomerzaOrder) {
  return {
    id: raw.id ?? 'unknown',
    status: raw.status ?? 'unknown',
    createdAt: raw.dateCreated ?? new Date().toISOString(),
    total: typeof raw.amount === 'number' ? raw.amount : 0,
    currency: raw.currencyCode ?? 'USD',
    gateway: raw.gateway,
    items: (raw.items ?? []).map((item) => ({
      name: item.productName ?? item.name ?? 'Product',
      quantity: item.quantity ?? 1,
      variantName: item.variantName,
    })),
    licenseKeys: extractLicenseKeys(raw),
  };
}

async function handleOrders(request: Request, env: Env): Promise<Response> {
  if (!env.KOMERZA_API_KEY || !env.KOMERZA_STORE_ID || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return json({ error: 'Server not configured.', orders: [] }, 503);
  }

  const email = await getUserEmail(request, env);
  if (!email) {
    return json({ error: 'Unauthorized.', orders: [] }, 401);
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

  const text = await res.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: 'Invalid response from order provider.', orders: [] }, 502);
  }

  if (!res.ok) {
    const message =
      typeof body === 'object' && body && 'message' in body
        ? String((body as { message: string }).message)
        : 'Failed to fetch orders.';
    return json({ error: message, orders: [] }, res.status);
  }

  const list =
    (body as { data?: KomerzaOrder[] })?.data ??
    (body as { orders?: KomerzaOrder[] })?.orders ??
    (Array.isArray(body) ? body : []);

  const orders = (list as KomerzaOrder[])
    .map(normalizeOrder)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return json({ orders });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/orders' && request.method === 'GET') {
      return handleOrders(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
