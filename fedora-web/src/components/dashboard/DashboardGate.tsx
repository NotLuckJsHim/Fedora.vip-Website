import { Navigate, Outlet } from 'react-router-dom';
import { ConfigNotice } from '../auth/ConfigNotice';
import { PageShell } from '../ui/PageShell';
import { TestModeBanner } from './TestModeBanner';
import { useAuth } from '../../context/AuthContext';
import { isDashboardTestMode } from '../../lib/authTestMode';

export function DashboardGate() {
  const { configured, loading, user } = useAuth();

  if (!configured && !isDashboardTestMode()) {
    return (
      <PageShell>
        <section className="pt-28 pb-24 sm:pt-36">
          <div className="container-main">
            <ConfigNotice />
          </div>
        </section>
      </PageShell>
    );
  }

  if (loading) {
    return (
      <PageShell>
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      </PageShell>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <PageShell>
      <section className="dash-page pt-24 pb-20 sm:pt-28 sm:pb-24">
        <div className="container-main">
          <TestModeBanner />
          <Outlet />
        </div>
      </section>
    </PageShell>
  );
}
