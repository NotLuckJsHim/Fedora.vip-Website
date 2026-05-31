import { Link } from 'react-router-dom';
import { Icons } from './Icons';
import { FedoraLogo } from './FedoraLogo';
import { DISCORD_URL } from '../lib/config';

const columns = [
  {
    title: 'Products',
    icon: Icons.Shop,
    links: [
      { label: 'Script Hub', to: '/store#script-hub' },
      { label: 'External', to: '/store#external' },
      { label: 'Bundle', to: '/store#bundle' },
    ],
  },
  {
    title: 'Company',
    icon: Icons.Users,
    links: [
      { label: 'Status', to: '/status' },
      { label: 'Reviews', to: '/reviews' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Discord', href: DISCORD_URL },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-surface-card/50">
      <div className="container-main py-12 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_repeat(2,1fr)]">
          <div>
            <FedoraLogo showWordmark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">
              Premium Roblox tools — Script Hub, External, and the full Fedora bundle. Built for
              players who want speed, stability, and lifetime access.
            </p>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-discord mt-5 inline-flex text-[13px]"
            >
              <Icons.Message size={16} />
              Join Discord
            </a>
          </div>

          {columns.map((col) => {
            const ColIcon = col.icon;
            return (
              <div key={col.title}>
                <p className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                  <ColIcon size={14} className="text-brand" />
                  {col.title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {'href' in link ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-zinc-500 hover:text-zinc-200"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link to={link.to} className="text-sm text-zinc-500 hover:text-zinc-200">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-600">© {new Date().getFullYear()} Fedora.vip</p>
          <p className="text-sm text-zinc-500">
            <Icons.Star size={14} className="mr-1 inline text-brand" />
            <span className="text-gradient-brand font-medium">Play without limits.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
