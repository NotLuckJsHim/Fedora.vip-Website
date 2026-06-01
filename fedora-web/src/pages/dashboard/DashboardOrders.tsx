import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { fetchUserOrders } from '../../lib/ordersApi';
import type { DashboardOrder } from '../../types/auth';

function statusClass(status: string) {
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('paid') || s.includes('deliver')) return 'dash-order-status--ok';
  if (s.includes('pend') || s.includes('process')) return 'dash-order-status--pending';
  if (s.includes('fail') || s.includes('cancel') || s.includes('refund')) return 'dash-order-status--bad';
  return '';
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function DashboardOrders() {
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchUserOrders().then(({ orders: list, error: err }) => {
      setOrders(list);
      setError(err ?? null);
      setLoading(false);
    });
  }, []);

  return (
    <div className="dash-panel">
      <header className="dash-panel__header">
        <div>
          <p className="dash-panel__eyebrow">Orders</p>
          <h1 className="dash-panel__title">Your purchases</h1>
          <p className="dash-panel__desc">Orders linked to your account email from Komerza checkout.</p>
        </div>
      </header>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      )}

      {!loading && error && (
        <div className="card border-amber-500/20 bg-amber-500/5 p-5 text-sm text-zinc-400">{error}</div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="card p-10 text-center">
          <span className="icon-box-lg mx-auto">
            <Icons.Package size={26} />
          </span>
          <p className="mt-4 text-sm text-zinc-400">No orders yet for this email.</p>
          <Link to="/store" className="btn-primary mt-5 inline-flex gap-2">
            <Icons.Shop size={18} />
            Browse store
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="dash-order card">
            <div className="dash-order__head">
              <div>
                <p className="font-mono text-xs text-zinc-500">#{order.id.slice(0, 8)}…</p>
                <p className="mt-1 text-sm text-zinc-400">{formatDate(order.createdAt)}</p>
              </div>
              <div className="text-right">
                <span className={`dash-order-status ${statusClass(order.status)}`}>{order.status}</span>
                <p className="mt-1 font-display text-lg font-semibold text-zinc-100">
                  {order.currency} {order.total.toFixed(2)}
                </p>
              </div>
            </div>

            <ul className="dash-order__items">
              {order.items.map((item, i) => (
                <li key={`${order.id}-${i}`}>
                  <span className="text-zinc-200">{item.name}</span>
                  {item.variantName && (
                    <span className="text-zinc-500"> · {item.variantName}</span>
                  )}
                  <span className="text-zinc-600"> ×{item.quantity}</span>
                </li>
              ))}
            </ul>

            {order.licenseKeys.length > 0 && (
              <div className="dash-order__keys">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Delivered keys
                </p>
                {order.licenseKeys.map((key) => (
                  <code key={key} className="dash-order__key">
                    {key}
                  </code>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
