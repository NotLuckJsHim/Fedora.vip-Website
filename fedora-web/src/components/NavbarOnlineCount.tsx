import { DISCORD_URL } from '../lib/config';
import { formatOnlineCount } from '../lib/discordStats';
import { useActiveUsers } from '../hooks/useActiveUsers';
import { Icons } from './Icons';

export function NavbarOnlineCount() {
  const { count, loaded } = useActiveUsers();

  if (!loaded) {
    return (
      <span
        className="hidden h-5 w-[4.75rem] shrink-0 animate-pulse rounded-full border border-white/[0.06] bg-white/[0.04] md:inline-block"
        aria-hidden
      />
    );
  }

  if (count === null) {
    return null;
  }

  return (
    <a
      href={DISCORD_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="navbar-online-chip hidden items-center gap-1.5 md:inline-flex"
      title="Join our Discord"
    >
      <Icons.Users size={12} className="navbar-online-chip__icon text-zinc-600 transition-colors duration-200" />
      <span className="navbar-online-chip__count tabular-nums text-zinc-400 transition-colors duration-200">
        {formatOnlineCount(count)}
      </span>
      <span className="relative inline-block min-w-[2.75rem]">
        <span className="navbar-online-chip__label navbar-online-chip__label--default text-zinc-600">
          online
        </span>
        <span className="navbar-online-chip__label navbar-online-chip__label--hover">Discord</span>
      </span>
    </a>
  );
}
