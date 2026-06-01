import type { DashboardOrder } from '../types/auth';
import { readDiscordSession } from './discordAuth';
import { supabase } from './supabase';

type OrdersResponse = {
  orders: DashboardOrder[];
  error?: string;
};

const ORDERS_TIMEOUT_MS = 15_000;
let lastFetchAt = 0;
const MIN_FETCH_INTERVAL_MS = 2_000;

/** Lightweight orders peek for chat access (no throttle). */
export async function peekUserOrders(): Promise<DashboardOrder[]> {
  const headers: Record<string, string> = {};
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (!headers.Authorization) {
    const discord = readDiscordSession();
    if (discord?.user.email) {
      headers['X-Fedora-Discord-Id'] = discord.userId;
      headers['X-Fedora-Discord-Email'] = discord.user.email;
    } else {
      return [];
    }
  }

  try {
    const res = await fetch('/api/orders', {
      method: 'GET',
      headers,
      credentials: 'same-origin',
    });
    if (!res.ok) return [];
    const body = (await res.json()) as OrdersResponse;
    return body.orders ?? [];
  } catch {
    return [];
  }
}

export async function fetchUserOrders(): Promise<OrdersResponse> {
  const headers: Record<string, string> = {};

  if (supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  if (!headers.Authorization) {
    const discord = readDiscordSession();
    if (discord?.user.email) {
      headers['X-Fedora-Discord-Id'] = discord.userId;
      headers['X-Fedora-Discord-Email'] = discord.user.email;
    } else {
      return { orders: [], error: 'Not signed in.' };
    }
  }

  const now = Date.now();
  if (now - lastFetchAt < MIN_FETCH_INTERVAL_MS) {
    return { orders: [], error: 'Please wait before refreshing orders.' };
  }
  lastFetchAt = now;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ORDERS_TIMEOUT_MS);

  try {
    const res = await fetch('/api/orders', {
      method: 'GET',
      headers,
      signal: controller.signal,
      credentials: 'same-origin',
    });
    const body = (await res.json()) as OrdersResponse & { message?: string };
    if (!res.ok) {
      if (res.status === 429) {
        return { orders: [], error: 'Too many requests. Try again in a minute.' };
      }
      if (res.status === 401) {
        return { orders: [], error: 'Session expired. Sign in again.' };
      }
      return { orders: [], error: body.error ?? 'Could not load orders.' };
    }
    return { orders: body.orders ?? [] };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { orders: [], error: 'Request timed out. Try again.' };
    }
    return {
      orders: [],
      error: 'Orders API unavailable. Deploy the worker or run wrangler dev locally.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
