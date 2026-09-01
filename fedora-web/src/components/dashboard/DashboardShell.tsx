import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Icons } from '../Icons';
import { useAuth } from '../../context/AuthContext';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: Icons.Home, end: true },
  { to: '/dashboard/orders', label: 'Orders', icon: Icons.Package },
  { to: '/dashboard/licenses', label: 'Licenses', icon: Icons.License },
  { to: '/dashboard/chat', label: 'Chat', icon: Icons.Message },
  { to: '/dashboard/profile', label: 'Profile', icon: Icons.User },
];

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `dash-nav__link ${isActive ? 'dash-nav__link--active' : ''}`;
}

export function DashboardShell() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const displayName = profile?.display_name ?? user?.displayName ?? 'User';
  const avatar = profile?.avatar_url ?? user?.avatarUrl;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-sidebar__brand">
          <span className="dash-sidebar__brand-dot" aria-hidden />
          <div>
            <p className="dash-sidebar__brand-title">Customer hub</p>
            <p className="dash-sidebar__brand-sub">Fedora.vip</p>
          </div>
        </div>

        <div className="dash-sidebar__user">
          <div className="dash-sidebar__avatar-wrap">
            <div className="dash-sidebar__avatar">
              {avatar ? (
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span>{displayName.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-zinc-100">{displayName}</p>
            <p className="truncate text-xs text-zinc-500">{user?.email}</p>
          </div>
        </div>

        <nav className="dash-nav" aria-label="Dashboard">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                <span className="dash-nav__icon">
                  <Icon size={18} />
                </span>
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="dash-sidebar__footer">
          <NavLink to="/store" className="dash-nav__store">
            <Icons.Shop size={18} />
            Browse store
          </NavLink>
          <button type="button" onClick={handleSignOut} className="dash-nav__logout">
            <Icons.LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <Outlet />
      </div>
    </div>
  );
}
