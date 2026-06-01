import {
  applySecurityHeaders,
  checkRateLimit,
  corsHeaders,
  extractBearerToken,
  getClientIp,
  isAllowedSupabaseUrl,
  isValidEmail,
  isUuid,
  type RateLimitEnv,
} from './security';

export interface Env extends RateLimitEnv {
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

function json(
  data: unknown,
  status = 200,
  extraHeaders?: HeadersInit,
): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  applySecurityHeaders(headers, true);
  if (extraHeaders) {
    const extra = new Headers(extraHeaders);
    extra.forEach((v, k) => headers.set(k, v));
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function apiError(message: string, status: number, request: Request): Response {
  return json({ error: message, orders: [] }, status, corsHeaders(request));
}

async function verifyDiscordEmail(
  env: Env,
  discordId: string,
  email: string,
): Promise<boolean> {
  const url = new URL(`${env.SUPABASE_URL}/rest/v1/users`);
  url.searchParams.set('id', `eq.${discordId}`);
  url.searchParams.set('select', 'discord_email');

  const res = await fetch(url.toString(), {
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return false;
  const rows = (await res.json()) as { discord_email?: string }[];
  const stored = rows[0]?.discord_email?.trim().toLowerCase();
  return Boolean(stored && stored === email.trim().toLowerCase());
}

async function getUserEmail(request: Request, env: Env): Promise<string | null> {
  if (!env.SUPABASE_ANON_KEY || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return null;
  }

  const token = extractBearerToken(request);
  if (token) {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });

    if (!res.ok) return null;
    const user = (await res.json()) as { email?: string };
    const email = user.email?.trim().toLowerCase() ?? '';
    return isValidEmail(email) ? email : null;
  }

  const discordId = request.headers.get('X-Fedora-Discord-Id')?.trim();
  const discordEmail = request.headers.get('X-Fedora-Discord-Email')?.trim().toLowerCase();
  if (!discordId || !discordEmail || !isValidEmail(discordEmail)) {
    return null;
  }

  const verified = await verifyDiscordEmail(env, discordId, discordEmail);
  return verified ? discordEmail : null;
}

function extractLicenseKeys(order: KomerzaOrder): string[] {
  const keys: string[] = [];
  for (const item of order.deliveredItems ?? []) {
    const k = item.licenseKey ?? item.key ?? item.content ?? item.value;
    if (k && typeof k === 'string' && k.length <= 512) keys.push(k);
  }
  return keys;
}

function normalizeOrder(raw: KomerzaOrder) {
  const status =
    typeof raw.status === 'string' ? raw.status.slice(0, 64) : 'unknown';
  const currency =
    typeof raw.currencyCode === 'string' ? raw.currencyCode.slice(0, 8) : 'USD';

  return {
    id: typeof raw.id === 'string' ? raw.id.slice(0, 64) : 'unknown',
    status,
    createdAt: raw.dateCreated ?? new Date().toISOString(),
    total: typeof raw.amount === 'number' && Number.isFinite(raw.amount) ? raw.amount : 0,
    currency,
    gateway:
      typeof raw.gateway === 'string' ? raw.gateway.slice(0, 32) : undefined,
    items: (raw.items ?? []).slice(0, 50).map((item) => ({
      name: String(item.productName ?? item.name ?? 'Product').slice(0, 120),
      quantity:
        typeof item.quantity === 'number' && item.quantity > 0
          ? Math.min(item.quantity, 99)
          : 1,
      variantName:
        typeof item.variantName === 'string'
          ? item.variantName.slice(0, 80)
          : undefined,
    })),
    licenseKeys: extractLicenseKeys(raw),
  };
}

async function handleOrders(request: Request, env: Env): Promise<Response> {
  if (
    !env.KOMERZA_API_KEY ||
    !env.KOMERZA_STORE_ID ||
    !env.SUPABASE_URL ||
    !env.SUPABASE_ANON_KEY
  ) {
    return apiError('Service unavailable.', 503, request);
  }

  if (!isUuid(env.KOMERZA_STORE_ID)) {
    return apiError('Service unavailable.', 503, request);
  }

  const ip = getClientIp(request);
  const ipAllowed = await checkRateLimit(env, `ip:${ip}`, 30, 60);
  if (!ipAllowed) {
    return apiError('Too many requests. Try again later.', 429, request);
  }

  const email = await getUserEmail(request, env);
  if (!email) {
    return apiError('Unauthorized.', 401, request);
  }

  const userAllowed = await checkRateLimit(env, `user:${email}`, 12, 60);
  if (!userAllowed) {
    return apiError('Too many requests. Try again later.', 429, request);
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
    return apiError('Could not load orders.', 502, request);
  }

  if (!res.ok) {
    console.error('Komerza orders error', res.status);
    return apiError('Could not load orders.', 502, request);
  }

  const list =
    (body as { data?: KomerzaOrder[] })?.data ??
    (body as { orders?: KomerzaOrder[] })?.orders ??
    (Array.isArray(body) ? body : []);

  const orders = (list as KomerzaOrder[])
    .slice(0, 100)
    .map(normalizeOrder)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return json({ orders }, 200, corsHeaders(request));
}

function handleApiPreflight(request: Request): Response {
  const headers = new Headers(corsHeaders(request));
  applySecurityHeaders(headers, true);
  return new Response(null, { status: 204, headers });
}

async function withAssetSecurity(
  request: Request,
  env: Env,
): Promise<Response> {
  const response = await env.ASSETS.fetch(request);
  const headers = new Headers(response.headers);
  applySecurityHeaders(headers, false);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return handleApiPreflight(request);
      }

      if (url.pathname === '/api/orders') {
        if (request.method !== 'GET') {
          return apiError('Method not allowed.', 405, request);
        }
        return handleOrders(request, env);
      }

      return apiError('Not found.', 404, request);
    }

    return withAssetSecurity(request, env);
  },
};
