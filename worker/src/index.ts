import {
  applySecurityHeaders,
  checkRateLimit,
  corsHeaders,
  getClientIp,
  isAllowedSupabaseUrl,
  isUuid,
  type RateLimitEnv,
} from './security';
import { getUserEmail } from './authEmail';
import { getUserIdentity } from './authIdentity';
import { handleMagicLink } from './authMagicLink';
import { handleChat } from './chat';
import { promoteToClient } from './chatAccess';
import { normalizeOrder, type KomerzaOrder } from './orderNormalize';

export interface Env extends RateLimitEnv {
  ASSETS: Fetcher;
  KOMERZA_API_KEY: string;
  KOMERZA_STORE_ID: string;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  SITE_URL?: string;
}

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

  const identity = await getUserIdentity(request, env);
  if (identity && orders.length > 0) {
    const displayName = request.headers.get('X-Fedora-Display-Name')?.trim().slice(0, 40);
    await promoteToClient(env, identity, displayName || null);
  }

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

      if (url.pathname === '/api/auth/magic-link') {
        if (request.method !== 'POST') {
          return apiError('Method not allowed.', 405, request);
        }
        return handleMagicLink(request, env);
      }

      if (
        url.pathname === '/api/chat/messages' ||
        url.pathname === '/api/chat/access' ||
        url.pathname === '/api/chat/redeem'
      ) {
        if (url.pathname === '/api/chat/messages') {
          if (request.method !== 'GET' && request.method !== 'POST') {
            return apiError('Method not allowed.', 405, request);
          }
        } else if (url.pathname === '/api/chat/access') {
          if (request.method !== 'GET') {
            return apiError('Method not allowed.', 405, request);
          }
        } else if (request.method !== 'POST') {
          return apiError('Method not allowed.', 405, request);
        }
        return handleChat(request, env);
      }

      return apiError('Not found.', 404, request);
    }

    return withAssetSecurity(request, env);
  },
};
