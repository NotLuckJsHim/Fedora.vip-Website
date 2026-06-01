import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icons } from './Icons';
import { FedoraLogo } from './FedoraLogo';
import { NavbarOnlineCount } from './NavbarOnlineCount';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { DISCORD_URL } from '../lib/config';

const links = [
  { name: 'Home', path: '/', icon: Icons.Home, end: true },
  { name: 'Store', path: '/store', icon: Icons.Shop },
  { name: 'Status', path: '/status', icon: Icons.Pulse },
  { name: 'Reviews', path: '/reviews', icon: Icons.Star },
  { name: 'FAQ', path: '/faq', icon: Icons.Message },
];

function navClass(active: boolean, variant: 'pill' | 'mobile' = 'pill') {
  if (variant === 'mobile') {
    return [
      'inline-flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all',
      active
        ? 'border border-brand/35 bg-brand/10 text-zinc-100'
        : 'border border-transparent text-zinc-500 hover:border-white/10 hover:bg-white/[0.04] hover:text-zinc-200',
    ].join(' ');
  }

  return [
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold transition-colors sm:px-3',
    active
      ? 'bg-brand/15 text-zinc-100'
      : 'text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200',
  ].join(' ');
}

function isNavActive(pathname: string, path: string, end?: boolean) {
  if (end) return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

function NavLinks({
  pathname,
  variant = 'pill',
}: {
  pathname: string;
  variant?: 'pill' | 'mobile';
}) {
  return (
    <>
      {links.map((link) => {
        const Icon = link.icon;
        const active = isNavActive(pathname, link.path, link.end);
        return (
          <Link key={link.path} to={link.path} className={navClass(active, variant)}>
            <Icon
              size={15}
              className={[
                variant === 'pill' ? 'hidden xl:block' : '',
                active ? 'text-brand' : 'text-zinc-600',
              ].join(' ')}
            />
            {link.name}
          </Link>
        );
      })}
    </>
  );
}

function NavbarActions({
  itemCount,
  openCart,
  onMenuToggle,
  menuOpen,
  showMenuButton,
  dashboardTo,
  avatarUrl,
}: {
  itemCount: number;
  openCart: () => void;
  onMenuToggle?: () => void;
  menuOpen?: boolean;
  showMenuButton?: boolean;
  dashboardTo: string;
  avatarUrl?: string | null;
}) {
  return (
    <>
      <button
        type="button"
        onClick={openCart}
        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors hover:border-brand/30 hover:text-zinc-100"
        aria-label={`Cart, ${itemCount} items`}
      >
        <Icons.Shop size={17} />
        {itemCount > 0 && (
          <span className="cart-nav-badge">{itemCount > 9 ? '9+' : itemCount}</span>
        )}
      </button>
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-ghost hidden shrink-0 items-center gap-2 text-[13px] lg:inline-flex"
      >
        <Icons.Message size={16} />
        Discord
      </a>
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-ghost inline-flex shrink-0 items-center lg:hidden"
        aria-label="Discord"
      >
        <Icons.Message size={16} />
      </a>
      <Link to={dashboardTo} className="btn-primary inline-flex shrink-0 items-center gap-1.5 py-2 text-[13px]">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            className="h-5 w-5 rounded-full border border-white/20 object-cover"
          />
        ) : (
          <Icons.User size={16} />
        )}
        <span className="hidden sm:inline">{dashboardTo === '/dashboard' ? 'Dashboard' : 'Sign in'}</span>
        <span className="sm:hidden">{dashboardTo === '/dashboard' ? 'Dash' : 'Login'}</span>
      </Link>
      {showMenuButton && (
        <button
          type="button"
          onClick={onMenuToggle}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 md:hidden"
          aria-label="Menu"
        >
          {menuOpen ? <Icons.X size={18} /> : <Icons.Menu size={18} />}
        </button>
      )}
    </>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { itemCount, openCart } = useCart();
  const { user, profile } = useAuth();
  const dashboardTo = user ? '/dashboard' : '/login';
  const avatarUrl = profile?.avatar_url ?? user?.avatarUrl;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.06] bg-[#070d1c]/92 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="container-main">
        {/* Mobile */}
        <div className="flex h-[60px] items-center justify-between gap-3 md:hidden">
          <FedoraLogo showWordmark />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <NavbarActions
              itemCount={itemCount}
              openCart={openCart}
              showMenuButton
              menuOpen={open}
              onMenuToggle={() => setOpen(!open)}
              dashboardTo={dashboardTo}
              avatarUrl={avatarUrl}
            />
          </div>
        </div>

        {/* Desktop — fixed side tracks + nav centered on full bar */}
        <div className="relative hidden h-[60px] md:grid md:grid-cols-[auto_1fr_auto] md:items-center">
          <div className="relative z-10 flex shrink-0 items-center gap-3 pr-4">
            <FedoraLogo showWordmark className="shrink-0" />
            <span className="hidden h-4 w-px shrink-0 bg-white/10 md:block" aria-hidden />
            <NavbarOnlineCount />
          </div>

          <nav
            aria-label="Main"
            className="pointer-events-none absolute inset-x-0 top-0 flex h-[60px] items-center justify-center px-4"
          >
            <div className="navbar-nav-pill pointer-events-auto">
              <NavLinks pathname={pathname} />
            </div>
          </nav>

          <div className="relative z-10 col-start-3 flex items-center justify-end gap-1.5 lg:gap-2">
            <NavbarActions
              itemCount={itemCount}
              openCart={openCart}
              dashboardTo={dashboardTo}
              avatarUrl={avatarUrl}
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#070d1c]/95 backdrop-blur-xl md:hidden"
          >
            <div className="container-main flex flex-col gap-1 py-4">
              <NavLinks pathname={pathname} variant="mobile" />
              <div className="my-2 h-px bg-white/[0.08]" />
              <button type="button" onClick={openCart} className="btn-secondary w-full justify-center">
                <Icons.Shop size={18} />
                Cart{itemCount > 0 ? ` (${itemCount})` : ''}
              </button>
              <a href={DISCORD_URL} className="btn-secondary w-full justify-center">
                <Icons.Message size={18} />
                Discord
              </a>
              <Link to="/dashboard" className="btn-primary w-full justify-center">
                <Icons.ArrowRight size={18} />
                Dashboard
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
