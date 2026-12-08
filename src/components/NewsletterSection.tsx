'use client';

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize, {defaultSchema} from 'rehype-sanitize';
import {Highlight, themes} from 'prism-react-renderer';
import Prism from '@/lib/prism';
import {
  dedupeCompanionLinks,
  inferIssueTopics,
  NEWSLETTER_ISSUES,
  NewsletterIssue,
  NewsletterTopic,
  SUBSTACK_PUBLICATION_URL
} from '@/data/newsletter';

const CACHE_STORAGE_KEY = 'mojib_portfolio_newsletter_cache_v3';
const CACHE_MAX_AGE_MS = 15 * 60 * 1000;

const TOPIC_FILTERS: NewsletterTopic[] = [
  'All Topics',
  'System Design',
  'Backend & Microservices',
  'Frontend & Web',
  'Engineering Craft'
];

interface CachedNewsletterPayload {
  savedAt: number;
  issues: NewsletterIssue[];
  source: string;
  substackUrl: string;
  fetchedAt?: string;
}

const SANITIZE_SCHEMA = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code || []),
      ['className', /^language-[a-z0-9_-]+$/i]
    ],
    img: [
      ...(defaultSchema.attributes?.img || []),
      'src',
      'alt',
      'title',
      'loading',
      'width',
      'height'
    ]
  }
};

interface LanguageMeta {
  prismLang: string;
  badgeLabel: string;
  badgeClasses: string;
  borderClasses: string;
}

const LANGUAGE_STYLES = {
  java: {
    badgeClasses: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    borderClasses: 'border-amber-500/25'
  },
  bash: {
    badgeClasses: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
    borderClasses: 'border-emerald-500/25'
  },
  config: {
    badgeClasses: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
    borderClasses: 'border-sky-500/25'
  },
  json: {
    badgeClasses: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
    borderClasses: 'border-violet-500/25'
  },
  ts: {
    badgeClasses: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
    borderClasses: 'border-cyan-500/25'
  },
  neutral: {
    badgeClasses: 'border-white/15 bg-white/10 text-zinc-200',
    borderClasses: 'border-zinc-800'
  }
} as const;

const TEXT_LANGUAGES = new Set(['', 'text', 'plain', 'plaintext', 'txt', 'en']);

