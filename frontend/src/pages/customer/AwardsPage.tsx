import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { awardsApi } from '../../api/client';
import { AwardsCatalogSection } from '../../components/landing/AwardsCatalogSection';
import { CtaBannerSection } from '../../components/landing/CtaBannerSection';
import { FaqSection } from '../../components/landing/FaqSection';
import { HeroSection } from '../../components/landing/HeroSection';
import { HowItWorksSection } from '../../components/landing/HowItWorksSection';
import { ProgramHighlightsSection } from '../../components/landing/ProgramHighlightsSection';
import { useAuth } from '../../context/AuthContext';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { AwardCategory, PaginationMeta } from '../../types';

export function AwardsPage() {
  const { user, quota } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    target?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [tracks, setTracks] = useState<string[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState('All');
  const [page, setPage] = useState(1);
  const [heroCounts, setHeroCounts] = useState({ awards: 0, tracks: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);

  useEffect(() => {
    if (search !== debouncedSearch) return;
    let active = true;

    async function loadAwards() {
      setLoading(true);
      setError('');
      try {
        const res = await awardsApi.listPublic({
          page,
          limit: 6,
          search: debouncedSearch.trim() || undefined,
          track: track !== 'All' ? track : undefined,
        });
        if (!active) return;
        setAwards(res.data.awards);
        setTracks(res.data.tracks);
        setMeta(res.meta || null);
        if (res.meta && page > res.meta.totalPages) {
          setPage(res.meta.totalPages);
        }
        if (!debouncedSearch.trim() && track === 'All') {
          setHeroCounts({
            awards: res.meta?.total ?? res.data.awards.length,
            tracks: res.data.tracks.length,
          });
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load award categories');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAwards();
    return () => {
      active = false;
    };
  }, [page, search, debouncedSearch, track]);

  const handleNominateClick = (awardId: string) => {
    if (!user) {
      navigate('/login', {
        state: { from: { pathname: '/nominate', search: `?awardId=${awardId}` } },
      });
      return;
    }
    navigate(`/nominate?awardId=${awardId}`);
  };

  return (
    <section className="space-y-16 sm:space-y-20">
      <HeroSection
        user={user}
        totalAwards={heroCounts.awards}
        trackCount={heroCounts.tracks}
      />

      <ProgramHighlightsSection />

      <AwardsCatalogSection
        awards={awards}
        tracks={tracks}
        meta={meta}
        search={search}
        track={track}
        loading={loading}
        error={error}
        user={user}
        quota={quota}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onTrackChange={(val) => {
          setTrack(val);
          setPage(1);
        }}
        onPageChange={setPage}
        onClearError={() => setError('')}
        onNominate={handleNominateClick}
      />

      <HowItWorksSection />
      <FaqSection />
      <CtaBannerSection user={user} />
    </section>
  );
}
