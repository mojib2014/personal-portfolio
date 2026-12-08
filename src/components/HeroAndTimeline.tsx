'use client';

import React, { useMemo, useState } from 'react';
import { EXPERIENCE_ITEMS, ExperienceLens } from '@/data/experience';

const LENS_OPTIONS: { id: 'all' | ExperienceLens; label: string }[] = [
  { id: 'all', label: 'All Experience' },
  { id: 'enterprise', label: 'Enterprise & StudentAid.gov' },
  { id: 'client', label: 'Client Systems' },
  { id: 'teaching', label: 'Teaching & Mentorship' },
  { id: 'foundation', label: 'Army & Chemistry Foundation' }
];

const HERO_METRICS = [
  { value: '4+ yrs', label: 'on StudentAid.gov' },
  { value: '1,000+', label: 'customers attracted' },
  { value: '100+', label: 'clients served' },
  { value: '1', label: 'Above & Beyond Award' }
];

export function HeroAndTimeline() {
  const [activeLens, setActiveLens] = useState<'all' | ExperienceLens>('all');

  const filteredExperience = useMemo(() => {
    if (activeLens === 'all') return EXPERIENCE_ITEMS;
    return EXPERIENCE_ITEMS.filter((item) => item.lenses.includes(activeLens));
  }, [activeLens]);

  return (
    <section className="space-y-10 sm:space-y-12">
      {/* Hero */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-8 md:p-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300 sm:text-xs">
          Java · Spring Boot · Angular
        </p>

        <h1 className="mt-3 max-w-[18ch] text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl md:text-5xl">
          Building resilient systems — and the people behind them.
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-lg">
          4+ years building Java/Spring Boot microservices and Angular applications for
          StudentAid.gov across Accenture Federal Services and Smoothstack, shipping React &amp;
          Node client systems, and teaching JavaScript, React, and Data Structures.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <a
            href="#resume-matcher"
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:w-auto"
          >
            Match Against a Job Description
          </a>
          <a
            href="#case-studies"
            className="glass-button flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:w-auto"
          >
            View Case Studies
          </a>
          <a
            href="#newsletter"
            className="glass-button flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 sm:w-auto"
          >
            Read the Newsletter
          </a>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="glass-inset rounded-xl px-3.5 py-3">
              <p className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                {metric.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-snug text-zinc-600 dark:text-zinc-400">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Experience Timeline */}
      <div id="experience" className="scroll-mt-20 space-y-5 sm:space-y-6">
        <div
          data-reveal
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 sm:text-xs">
              01 · Career &amp; Background
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              Experience Timeline
            </h2>
          </div>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {LENS_OPTIONS.map((lens) => {
              const active = activeLens === lens.id;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setActiveLens(lens.id)}
                  className={`min-h-[36px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                      : 'border border-zinc-300/80 bg-white/80 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/15 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white'
                  }`}
                >
                  {lens.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {filteredExperience.map((item, index) => (
            <article
              key={item.id}
              data-reveal
              style={{ animationDelay: `${Math.min(index, 5) * 70}ms` }}
              className="glass-panel glass-panel-interactive rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white sm:text-lg">
                    {item.company}
                  </h3>
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:text-sm">
                    {item.role}
                  </p>
                </div>
                <div className="mt-1 shrink-0 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 sm:mt-0 sm:text-right sm:text-xs">
                  <div>{item.period}</div>
                  <div className="break-words">{item.location}</div>
                </div>
              </div>

              <ul className="mt-3.5 space-y-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 sm:mt-4 sm:text-sm">
                {item.highlights.map((point, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500 dark:bg-zinc-400"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {item.awardOrNote && (
                <p className="glass-inset mt-3 rounded-lg px-3.5 py-2 text-xs text-zinc-800 dark:text-zinc-200">
                  {item.awardOrNote}
                </p>
              )}

              {item.metrics && item.metrics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.metrics.map((metric) => (
                    <span
                      key={metric}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                    >
                      <span aria-hidden="true">▲</span>
                      {metric}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-zinc-200/90 bg-zinc-100/80 px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
