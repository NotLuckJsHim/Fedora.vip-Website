import {
  applySecurityHeaders,
  checkRateLimit,
  corsHeaders,
  getClientIp,
  isAllowedSupabaseUrl,
  isValidEmail,
} from './security';
import type { Env } from './index';
import { getUserIdentity } from './authIdentity';
import { promoteToClient, redeemLicenseKey, resolveChatAccess } from './chatAccess';

const CHANNEL = 'general';

type CommunityRow = {
  id: string;
  channel: string;
  account_id: string;
  sender: string;
  body: string;
  author_name: string | null;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  sender: 'client' | 'staff' | 'system';
  body: string;
  authorName: string | null;
  createdAt: string;
  isOwn: boolean;
};

function chatJson(data: unknown, status: number, request: Request): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const cors = new Headers(corsHeaders(request));
  cors.forEach((v, k) => headers.set(k, v));
  applySecurityHeaders(headers, true);
  return new Response(JSON.stringify(data), { status, headers });
}

function chatError(message: string, status: number, request: Request): Response {
  return chatJson({ error: message, messages: [] }, status, request);
}

function supabaseKey(env: Env): string | null {
  return env.SUPABASE_SERVICE_ROLE_KEY?.trim() || env.SUPABASE_ANON_KEY?.trim() || null;
}

function normalizeMessage(row: CommunityRow, viewerAccountId: string): ChatMessage {
  const sender = row.sender;
  const safeSender =
    sender === 'staff' || sender === 'system' || sender === 'client' ? sender : 'system';
  return {
    id: row.id,
    sender: safeSender,
    body: row.body,
    authorName: row.author_name,
    createdAt: row.created_at,
    isOwn: row.account_id === viewerAccountId && safeSender === 'client',
  };
}

function sanitizeBody(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 1 || trimmed.length > 2000) return null;
  if (/[<>]/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeLicenseKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length < 4 || trimmed.length > 512) return null;
  if (/[<>]/.test(trimmed)) return null;
  return trimmed;
}

async function fetchCommunityMessages(
  env: Env,
  viewerAccountId: string,
): Promise<ChatMessage[]> {
  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return [];
  }

  const url = new URL(`${env.SUPABASE_URL}/rest/v1/community_messages`);
  url.searchParams.set('channel', `eq.${CHANNEL}`);
  url.searchParams.set(
    'select',
    'id,channel,account_id,sender,body,author_name,created_at',
  );
  url.searchParams.set('order', 'created_at.asc');
  url.searchParams.set('limit', '200');

  const res = await fetch(url.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return [];
  const rows = (await res.json()) as CommunityRow[];
  return rows.map((row) => normalizeMessage(row, viewerAccountId));
}

