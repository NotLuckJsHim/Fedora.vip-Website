import type { ReactNode } from 'react';

interface DashboardPageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function DashboardPageHeader({ eyebrow, title, description, action }: DashboardPageHeaderProps) {
  return (
    <header className="dash-header">
      <div className="dash-header__copy">
        <p className="dash-header__eyebrow">{eyebrow}</p>
        <h1 className="dash-header__title">{title}</h1>
        {description && <p className="dash-header__desc">{description}</p>}
      </div>
      {action && <div className="dash-header__action">{action}</div>}
    </header>
  );
}
