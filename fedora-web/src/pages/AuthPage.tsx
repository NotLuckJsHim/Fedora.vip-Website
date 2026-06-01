import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { ConfigNotice } from '../components/auth/ConfigNotice';
import { PageShell } from '../components/ui/PageShell';
import { useAuth } from '../context/AuthContext';
import { easeOut } from '../lib/motion';

export default function AuthPage() {
  const location = useLocation();
  const isSignup = location.pathname === '/signup';
  const { configured, loading, user, signUp, signIn, signInWithDiscord } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [discordLoading, setDiscordLoading] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';
  const confirmedPending = Boolean(
    (location.state as { confirmedPending?: boolean } | null)?.confirmedPending,
  );

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [isSignup]);

  useEffect(() => {
    if (confirmedPending && !isSignup) {
      setSuccess('Email confirmed. Sign in with your password.');
    }
  }, [confirmedPending, isSignup]);

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    if (isSignup) {
      const { error: err, needsEmailConfirmation, hasSession } = await signUp(
        email,
        password,
        displayName,
      );
      setSubmitting(false);
      if (err) {
        setError(err);
        return;
      }
      if (needsEmailConfirmation) {
        setSuccess(
          'Check your email and click the confirmation link. Then return here to sign in.',
        );
        return;
      }
      if (hasSession) {
        return;
      }
      setSuccess('Account created. You can sign in now.');
      return;
    }

    const { error: err } = await signIn(email, password);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
  };

  const handleDiscord = async () => {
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
                <div className="text-center">
                  <span className="auth-card__badge">
                    <Icons.Mail size={14} />
                    {isSignup ? 'Create account' : 'Welcome back'}
                  </span>
                  <h1 className="mt-4 font-display text-2xl font-bold text-zinc-50">
                    {isSignup ? 'Sign up' : 'Sign in'}
                  </h1>
                  <p className="mt-2 text-sm text-zinc-500">
                    {isSignup
                      ? 'Create an account with email and password. We will ask you to confirm your email.'
                      : 'Sign in with the email and password you used when you signed up.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDiscord()}
                  disabled={discordLoading || submitting}
                  className="btn-primary mt-8 w-full gap-2"
                >
                  <Icons.Message size={18} />
                  {discordLoading ? 'Redirecting…' : 'Continue with Discord'}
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
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                        autoComplete={isSignup ? 'new-password' : 'current-password'}
                        minLength={8}
                        maxLength={128}
                      />
                    </div>
                  </label>

                  {error && <p className="auth-message auth-message--error">{error}</p>}
                  {success && <p className="auth-message auth-message--success">{success}</p>}

                  <button
                    type="submit"
                    className="btn-secondary w-full gap-2"
                    disabled={submitting || discordLoading}
                  >
                    {submitting
                      ? isSignup
                        ? 'Creating account…'
                        : 'Signing in…'
                      : isSignup
                        ? 'Create account'
                        : 'Sign in'}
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
