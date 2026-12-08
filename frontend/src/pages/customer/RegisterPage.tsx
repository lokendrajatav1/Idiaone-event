import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertBanner, PasswordInput } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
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
              Applicant Registration
            </p>
            <h2 className="text-2xl font-bold leading-tight">
              Join OCAI Awards 2026
            </h2>
            <p className="text-sm leading-relaxed text-rose-100/90">
              Register once to nominate yourself or others across up to two distinct
              award categories and receive unique tracking IDs.
            </p>
            <ol className="pt-3 space-y-2.5 text-xs text-rose-100/90">
              <li className="flex gap-2.5">
                <span className="font-mono font-bold text-[#E6A83A]">01</span>
                <span>Up to 2 distinct award categories per account</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono font-bold text-[#E6A83A]">02</span>
                <span>Guardian details supported for ages 8–17</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono font-bold text-[#E6A83A]">03</span>
                <span>Live status updates &amp; jury remarks</span>
              </li>
            </ol>
          </section>
          <p className="text-xs text-rose-200/80">
            Track status updates, jury remarks, and assigned nomination IDs in one place.
          </p>
        </aside>

        <section className="md:col-span-7 p-8 sm:p-10 space-y-6">
          <header className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Create Account
            </h1>
            <p className="text-sm text-zinc-500">
              Fill in your contact details to get started.
            </p>
          </header>

          <AlertBanner message={error} onClose={() => setError('')} />

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <label className="block text-sm font-medium text-zinc-700">
              Full Name
              <input
                id="reg-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Priya Nair"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Email Address
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="priya@example.com"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Mobile Number
              <input
                id="reg-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                required
                value={form.mobile}
                onChange={(e) =>
                  setForm({
                    ...form,
                    mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                  })
                }
                placeholder="9820100002"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </label>

            <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PasswordInput
                id="reg-pass"
                label="Password"
                required
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 6 chars"
              />

              <PasswordInput
                id="reg-confirm"
                label="Confirm Password"
                required
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
              />
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#4E122C] py-2.5 text-sm font-semibold text-white hover:bg-[#3A0C20] disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#4E122C] hover:underline">
              Sign in
            </Link>
          </p>
        </section>
      </article>
    </section>
  );
}
