import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/client';
import { AlertBanner, Spinner, StatusBadge } from '../../components/UI';
import { AdminDashboardData, AwardCategory, User } from '../../types';

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await adminApi.getDashboard();
        if (!active) return;
        setData(res.data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard stats');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Spinner label="Loading admin console..." />;
  if (error) return <AlertBanner message={error} />;
  if (!data) return null;

  const { summary, categoryBreakdown, recentNominations } = data;
  const maxCategoryTotal = Math.max(1, ...categoryBreakdown.map((c) => c.total));

  const metrics = [
    { label: 'Registered Users', value: summary.totalRegisteredUsers, dot: 'bg-zinc-600' },
    { label: 'Total Nominations', value: summary.totalNominations, dot: 'bg-[#4E122C]' },
    { label: 'Pending Review', value: summary.pendingNominations, dot: 'bg-amber-500' },
    { label: 'Accepted', value: summary.acceptedNominations, dot: 'bg-emerald-600' },
    { label: 'Rejected', value: summary.rejectedNominations, dot: 'bg-rose-600' },
  ];

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <article>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
            Operations &amp; Jury Oversight
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Admin Console
          </h1>
          <p className="text-sm text-zinc-500 tabular-nums">
            {summary.activeAwards} of {summary.totalAwards} award categories currently active
          </p>
        </article>
        <nav className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/nominations"
            className="rounded-xl bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20]"
          >
            Review Nominations
          </Link>
          <Link
            to="/admin/awards"
            className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-50"
          >
            Manage Awards
          </Link>
        </nav>
      </header>

      <section aria-label="Dashboard metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map((m) => (
          <article
            key={m.label}
            className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200/80"
          >
            <dl>
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <span className={`h-2 w-2 rounded-full ${m.dot}`} aria-hidden="true" />
                {m.label}
              </dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums text-zinc-900">
                {m.value}
              </dd>
            </dl>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80 space-y-4">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-900">Nominations by Category</h2>
            <Link to="/admin/awards" className="text-xs font-semibold text-[#4E122C] hover:underline">
              Manage categories
            </Link>
          </header>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-zinc-500">No nominations submitted yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-zinc-50 text-zinc-500 uppercase tracking-wider">
                  <th className="py-2 px-3 rounded-l-lg">Category</th>
                  <th className="py-2 px-2 text-right">Total</th>
                  <th className="py-2 px-2 text-right">Pending</th>
                  <th className="py-2 px-2 text-right">Accepted</th>
                  <th className="py-2 px-3 text-right rounded-r-lg">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {categoryBreakdown.map((row) => (
                  <tr key={row.awardCategoryId}>
                    <td className="py-3 px-3 space-y-1">
                      <span className="block font-semibold text-zinc-900">{row.title}</span>
                      <progress
                        value={row.total}
                        max={maxCategoryTotal}
                        className="ocai-progress"
                      />
                    </td>
                    <td className="py-3 px-2 text-right font-bold tabular-nums">{row.total}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-amber-700">{row.pending}</td>
                    <td className="py-3 px-2 text-right tabular-nums text-emerald-700">{row.accepted}</td>
                    <td className="py-3 px-3 text-right tabular-nums text-rose-700">{row.rejected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80 space-y-4">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-900">Recent Submissions</h2>
            <Link
              to="/admin/nominations"
              className="text-xs font-semibold text-[#4E122C] hover:underline"
            >
              View all
            </Link>
          </header>
          {recentNominations.length === 0 ? (
            <p className="text-sm text-zinc-500">No submissions recorded yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {recentNominations.map((item) => {
                const award = item.awardCategory as AwardCategory;
                const submitter = item.submittedBy as User;
                return (
                  <li
                    key={item._id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <p>
                      <span className="block font-semibold text-zinc-900">
                        <span className="font-mono text-xs text-[#4E122C] mr-2">
                          {item.nominationId}
                        </span>
                        {item.nomineeName}
                      </span>
                      <small className="text-xs text-zinc-500">
                        {award?.title} · submitted by {submitter?.fullName}
                      </small>
                    </p>
                    <StatusBadge status={item.status} />
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>
    </section>
  );
}
