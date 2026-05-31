import { Link } from 'react-router-dom';

interface FedoraLogoProps {
  showWordmark?: boolean;
  className?: string;
}

export function FedoraLogo({ showWordmark = false, className = '' }: FedoraLogoProps) {
  return (
    <Link to="/" className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      <img
        src="/fedora-logo-nobg.png"
        alt="Fedora.vip"
        className="h-9 w-auto sm:h-10"
      />
      {showWordmark && (
        <span className="hidden font-display text-sm font-bold tracking-tight text-zinc-100 sm:inline">
          Fedora<span className="text-brand">.vip</span>
        </span>
      )}
    </Link>
  );
}
