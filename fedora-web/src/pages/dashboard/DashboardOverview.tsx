import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';
import { fetchUserOrders } from '../../lib/ordersApi';

export default function DashboardOverview() {
  const { user, profile } = useAuth();
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [licenseCount, setLicenseCount] = useState(0);

  const name = profile?.display_name ?? user?.email?.split('@')[0] ?? 'there';

  useEffect(() => {
    void fetchUserOrders().then(({ orders }) => {
      setOrderCount(orders.length);
      setLicenseCount(orders.reduce((n, o) => n + o.licenseKeys.length, 0));
    });
  }, []);

  const stats = [
    { label: 'Orders', value: orderCount === null ? '—' : String(orderCount), to: '/dashboard/orders' },
    { label: 'License keys', value: orderCount === null ? '—' : String(licenseCount), to: '/dashboard/licenses' },
    { label: 'Account', value: 'Active', to: '/dashboard/profile' },
  ];

  return (
    <div className="dash-panel">
      <header className="dash-panel__header">
        <div>
          <p className="dash-panel__eyebrow">Overview</p>
          <h1 className="dash-panel__title">Hey, {name}</h1>
          <p className="dash-panel__desc">Manage purchases, keys, and your profile in one place.</p>
        </div>
        <Link to="/store" className="btn-primary shrink-0 gap-2">
          <Icons.Shop size={18} />
          Store
        </Link>
      </header>

      <div className="dash-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="dash-stat card">
            <p className="dash-stat__value">{s.value}</p>
            <p className="dash-stat__label">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="dash-quick card">
        <h2 className="font-display text-base font-semibold text-zinc-100">Quick actions</h2>
        <div className="dash-quick__grid">
          <Link to="/dashboard/orders" className="dash-quick__item">
            <Icons.Package size={18} className="text-brand" />
            View orders
          </Link>
          <Link to="/dashboard/licenses" className="dash-quick__item">
            <Icons.Key size={18} className="text-brand" />
            Copy license keys
          </Link>
          <Link to="/dashboard/profile" className="dash-quick__item">
            <Icons.User size={18} className="text-brand" />
            Edit profile
          </Link>
          <Link to="/faq" className="dash-quick__item">
            <Icons.Message size={18} className="text-brand" />
            Read FAQ
          </Link>
        </div>
      </div>

      <div className="dash-tip card">
        <Icons.Shield size={20} className="shrink-0 text-brand" />
        <p className="text-sm text-zinc-400">
          Use the <strong className="font-medium text-zinc-200">same email</strong> at checkout as your
          account so orders appear here automatically.
        </p>
      </div>
    </div>
  );
}
