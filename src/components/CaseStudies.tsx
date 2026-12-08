'use client';

import React from 'react';
import { CASE_STUDIES } from '@/data/projects';

export function CaseStudies() {
  return (
    <section id="case-studies" className="mt-12 scroll-mt-20 space-y-6 sm:mt-14">
      <div data-reveal>
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 sm:text-xs">
          02 · Selected Systems &amp; Delivery
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          Architecture &amp; Engineering Case Studies
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CASE_STUDIES.map((study, index) => (
          <article
            key={study.id}
            data-reveal
            style={{ animationDelay: `${Math.min(index, 5) * 80}ms` }}
            className="glass-panel glass-panel-interactive flex flex-col justify-between rounded-2xl p-5"
          >
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {study.code} · {study.context}
              </div>
              <h3 className="text-base font-semibold leading-snug text-zinc-950 dark:text-white">
                {study.title}
              </h3>
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Focus:{' '}
                </strong>
                {study.problem}
              </p>
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Approach:{' '}
                </strong>
                {study.architecture}
              </p>
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Outcome:{' '}
                </strong>
                {study.outcome}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-200/80 pt-3 dark:border-white/10">
              {study.stack.map((item) => (
                <span
                  key={item}
                  className="rounded border border-zinc-200/90 bg-zinc-100/80 px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
