import { NextResponse } from 'next/server';
import {
  dedupeCompanionLinks,
  inferIssueTopics,
  NEWSLETTER_ISSUES,
  NewsletterIssue,
  SUBSTACK_DEFAULT_FEED_URL,
  SUBSTACK_PUBLICATION_URL,
} from '@/data/newsletter';
import TurndownService from 'turndown';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function isValidIssueList(data: unknown): data is NewsletterIssue[] {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as NewsletterIssue).slug === 'string' &&
        typeof (item as NewsletterIssue).subject === 'string' &&
        typeof (item as NewsletterIssue).body === 'string',
    )
  );
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    )
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

function stripCdata(input: string): string {
  return input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1');
}

function stripHtmlToText(htmlOrCdata: string): string {
  const withoutCdata = stripCdata(htmlOrCdata);
  const withBreaks = withoutCdata
    .replace(/<\/?(p|br|div|h1|h2|h3|h4|li|ul|ol|blockquote)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(withBreaks)
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractCodeLanguage(
  el: Element | null,
  parent: Element | null,
): string {
  const candidates = [
    el?.getAttribute('class') || '',
    parent?.getAttribute('class') || '',
    parent?.parentElement?.getAttribute('data-attrs') || '',
    el?.parentElement?.getAttribute('data-attrs') || '',
  ];

  for (const raw of candidates) {
    const decoded = raw.replace(/&quot;/g, '"').replace(/&#34;/g, '"');

    const classMatch = decoded.match(/\blanguage-([a-z0-9_-]+)\b/i);
    if (classMatch?.[1]) {
      return classMatch[1].toLowerCase();
    }

    const jsonLangMatch = decoded.match(/"language"\s*:\s*"([a-z0-9_-]+)"/i);
    if (jsonLangMatch?.[1]) {
      return jsonLangMatch[1].toLowerCase();
    }
  }

  return '';
}

function createSubstackTurndown(): TurndownService {
  const td = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
  });

  // Resolve the best possible image source (handles Substack lazy-loading).
  function pickImageSrc(node: Element): string {
    const srcset = (
      node.getAttribute('srcset') ||
      node.getAttribute('data-srcset') ||
      ''
    ).trim();
    const fromSrcset = srcset
      ? srcset.split(',')[0].trim().split(/\s+/)[0]
      : '';
    const direct = (node.getAttribute('src') || '').trim();
    if (direct && !direct.startsWith('data:')) return direct;
    const lazy = (node.getAttribute('data-src') || '').trim();
    if (lazy) return lazy;
    return fromSrcset;
  }

  // Remove Substack inline subscribe forms & widgets
  td.addRule('removeSubstackSubscribeWidget', {
    filter: (node) => {
      if (node.nodeName !== 'DIV') return false;
      const cls = node.getAttribute('class') || '';
      const comp = node.getAttribute('data-component-name') || '';
      return (
        cls.includes('subscription-widget') || comp.includes('SubscribeWidget')
      );
    },
    replacement: () => '',
  });

  // Drop leftover interactive form controls that carry no article content
  td.addRule('removeFormControls', {
    filter: (node) =>
      ['INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'SVG'].includes(node.nodeName),
    replacement: () => '',
  });

  // Preserve fenced code blocks + detected language (java, bash, yaml, etc.)
  td.addRule('fencedCodeWithLang', {
    filter: (node) =>
      node.nodeName === 'PRE' ||
      (node.nodeName === 'DIV' &&
        (node.getAttribute('class') || '').includes('highlighted_code_block')),
    replacement: (_content, node) => {
      const el = node as HTMLElement;
      const codeEl = el.querySelector('code');
      const preEl = el.nodeName === 'PRE' ? el : el.querySelector('pre');
      const rawText = (
        codeEl?.textContent ||
        preEl?.textContent ||
        el.textContent ||
        ''
      ).replace(/\n+\$/, '');

      if (!rawText.trim()) return '';

      const lang = extractCodeLanguage(codeEl, preEl || el);
      const fence = rawText.includes('```') ? '````' : '```';
      return `\n\n${fence}${lang}\n${rawText}\n${fence}\n\n`;
    },
  });

  // Preserve image alt text and caption cleanly
  td.addRule('figureWithCaption', {
    filter: 'figure',
    replacement: (_content, node) => {
      const fig = node as HTMLElement;
      const img = fig.querySelector('img');
      if (!img) return _content;

      const src = pickImageSrc(img);
      if (!src) return '';

      const figcaption = (
        fig.querySelector('figcaption')?.textContent || ''
      ).trim();
      const alt = (
        img.getAttribute('alt') ||
        figcaption ||
        'Screenshot'
      ).trim();
      const captionPart = figcaption ? `\n*${figcaption}*` : '';

      return `\n\n![${alt}](${src})${captionPart}\n\n`;
    },
  });

  // Handle bare images that are not wrapped in a <figure>
  td.addRule('imageWithSources', {
    filter: 'img',
    replacement: (_content, node) => {
      const img = node as HTMLElement;
      const src = pickImageSrc(img);
      if (!src) return '';
      const alt = (img.getAttribute('alt') || '').trim();
      const title = (img.getAttribute('title') || '').trim();
      const titlePart = title ? ` "${title.replace(/"/g, '\\"')}"` : '';
      return `\n\n![${alt}](${src}${titlePart})\n\n`;
    },
  });

  return td;
}

const substackTurndown = createSubstackTurndown();

function htmlToSubstackMarkdown(htmlOrCdata: string): string {
  const withoutCdata = stripCdata(htmlOrCdata).trim();
  if (!withoutCdata) return '';

  // Remove <script>, <style>, <iframe>, <form> before Turndown conversion
  const cleanedHtml = withoutCdata.replace(
    /<(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\/\1>/gi,
    '',
  );

  return substackTurndown
    .turndown(cleanedHtml)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTag(block: string, tagNames: string[]): string {
  for (const tagName of tagNames) {
    const escaped = tagName.replace(/:/g, '\\:');
    const match = block.match(
      new RegExp(`<${escaped}\\b[^>]*>([\\s\\S]*?)</${escaped}>`, 'i'),
    );
    if (
      match &&
      typeof match[1] === 'string' &&
      stripHtmlToText(match[1]).length > 0
    ) {
      return match[1];
    }
  }
  return '';
}

function slugify(input: string, fallbackNumber: number): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `issue-${fallbackNumber}`;
}

function extractItemsFromXml(xml: string): string[] {
  const rssItems = Array.from(
    xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi),
  ).map((m) => m[1]);
  if (rssItems.length > 0) return rssItems;
  return Array.from(xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)).map(
    (m) => m[1],
  );
}

function parseSubstackRss(xml: string): NewsletterIssue[] {
  const itemBlocks = extractItemsFromXml(xml);
  const total = itemBlocks.length;

  return itemBlocks
    .map((itemXml, idx) => {
      const rawTitle = extractTag(itemXml, ['title', 'dc:title']);
      const decodedTitle = stripHtmlToText(rawTitle);

      const rawLink =
        extractTag(itemXml, ['link', 'guid']) ||
        (itemXml.match(/<link[^>]*href=["']([^"']+)["']/i)?.[1] ?? '');
      const link = stripHtmlToText(rawLink) || SUBSTACK_PUBLICATION_URL;

      const rawEncoded = extractTag(itemXml, [
        'content:encoded',
        'description',
        'summary',
        'content',
      ]);
      const bodyText = stripHtmlToText(rawEncoded);
      const bodyMarkdown = htmlToSubstackMarkdown(rawEncoded);
      const firstLine =
        bodyText
          .split('\n')
          .find((line) => line.trim().length > 0)
          ?.trim() || '';

      const rawDescription = stripHtmlToText(
        extractTag(itemXml, ['description', 'summary']),
      );

      const enclosureTag = itemXml.match(/<enclosure\b[^>]*>/i)?.[0] || '';
      const enclosureUrl =
        enclosureTag.match(/url=["']([^"']+)["']/i)?.[1] || '';
      const enclosureType =
        enclosureTag.match(/type=["']([^"']+)["']/i)?.[1] || '';
      const mediaUrl =
        itemXml.match(
          /<media:(?:content|thumbnail)\b[^>]*url=["']([^"']+)["']/i,
        )?.[1] || '';
      const imageUrl = decodeEntities(
        enclosureUrl && (!enclosureType || enclosureType.startsWith('image'))
          ? enclosureUrl
          : mediaUrl,
      );

      const title =
        decodedTitle ||
        (firstLine ? firstLine.slice(0, 80) : '') ||
        `Issue #${total - idx}`;

      const previewText =
        rawDescription.slice(0, 160) || firstLine.slice(0, 160) || title;
      const issueNumber = total - idx;

      const companionLinks = dedupeCompanionLinks([
        { label: 'Read on Substack', href: link },
        { label: 'All Substack Posts', href: SUBSTACK_PUBLICATION_URL },
        { label: 'GitHub (@mojib2014)', href: 'https://github.com/mojib2014' },
      ]);

      const baseIssue = {
        issueNumber,
        slug: `${slugify(title, issueNumber)}-${issueNumber}`,
        subject: title,
        previewText,
        theme: title,
        companionLinks,
        body: bodyText || previewText,
        ...(bodyMarkdown ? { bodyMarkdown } : {}),
        ...(imageUrl ? { image: imageUrl } : {}),
      };

      return {
        ...baseIssue,
        topics: inferIssueTopics(baseIssue),
      };
    })
    .filter((issue) => issue.subject.length > 0 || issue.body.length > 0);
}

function withCacheBust(urlString: string): string {
  try {
    const u = new URL(urlString);
    u.searchParams.set('_t', String(Date.now()));
    return u.toString();
  } catch {
    const sep = urlString.includes('?') ? '&' : '?';
    return `${urlString}${sep}_t=${Date.now()}`;
  }
}

export async function GET() {
  const feedUrl = process.env.NEWSLETTER_FEED_URL?.trim();
  const substackFeedUrl =
    process.env.SUBSTACK_FEED_URL?.trim() || SUBSTACK_DEFAULT_FEED_URL;

  const noStoreHeaders = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    Pragma: 'no-cache',
  };

  if (feedUrl) {
    try {
      const response = await fetch(withCacheBust(feedUrl), {
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
          'User-Agent':
            'Mozilla/5.0 (compatible; MojibPortfolioFeedReader/1.14)',
        },
      });

      if (response.ok) {
        const externalData = await response.json();
        const candidateList = Array.isArray(externalData)
          ? externalData
          : externalData?.issues;

        if (isValidIssueList(candidateList)) {
          const normalized = candidateList.map((issue) => ({
            ...issue,
            topics: issue.topics?.length
              ? issue.topics
              : inferIssueTopics(issue),
            companionLinks: dedupeCompanionLinks(issue.companionLinks ?? []),
          }));
          return NextResponse.json(
            {
              issues: normalized,
              source: 'json-feed',
              substackUrl: SUBSTACK_PUBLICATION_URL,
              fetchedAt: new Date().toISOString(),
            },
            { headers: noStoreHeaders },
          );
        }
      }
    } catch {
      // Fall through to Substack feed or built-in issues
    }
  }

  if (substackFeedUrl) {
    try {
      const response = await fetch(withCacheBust(substackFeedUrl), {
        cache: 'no-store',
        headers: {
          Accept:
            'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
          'Cache-Control': 'no-cache',
          'User-Agent':
            'Mozilla/5.0 (compatible; MojibPortfolioFeedReader/1.14)',
        },
      });

      if (response.ok) {
        const xml = await response.text();
        const parsedIssues = parseSubstackRss(xml);
        if (parsedIssues.length > 0) {
          return NextResponse.json(
            {
              issues: parsedIssues,
              source: 'substack-rss',
              substackUrl: SUBSTACK_PUBLICATION_URL,
              fetchedAt: new Date().toISOString(),
            },
            { headers: noStoreHeaders },
          );
        }
      }
    } catch {
      // Fall back cleanly to built-in issues
    }
  }

  return NextResponse.json(
    {
      issues: NEWSLETTER_ISSUES.map((issue) => ({
        ...issue,
        topics: issue.topics?.length ? issue.topics : inferIssueTopics(issue),
      })),
      source: 'built-in',
      substackUrl: SUBSTACK_PUBLICATION_URL,
      fetchedAt: new Date().toISOString(),
    },
    { headers: noStoreHeaders },
  );
}
