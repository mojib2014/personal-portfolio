'use client';

import React, { useEffect, useState } from 'react';
import { SUBSTACK_PUBLICATION_URL } from '@/data/newsletter';
import { useTheme } from '@/lib/useTheme';

const NAV_LINKS = [
  { id: 'top', href: '#top', label: 'Overview' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'case-studies', href: '#case-studies', label: 'Case Studies' },
  { id: 'newsletter', href: '#newsletter', label: 'Writing' },
  { id: 'resume-matcher', href: '#resume-matcher', label: 'Role Match' }
] as const;

const SOCIAL_LINKS = [
  { href: 'https://github.com/mojib2014', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/mojib-mohammad', label: 'LinkedIn' },
  { href: SUBSTACK_PUBLICATION_URL, label: 'Substack' },
  { href: 'https://www.youtube.com/@MojibMohammad-q3u1c', label: 'YouTube' }
];

const SPY_SECTIONS = ['experience', 'case-studies', 'newsletter', 'resume-matcher'];

export function ProfileRail() {
  const { isDark, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState<string>('top');

  useEffect(() => {
    function handleScroll() {
      let current = 'top';
      for (const id of SPY_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) {
          current = id;
        }
      }
      setActiveId(current);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <aside className="hidden lg:sticky lg:top-8 lg:block lg:self-start">
      <div className="glass-panel flex max-h-[calc(100vh-4rem)] flex-col gap-6 overflow-y-auto rounded-3xl p-5">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/profile_pic.png"
              alt=""
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-inner ring-1 ring-black/10 dark:ring-white/20"
            />
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
                Mojib Mohammad
              </p>
              <p className="text-xs leading-snug text-zinc-600 dark:text-zinc-400">
                Full-Stack Software Engineer &amp; Technical Educator
              </p>
            </div>
          </div>

          <span className="glass-inset mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            4+ years · StudentAid.gov
          </span>
        </div>

        <nav aria-label="Section navigation" className="flex flex-col gap-1">
          <p className="mb-1 px-3 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            On this page
          </p>
          {NAV_LINKS.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={active ? 'true' : undefined}
                className={`relative flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-white/60 text-zinc-950 dark:bg-white/[0.08] dark:text-white'
                    : 'text-zinc-600 hover:bg-white/40 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-sky-500 transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="glass-button flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:text-zinc-200"
          >
            {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          </button>

          <a
            href="#resume-matcher"
            className="flex min-h-[40px] w-full items-center justify-center rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Match a Role →
          </a>

          <div className="grid grid-cols-2 gap-1.5">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="glass-button flex min-h-[34px] items-center justify-center rounded-lg px-2 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
