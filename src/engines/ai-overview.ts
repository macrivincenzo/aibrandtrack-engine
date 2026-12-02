// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Google's AI Overviews: what was shown for each question, and which links in an answer are cited pages.
 *
 * Google shows an AI Overview for some searches and not for others. A question without one is a fact about that
 * question, not a "0 %": it has no answer row, so it is in no count. A read that failed is a third thing (we don't
 * know). A result saved without the per-question record (`aiOverviews` missing) says nothing about its gaps.
 */
import type { AiOverviewRead, AiOverviewStatus } from '../types.js';
import { isCitation } from './engines.js';

export interface AiOverviewSummary {
  /** Questions read on Google. */
  asked: number;
  shown: number;
  notShown: number;
  failed: number;
}

function normalize(prompt: string | undefined) {
  return (prompt ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function isRead(r: unknown): r is AiOverviewRead {
  const o = r as Partial<AiOverviewRead> | null;
  return !!o && typeof o.prompt === 'string' && (o.status === 'shown' || o.status === 'not_shown' || o.status === 'failed');
}

/** The saved per-question record, or null when there is none (saved before it existed, or Google wasn't read). */
export function aiOverviewReads(saved: unknown): AiOverviewRead[] | null {
  if (!Array.isArray(saved)) return null;
  const reads = saved.filter(isRead);
  return reads.length > 0 ? reads : null;
}

/** What Google showed for this question, or null when nothing is known about it. */
export function aiOverviewStatusFor(saved: unknown, prompt: string): AiOverviewStatus | null {
  const key = normalize(prompt);
  return aiOverviewReads(saved)?.find((r) => normalize(r.prompt) === key)?.status ?? null;
}

export function aiOverviewSummary(saved: unknown): AiOverviewSummary | null {
  const reads = aiOverviewReads(saved);
  if (!reads) return null;
  const count = (s: AiOverviewStatus) => reads.filter((r) => r.status === s).length;
  return { asked: reads.length, shown: count('shown'), notShown: count('not_shown'), failed: count('failed') };
}

// ---------- the text and the cited pages, as Google hands them over ----------

/** Google's own redirect link for a cited page (https://google.com/goto?url=<opaque>): the page's address is not in it. */
export function isGoogleRedirect(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    return /^(www\.)?google\.[a-z.]{2,6}$/.test(u.hostname.toLowerCase()) && u.pathname === '/goto';
  } catch {
    return false;
  }
}

/**
 * A link to Google's own search or shopping pages (google.com/search, google.com/shopping, shopping.google.com, on any
 * country domain): the product cards and "search for this" links Google puts inside an answer. Seen live 2026-11-28:
 * five product cards in one AI Overview, each a link to www.google.com/search. They are Google's own pages, not a site
 * the answer cites, so they are shown as "Google product card or search" and are in no count of cited sites.
 * Google Maps, News and Images on their own hosts (maps.google.<tld>, news.google.<tld>, images.google.<tld>) are
 * Google's own pages in the same way: not a cited site, shown as "Google page".
 * Other Google hosts (support.google.com, developers.google.com, cloud.google.com …) are ordinary sites with pages of
 * their own and stay cited pages.
 */
export function isGoogleOwnLink(url: string | undefined): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    return /^(?:www\.|shopping\.|maps\.|news\.|images\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/.test(u.hostname.toLowerCase()) && u.pathname !== '/goto';
  } catch {
    return false;
  }
}

/** The words written where a site's name would stand, for a link to Google's own search or shopping pages. */
export const GOOGLE_OWN_LINK_LABEL = 'Google product card or search';
/**
 * And for any other page of Google's own (Maps, News, Images, the front page): not a product card, so not called one.
 * Everything on maps., news. and images.google.<tld> gets this label, whatever its path (news.google.com/search too).
 */
export const GOOGLE_PAGE_LABEL = 'Google page';

export function googleOwnLinkLabel(url: string | undefined): string {
  try {
    const u = new URL(url ?? '');
    if (/^(?:maps|news|images)\./.test(u.hostname.toLowerCase())) return GOOGLE_PAGE_LABEL;
    const searchOrShopping = /^shopping\./.test(u.hostname.toLowerCase()) || /^\/(search|shopping)(\/|$)/.test(u.pathname);
    return searchOrShopping ? GOOGLE_OWN_LINK_LABEL : GOOGLE_PAGE_LABEL;
  } catch {
    return GOOGLE_PAGE_LABEL;
  }
}

/**
 * Is this the address of a page some site published, the only thing that counts as a cited site? Not Google's redirect
 * link (the page's address is not in it) and not a link to Google's own search or shopping pages. One rule for every
 * count of cited sites.
 */
export function isCitedSite(url: string | undefined): boolean {
  return !!url && !isGoogleRedirect(url) && !isGoogleOwnLink(url);
}

/** The sources that count as cited sites, also for an answer saved before the others were kept apart. */
export function countableSources<T extends { url?: string }>(sources: T[] | undefined | null): T[] {
  return (sources ?? []).filter((x) => isCitedSite(x?.url));
}

/**
 * The cited sites of one answer, for everything counted as "cited". Only answers read from the screen and
 * Perplexity's answers cite pages they used (isCitation). An address Claude writes in its answer comes from memory, so
 * it is not a citation and is not counted.
 */
