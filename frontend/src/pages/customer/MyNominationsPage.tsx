import { ExternalLink, Eye, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { nominationsApi } from '../../api/client';
import {
  AlertBanner,
  EmptyState,
  Modal,
  Pagination,
  Spinner,
  StatusBadge,
} from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  AwardCategory,
  Nomination,
  NominationStatus,
  PaginationMeta,
} from '../../types';

export function MyNominationsPage() {
  const { setQuota } = useAuth();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<NominationStatus | ''>('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Nomination | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);

  useEffect(() => {
    if (search !== debouncedSearch) return;
    let active = true;

    async function loadMine() {
      setLoading(true);
      setError('');
      try {
        const res = await nominationsApi.listMine({
          page,
          limit: 8,
          search: debouncedSearch.trim() || undefined,
          status: status || undefined,
        });
        if (!active) return;
        setNominations(res.data.nominations);
        setQuota(res.data.quota);
        setMeta(res.meta || null);
        if (res.meta && page > res.meta.totalPages) {
          setPage(res.meta.totalPages);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load nominations');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadMine();
    return () => {
      active = false;
    };
  }, [page, search, debouncedSearch, status, setQuota]);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <article>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
            Applicant History
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            My Nominations
          </h1>
        </article>
        <Link
          to="/nominate"
          className="rounded-xl bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20]"
        >
          Submit Nomination
        </Link>
      </header>

      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="relative flex-1 block">
          <span className="sr-only">Search nominations</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Nomination ID, nominee name, email, or award..."
            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3.5 text-sm ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#4E122C]/25"
          />
        </label>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as NominationStatus | '');
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#4E122C]/25"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </form>

      <AlertBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <Spinner label="Loading your nominations..." />
      ) : nominations.length === 0 ? (
        <EmptyState
          title="No nominations found"
          description="You haven't submitted any matching nominations yet."
          action={
            <Link
              to="/nominate"
              className="inline-flex rounded-xl bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20]"
            >
              Nominate Now
            </Link>
          }
        />
      ) : (
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80">
          <section className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-5">Nomination ID</th>
                  <th className="py-3 px-5">Award Title</th>
                  <th className="py-3 px-5">Nominee</th>
                  <th className="py-3 px-5">Submitted</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {nominations.map((item) => {
                  const award = item.awardCategory as AwardCategory;
                  return (
                    <tr key={item._id}>
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#4E122C]">
                        {item.nominationId}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-zinc-900">
                        {award?.title || 'Award Category'}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="block font-medium text-zinc-800">{item.nomineeName}</span>
                        <small className="text-xs text-zinc-500">
                          {item.nominationType} · Age {item.ageGroup} · {item.email}
                        </small>
                      </td>
                      <td className="py-3.5 px-5 text-xs text-zinc-600 tabular-nums">
                        <time dateTime={item.createdAt}>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </time>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-200/80 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
          <Pagination meta={meta} onPageChange={setPage} className="px-5 py-3.5 border-t border-zinc-100" />
        </section>
      )}

      <Modal
        open={Boolean(selected)}
        title={`Nomination ${selected?.nominationId || ''}`}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <article className="space-y-5 text-sm">
            <header className="flex items-center justify-between rounded-xl bg-zinc-50 p-4">
              <p>
                <small className="block text-xs text-zinc-500">Award Category</small>
                <strong className="text-zinc-900">
                  {(selected.awardCategory as AwardCategory)?.title}
                </strong>
              </p>
              <StatusBadge status={selected.status} />
            </header>

            <section className="grid gap-3.5 sm:grid-cols-2">
              <dl>
                <dt className="text-xs text-zinc-500">Nominee Name</dt>
                <dd className="font-semibold text-zinc-900">{selected.nomineeName}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Type / Age Group</dt>
                <dd className="font-medium text-zinc-900">
                  {selected.nominationType} · {selected.ageGroup} years
                </dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Email</dt>
                <dd className="font-medium text-zinc-900">{selected.email}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Mobile</dt>
                <dd className="font-medium text-zinc-900 tabular-nums">{selected.mobile}</dd>
              </dl>
              <dl className="sm:col-span-2">
                <dt className="text-xs text-zinc-500">Social Profile</dt>
                <dd>
                  <a
                    href={selected.socialProfileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#4E122C] hover:underline"
                  >
                    {selected.socialProfileUrl}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </dl>
              <dl className="sm:col-span-2">
                <dt className="text-xs text-zinc-500 mb-1">Biography</dt>
                <dd className="rounded-xl bg-zinc-50 p-3.5 text-zinc-700 leading-relaxed">
                  {selected.biography}
                </dd>
              </dl>
            </section>

            {selected.guardian && (
              <aside className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200">
                <strong className="block text-xs uppercase tracking-wide text-amber-950 mb-1">
                  Parent / Legal Guardian
                </strong>
                <p className="text-zinc-800">
                  {selected.guardian.fullName} ({selected.guardian.relationship}) ·{' '}
                  {selected.guardian.mobile} · {selected.guardian.email}
                </p>
              </aside>
            )}

            {selected.adminRemarks && (
              <aside className="rounded-xl bg-zinc-50 p-4">
                <strong className="block text-xs uppercase tracking-wide text-zinc-600 mb-1">
                  Admin Remarks
                </strong>
                <p className="text-zinc-800">{selected.adminRemarks}</p>
              </aside>
            )}
          </article>
        )}
      </Modal>
    </section>
  );
}
