import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertBanner, PasswordInput } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fromLocation = (
    location.state as { from?: { pathname?: string; search?: string } } | null
  )?.from;
  const fromTarget = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search || ''}`
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      if (fromTarget && loggedInUser.role === 'customer') {
        navigate(fromTarget, { replace: true });
      } else {
        navigate(loggedInUser.role === 'admin' ? '/admin' : '/dashboard', {
          replace: true,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl py-6">
      <article className="grid overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80 md:grid-cols-12">
        <aside className="hidden md:flex md:col-span-5 flex-col justify-between bg-[#4E122C] p-8 text-white">
          <section className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6A83A]">
              IdiaOne Events
            </p>
            <h2 className="text-2xl font-bold leading-tight">
              OCAI Awards 2026 Portal
            </h2>
            <p className="text-sm leading-relaxed text-rose-100/90">
              Submit nominations for yourself or inspiring achievers, manage guardian
              authorizations, and monitor jury review decisions.
            </p>
          </section>
          <p className="text-xs text-rose-200/80">
            Official 2026 awards nomination &amp; evaluation portal.
          </p>
        </aside>

        <section className="md:col-span-7 p-8 sm:p-10 space-y-6">
          <header className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Sign in</h1>
            <p className="text-sm text-zinc-500">
              Enter your registered email and password to continue.
            </p>
          </header>

          <AlertBanner message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <label className="block text-sm font-medium text-zinc-700">
              Email Address
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </label>

            <PasswordInput
              id="login-password"
              label="Password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#4E122C] py-2.5 text-sm font-semibold text-white hover:bg-[#3A0C20] disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-600">
            New applicant?{' '}
            <Link to="/register" className="font-semibold text-[#4E122C] hover:underline">
              Create an account
            </Link>
          </p>
        </section>
      </article>
    </section>
  );
}
