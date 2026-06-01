import type { DashboardOrder } from '../types/auth';
import { supabase } from './supabase';

type OrdersResponse = {
  orders: DashboardOrder[];
  error?: string;
};

export async function fetchUserOrders(): Promise<OrdersResponse> {
  if (!supabase) {
    return { orders: [], error: 'Account system is not configured yet.' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    return { orders: [], error: 'Not signed in.' };
  }

  try {
    const res = await fetch('/api/orders', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = (await res.json()) as OrdersResponse & { message?: string };
    if (!res.ok) {
      return { orders: [], error: body.error ?? body.message ?? 'Could not load orders.' };
    }
    return { orders: body.orders ?? [] };
  } catch {
    return {
      orders: [],
      error: 'Orders API unavailable. Deploy the worker or run wrangler dev locally.',
    };
  }
}
