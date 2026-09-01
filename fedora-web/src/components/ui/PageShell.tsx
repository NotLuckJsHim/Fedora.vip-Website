import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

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
    <motion.header
      className={`mb-14 max-w-2xl ${alignClass} ${className}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {eyebrow && (
        <motion.p
          className={`section-label mb-3 ${align === 'center' ? 'justify-center' : ''}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          {eyebrowIcon}
          {eyebrow}
        </motion.p>
      )}
      <motion.h1
        className="font-display text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      >
        {title}
      </motion.h1>
      {description && (
        <motion.p
          className="mt-4 text-[15px] leading-relaxed text-zinc-500"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {description}
        </motion.p>
      )}
    </motion.header>
  );
}