export function citedSourcesOf<T extends { url?: string }>(r: { provider?: string; answerSource?: string; sources?: T[] | null }): T[] {
  return isCitation(r) ? countableSources(r.sources) : [];
}

/** "www.example.net" → "example.net"; a site name ("Example News", "U.S. Chamber of Commerce") → null. */
export function hostNameOf(name: string | undefined): string | null {
  const t = (name ?? '').trim().toLowerCase().replace(/^www\./, '');
  return /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(t) ? t : null;
}

/**
 * Google marks the passage it highlights in an AI Overview with a label for screen readers, and the label comes along
 * in the text: "[Highlight start] … [Highlight end]", and the same labels in Swedish, often inside a code span (live
 * 2026-11-28, all five reads). A person sees a highlighted passage, not these words, so they are taken out; the
 * passage itself stays word for word. Other languages' labels are not known and are left as they are.
 */
const HIGHLIGHT_START = '\\[(?:Highlight start|Start på markering)\\]';
const HIGHLIGHT_END = '\\[(?:Highlight end|Slut på markering)\\]';

export function cleanAiOverviewText(markdown: string): string {
  return (
    markdown
      // "` [Highlight start] passage [Highlight end] `" → "passage"
      .replace(new RegExp('`[ \\t]*' + HIGHLIGHT_START + '[ \\t]*([^`\\n]*?)[ \\t]*' + HIGHLIGHT_END + '[ \\t]*`', 'gi'), '$1')
      // a label at the start of a line, or right before punctuation or the line's end, leaves nothing behind
      .replace(new RegExp('^([ \\t]*)' + HIGHLIGHT_START + '[ \\t]*', 'gim'), '$1')
      .replace(new RegExp('[ \\t]*' + HIGHLIGHT_END + '[ \\t]*(?=[.,;:!?)\\]]|$)', 'gim'), '')
      // anywhere else it leaves the one space between the words around it
      .replace(new RegExp('[ \\t]*(?:' + HIGHLIGHT_START + '|' + HIGHLIGHT_END + ')[ \\t]*', 'gi'), ' ')
  );
}

export interface CitedPage {
  /** Where the link goes: the page itself, or Google's redirect link to it. */
  href: string;
  title: string | null;
  /** The site: its domain when known, otherwise the name Google shows for it, otherwise null (nothing is guessed). */
  site: string | null;
  /** The domain, only when it is known for sure (never "google.com" for a redirect link). */
  domain: string | null;
}

/**
 * The pages an answer cites, for the list under the answer and for every count of them: the ones with a real address
 * first, then the ones Google hands over as its redirect link. An answer saved before the two were kept apart can have
 * those in `sources` with "google.com" as the domain; they are listed with their title only, never as google.com.
 * Links to Google's own search or shopping pages are not cited pages and are not in this list (googleOwnLinksOf).
 */
export function citedPagesOf(r: {
  sources?: Array<{ url?: string; title?: string; domain?: string; domainName?: string }>;
  sourcesViaGoogle?: Array<{ link?: string; title?: string; name?: string; domain?: string }>;
}): CitedPage[] {
  const out: CitedPage[] = [];
  const seen = new Set<string>();
  const add = (p: CitedPage) => {
    if (seen.has(p.href)) return;
    seen.add(p.href);
    out.push(p);
  };
  const later: CitedPage[] = [];
  for (const s of r.sources ?? []) {
    if (!s?.url) continue;
    const title = s.title?.trim() || null;
    if (isGoogleRedirect(s.url)) {
      later.push({ href: s.url, title, site: s.domainName?.trim() || null, domain: null });
      continue;
    }
    if (isGoogleOwnLink(s.url)) continue; // Google's own page: shown apart, never counted
    let domain = (s.domain ?? '').trim().toLowerCase().replace(/^www\./, '') || null;
    if (!domain) {
      try {
        domain = new URL(s.url).hostname.toLowerCase().replace(/^www\./, '');
      } catch {
        domain = null;
      }
    }
    add({ href: s.url, title, site: domain, domain });
  }
  for (const s of r.sourcesViaGoogle ?? []) {
    if (!s?.link) continue;
    const domain = hostNameOf(s.domain) ?? hostNameOf(s.name);
    add({ href: s.link, title: s.title?.trim() || null, site: domain ?? (s.name?.trim() || null), domain });
  }
  later.forEach(add);
  return out;
}

/**
 * The links to Google's own search or shopping pages in an answer (product cards, "search for this"): shown, never
 * counted. From the read's own field, and from `sources` on an answer saved before they were kept apart.
 */
export function googleOwnLinksOf(r: {
  sources?: Array<{ url?: string; title?: string }>;
  googleLinks?: Array<{ link?: string; title?: string }>;
}): Array<{ href: string; title: string | null; label: string }> {
  const out: Array<{ href: string; title: string | null; label: string }> = [];
  const seen = new Set<string>();
  const add = (href: string | undefined, title: string | undefined) => {
    if (!href || !isGoogleOwnLink(href) || seen.has(href)) return;
    seen.add(href);
    out.push({ href, title: title?.trim() || null, label: googleOwnLinkLabel(href) });
  };
  for (const g of r.googleLinks ?? []) add(g?.link, g?.title);
  for (const x of r.sources ?? []) add(x?.url, x?.title);
  return out;
}
