import { ExternalLink, Eye, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi } from '../../api/client';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  AlertBanner,
  EmptyState,
  Modal,
  Pagination,
  Spinner,
  StatusBadge,
} from '../../components/UI';
import {
  AgeGroup,
  AwardCategory,
  Nomination,
  NominationStatus,
  PaginationMeta,
  User,
} from '../../types';

const QUICK_REMARKS = [
  'Shortlisted for OCAI 2026 Jury Evaluation.',
  'Verified impact metrics and eligibility criteria.',
  'Please provide a publicly accessible social or portfolio link.',
  'Nominee achievements do not align with selected category criteria.',
];

export function AdminNominationsPage() {
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<NominationStatus | ''>('');
  const [awardFilter, setAwardFilter] = useState('');
  const [ageFilter, setAgeFilter] = useState<AgeGroup | ''>('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [selected, setSelected] = useState<Nomination | null>(null);
  const [remarks, setRemarks] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 250);
  const requestSeqRef = useRef(0);

  const loadNominations = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listNominations({
        page,
        limit: 10,
        search: debouncedSearch.trim() || undefined,
        status: statusFilter || undefined,
        awardCategory: awardFilter || undefined,
        ageGroup: ageFilter || undefined,
      });
      if (reqId !== requestSeqRef.current) return;
      setNominations(res.data.nominations);
      setMeta(res.meta || null);
      if (res.meta && page > res.meta.totalPages) {
        setPage(res.meta.totalPages);
      }
    } catch (err) {
      if (reqId !== requestSeqRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to fetch nominations');
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter, awardFilter, ageFilter]);

  useEffect(() => {
    if (search !== debouncedSearch) return;
    void loadNominations();
  }, [search, debouncedSearch, loadNominations]);

  useEffect(() => {
    void adminApi
      .listAwards({ page: 1, limit: 100 })
      .then((res) => setAwards(res.data.awards))
      .catch(() => {});
  }, []);

  const openModal = (nomination: Nomination) => {
    setSelected(nomination);
    setRemarks(nomination.adminRemarks || '');
    setReviewError('');
  };

  const handleDecision = async (decision: 'Accepted' | 'Rejected') => {
    if (!selected) return;
    setReviewError('');

    if (decision === 'Rejected' && remarks.trim().length < 3) {
      setReviewError('Admin remarks are required when rejecting a nomination.');
      return;
    }

    setSavingReview(true);
    try {
      await adminApi.updateNominationStatus(selected._id, {
        status: decision,
        adminRemarks: remarks.trim(),
      });
      setSuccessMsg(`Nomination ${selected.nominationId} marked as ${decision}.`);
      setSelected(null);
      await loadNominations();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSavingReview(false);
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
          Jury &amp; Screening Queue
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Nomination Management
        </h1>
        <p className="text-sm text-zinc-600">
          Filter records, inspect nominee &amp; guardian profiles, and record accept/reject decisions.
        </p>
      </header>

      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <label className="relative lg:col-span-2 block">
          <span className="sr-only">Search nominations</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, nominee, email, or submitter..."
            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3.5 text-sm ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#4E122C]/25"
          />
        </label>

        <select
          aria-label="Filter status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as NominationStatus | '');
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          aria-label="Filter category"
          value={awardFilter}
          onChange={(e) => {
            setAwardFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200"
        >
          <option value="">All Categories</option>
          {awards.map((a) => (
            <option key={a._id} value={a._id}>
              {a.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter age group"
          value={ageFilter}
          onChange={(e) => {
            setAgeFilter(e.target.value as AgeGroup | '');
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200"
        >
          <option value="">All Age Groups</option>
          {(['8-17', '18-25', '26-35', '36-50', '50+'] as AgeGroup[]).map((g) => (
            <option key={g} value={g}>
              {g} years
            </option>
          ))}
        </select>
      </form>

      <AlertBanner variant="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <AlertBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <Spinner label="Loading nominations..." />
      ) : nominations.length === 0 ? (
        <EmptyState
          title="No matching nominations"
          description="Try clearing search keywords or resetting filters."
        />
      ) : (
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80">
          <section className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-5">ID</th>
                  <th className="py-3 px-5">Nominee</th>
                  <th className="py-3 px-5">Award Category</th>
                  <th className="py-3 px-5">Submitted By</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {nominations.map((item) => {
                  const award = item.awardCategory as AwardCategory;
                  const submitter = item.submittedBy as User;
                  return (
                    <tr key={item._id}>
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-[#4E122C]">
                        {item.nominationId}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="block font-semibold text-zinc-900">{item.nomineeName}</span>
                        <small className="text-xs text-zinc-500">
                          {item.nominationType} · Age {item.ageGroup} · {item.email}
                        </small>
                      </td>
                      <td className="py-3.5 px-5 font-medium text-zinc-800">
                        {award?.title}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-zinc-600">
                        <span className="block font-medium text-zinc-800">{submitter?.fullName}</span>
                        <span>{submitter?.email}</span>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-200/80 cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect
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
        title={`Review Nomination ${selected?.nominationId || ''}`}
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
                <dt className="text-xs text-zinc-500">Nominee Email</dt>
                <dd className="font-medium text-zinc-900">{selected.email}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Nominee Mobile</dt>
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
                <dt className="text-xs text-zinc-500 mb-1">Biography / Introduction</dt>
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
                  {selected.guardian.fullName} ({selected.guardian.relationship})
                </p>
                <p className="text-xs text-zinc-600">
                  {selected.guardian.mobile} · {selected.guardian.email}
                </p>
              </aside>
            )}

            <section className="space-y-2">
              <label
                htmlFor="admin-remarks"
                className="block text-xs font-semibold uppercase tracking-wide text-zinc-600"
              >
                Admin Remarks (required on rejection)
              </label>
              <menu className="flex flex-wrap gap-1.5">
                {QUICK_REMARKS.map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setRemarks(template)}
                    className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-200/80 cursor-pointer"
                  >
                    {template}
                  </button>
                ))}
              </menu>
              <textarea
                id="admin-remarks"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter review notes or feedback..."
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2 text-sm text-zinc-900 focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </section>

            <AlertBanner message={reviewError} onClose={() => setReviewError('')} />

            <footer className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={savingReview}
                onClick={() => void handleDecision('Rejected')}
                className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-[#4E122C] ring-1 ring-rose-200 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
              >
                Reject Nomination
              </button>
              <button
                type="button"
                disabled={savingReview}
                onClick={() => void handleDecision('Accepted')}
                className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                Accept Nomination
              </button>
            </footer>
          </article>
        )}
      </Modal>
    </section>
  );
}
