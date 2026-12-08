import { Eye, Search } from 'lucide-react';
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
  AdminUserSummary,
  AwardCategory,
  Nomination,
  NominationQuota,
  PaginationMeta,
  User,
} from '../../types';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('customer');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<{
    user: User;
    quota: NominationQuota;
    nominations: Nomination[];
  } | null>(null);

  const debouncedSearch = useDebouncedValue(search, 250);
  const requestSeqRef = useRef(0);

  const loadUsers = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listUsers({
        page,
        limit: 10,
        search: debouncedSearch.trim() || undefined,
        role: roleFilter || undefined,
      });
      if (reqId !== requestSeqRef.current) return;
      setUsers(res.data.users);
      setMeta(res.meta || null);
      if (res.meta && page > res.meta.totalPages) {
        setPage(res.meta.totalPages);
      }
    } catch (err) {
      if (reqId !== requestSeqRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to fetch registered users');
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [page, debouncedSearch, roleFilter]);

  useEffect(() => {
    if (search !== debouncedSearch) return;
    void loadUsers();
  }, [search, debouncedSearch, loadUsers]);

  const handleViewUser = async (userId: string) => {
    setDetailLoading(true);
    setError('');
    try {
      const res = await adminApi.getUserDetail(userId);
      setDetailData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch user details');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
          Account Directory
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          User Management
        </h1>
        <p className="text-sm text-zinc-600">
          Inspect registered users and review their submitted nominations.
        </p>
      </header>

      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="relative flex-1 block">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search users by name, email, or mobile..."
            className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3.5 text-sm ring-1 ring-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#4E122C]/25"
          />
        </label>
        <select
          aria-label="Filter role"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl bg-white px-3.5 py-2.5 text-sm ring-1 ring-zinc-200"
        >
          <option value="customer">Customers Only</option>
          <option value="">All Roles</option>
          <option value="admin">Admins Only</option>
        </select>
      </form>

      <AlertBanner message={error} onClose={() => setError('')} />

      {loading ? (
        <Spinner label="Loading registered users..." />
      ) : users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="No registered users match your current search criteria."
        />
      ) : (
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-200/80">
          <section className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-5">Mobile</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5 text-center">Nominations</th>
                  <th className="py-3 px-5">Joined</th>
                  <th className="py-3 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3.5 px-5">
                      <span className="block font-semibold text-zinc-900">{u.fullName}</span>
                      <small className="text-xs text-zinc-500">{u.email}</small>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-zinc-700 tabular-nums">{u.mobile}</td>
                    <td className="py-3.5 px-5">
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-zinc-700">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center tabular-nums">
                      <strong className="text-zinc-900">{u.nominationCount}</strong>
                      <small className="ml-1 text-xs text-zinc-500">
                        ({u.distinctCategoriesCount}/2)
                      </small>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-zinc-600 tabular-nums">
                      <time dateTime={u.createdAt}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </time>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => void handleViewUser(u._id)}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-200/80 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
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
        open={Boolean(detailData) || detailLoading}
        title={detailData ? `User Details: ${detailData.user.fullName}` : 'Loading user...'}
        onClose={() => setDetailData(null)}
      >
        {detailLoading ? (
          <Spinner label="Fetching user profile & nominations..." />
        ) : detailData ? (
          <article className="space-y-5 text-sm">
            <section className="grid gap-3 rounded-xl bg-zinc-50 p-4 sm:grid-cols-2">
              <dl>
                <dt className="text-xs text-zinc-500">Full Name</dt>
                <dd className="font-semibold text-zinc-900">{detailData.user.fullName}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Email</dt>
                <dd className="font-semibold text-zinc-900">{detailData.user.email}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Mobile</dt>
                <dd className="font-semibold text-zinc-900 tabular-nums">{detailData.user.mobile}</dd>
              </dl>
              <dl>
                <dt className="text-xs text-zinc-500">Category Quota</dt>
                <dd className="font-semibold text-[#4E122C] tabular-nums">
                  {detailData.quota.usedCategories} / {detailData.quota.maxCategories} categories
                </dd>
              </dl>
            </section>

            <section>
              <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 mb-2">
                Associated Nominations ({detailData.nominations.length})
              </h3>
              {detailData.nominations.length === 0 ? (
                <p className="text-zinc-500">This user has not submitted any nominations.</p>
              ) : (
                <ul className="space-y-2.5">
                  {detailData.nominations.map((nom) => {
                    const award = nom.awardCategory as AwardCategory;
                    return (
                      <li
                        key={nom._id}
                        className="rounded-xl bg-zinc-50 p-3.5 ring-1 ring-zinc-200/70 space-y-1"
                      >
                        <header className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#4E122C]">
                            {nom.nominationId}
                          </span>
                          <StatusBadge status={nom.status} />
                        </header>
                        <p className="font-semibold text-zinc-900">{award?.title}</p>
                        <p className="text-xs text-zinc-600">
                          Nominee: {nom.nomineeName} ({nom.nominationType}, Age {nom.ageGroup})
                        </p>
                        {nom.adminRemarks && (
                          <p className="text-xs text-zinc-500 pt-1">
                            Remarks: {nom.adminRemarks}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </article>
        ) : null}
      </Modal>
    </section>
  );
}
