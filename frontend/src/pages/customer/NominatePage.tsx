import { CheckCircle2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { awardsApi, nominationsApi } from '../../api/client';
import { AlertBanner, Spinner } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';
import { AgeGroup, AwardCategory, Nomination, NominationType } from '../../types';

const AGE_GROUPS: AgeGroup[] = ['8-17', '18-25', '26-35', '36-50', '50+'];
const digitsOnly10 = (value: string) => value.replace(/\D/g, '').slice(0, 10);
const last10Digits = (value: string) => value.replace(/\D/g, '').slice(-10);

export function NominatePage() {
  const { user, quota, setQuota } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedAward = searchParams.get('awardId') || '';

  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [loadingAwards, setLoadingAwards] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedNomination, setSubmittedNomination] = useState<Nomination | null>(null);

  const [nominationType, setNominationType] = useState<NominationType>('Self');
  const [awardCategory, setAwardCategory] = useState(preselectedAward);
  const [nomineeName, setNomineeName] = useState(user?.fullName || '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('18-25');
  const [mobile, setMobile] = useState(last10Digits(user?.mobile || ''));
  const [email, setEmail] = useState(user?.email || '');
  const [socialProfileUrl, setSocialProfileUrl] = useState('');
  const [biography, setBiography] = useState('');

  const [guardian, setGuardian] = useState({
    fullName: '',
    relationship: 'Mother',
    mobile: '',
    email: '',
  });

  useEffect(() => {
    let active = true;
    async function fetchAwards() {
      try {
        const res = await awardsApi.listPublic({ page: 1, limit: 100 });
        if (!active) return;
        setAwards(res.data.awards);
        const alreadyNominated = quota?.nominatedCategoryIds || [];
        if (preselectedAward && alreadyNominated.includes(preselectedAward)) {
          const firstAvailable = res.data.awards.find(
            (a) => !alreadyNominated.includes(a._id)
          );
          setAwardCategory(firstAvailable?._id || '');
        } else if (!preselectedAward && res.data.awards.length > 0) {
          const firstAvailable = res.data.awards.find(
            (a) => !alreadyNominated.includes(a._id)
          );
          if (firstAvailable) setAwardCategory(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load award categories');
      } finally {
        if (active) setLoadingAwards(false);
      }
    }
    void fetchAwards();
    return () => {
      active = false;
    };
  }, [preselectedAward, quota?.nominatedCategoryIds]);

  const handleTypeChange = (type: NominationType) => {
    setNominationType(type);
    if (type === 'Self' && user) {
      setNomineeName(user.fullName);
      setEmail(user.email);
      setMobile(last10Digits(user.mobile));
    } else if (type === 'Someone') {
      setNomineeName('');
      setEmail('');
      setMobile('');
    }
  };

  const isMinor = ageGroup === '8-17';
  const remaining = quota?.remainingCategories ?? 2;
  const selectedAward = awards.find((a) => a._id === awardCategory);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!awardCategory) {
      setError('Please select an award category.');
      return;
    }
    if (nomineeName.trim().length < 2) {
      setError('Nominee name must be at least 2 characters.');
      return;
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit nominee mobile number.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid nominee email address.');
      return;
    }
    if (!/^https?:\/\/\S+/i.test(socialProfileUrl.trim())) {
      setError('Social media profile URL must start with http:// or https://.');
      return;
    }
    if (biography.trim().length < 20) {
      setError('Introduction / biography must be at least 20 characters.');
      return;
    }
    if (isMinor) {
      if (
        guardian.fullName.trim().length < 2 ||
        guardian.relationship.trim().length < 2 ||
        !/^\d{10}$/.test(guardian.mobile.trim()) ||
        !/^\S+@\S+\.\S+$/.test(guardian.email.trim())
      ) {
        setError(
          'Complete parent/legal guardian details (including 10-digit mobile) are required for nominees aged 8-17.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await nominationsApi.submit({
        nominationType,
        nomineeName: nomineeName.trim(),
        awardCategory,
        ageGroup,
        mobile: mobile.trim(),
        email: email.trim(),
        socialProfileUrl: socialProfileUrl.trim(),
        biography: biography.trim(),
        guardian: isMinor
          ? {
              fullName: guardian.fullName.trim(),
              relationship: guardian.relationship.trim(),
              mobile: guardian.mobile.trim(),
              email: guardian.email.trim(),
            }
          : undefined,
      });
      setSubmittedNomination(res.data.nomination);
      setQuota(res.data.quota);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nomination submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAwards) {
    return <Spinner label="Preparing nomination form..." />;
  }

  if (submittedNomination) {
    const award = submittedNomination.awardCategory as AwardCategory;
    return (
      <article className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-zinc-200/80 space-y-5">
        <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
        <h1 className="text-2xl font-bold text-zinc-900">Nomination Recorded</h1>
        <p className="text-sm text-zinc-600">
          Your nomination for <strong>{submittedNomination.nomineeName}</strong> in{' '}
          <strong>{award?.title}</strong> is now pending jury review.
        </p>
        <dl className="rounded-xl bg-zinc-50 p-5 ring-1 ring-zinc-200/70">
          <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Assigned Nomination ID
          </dt>
          <dd className="mt-1 font-mono text-2xl font-bold text-[#4E122C]">
            {submittedNomination.nominationId}
          </dd>
        </dl>
        <nav className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/my-nominations"
            className="rounded-xl bg-[#4E122C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A0C20]"
          >
            View My Nominations
          </Link>
          {remaining > 0 && (
            <button
              type="button"
              onClick={() => {
                setSubmittedNomination(null);
                setSocialProfileUrl('');
                setBiography('');
                setAwardCategory('');
              }}
              className="rounded-xl bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-200/80 cursor-pointer"
            >
              Submit Another ({remaining} left)
            </button>
          )}
        </nav>
      </article>
    );
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <article>
          <p className="text-xs font-bold uppercase tracking-wider text-[#4E122C]">
            OCAI Awards 2026 Application
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Submit a Nomination
          </h1>
        </article>
        <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 ring-1 ring-zinc-200 tabular-nums">
          Category Quota: {quota?.usedCategories ?? 0} / {quota?.maxCategories ?? 2} used
        </span>
      </header>

      {remaining === 0 && (
        <AlertBanner message="You have reached the maximum limit of two distinct award categories." />
      )}

      <AlertBanner message={error} onClose={() => setError('')} />

      <section className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl bg-white p-6 sm:p-8 ring-1 ring-zinc-200/80 space-y-6"
          noValidate
        >
          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-zinc-900">
              1. Nomination Type &amp; Category
            </legend>

            <menu className="grid grid-cols-2 gap-3">
              {(['Self', 'Someone'] as NominationType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeChange(type)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    nominationType === type
                      ? 'bg-[#4E122C] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70'
                  }`}
                >
                  {type === 'Self' ? 'Nominate Myself (Self)' : 'Nominate Someone Else'}
                </button>
              ))}
            </menu>

            <section className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-700">
                Award Category *
                <select
                  id="award-category"
                  value={awardCategory}
                  onChange={(e) => setAwardCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                >
                  <option value="">Select an award category</option>
                  {awards.map((award) => {
                    const used = quota?.nominatedCategoryIds.includes(award._id);
                    return (
                      <option key={award._id} value={award._id} disabled={used}>
                        {award.title} ({award.track}){used ? ' — Already Nominated' : ''}
                      </option>
                    );
                  })}
                </select>
              </label>

              <label className="block text-sm font-medium text-zinc-700">
                Age Group *
                <select
                  id="age-group"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                >
                  {AGE_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group} years
                    </option>
                  ))}
                </select>
              </label>
            </section>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-bold text-zinc-900">
              2. Nominee Profile
            </legend>

            <section className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-zinc-700">
                Nominee Full Name *
                <input
                  id="nominee-name"
                  type="text"
                  value={nomineeName}
                  onChange={(e) => setNomineeName(e.target.value)}
                  placeholder="Enter nominee full name"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                />
              </label>

              <label className="block text-sm font-medium text-zinc-700">
                Mobile Number *
                <input
                  id="nominee-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  value={mobile}
                  onChange={(e) => setMobile(digitsOnly10(e.target.value))}
                  placeholder="9820100000"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                />
              </label>

              <label className="block text-sm font-medium text-zinc-700">
                Email Address *
                <input
                  id="nominee-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nominee@example.com"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                />
              </label>

              <label className="block text-sm font-medium text-zinc-700">
                Social Media Profile URL *
                <input
                  id="social-url"
                  type="url"
                  value={socialProfileUrl}
                  onChange={(e) => setSocialProfileUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/profile"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
                />
              </label>
            </section>

            <label className="block text-sm font-medium text-zinc-700">
              <span className="flex items-center justify-between">
                <span>Introduction or Short Biography *</span>
                <small className="font-normal text-zinc-400 tabular-nums">
                  {biography.length} / 2000
                </small>
              </span>
              <textarea
                id="nominee-bio"
                rows={4}
                value={biography}
                onChange={(e) => setBiography(e.target.value)}
                placeholder="Summarize key achievements and measurable impact (minimum 20 characters)..."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-[#4E122C] focus:outline-none focus:ring-2 focus:ring-[#4E122C]/15"
              />
            </label>
          </fieldset>

          {isMinor && (
            <fieldset
              data-testid="guardian-section"
              className="rounded-xl bg-amber-50/60 p-5 ring-1 ring-amber-200 space-y-4"
            >
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-amber-950">
                3. Parent / Legal Guardian Information (Required for Ages 8–17)
              </legend>

              <section className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-zinc-700">
                  Guardian Full Name *
                  <input
                    id="guardian-name"
                    type="text"
                    value={guardian.fullName}
                    onChange={(e) => setGuardian({ ...guardian, fullName: e.target.value })}
                    placeholder="Parent or legal guardian name"
                    className="mt-1 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:border-[#4E122C] focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-zinc-700">
                  Relationship *
                  <input
                    id="guardian-rel"
                    type="text"
                    value={guardian.relationship}
                    onChange={(e) =>
                      setGuardian({ ...guardian, relationship: e.target.value })
                    }
                    placeholder="Mother / Father / Legal Guardian"
                    className="mt-1 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:border-[#4E122C] focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-zinc-700">
                  Guardian Mobile *
                  <input
                    id="guardian-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    value={guardian.mobile}
                    onChange={(e) =>
                      setGuardian({ ...guardian, mobile: digitsOnly10(e.target.value) })
                    }
                    placeholder="9820100001"
                    className="mt-1 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:border-[#4E122C] focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-zinc-700">
                  Guardian Email *
                  <input
                    id="guardian-email"
                    type="email"
                    value={guardian.email}
                    onChange={(e) => setGuardian({ ...guardian, email: e.target.value })}
                    placeholder="guardian@example.com"
                    className="mt-1 w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:border-[#4E122C] focus:outline-none"
                  />
                </label>
              </section>
            </fieldset>
          )}

          <footer className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/dashboard"
              className="rounded-xl bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-200/80"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || remaining === 0}
              className="rounded-xl bg-[#4E122C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A0C20] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? 'Submitting...' : 'Submit Nomination'}
            </button>
          </footer>
        </form>

        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <article className="rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80 space-y-4">
            <h2 className="text-sm font-bold text-zinc-900">
              {selectedAward ? selectedAward.title : 'Category Eligibility'}
            </h2>
            {selectedAward ? (
              <dl className="space-y-3 text-xs">
                <dt className="font-bold uppercase tracking-wider text-[#4E122C]">
                  {selectedAward.track} Track
                </dt>
                <dd className="text-zinc-600 leading-relaxed">
                  {selectedAward.description}
                </dd>
                <dt className="font-bold text-zinc-900 pt-1">Eligibility Criteria</dt>
                <dd className="text-zinc-600 leading-relaxed">
                  {selectedAward.eligibilityCriteria}
                </dd>
              </dl>
            ) : (
              <p className="text-xs text-zinc-500">
                Select an award category to inspect its eligibility criteria before submitting.
              </p>
            )}
          </article>

          <article className="rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80 space-y-2.5 text-xs text-zinc-600">
            <h3 className="font-bold text-zinc-900">Submission Rules</h3>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>Maximum 2 distinct award categories per registered user.</li>
              <li>Duplicate nominations in the same category are blocked.</li>
              <li>Guardian details are mandatory when age group is 8–17 years.</li>
            </ul>
          </article>
        </aside>
      </section>
    </section>
  );
}
