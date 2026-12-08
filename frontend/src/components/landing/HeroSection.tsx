import { User } from '../../types';
import { PillLink } from '../UI';

interface HeroSectionProps {
  user: User | null;
  totalAwards: number;
  trackCount: number;
}

export function HeroSection({ user, totalAwards, trackCount }: HeroSectionProps) {
  return (
    <header className="grid gap-8 pt-2 pb-4 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-4">
      <article className="lg:col-span-6 space-y-7">
        <section className="space-y-4">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4E122C]">
            <span className="h-2 w-2 rounded-full bg-[#E6A83A]" aria-hidden="true" />
            IdiaOne Events · 2026 Nominations Open
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.15rem] leading-[1.08]">
            Honoring Visionary{' '}
            <span className="text-[#4E122C]">Builders, Youth &amp; Leaders</span>
          </h1>

          <p className="text-base leading-relaxed text-zinc-600 max-w-xl">
            Celebrate pioneering technologists, young changemakers, and community
            advocates at the OCAI Awards 2026. Submit verified nominations online and
            follow jury decisions in real time.
          </p>
        </section>

        <nav aria-label="Hero actions" className="flex flex-wrap items-center gap-3">
          {user ? (
            <>
              <PillLink to={user.role === 'admin' ? '/admin' : '/nominate'}>
                {user.role === 'admin' ? 'Open Admin Console' : 'Submit Nomination'}
              </PillLink>
              {user.role === 'customer' && (
                <PillLink to="/my-nominations" variant="secondary">
                  My Nominations
                </PillLink>
              )}
            </>
          ) : (
            <>
              <PillLink to="/register">Start Your Nomination</PillLink>
              <PillLink to="/login" variant="secondary">
                Applicant Sign In
              </PillLink>
            </>
          )}
        </nav>

        <section
          aria-label="Program highlights"
          className="grid grid-cols-2 gap-6 pt-2 sm:grid-cols-4"
        >
          <dl>
            <dt className="text-xs font-medium text-zinc-500">Active Awards</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
              {totalAwards}
            </dd>
          </dl>
          <dl>
            <dt className="text-xs font-medium text-zinc-500">Award Tracks</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
              {trackCount}
            </dd>
          </dl>
          <dl>
            <dt className="text-xs font-medium text-zinc-500">Category Cap</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-[#4E122C] tabular-nums">
              2 / User
            </dd>
          </dl>
          <dl>
            <dt className="text-xs font-medium text-zinc-500">Age Coverage</dt>
            <dd className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 tabular-nums">
              8–50+ yrs
            </dd>
          </dl>
        </section>
      </article>

      <img
        src="/images/hero-award.png"
        alt="OCAI Awards 2026 recipient holding golden trophy onstage"
        className="lg:col-span-6 aspect-[4/3] w-full rounded-2xl object-cover object-top"
      />
    </header>
  );
}
