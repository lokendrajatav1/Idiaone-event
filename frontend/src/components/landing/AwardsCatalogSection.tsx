import {
  Award,
  Check,
  Cpu,
  Globe,
  Rocket,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { AwardCategory, NominationQuota, PaginationMeta, User } from '../../types';
import {
  AlertBanner,
  EmptyState,
  Pagination,
  PillButton,
  PillLink,
  Spinner,
} from '../UI';

interface AwardsCatalogSectionProps {
  awards: AwardCategory[];
  tracks: string[];
  meta: PaginationMeta | null;
  search: string;
  track: string;
  loading: boolean;
  error: string;
  user: User | null;
  quota: NominationQuota | null;
  onSearchChange: (value: string) => void;
  onTrackChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onClearError: () => void;
  onNominate: (awardId: string) => void;
}

function TrackIcon({ track }: { track: string }) {
  const lower = track.toLowerCase();
  if (lower.includes('tech') || lower.includes('ai')) {
    return <Cpu className="h-4 w-4" aria-hidden="true" />;
  }
  if (lower.includes('youth') || lower.includes('young')) {
    return <Sparkles className="h-4 w-4" aria-hidden="true" />;
  }
  if (lower.includes('startup') || lower.includes('entre')) {
    return <Rocket className="h-4 w-4" aria-hidden="true" />;
  }
  if (lower.includes('comm') || lower.includes('social') || lower.includes('lead')) {
    return <Users className="h-4 w-4" aria-hidden="true" />;
  }
  if (lower.includes('global') || lower.includes('sustain')) {
    return <Globe className="h-4 w-4" aria-hidden="true" />;
  }
  return <Award className="h-4 w-4" aria-hidden="true" />;
}

export function AwardsCatalogSection({
  awards,
  tracks,
  meta,
  search,
  track,
  loading,
  error,
  user,
  quota,
  onSearchChange,
  onTrackChange,
  onPageChange,
  onClearError,
  onNominate,
}: AwardsCatalogSectionProps) {
  const activeCount = meta?.total ?? awards.length;
  const trackOptions = ['All', ...tracks];

  return (
    <section id="categories" className="space-y-8 scroll-mt-24">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <article className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4E122C]">
            2026 Award Categories
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Explore Open Categories
          </h2>
          <p className="text-sm text-zinc-600 max-w-xl">
            Discover official 2026 award tracks and submit verified nominations for
            yourself or deserving peers.
          </p>
        </article>
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-600 tabular-nums">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          {activeCount} {activeCount === 1 ? 'award' : 'awards'} accepting entries
        </p>
      </header>

      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="Filter categories by track"
          className="hidden sm:flex items-center gap-6 overflow-x-auto"
        >
          {trackOptions.map((item) => {
            const active = track === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onTrackChange(item)}
                className={`whitespace-nowrap border-b-2 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#4E122C] text-[#4E122C] font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item === 'All' ? 'All Tracks' : item}
              </button>
            );
          })}
        </nav>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:shrink-0"
        >
          <label className="relative block sm:w-72">
            <span className="sr-only">Search award categories</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search award categories..."
              className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
            />
          </label>

          <select
            aria-label="Filter by track"
            value={track}
            onChange={(e) => onTrackChange(e.target.value)}
            className="sm:hidden rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
          >
            <option value="All">All Tracks</option>
            {tracks.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </form>
      </section>

      <AlertBanner message={error} onClose={onClearError} />

      {loading ? (
        <Spinner label="Loading award categories..." />
      ) : awards.length === 0 ? (
        <EmptyState
          title="No matching categories"
          description="Adjust your search term or select another track."
        />
      ) : (
        <>
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {awards.map((award) => {
              const alreadyNominated = quota?.nominatedCategoryIds.includes(award._id);
              const limitReached = (quota?.remainingCategories ?? 2) === 0;
              const disabled = Boolean(alreadyNominated || limitReached);

              return (
                <article
                  key={award._id}
                  className="min-w-0 flex h-full flex-col rounded-2xl border border-zinc-200/90 bg-white p-6"
                >
                  <header className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4E122C] text-[#E6A83A]">
                        <TrackIcon track={award.track} />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#4E122C]">
                        {award.track}
                      </span>
                    </span>

                    {alreadyNominated && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Submitted
                      </span>
                    )}
                  </header>

                  <section className="mt-5 flex-1 space-y-2">
                    <h3 className="text-[19px] font-bold tracking-tight text-zinc-950 leading-snug">
                      {award.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-600">
                      {award.description}
                    </p>
                  </section>

                  <footer className="mt-5 space-y-5">
                    <dl className="rounded-xl bg-zinc-50 px-4 py-3 text-xs space-y-1">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                        Eligibility
                      </dt>
                      <dd className="text-zinc-700 leading-relaxed">
                        {award.eligibilityCriteria}
                      </dd>
                    </dl>

                    <span className="flex items-center justify-between gap-3">
                      {user?.role === 'admin' ? (
                        <PillLink to="/admin/awards" variant="secondary" size="sm">
                          Manage Category
                        </PillLink>
                      ) : (
                        <PillButton
                          size="sm"
                          disabled={disabled}
                          onClick={() => onNominate(award._id)}
                        >
                          {alreadyNominated
                            ? 'Already Nominated'
                            : limitReached
                              ? 'Limit Reached'
                              : 'Nominate Now'}
                        </PillButton>
                      )}
                      <small className="text-xs font-medium text-zinc-400">
                        Self &amp; Peer
                      </small>
                    </span>
                  </footer>
                </article>
              );
            })}
          </section>

          <Pagination meta={meta} onPageChange={onPageChange} />
        </>
      )}
    </section>
  );
}
