import { ArrowRight, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { nominationsApi } from '../../api/client';
import { AlertBanner, Spinner, StatusBadge } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { AwardCategory, Nomination } from '../../types';

export function DashboardPage() {
  const { user, quota, setQuota } = useAuth();
  const [recent, setRecent] = useState<Nomination[]>([]);
  const [totalSubmissions, setTotalSubmissions] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await nominationsApi.listMine({ page: 1, limit: 5 });
        if (!active) return;
        setRecent(res.data.nominations);
        setTotalSubmissions(res.meta?.total ?? res.data.nominations.length);
        setQuota(res.data.quota);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [setQuota]);

  const used = quota?.usedCategories ?? 0;
  const max = quota?.maxCategories ?? 2;

  return (
    <section className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <article>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
            Applicant Workspace
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Welcome back, {user?.fullName}
          </h1>
        </article>
        <nav className="flex flex-wrap gap-2.5">
          <Link
            to="/"
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-50"
          >
            Browse Awards
          </Link>
          {used < max && (
            <Link
              to="/nominate"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20]"
            >
              <Plus className="h-4 w-4" />
              New Nomination
            </Link>
          )}
        </nav>
      </header>

      <AlertBanner message={error} onClose={() => setError('')} />

      <section aria-label="Account summary" className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80 space-y-3">
          <dl>
            <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Category Allowance
            </dt>
            <dd className="mt-1.5 text-3xl font-bold tabular-nums text-zinc-900">
              {used} <span className="text-sm font-medium text-zinc-500">/ {max} used</span>
            </dd>
          </dl>
          <progress value={used} max={max} className="ocai-progress" />
          <p className="text-xs text-zinc-500">
            {max - used > 0
              ? `${max - used} distinct ${max - used === 1 ? 'category' : 'categories'} remaining.`
              : 'Maximum of two distinct award categories reached.'}
          </p>
        </article>

        <article className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80 flex flex-col justify-between">
          <dl>
            <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Submitted Nominations
            </dt>
            <dd className="mt-1.5 text-3xl font-bold tabular-nums text-zinc-900">
              {totalSubmissions}
            </dd>
          </dl>
          <Link
            to="/my-nominations"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#4E122C] hover:underline"
          >
            View all submissions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </article>

        <article className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80">
          <dl className="space-y-1.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Registered Contact
            </dt>
            <dd className="pt-1 text-sm font-semibold text-zinc-900">{user?.email}</dd>
            <dd className="text-xs text-zinc-500 tabular-nums">{user?.mobile}</dd>
          </dl>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80">
        <header className="flex items-center justify-between px-6 py-4">
          <h2 className="text-base font-bold text-zinc-900">Recent Nominations</h2>
          <Link
            to="/my-nominations"
            className="text-xs font-semibold text-[#4E122C] hover:underline"
          >
            View all
          </Link>
        </header>

        {loading ? (
          <Spinner label="Loading nominations..." />
        ) : recent.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-zinc-500">
            No nominations submitted yet.{' '}
            <Link to="/nominate" className="font-semibold text-[#4E122C] hover:underline">
              Submit your first nomination
            </Link>
            .
          </p>
        ) : (
          <section className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-6">ID</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Nominee</th>
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {recent.map((item) => {
                  const award = item.awardCategory as AwardCategory;
                  return (
                    <tr key={item._id}>
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold text-[#4E122C]">
                        {item.nominationId}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-zinc-900">
                        {award?.title || 'Award Category'}
                      </td>
                      <td className="py-3.5 px-6 text-zinc-600">
                        {item.nomineeName} ({item.nominationType})
                      </td>
                      <td className="py-3.5 px-6 text-xs text-zinc-500 tabular-nums">
                        <time dateTime={item.createdAt}>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </time>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}
      </section>
    </section>
  );
}
