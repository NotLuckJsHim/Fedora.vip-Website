import type { ChatAccess, ChatMessage } from '../types/chat';
import { readDiscordSession } from './discordAuth';
import { peekUserOrders } from './ordersApi';
import { supabase } from './supabase';

const CHAT_TIMEOUT_MS = 15_000;

type MessagesResponse = {
  messages: ChatMessage[];
  error?: string;
  code?: string;
};

type SendResponse = {
  message?: ChatMessage;
  error?: string;
};

type AccessResponse = {
  access?: ChatAccess;
  error?: string;
};

type RedeemResponse = {
  ok?: boolean;
  access?: ChatAccess;
  error?: string;
};

/** Drop auto welcome blobs (legacy support copy or synthetic welcome rows). */
export function stripLegacyWelcomeMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.filter((msg) => {
    if (msg.id === 'welcome') return false;
    if (msg.sender !== 'system') return true;
    const body = msg.body.toLowerCase();
    if (body.includes('fedora support') && body.includes('describe your issue')) return false;
    if (body.includes('urgent help') && body.includes('discord')) return false;
    if (body.startsWith('welcome to the fedora customer lounge')) return false;
    if (body.startsWith('welcome to #general. this is a normal chat')) return false;
    if (body.startsWith('welcome to #general. chat with other fedora')) return false;
    return true;
  });
}

async function authHeaders(displayName?: string): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (displayName) {
    headers['X-Fedora-Display-Name'] = displayName.slice(0, 40);
  }

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      return headers;
    }
  }

  const discord = readDiscordSession();
  if (discord?.user.email) {
    headers['X-Fedora-Discord-Id'] = discord.userId;
    headers['X-Fedora-Discord-Email'] = discord.user.email;
  }

  return headers;
}

async function inferAccessFromOrders(): Promise<ChatAccess | null> {
  const orders = await peekUserOrders();
  if (orders.length === 0) return null;
  return {
    canAccess: true,
    role: 'client',
    hasOrder: true,
    hasRedeemed: false,
    needsRedeem: false,
  };
}

export async function fetchChatAccess(): Promise<AccessResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const headers = await authHeaders();
    const res = await fetch('/api/chat/access', {
      method: 'GET',
      headers,
      signal: controller.signal,
      credentials: 'same-origin',
    });
    const body = (await res.json()) as AccessResponse;
    if (res.ok && body.access) {
      return { access: body.access };
    }

    const inferred = await inferAccessFromOrders();
    if (inferred) {
      return { access: inferred };
    }

    return { error: body.error ?? 'Could not verify chat access.' };
  } catch {
    const inferred = await inferAccessFromOrders();
    if (inferred) {
      return { access: inferred };
    }
    return { error: 'Chat access check failed. Is the worker running?' };
  } finally {
    clearTimeout(timeout);
  }
}

export async function redeemChatLicense(
  licenseKey: string,
  displayName?: string,
): Promise<RedeemResponse> {
  const trimmed = licenseKey.trim();
  if (trimmed.length < 4) {
    return { error: 'Enter a valid license key.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const headers = await authHeaders(displayName);
    const res = await fetch('/api/chat/redeem', {
      method: 'POST',
      headers,
      body: JSON.stringify({ licenseKey: trimmed }),
      signal: controller.signal,
      credentials: 'same-origin',
    });
    const body = (await res.json()) as RedeemResponse;
    if (!res.ok) {
      return { error: body.error ?? 'Could not redeem license.' };
    }
    return { ok: true, access: body.access };
  } catch {
    return { error: 'Redemption failed. Try again.' };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchChatMessages(): Promise<MessagesResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const headers = await authHeaders();
    const res = await fetch('/api/chat/messages', {
      method: 'GET',
      headers,
      signal: controller.signal,
      credentials: 'same-origin',
    });
    const body = (await res.json()) as MessagesResponse;
    if (!res.ok) {
      return { messages: [], error: body.error ?? 'Could not load chat.' };
    }
    return { messages: stripLegacyWelcomeMessages(body.messages ?? []) };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { messages: [], error: 'Chat timed out. Try again.' };
    }
    return {
      messages: [],
      error: 'Chat unavailable. Deploy the worker and run supabase/community_chat.sql.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendChatMessage(
  body: string,
  displayName?: string,
): Promise<SendResponse> {
  const trimmed = body.trim();
  if (trimmed.length < 1 || trimmed.length > 2000) {
    return { error: 'Message must be 1–2000 characters.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  try {
    const headers = await authHeaders(displayName);
    const res = await fetch('/api/chat/messages', {
      method: 'POST',
      headers,
      body: JSON.stringify({ body: trimmed }),
      signal: controller.signal,
      credentials: 'same-origin',
    });
    const data = (await res.json()) as SendResponse;
    if (!res.ok) {
      return { error: data.error ?? 'Could not send message.' };
    }
    return { message: data.message };
  } catch {
    return { error: 'Could not send message.' };
  } finally {
    clearTimeout(timeout);
  }
}
