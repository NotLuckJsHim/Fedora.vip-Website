import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { ConfigNotice } from '../components/auth/ConfigNotice';
import { PageShell } from '../components/ui/PageShell';
import { useAuth } from '../context/AuthContext';
import { isDashboardTestMode } from '../lib/authTestMode';
import { easeOut } from '../lib/motion';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignup = location.pathname === '/signup';
  const { configured, loading, user, signIn, signUp, signInWithDiscord, signInAsTestUser } =
    useAuth();
  const testMode = isDashboardTestMode();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [discordLoading, setDiscordLoading] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [isSignup]);

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const goTestDashboard = () => {
    signInAsTestUser();
    navigate(redirectTo, { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (testMode) {
      goTestDashboard();
      return;
    }

    setSubmitting(true);

    if (isSignup) {
      const result = await signUp(email, password, displayName.trim() || undefined);
      setSubmitting(false);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.hasSession) {
        navigate(redirectTo, { replace: true });
        return;
      }
      setSuccess('Check your email to confirm your account, then sign in.');
      navigate('/login', { replace: true, state: { confirmedPending: true } });
      return;
    }

    const { error: err } = await signIn(email, password);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const handleDiscord = async () => {
    if (testMode) {
      goTestDashboard();
      return;
    }
    setError(null);
    setDiscordLoading(true);
    const err = await signInWithDiscord(redirectTo);
    if (err) {
      setError(err);
      setDiscordLoading(false);
    }
  };

  return (
    <PageShell>
      <section className="auth-page pt-28 pb-24 sm:pt-36 sm:pb-32">
        <div className="container-main">
          {!configured ? (
            <ConfigNotice />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOut }}
              className="auth-card mx-auto max-w-md"
            >
              <div className="auth-card__glow" aria-hidden />
              <div className="auth-card__inner">
                {testMode && (
                  <p className="auth-message auth-message--success mb-4 text-center">
                    Test mode — Sign in skips auth and opens the dashboard with sample data.
                  </p>
                )}

                <div className="text-center">
                  <span className="auth-card__badge">
                    <Icons.User size={14} />
                    {isSignup ? 'Create account' : 'Welcome back'}
                  </span>
                  <h1 className="mt-4 font-display text-2xl font-bold text-zinc-50">
                    {isSignup ? 'Sign up' : 'Sign in'}
                  </h1>
                  <p className="mt-2 text-sm text-zinc-500">
                    {isSignup
                      ? 'Discord is the fastest way to create your Fedora.vip account.'
                      : 'Access orders, licenses, and your profile.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDiscord()}
                  disabled={discordLoading || submitting}
                  className="btn-primary mt-8 w-full gap-2"
                >
                  <Icons.Message size={18} />
                  {discordLoading
                    ? 'Redirecting…'
                    : testMode
                      ? 'Enter dashboard (test)'
                      : 'Continue with Discord'}
                </button>

                <div className="auth-divider my-6">or use email</div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {isSignup && (
                    <label className="auth-field">
                      <span className="auth-field__label">Display name</span>
                      <div className="auth-field__input-wrap">
                        <Icons.User size={16} className="auth-field__icon" />
                        <input
                          className="input auth-field__input"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="FedoraUser"
                          autoComplete="name"
                          maxLength={40}
                        />
                      </div>
                    </label>
                  )}

                  <label className="auth-field">
                    <span className="auth-field__label">Email</span>
                    <div className="auth-field__input-wrap">
                      <Icons.Mail size={16} className="auth-field__icon" />
                      <input
                        className="input auth-field__input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        autoComplete="email"
                        maxLength={254}
                      />
                    </div>
                  </label>

                  <label className="auth-field">
                    <span className="auth-field__label">Password</span>
                    <div className="auth-field__input-wrap">
                      <Icons.Lock size={16} className="auth-field__icon" />
                      <input
                        className="input auth-field__input"
                        type="password"
                        required
                        minLength={8}
                        maxLength={128}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete={isSignup ? 'new-password' : 'current-password'}
                      />
                    </div>
                    {isSignup && (
                      <p className="mt-1 text-xs text-zinc-600">At least 8 characters with letters and numbers.</p>
                    )}
                  </label>

                  {error && <p className="auth-message auth-message--error">{error}</p>}
                  {success && <p className="auth-message auth-message--success">{success}</p>}

                  <button
                    type="submit"
                    className="btn-secondary w-full gap-2"
                    disabled={submitting || discordLoading}
                  >
                    {submitting
                      ? 'Please wait…'
                      : testMode
                        ? isSignup
                          ? 'Enter dashboard (test)'
                          : 'Sign in (test)'
                        : isSignup
                          ? 'Create account with email'
                          : 'Sign in with email'}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-500">
                  {isSignup ? (
                    <>
                      Already have an account?{' '}
                      <Link to="/login" className="font-semibold text-brand hover:underline">
                        Sign in
                      </Link>
                    </>
                  ) : (
                    <>
                      No account?{' '}
                      <Link to="/signup" className="font-semibold text-brand hover:underline">
                        Sign up
                      </Link>
                    </>
                  )}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