function normalizeLanguage(rawLang: string): LanguageMeta {
  const clean = rawLang.replace(/^language-/i, '').trim().toLowerCase();

  if (TEXT_LANGUAGES.has(clean)) {
    return {
      prismLang: 'text',
      badgeLabel: 'Plain Text',
      ...LANGUAGE_STYLES.neutral
    };
  }

  if (clean === 'java' || clean === 'spring') {
    return {prismLang: 'java', badgeLabel: 'Java', ...LANGUAGE_STYLES.java};
  }

  if (
    ['bash', 'sh', 'shell', 'zsh', 'console', 'terminal', 'cmd'].includes(clean)
  ) {
    return {prismLang: 'bash', badgeLabel: 'Bash / CLI', ...LANGUAGE_STYLES.bash};
  }

  if (['yaml', 'yml'].includes(clean)) {
    return {prismLang: 'yaml', badgeLabel: 'YAML Config', ...LANGUAGE_STYLES.config};
  }

  if (['properties', 'ini', 'conf', 'config', 'dotenv', 'env'].includes(clean)) {
    return {
      prismLang: 'properties',
      badgeLabel: clean === 'properties' ? 'Properties' : 'Config',
      ...LANGUAGE_STYLES.config
    };
  }

  if (clean === 'json' || clean === 'jsonc') {
    return {prismLang: 'json', badgeLabel: 'JSON', ...LANGUAGE_STYLES.json};
  }

  if (clean === 'ts' || clean === 'typescript') {
    return {prismLang: 'typescript', badgeLabel: 'TypeScript', ...LANGUAGE_STYLES.ts};
  }

  if (clean === 'tsx') {
    return {prismLang: 'tsx', badgeLabel: 'TSX', ...LANGUAGE_STYLES.ts};
  }

  if (clean === 'js' || clean === 'javascript' || clean === 'node') {
    return {
      prismLang: 'javascript',
      badgeLabel: 'JavaScript',
      ...LANGUAGE_STYLES.ts
    };
  }

  if (clean === 'jsx') {
    return {prismLang: 'jsx', badgeLabel: 'JSX', ...LANGUAGE_STYLES.ts};
  }

  if (clean === 'kt' || clean === 'kotlin') {
    return {prismLang: 'kotlin', badgeLabel: 'Kotlin', ...LANGUAGE_STYLES.java};
  }

  if (clean === 'py' || clean === 'python') {
    return {prismLang: 'python', badgeLabel: 'Python', ...LANGUAGE_STYLES.neutral};
  }

  if (clean === 'sql' || clean === 'postgres' || clean === 'postgresql') {
    return {prismLang: 'sql', badgeLabel: 'SQL', ...LANGUAGE_STYLES.neutral};
  }

  if (['docker', 'dockerfile'].includes(clean)) {
    return {prismLang: 'docker', badgeLabel: 'Docker', ...LANGUAGE_STYLES.bash};
  }

  if (['html', 'markup', 'xml', 'svg'].includes(clean)) {
    return {prismLang: 'markup', badgeLabel: 'HTML / XML', ...LANGUAGE_STYLES.java};
  }

  if (clean === 'go' || clean === 'golang') {
    return {prismLang: 'go', badgeLabel: 'Go', ...LANGUAGE_STYLES.bash};
  }

  if (clean === 'rust' || clean === 'rs') {
    return {prismLang: 'rust', badgeLabel: 'Rust', ...LANGUAGE_STYLES.java};
  }

  if (clean === 'graphql' || clean === 'gql') {
    return {prismLang: 'graphql', badgeLabel: 'GraphQL', ...LANGUAGE_STYLES.json};
  }

  if (Prism.languages[clean]) {
    return {
      prismLang: clean,
      badgeLabel: clean.toUpperCase(),
      ...LANGUAGE_STYLES.neutral
    };
  }

  return {
    prismLang: 'text',
    badgeLabel: clean ? clean.toUpperCase() : 'Benchmark / Diagram',
    ...LANGUAGE_STYLES.neutral
  };
}

