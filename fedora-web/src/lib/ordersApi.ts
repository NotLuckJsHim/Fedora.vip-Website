import type { DashboardOrder } from '../types/auth';
import { supabase } from './supabase';

type OrdersResponse = {
  orders: DashboardOrder[];
  error?: string;
};

const ORDERS_TIMEOUT_MS = 15_000;
let lastFetchAt = 0;
const MIN_FETCH_INTERVAL_MS = 2_000;

export async function fetchUserOrders(): Promise<OrdersResponse> {
  if (!supabase) {
    return { orders: [], error: 'Account system is not configured yet.' };
  }

  const now = Date.now();
  if (now - lastFetchAt < MIN_FETCH_INTERVAL_MS) {
    return { orders: [], error: 'Please wait before refreshing orders.' };
  }
  lastFetchAt = now;

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    return { orders: [], error: 'Not signed in.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ORDERS_TIMEOUT_MS);

  try {
    const res = await fetch('/api/orders', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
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