async function insertCommunityMessage(
  env: Env,
  accountId: string,
  body: string,
  authorName: string | null,
): Promise<ChatMessage | null> {
  const key = supabaseKey(env);
  if (!key || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return null;
  }

  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/community_messages`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      channel: CHANNEL,
      account_id: accountId,
      sender: 'client',
      body,
      author_name: authorName,
    }),
  });

  if (!res.ok) return null;
  const rows = (await res.json()) as CommunityRow[];
  return rows[0] ? normalizeMessage(rows[0], accountId) : null;
}

async function requireClient(
  request: Request,
  env: Env,
): Promise<
  | { ok: false; response: Response }
  | { ok: true; identity: NonNullable<Awaited<ReturnType<typeof getUserIdentity>>> }
> {
  const identity = await getUserIdentity(request, env);
  if (!identity || !isValidEmail(identity.email)) {
    return { ok: false, response: chatError('Unauthorized.', 401, request) };
  }

  const displayName = request.headers.get('X-Fedora-Display-Name')?.trim().slice(0, 40);
  const access = await resolveChatAccess(env, identity, displayName || null);
  if (!access.canAccess) {
    return {
      ok: false,
      response: chatJson(
        {
          error: 'Buy a product or redeem your license to join #general.',
          code: 'CHAT_FORBIDDEN',
          access,
        },
        403,
        request,
      ),
    };
  }

  return { ok: true, identity };
}

export async function handleChatAccess(request: Request, env: Env): Promise<Response> {
  if (!env.SUPABASE_URL || !supabaseKey(env) || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return chatJson({ error: 'Chat is not configured.' }, 503, request);
  }

  const identity = await getUserIdentity(request, env);
  if (!identity || !isValidEmail(identity.email)) {
    return chatJson({ error: 'Unauthorized.' }, 401, request);
  }

  const displayName = request.headers.get('X-Fedora-Display-Name')?.trim().slice(0, 40);
  const access = await resolveChatAccess(env, identity, displayName || null);
  return chatJson({ access }, 200, request);
}

export async function handleChatRedeem(request: Request, env: Env): Promise<Response> {
  if (!env.SUPABASE_URL || !supabaseKey(env) || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return chatJson({ error: 'Redemption is not configured.' }, 503, request);
  }

  const ip = getClientIp(request);
  if (!(await checkRateLimit(env, `ip:${ip}`, 60, 60))) {
    return chatJson({ error: 'Too many requests. Try again later.' }, 429, request);
  }

  const identity = await getUserIdentity(request, env);
  if (!identity || !isValidEmail(identity.email)) {
    return chatJson({ error: 'Unauthorized.' }, 401, request);
  }

  if (!(await checkRateLimit(env, `chat-redeem:${identity.accountId}`, 8, 60))) {
    return chatJson({ error: 'Too many attempts. Try again later.' }, 429, request);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return chatJson({ error: 'Invalid request body.' }, 400, request);
  }

  const licenseKey = sanitizeLicenseKey((payload as { licenseKey?: unknown })?.licenseKey);
  if (!licenseKey) {
    return chatJson({ error: 'Enter a valid license key.' }, 400, request);
  }

  const displayName = request.headers.get('X-Fedora-Display-Name')?.trim().slice(0, 40);
  const result = await redeemLicenseKey(env, identity, licenseKey, displayName || null);
  if (!result.ok) {
    return chatJson({ error: result.error }, 400, request);
  }

  const access = await resolveChatAccess(env, identity, displayName || null);
  return chatJson({ ok: true, access }, 200, request);
}

export async function handleChat(request: Request, env: Env): Promise<Response> {
  const pathname = new URL(request.url).pathname;

  if (pathname === '/api/chat/access' && request.method === 'GET') {
    return handleChatAccess(request, env);
  }

  if (pathname === '/api/chat/redeem' && request.method === 'POST') {
    return handleChatRedeem(request, env);
  }

  if (!env.SUPABASE_URL || !supabaseKey(env)) {
    return chatError('Chat is not configured.', 503, request);
  }

  if (!isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return chatError('Chat is not configured.', 503, request);
  }

  const ip = getClientIp(request);
  if (!(await checkRateLimit(env, `ip:${ip}`, 60, 60))) {
    return chatError('Too many requests. Try again later.', 429, request);
  }

  if (request.method === 'GET') {
    const gate = await requireClient(request, env);
    if (!gate.ok) return gate.response;

    if (!(await checkRateLimit(env, `chat-read:${gate.identity.email}`, 40, 60))) {
      return chatError('Too many requests. Try again later.', 429, request);
    }

    const messages = await fetchCommunityMessages(env, gate.identity.accountId);

    return chatJson({ messages }, 200, request);
  }

  if (request.method === 'POST') {
    const gate = await requireClient(request, env);
    if (!gate.ok) return gate.response;

    if (!(await checkRateLimit(env, `chat-send:${gate.identity.email}`, 15, 60))) {
      return chatError('Too many messages. Slow down and try again.', 429, request);
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return chatError('Invalid request body.', 400, request);
    }

    const body = sanitizeBody((payload as { body?: unknown })?.body);
    if (!body) {
      return chatError('Message must be 1–2000 characters.', 400, request);
    }

    const authorHeader = request.headers.get('X-Fedora-Display-Name')?.trim().slice(0, 40);
    await promoteToClient(env, gate.identity, authorHeader || null);

    const created = await insertCommunityMessage(
      env,
      gate.identity.accountId,
      body,
      authorHeader || null,
    );
    if (!created) {
      return chatError('Could not send message.', 502, request);
    }

    return chatJson({ message: created }, 201, request);
  }

  return chatError('Method not allowed.', 405, request);
}
