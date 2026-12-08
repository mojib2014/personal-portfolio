import React from 'react';
import { SiteHeader } from '@/components/SiteHeader';
import { ProfileRail } from '@/components/ProfileRail';
import { ScrollReveal } from '@/components/ScrollReveal';
import { HeroAndTimeline } from '@/components/HeroAndTimeline';
import { CaseStudies } from '@/components/CaseStudies';
import { NewsletterSection } from '@/components/NewsletterSection';
import { ResumeMatcher } from '@/components/ResumeMatcher';
import { SUBSTACK_PUBLICATION_URL } from '@/data/newsletter';

export default function HomePage() {
  return (
    <main id="top" className="editorial-grid relative min-h-screen scroll-mt-24 overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="glass-aurora absolute inset-0" />
        <div className="glass-orb absolute -left-24 top-16 h-64 w-64 rounded-full bg-sky-400/30 dark:bg-sky-500/25 sm:h-80 sm:w-80" />
        <div className="glass-orb absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-violet-400/25 dark:bg-violet-500/25 sm:h-96 sm:w-96" />
        <div className="glass-orb absolute bottom-8 left-1/3 h-64 w-64 rounded-full bg-emerald-300/25 dark:bg-emerald-500/15 sm:h-80 sm:w-80" />
      </div>

      <ScrollReveal />
      <SiteHeader />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
        <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-10">
          <ProfileRail />

          <div className="min-w-0">
            <HeroAndTimeline />
            <CaseStudies />
            <NewsletterSection />
            <ResumeMatcher />
          </div>
        </div>

        <footer className="mt-12 sm:mt-16">
          <div
            data-reveal
            className="glass-panel flex flex-col gap-3 rounded-3xl px-5 py-5 text-xs text-zinc-600 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
          >
            <p className="leading-relaxed">
              Mojib Mohammad · Full-Stack Software Engineer &amp; Technical Educator
            </p>
            <div className="flex flex-wrap gap-4 sm:gap-5">
              <a
                href={SUBSTACK_PUBLICATION_URL}
                target="_blank"
                rel="noreferrer"
                className="py-1 transition hover:text-zinc-950 dark:hover:text-white"
              >
                Substack
              </a>
              <a
                href="https://www.linkedin.com/in/mojib-mohammad"
                target="_blank"
                rel="noreferrer"
                className="py-1 transition hover:text-zinc-950 dark:hover:text-white"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/mojib2014"
                target="_blank"
                rel="noreferrer"
                className="py-1 transition hover:text-zinc-950 dark:hover:text-white"
              >
                GitHub
              </a>
              <a
                href="https://www.youtube.com/@MojibMohammad-q3u1c"
                target="_blank"
                rel="noreferrer"
                className="py-1 transition hover:text-zinc-950 dark:hover:text-white"
              >
                YouTube
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
