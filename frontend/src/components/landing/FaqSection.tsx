import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How many award categories can one account nominate in?',
    a: 'Each registered user can submit nominations in a maximum of two distinct award categories, with duplicate nominations in the same category automatically prevented.',
  },
  {
    q: 'Can I nominate someone else or only myself?',
    a: 'Both Self and Someone Else nominations are supported. Select your preference directly inside the nomination form.',
  },
  {
    q: 'What extra information is required for nominees aged 8–17?',
    a: 'When the selected age group is 8–17 years, parent or legal guardian details (full name, relationship, 10-digit mobile, and email) are required.',
  },
  {
    q: 'How do I check the review decision and remarks?',
    a: 'Sign in and open My Nominations to view your assigned Nomination ID, submission date, current status, and any remarks shared by the review team.',
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="grid gap-10 lg:grid-cols-12 lg:items-start scroll-mt-24"
    >
      <header className="lg:col-span-4 lg:sticky lg:top-24 space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4E122C]">
          FAQ
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Common Questions
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed">
          Key eligibility rules, minor guardian verification requirements, and jury status
          tracking details for the 2026 cycle.
        </p>
      </header>

      <section className="lg:col-span-8 space-y-3">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="group rounded-2xl bg-zinc-50/80 px-6 py-4"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-zinc-950">
              <span>{item.q}</span>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-zinc-500 transition-colors group-open:bg-[#4E122C] group-open:text-white">
                <ChevronDown
                  className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </span>
            </summary>
            <p className="mt-3 pr-10 text-sm leading-relaxed text-zinc-600">{item.a}</p>
          </details>
        ))}
      </section>
    </section>
  );
}
