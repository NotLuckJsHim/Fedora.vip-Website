import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageShell } from '../components/ui/PageShell';
import { supabase } from '../lib/supabase';

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setError('Auth is not configured.');
      return;
    }

    let cancelled = false;

    void (async () => {
      const hash = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : '';
      const hashParams = new URLSearchParams(hash);
      const queryParams = new URLSearchParams(window.location.search);

      const code = queryParams.get('code');
      const tokenHash = queryParams.get('token_hash') ?? hashParams.get('token_hash');
      const type = queryParams.get('type') ?? hashParams.get('type') ?? 'signup';

      try {
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
        } else if (tokenHash) {
          const { error: otpError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: type as 'signup' | 'email' | 'magiclink',
          });
          if (otpError) throw otpError;
        } else {
          const { data, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;
          if (!data.session) {
            throw new Error('Confirmation link is invalid or expired.');
          }
        }

        if (cancelled) return;
        window.history.replaceState({}, '', '/auth/callback');

        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          navigate('/dashboard', { replace: true });
          return;
        }
        navigate('/login', { replace: true, state: { confirmedPending: true } });
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Sign-in failed.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <PageShell>
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        {error ? (
          <>
            <p className="auth-message auth-message--error max-w-md">{error}</p>
            <Link to="/login" className="btn-primary mt-6">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            <p className="mt-4 text-sm text-zinc-500">Confirming your email…</p>
          </>
        )}
      </div>
    </PageShell>
  );
}
