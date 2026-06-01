import { useAuth } from '../../context/AuthContext';
import { isDashboardTestMode } from '../../lib/authTestMode';

export function TestModeBanner() {
  const { isTestMode } = useAuth();

  if (!isDashboardTestMode() || !isTestMode) return null;

  return (
    <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-center text-xs font-medium text-amber-200/90">
      Dashboard test mode — sample user and orders only. Sign out to leave test mode.
    </div>
  );
}
