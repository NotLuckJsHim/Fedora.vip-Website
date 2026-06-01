import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { ConfigNotice } from '../components/auth/ConfigNotice';
import { PageShell } from '../components/ui/PageShell';
import { useAuth } from '../context/AuthContext';
import { easeOut } from '../lib/motion';

type AuthMode = 'login' | 'signup';

export default function AuthPage({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { configured, loading, user, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    if (mode === 'signup') {
      const { error: err } = await signUp(email, password, displayName.trim() || undefined);
      setSubmitting(false);
      if (err) {
        setError(err);
        return;
      }
      setSuccess('Check your email to confirm your account, then sign in.');
      setMode('login');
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
                    <Icons.User size={14} />
                    {mode === 'login' ? 'Welcome back' : 'Create account'}
                  </span>
                  <h1 className="mt-4 font-display text-2xl font-bold text-zinc-50">
                    {mode === 'login' ? 'Sign in' : 'Sign up'}
                  </h1>
                  <p className="mt-2 text-sm text-zinc-500">
                    {mode === 'login'
                      ? 'Access orders, licenses, and your profile.'
                      : 'Use the same email you checkout with to see orders.'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  {mode === 'signup' && (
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
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      />
                    </div>
                  </label>

                  {error && <p className="auth-message auth-message--error">{error}</p>}
                  {success && <p className="auth-message auth-message--success">{success}</p>}

                  <button type="submit" className="btn-primary w-full gap-2" disabled={submitting}>
                    {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-zinc-500">
                  {mode === 'login' ? (
                    <>
                      No account?{' '}
                      <Link to="/signup" className="font-semibold text-brand hover:underline">
                        Sign up
                      </Link>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <Link to="/login" className="font-semibold text-brand hover:underline">
                        Sign in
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
