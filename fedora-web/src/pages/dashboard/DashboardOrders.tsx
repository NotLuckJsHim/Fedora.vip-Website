import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { OrderCard } from '../../components/dashboard/OrderCard';
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader';
import { fetchUserOrders } from '../../lib/ordersApi';
import type { DashboardOrder } from '../../types/auth';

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
      <DashboardPageHeader
        eyebrow="Purchases"
        title="Your orders"
        description="Each order in its own card — ID, status, items, and keys, styled like the store."
        action={
          <Link to="/store" className="btn-secondary shrink-0 gap-2">
            <Icons.Shop size={18} />
            Store
          </Link>
        }
      />

      {loading && (
        <div className="dash-loading">
          <div className="dash-loading__spinner" />
          <p className="dash-loading__text">Loading orders…</p>
        </div>
      )}

      {!loading && error && <div className="dash-alert dash-alert--warn">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <div className="dash-empty">
          <span className="dash-empty__icon">
            <Icons.Package size={28} />
          </span>
          <p className="dash-empty__title">No orders yet</p>
          <p className="dash-empty__text">Purchases for this email will show up here after checkout.</p>
          <Link to="/store" className="btn-primary mt-6 inline-flex gap-2">
            <Icons.Shop size={18} />
            Browse store
          </Link>
        </div>
      )}

      {orders.length > 0 && (
        <div className="dashboard-cards-grid dashboard-cards-grid--orders">
          {orders.map((order, index) => (
            <OrderCard key={order.id} order={order} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
