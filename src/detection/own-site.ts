// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Links to the brand's own site count as naming it, and the words a person reads are what the name is looked for in.
 * Same rule as the AI Brand Track app: an answer that links to the brand's own site names it. Only for a site of its own: a page on a shared host
 * ("facebook.com/x", "sites.google.com/view/x") gives no link rule, and an address inside another address does not count.
 */
import { detectBrandMention, stripMarkdown } from './brand-detection-utils.js';
import { getBrandDetectionOptions } from './brand-detection-config.js';
import { escapeRegex, sameName } from '../words.js';

/** "https://www.example.com/x" -> "example.com". Null when there is no usable address. */
export function ownDomainOf(url: string | null | undefined): string | null {
  const raw = url?.trim();
  if (!raw) return null;
  try {
    const host = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().replace(/^www\./, '');
    return host.includes('.') ? host : null;
  } catch {
    return null;
  }
}

/** The words a person reads: citation markers and link targets removed, so a cited URL is not counted as a mention. */
export function readableText(markdown: string): string {
  return stripMarkdown(markdown.replace(/\[\[\d+\]\]\([^)]*\)/g, ''))
    // A bare address goes, up to the space or the closing bracket that is not part of it.
    .replace(/https?:\/\/[^\s)\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SHARED_HOSTS = new Set([
  'facebook.com', 'm.facebook.com', 'instagram.com', 'linkedin.com', 'x.com', 'twitter.com', 'tiktok.com', 'youtube.com',
  'pinterest.com', 'sites.google.com', 'google.com', 'maps.google.com', 'business.google.com', 'yelp.com', 'tripadvisor.com',
  'etsy.com', 'amazon.com', 'ebay.com', 'medium.com', 'substack.com', 'linktr.ee', 'github.com', 'notion.site',
  'wordpress.com', 'wixsite.com', 'blogspot.com', 'squarespace.com', 'shopify.com', 'hitta.se', 'eniro.se', 'allabolag.se',
]);

/** The host whose links count for the brand, or null (no address, or a page on a shared host). */
export function ownSiteHost(url: string | null | undefined): string | null {
  const host = ownDomainOf(url);
  if (!host) return null;
  return SHARED_HOSTS.has(host) ? null : host;
}

function ownSiteAddress(domain: string): RegExp {
  return new RegExp(`(?:^|[\\s(\\[<"'“‘]|//)(?:[\\p{L}\\p{N}-]+\\.)*${escapeRegex(domain)}(?=$|[/?#:\\s)\\]>"'”’,;!]|\\.(?![\\p{L}\\p{N}]))`, 'iu');
}

/** True when the answer links to the brand's own site: in its text, or among the pages it cites. */
export function linksToOwnSite(markdown: string, url: string | null | undefined, sources?: readonly { url?: string | null; domain?: string | null }[] | null): boolean {
  const domain = ownSiteHost(url);
  if (!domain) return false;
  if (ownSiteAddress(domain).test(markdown)) return true;
  return (sources ?? []).some((s) => {
    const host = (s?.url ? ownDomainOf(s.url) : null) ?? (s?.domain ? s.domain.toLowerCase().replace(/^www\./, '') : null);
    return !!host && (host === domain || host.endsWith(`.${domain}`));
  });
}

/** The brand being counted: its name, other names it goes by (an approved short name is one), and its site. */
export interface OwnBrand {
  name: string;
  aliases?: readonly string[] | null;
  /** The brand's site, e.g. "https://example.com". */
  url?: string | null;
}

/** Every name an answer is counted on: the name and its aliases, each once (compared without case or apostrophe mark). */
export function brandNamesFor(brand: OwnBrand): string[] {
  const out: string[] = [];
  const push = (n: unknown) => {
    if (typeof n !== 'string') return;
    const t = n.trim();
    if (t.length > 1 && !out.some((o) => sameName(o, t))) out.push(t);
  };
  push(brand.name);
  (brand.aliases ?? []).forEach(push);
  return out;
}

type SourceLike = { url?: string | null; domain?: string | null };

/**
 * The one rule, for every engine: does this answer (as saved: its markdown and the pages it cites) name the brand?
 * Yes when one of its names stands in the words a person reads, or when the answer links to the brand's own site.
 */
export function ownBrandNamedIn(markdown: string | null | undefined, brand: OwnBrand, sources?: readonly SourceLike[] | null): boolean {
  if (!markdown) return false;
  const text = readableText(markdown);
  if (brandNamesFor(brand).some((n) => detectBrandMention(text, n, getBrandDetectionOptions(n)).mentioned)) return true;
  return linksToOwnSite(markdown, brand.url, sources);
}

/**
 * Saved answers with `brandMentioned` set again by the rule above, from their saved text. No network call and no key:
 * a run saved earlier (or counted with an older rule) can be counted again with today's rule. Answers without text keep
 * their flag. Returns new objects; the input is not changed.
 */
export function recountOwnBrand<T extends { response?: string | null; brandMentioned?: boolean; sources?: readonly SourceLike[] | null }>(responses: readonly T[], brand: OwnBrand): T[] {
  return responses.map((r) => (typeof r.response !== 'string' || !r.response ? r : { ...r, brandMentioned: ownBrandNamedIn(r.response, brand, r.sources) }));
}
