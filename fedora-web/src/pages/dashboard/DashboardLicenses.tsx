import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader';
import { LicenseKeyCard, type LicenseKeyRow } from '../../components/dashboard/LicenseKeyCard';
import { fetchUserOrders } from '../../lib/ordersApi';
import { matchLicenseProduct } from '../../lib/licenseProduct';

export default function DashboardLicenses() {
  const [rows, setRows] = useState<LicenseKeyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    void fetchUserOrders().then(({ orders, error: err }) => {
      const list: LicenseKeyRow[] = [];
      for (const order of orders) {
        const hint = order.items[0]?.name ?? 'Fedora product';
        for (const key of order.licenseKeys) {
          list.push({ key, productHint: hint, orderId: order.id });
        }
      }
      setRows(list);
      setError(err ?? null);
      setLoading(false);
    });
  }, []);

  const copyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="dash-panel">
      <DashboardPageHeader
        eyebrow="Delivery"
        title="License keys"
        description="Each purchase has its own key — same style as the store, ready to copy and activate."
        action={
          <Link to="/dashboard/orders" className="btn-secondary shrink-0 gap-2">
            <Icons.Package size={18} />
            Orders
          </Link>
        }
      />

      {loading && (
        <div className="dash-loading">
          <div className="dash-loading__spinner" />
          <p className="dash-loading__text">Loading keys…</p>
        </div>
      )}

      {!loading && error && <div className="dash-alert dash-alert--warn">{error}</div>}

      {!loading && !error && rows.length === 0 && (
        <div className="dash-empty">
          <span className="dash-empty__icon">
            <Icons.License size={28} />
          </span>
          <p className="dash-empty__title">No keys yet</p>
          <p className="dash-empty__text">
            License keys appear here after your order is delivered.
          </p>
          <Link to="/store" className="btn-primary mt-6 inline-flex gap-2">
            <Icons.Shop size={18} />
            Browse store
          </Link>
        </div>
      )}

      {rows.length > 0 && (
        <div className="dashboard-cards-grid">
          {rows.map((row, index) => (
            <LicenseKeyCard
              key={`${row.orderId}-${row.key}`}
              row={row}
              product={matchLicenseProduct(row.productHint)}
              copied={copied === row.key}
              onCopy={() => void copyKey(row.key)}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
