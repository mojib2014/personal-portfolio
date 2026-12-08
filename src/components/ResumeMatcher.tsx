'use client';

import React, { useState } from 'react';

interface MatchResponse {
  score: number;
  matchedSkills: string[];
  missingOrFocusKeywords: string[];
  tailoredSummary: string;
  highlightedBullets: string[];
  outreachPitch: string;
}

const SAMPLE_JOB_DESCRIPTION = `Full-Stack Software Engineer
- Build and maintain Java and Spring Boot microservices and RESTful APIs
- Develop clean, responsive frontend interfaces using Angular or React
- Focus on low latency, security, code quality, and mentoring junior engineers`;

export function ResumeMatcher() {
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTION);
  const [result, setResult] = useState<MatchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/resume-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription })
      });
      if (!res.ok) throw new Error('Request failed');
      const data = (await res.json()) as MatchResponse;
      if (!data || typeof data.score !== 'number' || !Array.isArray(data.matchedSkills)) {
        throw new Error('Unexpected response');
      }
      setResult(data);
    } catch {
      setResult(null);
      setError('Could not analyze the role right now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  }

  return (
    <section
      id="resume-matcher"
      data-reveal
      className="glass-panel mt-12 scroll-mt-20 rounded-3xl p-5 sm:mt-14 sm:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between sm:pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 sm:text-xs">
            04 · Role Alignment Tool
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
            Job Description Match &amp; Summary
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
            Compare a role posting against verified experience without inventing claims.
          </p>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="jd-input"
            className="block font-mono text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
          >
            Target Job Description
          </label>
          <textarea
            id="jd-input"
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="mt-2 w-full rounded-xl border border-zinc-300 bg-white/70 p-3.5 text-sm leading-relaxed text-zinc-900 backdrop-blur-sm focus:border-zinc-500 focus:outline-none dark:border-white/15 dark:bg-zinc-950/50 dark:text-zinc-100"
            placeholder="Paste a job description here..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="min-h-[42px] rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {loading ? 'Analyzing...' : 'Analyze Role Match'}
          </button>
          <button
            type="button"
            onClick={() => setJobDescription(SAMPLE_JOB_DESCRIPTION)}
            className="min-h-[42px] rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
          >
            Reset Sample JD
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <div aria-live="polite">
        {result && (
          <div className="mt-6 space-y-5 border-t border-zinc-200/80 pt-6 dark:border-white/10">
          <div className="glass-inset flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Alignment Score
              </p>
              <p className="mt-0.5 text-2xl font-semibold text-zinc-950 dark:text-white">
                {result.score}%
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs text-emerald-700 dark:text-emerald-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="glass-inset rounded-xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Tailored Summary
              </h3>
              <button
                type="button"
                onClick={() => void handleCopy(result.tailoredSummary, 'summary')}
                className="rounded border border-zinc-300 px-2.5 py-1 font-mono text-[11px] text-zinc-700 hover:bg-zinc-100 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
              >
                {copiedKey === 'summary' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              {result.tailoredSummary}
            </p>
          </div>

          <div className="glass-inset rounded-xl p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Relevant Experience Highlights
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-zinc-800 dark:text-zinc-200">
              {result.highlightedBullets.map((b, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-mono text-zinc-400">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-inset rounded-xl p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Outreach Pitch
              </h3>
              <button
                type="button"
                onClick={() => void handleCopy(result.outreachPitch, 'pitch')}
                className="rounded border border-zinc-300 px-2.5 py-1 font-mono text-[11px] text-zinc-700 hover:bg-zinc-100 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
              >
                {copiedKey === 'pitch' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
              {result.outreachPitch}
            </p>
          </div>
          </div>
        )}
      </div>
    </section>
  );
}
