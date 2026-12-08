import { Clock, Layers, ShieldCheck, Users } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Unique IDs',
    detail: 'Auto-issued OCAI-2026-XXXX reference code on every submission.',
  },
  {
    icon: Layers,
    title: 'Fair 2-Category Limit',
    detail: 'Submit across two distinct tracks without duplicate category noise.',
  },
  {
    icon: Users,
    title: 'Youth & Adult Eligibility',
    detail: 'Inclusive age brackets from 8–17 (guardian verified) up to 50+.',
  },
  {
    icon: Clock,
    title: 'Real-Time Review Log',
    detail: 'Check Pending, Accepted, or Rejected status plus panel remarks.',
  },
];

export function ProgramHighlightsSection() {
  return (
    <section
      aria-label="Key portal advantages"
      className="relative left-1/2 w-screen -translate-x-1/2 bg-[#4E122C] py-6 sm:py-7 text-white"
    >
      <ul className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.title}
              className="flex flex-col items-center text-center gap-2.5"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#E6A83A] ring-1 ring-white/15">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <article className="space-y-0.5 max-w-xs">
                <h2 className="text-sm font-bold text-white">{item.title}</h2>
                <p className="text-xs leading-relaxed text-rose-100/85">
                  {item.detail}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
