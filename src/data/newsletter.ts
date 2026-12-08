export const SUBSTACK_PUBLICATION_URL =
  process.env.NEXT_PUBLIC_SUBSTACK_URL || 'https://mojibmohammad.substack.com';

export const SUBSTACK_DEFAULT_FEED_URL =
  process.env.SUBSTACK_FEED_URL || 'https://mojibmohammad.substack.com/feed';

export type NewsletterTopic =
  | 'All Topics'
  | 'System Design'
  | 'Backend & Microservices'
  | 'Frontend & Web'
  | 'Engineering Craft';

export interface CompanionLink {
  label: string;
  href: string;
}

export interface NewsletterIssue {
  issueNumber: number;
  slug: string;
  subject: string;
  previewText: string;
  theme: string;
  topics?: NewsletterTopic[];
  companionLinks: CompanionLink[];
  body: string;
  bodyMarkdown?: string;
  image?: string;
}

export function dedupeCompanionLinks(links: CompanionLink[]): CompanionLink[] {
  const seenHrefs = new Set<string>();
  const result: CompanionLink[] = [];
  for (const link of links) {
    const normalizedHref = link.href.trim();
    if (!normalizedHref || seenHrefs.has(normalizedHref)) continue;
    seenHrefs.add(normalizedHref);
    result.push({ label: link.label, href: normalizedHref });
  }
  return result;
}

export function inferIssueTopics(
  issue: Pick<NewsletterIssue, 'subject' | 'previewText' | 'body' | 'theme'>,
): NewsletterTopic[] {
  const haystack =
    `${issue.subject} ${issue.previewText} ${issue.theme} ${issue.body}`.toLowerCase();
  const topics: NewsletterTopic[] = [];

  if (
    haystack.includes('system design') ||
    haystack.includes('caching') ||
    haystack.includes('queue') ||
    haystack.includes('architecture') ||
    haystack.includes('replication') ||
    haystack.includes('rate limit')
  ) {
    topics.push('System Design');
  }
  if (
    haystack.includes('java') ||
    haystack.includes('spring') ||
    haystack.includes('microservice') ||
    haystack.includes('api') ||
    haystack.includes('postgres') ||
    haystack.includes('mongo')
  ) {
    topics.push('Backend & Microservices');
  }
  if (
    haystack.includes('react') ||
    haystack.includes('angular') ||
    haystack.includes('javascript') ||
    haystack.includes('frontend') ||
    haystack.includes('web')
  ) {
    topics.push('Frontend & Web');
  }
  if (
    haystack.includes('debug') ||
    haystack.includes('mentor') ||
    haystack.includes('clarity') ||
    haystack.includes('simple') ||
    haystack.includes('trade-off') ||
    haystack.includes('tradeoff')
  ) {
    topics.push('Engineering Craft');
  }

  return topics.length > 0 ? topics : ['System Design', 'Engineering Craft'];
}

export const NEWSLETTER_ISSUES: NewsletterIssue[] = [
  {
    issueNumber: 1,
    slug: 'system-design-from-zero-how-real-world-architectures-fit-together',
    subject: 'How Real-World Architectures Fit Together',
    previewText:
      'A practical mental model for requests, state, caching, queues, and failure modes—without over-engineering.',
    theme: 'System Design Architecture',
    topics: ['System Design', 'Backend & Microservices', 'Engineering Craft'],
    companionLinks: dedupeCompanionLinks([
      {
        label: 'Read on Substack',
        href: 'https://mojibmohammad.substack.com/p/test-system-design',
      },
      { label: 'All Substack Posts', href: SUBSTACK_PUBLICATION_URL },
      { label: 'GitHub (@mojib2014)', href: 'https://github.com/mojib2014' },
    ]),
    body: `Hi there,

Welcome to the newsletter.

This series is dedicated to learning system design from the ground up and breaking down how real software systems behave when traffic grows, networks slow down, or components fail.

Too often, system design is taught as a collection of buzzwords or static boxes-and-arrows diagrams. In practice, every system is a set of trade-offs shaped by latency budgets, consistency requirements, read/write ratios, and operational complexity.

When designing or reviewing a system, it helps to walk through five core layers:
1. Client & Edge: Where requests enter the system—DNS, CDNs, TLS termination, rate limiting, and load balancing. Pushing static or cacheable content closer to users reduces round-trip latency and protects core services from traffic spikes.
2. API & Compute: Stateless services behind an API gateway or load balancer handle authentication, validation, and request routing. Keeping compute stateless makes horizontal scaling and rolling deployments much cleaner, while pushing session or durable state to dedicated stores.
3. Caching: Putting a cache (such as in-memory key-value storage or HTTP cache headers) in front of slow reads or repeated computations lowers database load and p99 latency. The hard part is never adding a cache—it is cache invalidation, stale reads, TTL tuning, and handling cache stampedes.
4. Asynchronous Queues & Workers: Not every step needs to block the user's request. Offloading tasks like notifications, media processing, batch exports, or downstream fan-out to a message queue or event stream absorbs bursts and smooths load—at the cost of eventual consistency, retries, and dead-letter queues.
5. Data Storage & Replication: Choosing between relational and non-relational stores, designing indexes and partitioning/sharding keys, and deciding between synchronous or asynchronous replication determine how your data scales and how you recover when a node goes down.

Quick question for you: Which topic would you like to tackle first—caching & rate limiting, async queues & idempotency, or a full architecture walkthrough like URL shortener / notification system / video streaming? Hit reply and let me know.

Best,
Mojib Mohammad`,
  },
];
