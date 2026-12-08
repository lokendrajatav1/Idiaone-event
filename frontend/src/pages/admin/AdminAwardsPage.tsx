import { Edit3, Plus, Power, Search } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi } from '../../api/client';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  AlertBanner,
  EmptyState,
  Modal,
  Pagination,
  Spinner,
} from '../../components/UI';
import { AwardCategory, PaginationMeta } from '../../types';

const INITIAL_FORM = {
  title: '',
  track: 'Technology',
  description: '',
  eligibilityCriteria: '',
  isActive: true,
};

export function AdminAwardsPage() {
  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'true' | 'false' | ''>('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState<AwardCategory | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 250);
  const requestSeqRef = useRef(0);

  const loadAwards = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listAwards({
        page,
        limit: 10,
        search: debouncedSearch.trim() || undefined,
        isActive: statusFilter || undefined,
      });
      if (reqId !== requestSeqRef.current) return;
      setAwards(res.data.awards);
      setMeta(res.meta || null);
      if (res.meta && page > res.meta.totalPages) {
        setPage(res.meta.totalPages);
      }
    } catch (err) {
      if (reqId !== requestSeqRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to fetch award categories');
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, statusFilter]);

  useEffect(() => {
    if (search !== debouncedSearch) return;
    void loadAwards();
  }, [search, debouncedSearch, loadAwards]);

  const openCreateModal = () => {
    setEditingAward(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (award: AwardCategory) => {
    setEditingAward(award);
    setForm({
      title: award.title,
      track: award.track,
      description: award.description,
      eligibilityCriteria: award.eligibilityCriteria,
      isActive: award.isActive,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }
    if (form.eligibilityCriteria.trim().length < 10) {
      setFormError('Eligibility criteria must be at least 10 characters.');
      return;
    }

    setSaving(true);
    try {
      if (editingAward) {
        await adminApi.updateAward(editingAward._id, {
          title: form.title.trim(),
          track: form.track.trim(),
          description: form.description.trim(),
          eligibilityCriteria: form.eligibilityCriteria.trim(),
          isActive: form.isActive,
        });
        setSuccessMsg(`Updated "${form.title.trim()}" successfully.`);
      } else {
        await adminApi.createAward({
          title: form.title.trim(),
          track: form.track.trim(),
          description: form.description.trim(),
          eligibilityCriteria: form.eligibilityCriteria.trim(),
          isActive: form.isActive,
        });
        setSuccessMsg(`Created "${form.title.trim()}" successfully.`);
      }
      setModalOpen(false);
      await loadAwards();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save award category');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (award: AwardCategory) => {
    setError('');
    try {
      await adminApi.updateAward(award._id, { isActive: !award.isActive });
      setSuccessMsg(
        `"${award.title}" ${award.isActive ? 'deactivated' : 'activated'}.`
      );
      await loadAwards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle award status');
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <article>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
            Category Configuration
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Award Management
          </h1>
          <p className="text-sm text-zinc-600">
            Create categories, update eligibility criteria, and activate or deactivate listings.
          </p>
        </article>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4E122C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </header>

      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="relative flex-1 block">
          <span className="sr-only">Search awards</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search awards by title, track, or eligibility..."
            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3.5 text-sm ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#4E122C]/25"
          />
        </label>
        <select
          aria-label="Filter active status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'true' | 'false' | '');
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200"
        >
          <option value="">All Categories</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </form>

      <AlertBanner variant="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <AlertBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <Spinner label="Loading award categories..." />
      ) : awards.length === 0 ? (
        <EmptyState
          title="No award categories found"
          description="Create a new category or clear your search filter."
        />
      ) : (
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80">
          <section className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-5">Award Title</th>
                  <th className="py-3 px-5">Track</th>
                  <th className="py-3 px-5">Eligibility Criteria</th>
                  <th className="py-3 px-5 text-center">Entries</th>
                  <th className="py-3 px-5">State</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {awards.map((award) => (
                  <tr key={award._id}>
                    <td className="py-3.5 px-5">
                      <span className="block font-semibold text-zinc-900">{award.title}</span>
                      <small className="text-xs text-zinc-500 line-clamp-1">
                        {award.description}
                      </small>
                    </td>
                    <td className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wide text-[#4E122C]">
                      {award.track}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-zinc-600 max-w-xs">
                      {award.eligibilityCriteria}
                    </td>
                    <td className="py-3.5 px-5 text-center font-semibold tabular-nums">
                      {award.nominationCount ?? 0}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          award.isActive
                            ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500/20'
                            : 'bg-zinc-100 text-zinc-600 ring-1 ring-zinc-400/20'
                        }`}
                      >
                        {award.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(award)}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-200/80 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(award)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          award.isActive
                            ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100'
                            : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {award.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <Pagination meta={meta} onPageChange={setPage} className="px-5 py-3.5 border-t border-zinc-100" />
        </section>
      )}

      <Modal
        open={modalOpen}
        title={editingAward ? 'Edit Award Category' : 'Create Award Category'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner message={formError} onClose={() => setFormError('')} />

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-zinc-700">
              Award Title *
              <input
                id="award-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
              />
            </label>

            <label className="block text-sm font-medium text-zinc-700">
              Category Track *
              <input
                id="award-track"
                type="text"
                required
                value={form.track}
                onChange={(e) => setForm({ ...form, track: e.target.value })}
                placeholder="Technology, Youth, Social Impact..."
                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
              />
            </label>
          </fieldset>

          <label className="block text-sm font-medium text-zinc-700">
            Description *
            <textarea
              id="award-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-zinc-700">
            Eligibility Criteria *
            <textarea
              id="award-elig"
              rows={3}
              required
              value={form.eligibilityCriteria}
              onChange={(e) =>
                setForm({ ...form, eligibilityCriteria: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-zinc-300 accent-[#4E122C]"
            />
            Category is active and open for nominations
          </label>

          <footer className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#4E122C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#3A0C20] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : editingAward ? 'Save Changes' : 'Create Category'}
            </button>
          </footer>
        </form>
      </Modal>
    </section>
  );
}