function CodeBlock({
  className,
  children
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const rawCode = String(children ?? '').replace(/\n$/, '');
  const meta = normalizeLanguage(className || '');

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`my-5 max-w-full overflow-hidden rounded-xl border bg-[#0b0e14] text-zinc-100 shadow-sm ${meta.borderClasses}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#111622] px-3.5 py-2">
        <span
          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${meta.badgeClasses}`}
        >
          {meta.badgeLabel}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="min-h-[36px] rounded border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-200 transition hover:bg-white/15 hover:text-white"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <Highlight
        prism={Prism}
        theme={themes.nightOwl}
        code={rawCode}
        language={meta.prismLang as never}
      >
        {({style, tokens, getLineProps, getTokenProps}) => {
          const {backgroundColor: _ignoredBg, background: _ignoredGrad, ...safeStyle} =
            style || {};

          return (
            <pre
              style={safeStyle}
              className="max-w-full overflow-x-auto bg-transparent px-3.5 py-4 font-mono text-xs leading-6 sm:px-4 sm:text-[13px]"
            >
              <div className="min-w-fit space-y-0.5">
                {tokens.map((line, i) => {
                  const {key: _lineKey, className: lineClass, ...restLineProps} =
                    getLineProps({line});
                  const isEmptyLine =
                    line.length === 1 && line[0]?.empty;

                  return (
                    <div
                      key={i}
                      {...restLineProps}
                      className={`grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-4 ${lineClass || ''
                        }`}
                    >
                      <span className="select-none pr-2 text-right font-mono text-[11px] tabular-nums text-zinc-500">
                        {i + 1}
                      </span>
                      <span className="whitespace-pre">
                        {isEmptyLine
                          ? '\u00A0'
                          : line.map((token, key) => {
                            const {
                              key: _tokKey,
                              className: tokClass,
                              ...restTokenProps
                            } = getTokenProps({token});
                            return (
                              <span
                                key={key}
                                {...restTokenProps}
                                className={tokClass}
                              />
                            );
                          })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </pre>
          );
        }}
      </Highlight>
    </div>
  );
}

function estimateReadTimeMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function getIssueImage(issue: NewsletterIssue): string | null {
  const source = issue.bodyMarkdown || issue.body || '';
  const markdownImage = source.match(/!\[[^\]]*\]\(\s*(https?:\/\/[^\s)]+)/i);
  if (markdownImage?.[1]) return markdownImage[1];
  const htmlImage = source.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (htmlImage?.[1]) return htmlImage[1];
  return null;
}

function normalizeIssueList(rawIssues: NewsletterIssue[]): NewsletterIssue[] {
  return rawIssues.map((issue) => ({
    ...issue,
    topics: issue.topics?.length ? issue.topics : inferIssueTopics(issue),
    companionLinks: dedupeCompanionLinks(issue.companionLinks ?? [])
  }));
}

function readCachedPayload(): {payload: CachedNewsletterPayload | null; isFresh: boolean} {
  if (typeof window === 'undefined') return {payload: null, isFresh: false};
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {payload: null, isFresh: false};
    const parsed = JSON.parse(raw) as CachedNewsletterPayload;
    if (
      !Array.isArray(parsed?.issues) ||
      parsed.issues.length === 0 ||
      typeof parsed.savedAt !== 'number'
    ) {
      return {payload: null, isFresh: false};
    }
    const age = Date.now() - parsed.savedAt;
    return {
      payload: {
        ...parsed,
        issues: normalizeIssueList(parsed.issues)
      },
      isFresh: age >= 0 && age < CACHE_MAX_AGE_MS
    };
  } catch {
    return {payload: null, isFresh: false};
  }
}

function writeCachedPayload(payload: CachedNewsletterPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function NewsletterSection() {
  const [issues, setIssues] = useState<NewsletterIssue[]>(() =>
    normalizeIssueList(NEWSLETTER_ISSUES)
  );
  const [sourceLabel, setSourceLabel] = useState<string>('built-in');
  const [substackUrl, setSubstackUrl] = useState<string>(SUBSTACK_PUBLICATION_URL);
  const [selectedSlug, setSelectedSlug] = useState<string>(NEWSLETTER_ISSUES[0]?.slug ?? '');
  const [selectedTopic, setSelectedTopic] = useState<NewsletterTopic>('All Topics');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const loadIssues = useCallback(async (forceRefresh = false) => {
    const {payload: cached, isFresh} = readCachedPayload();

    if (cached && !forceRefresh) {
      setIssues(cached.issues);
      setSourceLabel(
        isFresh ? `${cached.source} · cached` : `${cached.source} · stale-revalidate`
      );
      if (cached.substackUrl?.trim()) {
        setSubstackUrl(cached.substackUrl.trim());
      }
      setLastSyncedAt(cached.fetchedAt || new Date(cached.savedAt).toISOString());
      setSelectedSlug((prev) =>
        cached.issues.some((i) => i.slug === prev) ? prev : cached.issues[0].slug
      );
      if (isFresh) {
        return;
      }
    }

    setRefreshing(true);
    try {
      const res = await fetch(`/api/newsletter/issues?_t=${Date.now()}`, {
        cache: 'no-store'
      });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data?.issues) || data.issues.length === 0) return;

      const normalizedIssues = normalizeIssueList(data.issues);
      const nextSource = typeof data?.source === 'string' ? data.source : 'live';
      const nextSubstackUrl =
        typeof data?.substackUrl === 'string' && data.substackUrl.trim()
          ? data.substackUrl.trim()
          : SUBSTACK_PUBLICATION_URL;
      const fetchedTimestamp =
        typeof data?.fetchedAt === 'string' ? data.fetchedAt : new Date().toISOString();

      setIssues(normalizedIssues);
      setSourceLabel(nextSource);
      setSubstackUrl(nextSubstackUrl);
      setLastSyncedAt(fetchedTimestamp);
      setSelectedSlug((prev) =>
        normalizedIssues.some((i) => i.slug === prev) ? prev : normalizedIssues[0].slug
      );

      writeCachedPayload({
        savedAt: Date.now(),
        issues: normalizedIssues,
        source: nextSource,
        substackUrl: nextSubstackUrl,
        fetchedAt: fetchedTimestamp
      });
    } catch {
      if (cached) {
        setIssues(cached.issues);
        setSourceLabel(`${cached.source} · offline-cache`);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadIssues(false);
  }, [loadIssues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      const issueTopics = issue.topics?.length ? issue.topics : inferIssueTopics(issue);
      const matchesTopic =
        selectedTopic === 'All Topics' || issueTopics.includes(selectedTopic);

      if (!matchesTopic) return false;
      if (!q) return true;

      const searchable = [
        `issue #${issue.issueNumber}`,
        issue.subject,
        issue.previewText,
        issue.theme,
        issue.body,
        ...issueTopics
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(q);
    });
  }, [issues, selectedTopic, searchQuery]);

  useEffect(() => {
    if (filteredIssues.length > 0 && !filteredIssues.some((i) => i.slug === selectedSlug)) {
      setSelectedSlug(filteredIssues[0].slug);
    }
  }, [filteredIssues, selectedSlug]);

  const activeIndex = useMemo(() => {
    const idx = filteredIssues.findIndex((issue) => issue.slug === selectedSlug);
    return idx >= 0 ? idx : 0;
  }, [filteredIssues, selectedSlug]);

  const activeIssue = filteredIssues[activeIndex] ?? null;
  const headingText = activeIssue?.subject || activeIssue?.theme || 'Untitled Issue';
  const readMinutes = activeIssue ? estimateReadTimeMinutes(activeIssue.body) : 1;

  const primaryArticleUrl = useMemo(() => {
    const substackLink = activeIssue?.companionLinks?.find((l) =>
      l.href.includes('substack.com')
    );
    return substackLink?.href || substackUrl;
  }, [activeIssue, substackUrl]);

  const substackHost = useMemo(() => {
    try {
      return new URL(substackUrl).host;
    } catch {
      return 'mojibmohammad.substack.com';
    }
  }, [substackUrl]);

  const visibleCompanionLinks = useMemo(() => {
    if (!activeIssue) return [];
    return dedupeCompanionLinks(activeIssue.companionLinks ?? []);
  }, [activeIssue]);

  async function handleCopyArticleLink() {
    try {
      await navigator.clipboard.writeText(primaryArticleUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  }

  function selectIssue(slug: string) {
    setSelectedSlug(slug);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.requestAnimationFrame(() => {
      document.getElementById('newsletter-reader')?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  }

  return (
    <section
      id="newsletter"
      className="glass-panel mt-10 min-w-0 scroll-mt-20 space-y-5 rounded-3xl p-4 sm:mt-14 sm:space-y-7 sm:p-8"
    >
      <div
        data-reveal
        className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="min-w-0 max-w-2xl">
          <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 sm:text-xs">
            <span>03 · Substack Newsletter</span>
            <span>·</span>
            <span>{issues.length} {issues.length === 1 ? 'issue' : 'issues'}</span>
            <span>·</span>
            <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-zinc-800 dark:bg-white/10 dark:text-zinc-200">
              {sourceLabel}
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
            System Design &amp; Full-Stack Web Notes on Substack
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 sm:text-sm">
            Practical breakdowns from zero on system design, web engineering, and real-world
            trade-offs—published directly on{' '}
            <a
              href={substackUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all font-medium underline underline-offset-4 hover:text-zinc-950 dark:hover:text-white sm:break-normal"
            >
              {substackHost}
            </a>
            .
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() => void loadIssues(true)}
            disabled={refreshing}
            className="glass-button flex min-h-[44px] w-full items-center justify-center rounded-lg px-3.5 py-2.5 text-xs font-medium text-zinc-800 disabled:opacity-50 dark:text-zinc-200 sm:w-auto"
          >
            {refreshing ? 'Syncing...' : 'Sync Feed'}
          </button>
          <a
            href={substackUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:w-auto"
          >
            Subscribe on Substack →
          </a>
        </div>
      </div>

      {/* Search & Topic Filter Bar */}
      <div
        data-reveal
        className="min-w-0 space-y-3 border-t border-zinc-200/80 pt-4 dark:border-white/10 sm:pt-5"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="newsletter-search" className="sr-only">
              Search newsletter issues
            </label>
            <input
              id="newsletter-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues (caching, queues, Spring Boot, latency)..."
              className="min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white/70 px-3.5 py-2 text-sm text-zinc-900 backdrop-blur-sm placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none dark:border-white/15 dark:bg-zinc-950/50 dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 sm:justify-end">
            <span>
              {filteredIssues.length} of {issues.length} matching
            </span>
            {(searchQuery || selectedTopic !== 'All Topics') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTopic('All Topics');
                }}
                className="min-h-[36px] px-1 underline underline-offset-4 hover:text-zinc-900 dark:hover:text-white"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {TOPIC_FILTERS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`min-h-[38px] shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition ${active
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                  : 'border border-zinc-300/80 bg-white/85 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-white/15 dark:bg-zinc-950/75 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white'
                  }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Article Card Grid */}
      {filteredIssues.length > 0 && (
        <div className="grid gap-3 border-t border-zinc-200/80 pt-4 dark:border-white/10 sm:grid-cols-2 sm:pt-5 xl:grid-cols-3">
          {filteredIssues.map((issue, index) => {
            const isSelected = issue.slug === activeIssue?.slug;
            const image = issue.image || getIssueImage(issue);
            const primaryTopic = issue.topics?.[0];
            return (
              <button
                key={issue.slug}
                type="button"
                onClick={() => selectIssue(issue.slug)}
                data-reveal
                style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                  isSelected
                    ? 'border-sky-400/60 bg-white/70 ring-1 ring-sky-400/40 dark:border-sky-400/40 dark:bg-white/[0.08]'
                    : 'border-zinc-200/80 bg-white/50 hover:border-zinc-300 hover:bg-white/70 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.07]'
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-sky-400/25 via-violet-400/20 to-emerald-400/20">
                  {image ? (
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden px-4">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:20px_20px]"
                      />
                      <span className="relative rounded-md border border-white/25 bg-white/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-800 backdrop-blur-sm dark:text-zinc-100">
                        System Design Notes
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <span>~{estimateReadTimeMinutes(issue.body)} min read</span>
                    {primaryTopic && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{primaryTopic}</span>
                      </>
                    )}
                  </div>
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-950 dark:text-white">
                    {issue.subject || issue.theme}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {issue.previewText}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-1 font-mono text-[11px] font-medium text-sky-600 dark:text-sky-400">
                    Read issue →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Reader or Empty Filter State */}
      {!activeIssue ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white/70 p-6 text-center dark:border-white/15 dark:bg-zinc-950/60 sm:p-8">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No issues match your current search or topic filter.
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Try clearing your search query or switching back to All Topics.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedTopic('All Topics');
            }}
            className="mt-4 min-h-[44px] rounded-lg bg-zinc-900 px-4 py-2 text-xs font-medium text-white dark:bg-white dark:text-zinc-950"
          >
            Show All Issues
          </button>
        </div>
      ) : (
        <article
          id="newsletter-reader"
          className="glass-inset min-w-0 scroll-mt-24 overflow-x-hidden rounded-2xl p-4 sm:p-7"
        >
          <div className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 dark:border-white/10 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 sm:text-xs">
                <span>~{readMinutes} min read</span>
                {lastSyncedAt && (
                  <>
                    <span>·</span>
                    <span>Synced {new Date(lastSyncedAt).toLocaleTimeString()}</span>
                  </>
                )}
              </div>
              <h3 className="text-base font-semibold leading-snug tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                {headingText}
              </h3>
              <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
                {activeIssue.previewText}
              </p>
              {activeIssue.topics && activeIssue.topics.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeIssue.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-300"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => void handleCopyArticleLink()}
              className="flex min-h-[40px] w-full shrink-0 items-center justify-center rounded-lg border border-zinc-300/80 bg-zinc-50 px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 dark:border-white/15 dark:bg-white/[0.05] dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white sm:w-auto"
            >
              {copiedLink ? 'Link Copied' : 'Copy Link'}
            </button>
          </div>

          <div className="mx-auto mt-5 min-w-0 max-w-3xl">
            {activeIssue.bodyMarkdown ? (
              <div className="article-prose min-w-0">
                <ReactMarkdown
                  rehypePlugins={[[rehypeSanitize, SANITIZE_SCHEMA]]}
                  components={{
                    pre: ({children}) => <>{children}</>,
                    code: ({className, children, ...props}) => {
                      const isFenced =
                        Boolean(className) || String(children ?? '').includes('\n');
                      if (isFenced) {
                        return <CodeBlock className={className}>{children}</CodeBlock>;
                      }
                      return (
                        <code
                          className="break-words rounded border border-zinc-200/90 bg-zinc-100 px-1.5 py-0.5 font-mono text-[12px] font-medium text-zinc-900 dark:border-white/10 dark:bg-white/10 dark:text-zinc-100 sm:text-[13px]"
                          {...props}
                        >
                          {children}
                        </code>
                      );
                    },
                    a: ({href, children}) => {
                      const isExternal = Boolean(href && /^https?:\/\//i.test(href));
                      return (
                        <a
                          href={href}
                          {...(isExternal
                            ? {target: '_blank', rel: 'noreferrer'}
                            : {})}
                        >
                          {children}
                        </a>
                      );
                    },
                    img: ({src, alt, title}) => (
                      <figure className="my-5 max-w-full">
                        <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-zinc-100/70 dark:border-white/15 dark:bg-zinc-900/70">
                          <img
                            src={src}
                            alt={alt || title || activeIssue.subject}
                            loading="lazy"
                            className="block h-auto max-h-[520px] w-full object-contain"
                          />
                        </div>
                        {(alt || title) && (
                          <figcaption className="mt-2 text-center font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                            {title || alt}
                          </figcaption>
                        )}
                      </figure>
                    )
                  }}
                >
                  {activeIssue.bodyMarkdown}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="whitespace-pre-line text-sm leading-7 text-zinc-800 dark:text-zinc-300 sm:text-[15px]">
                {activeIssue.body}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-zinc-200/80 pt-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-2.5">
              {visibleCompanionLinks.map((link, index) => (
                <a
                  key={`${link.href}-${index}`}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-300/80 bg-zinc-100/90 px-3.5 py-2 text-xs font-medium text-zinc-900 transition hover:bg-zinc-200/80 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.12] sm:min-h-[40px] sm:justify-start sm:py-1.5"
                >
                  {link.label} →
                </a>
              ))}
            </div>

            {filteredIssues.length > 1 && (
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSlug(filteredIssues[Math.max(0, activeIndex - 1)].slug)
                  }
                  disabled={activeIndex === 0}
                  className="min-h-[44px] rounded-lg border border-zinc-300/80 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10 sm:min-h-[38px]"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedSlug(
                      filteredIssues[Math.min(filteredIssues.length - 1, activeIndex + 1)].slug
                    )
                  }
                  disabled={activeIndex === filteredIssues.length - 1}
                  className="min-h-[44px] rounded-lg border border-zinc-300/80 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-40 dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10 sm:min-h-[38px]"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </article>
      )}
    </section>
  );
}