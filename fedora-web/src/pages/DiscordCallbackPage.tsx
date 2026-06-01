import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageShell } from '../components/ui/PageShell';
import { completeDiscordCallback } from '../lib/discordAuth';

export default function DiscordCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void completeDiscordCallback(params)
      .then(({ redirectTo }) => {
        window.dispatchEvent(new Event('fedora-auth-changed'));
        navigate(redirectTo, { replace: true });
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : 'Discord login failed.');
      });
  }, [params, navigate]);

  return (
    <PageShell>
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        {error ? (
          <>
            <p className="auth-message auth-message--error max-w-md">{error}</p>
            <a href="/signup" className="btn-primary mt-6">
              Back to sign up
            </a>
          </>
        ) : (
          <>
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            <p className="mt-4 text-sm text-zinc-500">Finishing Discord sign-in…</p>
          </>
        )}
      </div>
    </PageShell>
  );
}
