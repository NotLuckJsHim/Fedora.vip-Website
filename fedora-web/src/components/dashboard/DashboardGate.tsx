import { Navigate, Outlet } from 'react-router-dom';
import { ConfigNotice } from '../auth/ConfigNotice';
import { PageShell } from '../ui/PageShell';
import { useAuth } from '../../context/AuthContext';

export function DashboardGate() {
  const { configured, loading, user } = useAuth();

  if (loading) {
    return (
      <PageShell>
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
        </div>
      </PageShell>
    );
  }

  // A guest session is enough to view the dashboard, even without Supabase.
  if (!user) {
    if (!configured) {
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
    return <Navigate to="/login" replace />;
  }

  return (
    <PageShell>
      <section className="dash-page pt-24 pb-20 sm:pt-28 sm:pb-24">
        <div className="container-main">
          <Outlet />
        </div>
      </section>
    </PageShell>
  );
}
