import { User } from '../../types';
import { PillLink } from '../UI';

export function CtaBannerSection({ user }: { user: User | null }) {
  return (
    <section className="rounded-2xl bg-[#4E122C] px-8 py-11 sm:px-12 sm:py-14 text-white flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
      <article className="space-y-2.5 max-w-xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6A83A]">
          2026 Nominations Open
        </p>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl leading-tight">
          Ready to Recognize Outstanding Impact?
        </h2>
        <p className="text-sm sm:text-base text-rose-100/90 leading-relaxed">
          Create an applicant account or sign in to submit your nomination and receive
          your OCAI-2026 tracking ID.
        </p>
      </article>

      <nav className="flex flex-wrap items-center gap-3 shrink-0">
        {user ? (
          <PillLink
            to={user.role === 'admin' ? '/admin' : '/nominate'}
            variant="secondary"
          >
            {user.role === 'admin' ? 'Open Admin Console' : 'Submit Nomination'}
          </PillLink>
        ) : (
          <PillLink to="/register" variant="secondary">
            Get Started
          </PillLink>
        )}

        <a
          href="#categories"
          className="inline-flex h-11 items-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
        >
          Browse Categories
        </a>
      </nav>
    </section>
  );
}
