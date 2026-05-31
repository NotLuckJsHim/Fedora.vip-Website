import type { ReactNode } from 'react';

interface PageShellProps {
  children: ReactNode;
  className?: string;
}

export function SiteBackground() {
  return (
    <div className="site-bg" aria-hidden>
      <div className="site-bg__depth" />
      <div className="site-bg__mesh" />
      <div className="site-bg__mist" />
      <div className="site-bg__grid" />
      <div className="site-bg__dots" />
      <div className="site-bg__grain" />
      <div className="site-bg__fade" />
    </div>
  );
}

export function PageShell({ children, className = '' }: PageShellProps) {
  return (
    <div className={`page-wrap ${className}`}>
      <div className="page-content">{children}</div>
    </div>
  );
}

interface PageHeaderProps {
  eyebrow?: string;
  eyebrowIcon?: ReactNode;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function PageHeader({
  eyebrow,
  eyebrowIcon,
  title,
  description,
  align = 'left',
  className = '',
}: PageHeaderProps) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : '';

  return (
    <header className={`mb-14 max-w-2xl ${alignClass} ${className}`}>
      {eyebrow && (
        <p className={`section-label mb-3 ${align === 'center' ? 'justify-center' : ''}`}>
          {eyebrowIcon}
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-4 text-[15px] leading-relaxed text-zinc-500">{description}</p>
      )}
    </header>
  );
}
