import { Award, FileCheck2, LayoutGrid, UserPlus } from 'lucide-react';

const PROCESS_STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Register Account',
    detail: 'Create an applicant profile with your email and 10-digit mobile number.',
  },
  {
    step: '02',
    icon: LayoutGrid,
    title: 'Select Category',
    detail: 'Browse active award tracks and choose up to two distinct categories.',
  },
  {
    step: '03',
    icon: FileCheck2,
    title: 'Submit Nomination',
    detail: 'Nominate yourself or someone else, including guardian details for ages 8–17.',
  },
  {
    step: '04',
    icon: Award,
    title: 'Track Jury Review',
    detail: 'Receive your OCAI-2026 ID and follow jury status and remarks anytime.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-label="How it works"
      className="space-y-10 py-4 scroll-mt-24"
    >
      <header className="mx-auto max-w-2xl space-y-2.5 text-left lg:text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4E122C]">
          How It Works
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
          Four Simple Steps to Nominate
        </h2>
        <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
          A streamlined, verified workflow from applicant registration to real-time jury
          decisions.
        </p>
      </header>

      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.step}
              className="relative flex flex-col items-start text-left lg:items-center lg:text-center space-y-4"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4E122C] text-white relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E6A83A] px-1 font-mono text-[10px] font-bold text-zinc-950 ring-2 ring-white">
                  {item.step}
                </span>
              </span>

              <article className="space-y-2">
                <h3 className="text-lg font-bold tracking-tight text-zinc-950">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600">{item.detail}</p>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
