import { useEffect, useState } from 'react';
import { Icons } from '../../components/Icons';
import { fetchUserOrders } from '../../lib/ordersApi';

type LicenseRow = {
  orderId: string;
  key: string;
  productHint: string;
};

export default function DashboardLicenses() {
  const [rows, setRows] = useState<LicenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    void fetchUserOrders().then(({ orders, error: err }) => {
      const list: LicenseRow[] = [];
      for (const order of orders) {
        const hint = order.items[0]?.name ?? 'Fedora product';
        for (const key of order.licenseKeys) {
          list.push({ orderId: order.id, key, productHint: hint });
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
      <header className="dash-panel__header">
        <div>
          <p className="dash-panel__eyebrow">Licenses</p>
          <h1 className="dash-panel__title">Your keys</h1>
          <p className="dash-panel__desc">License keys delivered from completed orders.</p>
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

      {!loading && !error && rows.length === 0 && (
        <div className="card p-10 text-center">
          <span className="icon-box-lg mx-auto">
            <Icons.Key size={26} />
          </span>
          <p className="mt-4 text-sm text-zinc-400">
            No license keys yet. Keys appear here after your order is delivered.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={`${row.orderId}-${row.key}`} className="dash-license card">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-500">{row.productHint}</p>
              <code className="mt-2 block break-all font-mono text-sm text-zinc-200">{row.key}</code>
            </div>
            <button
              type="button"
              onClick={() => void copyKey(row.key)}
              className="btn-secondary shrink-0 gap-1.5 py-2 text-xs"
            >
              {copied === row.key ? (
                <>
                  <Icons.Check size={14} />
                  Copied
                </>
              ) : (
                <>
                  <Icons.Copy size={14} />
                  Copy
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
