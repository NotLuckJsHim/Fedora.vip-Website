import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader';
import { useAuth } from '../../context/AuthContext';
import { fetchUserOrders } from '../../lib/ordersApi';

export default function DashboardOverview() {
  const { user, profile } = useAuth();
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [licenseCount, setLicenseCount] = useState(0);

  const name = profile?.display_name ?? user?.displayName ?? 'there';

  useEffect(() => {
    void fetchUserOrders().then(({ orders }) => {
      setOrderCount(orders.length);
      setLicenseCount(orders.reduce((n, o) => n + o.licenseKeys.length, 0));
    });
  }, []);

  const stats = [
    {
      label: 'Total orders',
      value: orderCount === null ? '—' : String(orderCount),
      to: '/dashboard/orders',
      icon: Icons.Package,
      hint: 'Purchases on this account',
    },
    {
      label: 'License keys',
      value: orderCount === null ? '—' : String(licenseCount),
      to: '/dashboard/licenses',
      icon: Icons.License,
      hint: 'Delivered from checkout',
    },
    {
      label: 'Account status',
      value: 'Active',
      to: '/dashboard/profile',
      icon: Icons.Shield,
      hint: 'Profile & security',
    },
  ];

  const actions = [
    { to: '/dashboard/orders', label: 'View orders', desc: 'Receipts & delivery', icon: Icons.Package },
    { to: '/dashboard/licenses', label: 'License keys', desc: 'Copy in one click', icon: Icons.License },
    { to: '/dashboard/chat', label: 'Chat', desc: '#general with clients', icon: Icons.Message },
    { to: '/dashboard/profile', label: 'Edit profile', desc: 'Name & avatar', icon: Icons.User },
  ];

  return (
    <div className="dash-panel">
      <div className="dash-welcome">
        <div className="dash-welcome__glow" aria-hidden />
        <div className="dash-welcome__inner">
          <p className="dash-welcome__eyebrow">Welcome back</p>
          <h2 className="dash-welcome__title">Hey, {name}</h2>
          <p className="dash-welcome__desc">
            Your orders, license keys, and profile — all in one place.
          </p>
          <Link to="/store" className="btn-primary dash-welcome__cta gap-2">
            <Icons.Shop size={18} />
            Go to store
          </Link>
        </div>
      </div>

      <DashboardPageHeader
        eyebrow="At a glance"
        title="Overview"
        description="Quick stats and shortcuts for your Fedora account."
      />

      <div className="dash-stats">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} to={s.to} className="dash-stat">
              <span className="dash-stat__icon">
                <Icon size={20} />
              </span>
              <div className="dash-stat__body">
                <p className="dash-stat__value">{s.value}</p>
                <p className="dash-stat__label">{s.label}</p>
                <p className="dash-stat__hint">{s.hint}</p>
              </div>
              <Icons.ArrowRight size={18} className="dash-stat__arrow" />
            </Link>
          );
        })}
      </div>

      <section className="dash-section">
        <h2 className="dash-section__title">Quick actions</h2>
        <div className="dash-actions">
          {actions.map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.to} to={a.to} className="dash-action">
                <span className="dash-action__icon">
                  <Icon size={20} />
                </span>
                <span className="dash-action__text">
                  <span className="dash-action__label">{a.label}</span>
                  <span className="dash-action__desc">{a.desc}</span>
                </span>
                <Icons.ArrowRight size={16} className="dash-action__arrow" />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="dash-callout">
        <span className="dash-callout__icon">
          <Icons.Shield size={22} />
        </span>
        <div>
          <p className="dash-callout__title">Link orders to your account</p>
          <p className="dash-callout__text">
            Use the <strong>same email</strong> at checkout as your Fedora account so purchases
            appear here automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
