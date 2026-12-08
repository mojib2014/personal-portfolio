'use client';

import React, { useEffect, useState } from 'react';
import { SUBSTACK_PUBLICATION_URL } from '@/data/newsletter';
import { useTheme } from '@/lib/useTheme';

const NAV_LINKS = [
  { href: '#experience', label: 'Experience' },
  { href: '#case-studies', label: 'Case Studies' },
  { href: '#newsletter', label: 'Newsletter' },
  { href: '#resume-matcher', label: 'Role Match' }
];

export function SiteHeader() {
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-zinc-50/70 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-zinc-950/70 lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-zinc-950 transition hover:text-zinc-600 dark:text-white dark:hover:text-zinc-300"
        >
          <img
            src="/profile_pic.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/20"
          />
          Mojib Mohammad
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 text-xs font-medium text-zinc-600 dark:text-zinc-400 sm:flex sm:gap-5"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition hover:text-zinc-950 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href={SUBSTACK_PUBLICATION_URL}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-zinc-950 dark:hover:text-white"
            >
              Substack
            </a>
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="glass-button inline-flex min-h-[36px] items-center justify-center rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-medium text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:text-zinc-100 sm:px-3"
          >
            <span className="hidden sm:inline">
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </span>
            <span className="sm:hidden">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label="Toggle navigation menu"
            className="glass-button inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:text-zinc-100 sm:hidden"
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`border-t border-zinc-200/70 bg-zinc-50/90 backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-zinc-950/90 sm:hidden ${
          menuOpen ? 'block' : 'hidden'
        }`}
      >
        <nav
          aria-label="Mobile"
          className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="glass-button flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:text-zinc-200"
            >
              {link.label}
            </a>
          ))}
          <a
            href={SUBSTACK_PUBLICATION_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setMenuOpen(false)}
            className="glass-button flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 dark:text-zinc-200"
          >
            Substack ↗
          </a>
        </nav>
      </div>
    </header>
  );
}
