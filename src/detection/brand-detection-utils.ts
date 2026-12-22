// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
// Portions derived from FireGEO, Copyright (c) 2025 Mendable AI, MIT. See NOTICE.

/**
 * Enhanced brand detection utilities for accurate brand mention matching
 * Supports smart matching for ANY brand (small businesses, startups, enterprises)
 */

import { getBrandDetectionConfig } from './brand-detection-config.js';
// Word edges in every language: JavaScript's \b and \w only know a-z, so a name starting with Å, Ä or Ö was never
// found, a short name was found inside a longer word, and the cleaned name lost its non-ASCII letters.
import { WORD_START as S, WORD_END as E, decodeHtmlEntities, foldApostrophes, spellEdgeSymbols } from '../words.js';

/**
 * Patterns with Unicode classes cost about twice as much to build, and the same name's patterns are built for every
 * answer it is checked against (a weekly check reads ~40 answers for ~9 names), so each is built once and reused.
 * lastIndex is reset on every hand-out, so a global pattern always starts from the beginning.
 */
const compiled = new Map<string, RegExp>();
function rx(source: string, flags: string): RegExp {
  const key = `${flags}/${source}`;
  let re = compiled.get(key);
  if (!re) {
    if (compiled.size > 5000) compiled.clear();
    re = new RegExp(source, flags);
    compiled.set(key, re);
  }
  re.lastIndex = 0;
  return re;
}

/**
 * SMART BRAND MATCHING SYSTEM
 * Works for any brand - small bakeries to big enterprises!
 * 
 * Features:
 * 1. Parentheses extraction - "Amazon Web Services (AWS)" matches "AWS"
 * 2. Auto-abbreviation - "Best Bakery Shop" matches "BBS"
 * 3. Full name expansion - "AWS" matches "Amazon Web Services"
 * 4. Fuzzy matching - handles hyphens, spaces, special chars
 * 5. Suffix handling - ignores Inc, LLC, Ltd, etc.
 */

/**
 * Extracts abbreviations and full names from text with parentheses
 * e.g., "Amazon Web Services (AWS)" → { fullName: "Amazon Web Services", abbreviation: "AWS" }
 * e.g., "AWS (Amazon Web Services)" → { fullName: "Amazon Web Services", abbreviation: "AWS" }
 */
export function extractParenthesesVariations(text: string): { fullName: string; abbreviation: string }[] {
  const results: { fullName: string; abbreviation: string }[] = [];
  
  // Pattern 1: "Full Name (ABBREV)" - e.g., "Amazon Web Services (AWS)"
  // Letters in every language (\p{L}, \p{Lu}): [A-Za-z] cut a name starting with "Ö" after its first letter.
  const pattern1 = new RegExp('(\\p{L}[\\p{L}\\s&\\-.]+?)\\s*\\((\\p{Lu}{2,10})\\)', 'gu');
  let match;
  while ((match = pattern1.exec(text)) !== null) {
    results.push({
      fullName: match[1].trim(),
      abbreviation: match[2].trim()
    });
  }
  
  // Pattern 2: "ABBREV (Full Name)" - e.g., "AWS (Amazon Web Services)"
  const pattern2 = new RegExp(`${S}(\\p{Lu}{2,10})\\s*\\((\\p{L}[\\p{L}\\s&\\-.]+?)\\)`, 'gu');
  while ((match = pattern2.exec(text)) !== null) {
    results.push({
      fullName: match[2].trim(),
      abbreviation: match[1].trim()
    });
  }
  
  // Pattern 3: "Full Name - ABBREV" or "ABBREV - Full Name"
  const pattern3 = new RegExp(`(\\p{L}[\\p{L}\\s&]+?)\\s*[-–—]\\s*(\\p{Lu}{2,10})${E}`, 'gu');
  while ((match = pattern3.exec(text)) !== null) {
    results.push({
      fullName: match[1].trim(),
      abbreviation: match[2].trim()
    });
  }
  
  return results;
}

/**
 * Generates an abbreviation from a multi-word brand name
 * e.g., "Best Bakery Shop" → "BBS"
 * e.g., "Google Cloud Platform" → "GCP"
 */
export function generateAbbreviation(brandName: string): string[] {
  const words = brandName.trim().split(/\s+/).filter(w => w.length > 0);
  const abbreviations: string[] = [];
  
  if (words.length >= 2) {
    // First letter of each word (uppercase)
    const firstLetters = words.map(w => w.charAt(0).toUpperCase()).join('');
    if (firstLetters.length >= 2) {
      abbreviations.push(firstLetters);
    }
    
    // First letter of significant words (skip common words like "of", "the", "and")
    const skipWords = ['of', 'the', 'and', 'for', 'to', 'in', 'on', 'at', 'by', 'a', 'an'];
    const significantWords = words.filter(w => !skipWords.includes(w.toLowerCase()));
    if (significantWords.length >= 2) {
      const sigAbbrev = significantWords.map(w => w.charAt(0).toUpperCase()).join('');
      if (sigAbbrev !== firstLetters && sigAbbrev.length >= 2) {
        abbreviations.push(sigAbbrev);
      }
    }
  }
  
  return abbreviations;
}

/**
 * Checks if a short string could be an abbreviation of a longer string
 * e.g., isAbbreviationOf("AWS", "Amazon Web Services") → true
 */
export function isAbbreviationOf(short: string, long: string): boolean {
  if (short.length >= long.length) return false;
  
  const shortUpper = short.toUpperCase();
  const words = long.split(/\s+/).filter(w => w.length > 0);
  
  // Check if first letters match
  const firstLetters = words.map(w => w.charAt(0).toUpperCase()).join('');
  if (shortUpper === firstLetters) return true;
  
  // Check without common words
  const skipWords = ['of', 'the', 'and', 'for', 'to', 'in', 'on', 'at', 'by', 'a', 'an'];
  const significantWords = words.filter(w => !skipWords.includes(w.toLowerCase()));
  const sigFirstLetters = significantWords.map(w => w.charAt(0).toUpperCase()).join('');
  if (shortUpper === sigFirstLetters) return true;
  
  return false;
}

/** Company-form and generic last words: "Notion Labs" is also written "Notion" (smartBrandMatch, step 7). */
const COMMON_SUFFIXES = [
  'platform', 'services', 'solutions', 'cloud', 'tech', 'technologies',
  'software', 'systems', 'app', 'apps', 'inc', 'incorporated', 'llc', 
  'ltd', 'limited', 'corp', 'corporation', 'co', 'company', 'group',
  'labs', 'studio', 'studios', 'digital', 'online', 'web', 'net',
  'shop', 'store', 'market', 'hub', 'center', 'centre', 'pro', 'plus',
  // Swedish company forms (AB, HB, KB): dropped from the end of a name like the English ones.
  'ab', 'aktiebolag', 'hb', 'handelsbolag', 'kb', 'kommanditbolag',
];

/**
 * The edges of a name that begins or ends with a free-standing symbol (src/words.ts NAME_SYMBOLS). "& Other Stories"
 * counts only with no word right before the "&" ("Bread & other stories" is ordinary words), and a name ending in
 * " &" ("Oak &") only with no word right after it ("Oak & pine"). Every other name keeps the plain word edges.
 */
const LEAD = '(?<![\\p{L}\\p{N}]\\s*)';
const TRAIL = '(?![\\p{L}\\p{N}]|\\s+[\\p{L}\\p{N}])';
function nameEdges(name: string): { start: string; end: string } {
  const n = name.trim();
  return { start: /^[&+@]\s/.test(n) ? LEAD : S, end: /\s[&+@]$/.test(n) ? TRAIL : E };
}

/** True when `found` starts its first letter in the case `name` does, if the name's first letter is a capital. */
function sameCapital(found: string, name: string): boolean {
  const want = /\p{L}/u.exec(name)?.[0];
  if (!want || want === want.toLowerCase()) return true;
  const got = /\p{L}/u.exec(found)?.[0];
  return !!got && got !== got.toLowerCase();
}

/** A link or image keeps its words, and a space where it touches a letter: "Plausible[Plausible](url)" is two words. */
function spaced(text: string, offset: number, whole: string, inner: string): string {
  const before = text[offset - 1];
  const after = text[offset + whole.length];
  const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
  return `${isWord(before) ? ' ' : ''}${inner}${isWord(after) ? ' ' : ''}`;
}

function stripMarkdownOnce(text: string): string {
  return text
    // Images, also inside links ("[![ Name ](img)](link)"): the whole picture goes, its alt text too. A reader sees the
    // picture, not the words behind it, so a name only there is not a mention (round 3 F2, owner's decision 2026-12-22).
    // Done first, in one pass, so no half link ("](link)") is left behind for the link rule below.
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    // Remove links: [text](url), "Plausible[Plausible](url)" keeps the two words apart
    .replace(/\[([^\]]+)\]\([^)]*\)/g, (m, label: string, o: number, t: string) => spaced(t, o, m, label))
    // Remove bold/italic: **text** or *text* or ***text***
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    // Remove code blocks: `code`
    .replace(/`([^`]+)`/g, '$1')
    // Remove headers: # Header
    .replace(/^#{1,6}\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}$/gm, '')
    // Remove blockquotes: > text
    .replace(/^>\s+/gm, '')
    // Remove numbered list markers but keep text: 1. text -> text
    .replace(/^\d+\.\s+/gm, '')
    // Remove bullet list markers: - text or * text
    .replace(/^[-*]\s+/gm, '')
    // Clean up extra whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips markdown formatting from text for cleaner brand matching
 * Removes: **bold**, *italic*, `code`, [links](url), ![images](url), # headers, etc.
 * Idempotent: the text is cleaned until nothing changes, because the counter cleans it again (and again).
 */
export function stripMarkdown(text: string): string {
  // HTML character codes first, as a reader sees them ("Wool&amp;" is "Wool&", round 3 F4).
  let out = decodeHtmlEntities(text);
  for (let i = 0; i < 5; i++) {
    const next = stripMarkdownOnce(out);
    if (next === out) break;
    out = next;
  }
  return out;
}

/**
 * Brand names that are also ordinary words ("Plausible", "Notion", "Slack", "Stripe").
 *
 * The rule, predictable and with no word list: a name of ONE capitalised word ("Plausible": a capital, then only
 * lowercase letters, 3+ letters) counts only when the answer writes it with a capital first letter. "It is plausible
 * that..." and "I have no notion of..." are then not mentions. A lowercase name followed by a domain ending
 * ("plausible.io") still counts. Names with several words, inner capitals ("HubSpot"), capitals only ("IBM"),
 * digits, or typed in lowercase are matched without regard to case, as before.
 *
 * Known limits (they count wrong): a sentence that starts with the ordinary word ("Plausible evidence says...",
 * "Notion of time...") or a title-case heading counts as a mention; a brand an answer writes entirely in lowercase
 * ("slack is good") is not counted.
 */
export function isCaseSensitiveName(brandName: string): boolean {
  return /^\p{Lu}\p{Ll}{2,}$/u.test(brandName.trim());
}

/**
 * The short form of a name that is one capitalised word plus a company form or generic last word ("Notion Labs",
 * "Apple Inc", "Stripe, Inc."): the word and what was dropped. The short form gets the same case rule as a one-word name.
 */
export function shortFormOf(brandName: string): { short: string; dropped: string } | null {
  const m = /^(\p{Lu}\p{Ll}{2,})[,\s]+(\p{L}+)\.?$/u.exec(brandName.trim());
  if (!m) return null;
  const dropped = m[2].toLowerCase();
  const known = new Set<string>([...COMMON_SUFFIXES, ...getBrandDetectionConfig().ignoredSuffixes]);
  return known.has(dropped) ? { short: m[1], dropped: m[2] } : null;
}

const blank = (text: string, re: RegExp) => text.replace(re, (m) => (/^\p{Ll}/u.test(m) ? '\u00b7'.repeat(m.length) : m));

/** The text with the lowercase uses of such a name blanked out (same length, so positions stay). */
export function maskOrdinaryUse(text: string, brandName: string): string {
  // Apostrophe marks as one (words.ts): this text is only compared, never shown.
  const name = foldApostrophes(brandName).trim();
  let out = foldApostrophes(text);
  if (isCaseSensitiveName(name)) out = blank(out, rx(`${S}${escapeRegex(name)}${E}(?!\\.\\p{L}{2,})`, 'giu'));
  // "Notion Labs": the short form "Notion" is matched too, so a lowercase "notion" is as ordinary here as for "Notion".
  // A lowercase use of the whole name ("notion labs") is left alone.
  const short = shortFormOf(name);
  if (short) out = blank(out, rx(`${S}${escapeRegex(short.short)}${E}(?!\\.\\p{L}{2,})(?![,\\s]+${escapeRegex(short.dropped)}${E})`, 'giu'));
  return out;
}

/**
 * UNIVERSAL SMART BRAND MATCHER
 * Works for ANY brand - small bakeries to big enterprises!
 * 
 * Matching strategies (in order of confidence):
 * 1. Exact match
 * 2. Parentheses extraction
 * 3. Contains match (bidirectional) - NEW!
 * 4. Word prefix match - NEW!
 * 5. Word overlap scoring - NEW!
 * 6. Abbreviation matching
 * 7. Suffix expansion - NEW!
 * 8. Fuzzy variations
 */
export function smartBrandMatch(text: string, brandName: string, opts: { freeText?: boolean } = {}): {
  found: boolean;
  matchedText: string | null;
  matchType: 'exact' | 'abbreviation' | 'fullname' | 'parentheses' | 'contains' | 'prefix' | 'overlap' | 'fuzzy' | 'none';
  confidence: number;
} {
  // Apostrophe marks as one, in the answer and in the name (words.ts): "Cornel's" is "Cornel’s". Same length, so
  // positions hold; the text is only compared here.
  text = foldApostrophes(text);
  brandName = foldApostrophes(brandName);
  // IMPORTANT: Strip markdown formatting first!
  const cleanText = opts.freeText ? maskOrdinaryUse(stripMarkdown(text), brandName) : stripMarkdown(text);
  const textLower = cleanText.toLowerCase();
  const brandLower = brandName.toLowerCase().trim();
  // Symbols that stand for a word stay ("oak&", "h&m"): without them the name is ordinary words (src/words.ts NAME_SYMBOLS).
  const brandClean = brandLower.replace(rx('[^\\p{L}\\p{N}\\s&+@]', 'gu'), '').trim();
  const brandWords = brandClean.split(/\s+/).filter(w => w.length > 0);
  
  // ============================================================
  // 1. EXACT MATCH (highest confidence)
  // ============================================================
  // First try exact match with word boundaries
  const { start, end } = nameEdges(brandLower);
  // A name ending in a free-standing symbol ("Oak &") is never read on past: a word after it is ordinary text.
  const freeEnd = end !== E;
  const exactPattern = rx(`${start}${escapeRegex(brandLower)}${end}`, 'iu');
  if (exactPattern.test(cleanText)) {
    const match = cleanText.match(exactPattern);
    // "Oak &" stored with its space: only with the name's own capital, as for the spaced form below.
    if (!freeEnd || sameCapital(match?.[0] ?? '', brandName)) return { found: true, matchedText: match?.[0] || brandName, matchType: 'exact', confidence: 1.0 };
  }

  // "& Other Stories" after a word ("at & Other Stories", a list item after another, which the clean text joins): counted
  // when the word after the symbol has the name's own capital. "Bread & other stories" is ordinary words.
  if (start === LEAD) {
    const after = rx(`${S}${escapeRegex(brandName.trim())}${E}`, 'giu');
    for (const m of cleanText.matchAll(after)) {
      if (sameCapital(m[0], brandName)) return { found: true, matchedText: m[0], matchType: 'exact', confidence: 0.9 };
    }
  }

  // "Oak &" for "Oak&": the name with a space before the symbol it ends with. Counted only where no word follows the
  // symbol, and with the name's own capital: "Oak & pine" and "solid oak &" are ordinary words, not the company.
  const glued = rx('^(.*[\\p{L}\\p{N}])([&+])$', 'u').exec(brandName.trim());
  if (glued) {
    const spaced = rx(`${S}${escapeRegex(glued[1])}\\s+${escapeRegex(glued[2])}${TRAIL}`, 'giu');
    for (const m of cleanText.matchAll(spaced)) {
      if (sameCapital(m[0], glued[1])) return { found: true, matchedText: m[0], matchType: 'exact', confidence: 0.9 };
    }
  }
  
  // Also try exact match when brand is followed by special characters (+, &, etc.)
  // This handles cases like "Java Burn + Control Coffee" where brand is "Java Burn"
  // Pattern: brand name followed by optional whitespace and then special char or capital letter
  const exactWithSpecialChars = rx(`${start}${escapeRegex(brandLower)}(?:\\s*[+&]|\\s+[A-Z]|\\s*[+&]\\s*[A-Z])`, 'iu');
  if (!freeEnd && exactWithSpecialChars.test(cleanText)) {
    // Extract just the brand name part
    const match = cleanText.match(rx(`${start}${escapeRegex(brandLower)}`, 'iu'));
    if (match) {
      return { found: true, matchedText: match[0], matchType: 'exact', confidence: 1.0 };
    }
  }
  
  // Additional check: brand name as complete phrase even when followed by special chars
  // This catches "Java Burn + Control Coffee" by matching "Java Burn" as a complete phrase
  const brandPhrasePattern = rx(`(?:^|\\s)${start}${escapeRegex(brandLower)}(?:\\s*[+&]|\\s+[^\\s]|$)`, 'iu');
  if (!freeEnd && brandPhrasePattern.test(cleanText)) {
    const match = cleanText.match(rx(`${start}${escapeRegex(brandLower)}`, 'iu'));
    if (match) {
      return { found: true, matchedText: match[0], matchType: 'exact', confidence: 0.95 };
    }
  }
  
  // ============================================================
  // 2. PARENTHESES EXTRACTION
  // "Amazon Web Services (AWS)" should match "AWS"
  // "Google Cloud Platform (GCP)" should match "Google Cloud"
  // ============================================================
  // Use cleaned text for parentheses extraction
  // "Name (ABBR)" pairs are guesses too: in free text "SEO-and-AI" became "and (AI)" and counted as a
  // mention of a brand whose name holds those words. Only when comparing names.
  const parenthesesVariations = opts.freeText ? [] : extractParenthesesVariations(cleanText);
  for (const variation of parenthesesVariations) {
    const fullNameLower = variation.fullName.toLowerCase();
    const abbrevLower = variation.abbreviation.toLowerCase();
    
    // Check if brand matches the abbreviation
    if (abbrevLower === brandLower) {
      return { found: true, matchedText: `${variation.fullName} (${variation.abbreviation})`, matchType: 'parentheses', confidence: 0.95 };
    }
    // Check if brand matches the full name exactly
    if (fullNameLower === brandLower) {
      return { found: true, matchedText: `${variation.fullName} (${variation.abbreviation})`, matchType: 'parentheses', confidence: 0.95 };
    }
    // Check if brand is contained in full name (e.g., "Google Cloud" in "Google Cloud Platform")
    if (fullNameLower.includes(brandLower) && brandLower.length >= 3) {
      return { found: true, matchedText: `${variation.fullName} (${variation.abbreviation})`, matchType: 'parentheses', confidence: 0.92 };
    }
    // Check if full name is contained in brand
    if (brandLower.includes(fullNameLower) && fullNameLower.length >= 3) {
      return { found: true, matchedText: `${variation.fullName} (${variation.abbreviation})`, matchType: 'parentheses', confidence: 0.90 };
    }
  }
  
  // ============================================================
  // 3. CONTAINS MATCH (BIDIRECTIONAL) - UNIVERSAL!
  // "Google Cloud" should match "Google Cloud Platform"
  // "Best Bakery" should match "Best Bakery Shop"
  // "Java Burn" should match "Java Burn + Control Coffee"
  // ============================================================
  // Strategy: Find phrases in text that START with the brand name
  const cleanStart = nameEdges(brandClean).start;
  if (!freeEnd && brandWords.length >= 1 && brandClean.length >= 3) {
    // Look for brand as start of a longer phrase
    // Updated pattern to handle special characters like +, &, etc.
    const containsPattern = rx(`${cleanStart}${escapeRegex(brandClean)}(?:\\s*[+&]\\s*[\\p{L}\\p{N}_]+|\\s+[\\p{L}\\p{N}_+&]+)*`, 'giu');
    const containsMatches = cleanText.match(containsPattern);
    if (containsMatches && containsMatches.length > 0) {
      // Find the best (longest) match
      const bestMatch = containsMatches.reduce((a, b) => a.length > b.length ? a : b);
      if (bestMatch.toLowerCase() !== brandLower) {
        return { found: true, matchedText: bestMatch, matchType: 'contains', confidence: 0.88 };
      }
    }
    
    // Also try a simpler pattern: brand name followed by any characters (including special chars)
    // This catches cases like "Java Burn + Control Coffee"
    const simpleContainsPattern = rx(`${cleanStart}${escapeRegex(brandClean)}(?:\\s*[+&]|\\s+[^\\s]+)*`, 'giu');
    const simpleMatches = cleanText.match(simpleContainsPattern);
    if (simpleMatches && simpleMatches.length > 0) {
      const bestMatch = simpleMatches.reduce((a, b) => a.length > b.length ? a : b);
      // Only return if it's actually longer than just the brand name
      if (bestMatch.toLowerCase() !== brandLower && bestMatch.length > brandLower.length) {
        return { found: true, matchedText: bestMatch.trim(), matchType: 'contains', confidence: 0.85 };
      }
    }
  }
  
  // ============================================================
  // 4. WORD PREFIX MATCH - UNIVERSAL!
  // All brand words appear at the start of a text phrase
  // "Google Cloud" matches ["Google", "Cloud", "Platform"]
  // ============================================================
  // Strategies 4 to 6 guess from partial words and initials. That is fine when comparing one company
  // name with another, but in a whole answer they find brands that are not there: a product name made of
  // similar words was counted as a mention. Skipped for free text.
  if (!opts.freeText && brandWords.length >= 2) {
    // Find all multi-word phrases in text (use cleaned text)
    const textPhrases = extractPhrases(cleanText);
    for (const phrase of textPhrases) {
      const phraseWords = phrase.toLowerCase().split(/\s+/).filter(w => w.length > 0);
      if (phraseWords.length >= brandWords.length) {
        // Check if brand words are a prefix of phrase words
        const isPrefix = brandWords.every((word, idx) => 
          phraseWords[idx] && phraseWords[idx].startsWith(word.substring(0, Math.min(word.length, phraseWords[idx].length)))
        );
        if (isPrefix && brandWords.join(' ') !== phraseWords.join(' ')) {
          return { found: true, matchedText: phrase, matchType: 'prefix', confidence: 0.85 };
        }
      }
    }
  }
  
  // ============================================================
  // 5. WORD OVERLAP SCORING - UNIVERSAL!
  // Count matching words between brand and text phrases
  // If >60% of brand words found, it's a match
  // ============================================================
  if (!opts.freeText && brandWords.length >= 2) {
    const textPhrases = extractPhrases(cleanText);
    for (const phrase of textPhrases) {
      const phraseWords = phrase.toLowerCase().split(/\s+/).filter(w => w.length > 0);
      const matchingWords = brandWords.filter(bw => 
        phraseWords.some(pw => pw === bw || pw.startsWith(bw) || bw.startsWith(pw))
      );
      const overlapRatio = matchingWords.length / brandWords.length;
      if (overlapRatio >= 0.6 && matchingWords.length >= 2) {
        return { found: true, matchedText: phrase, matchType: 'overlap', confidence: 0.75 + (overlapRatio * 0.15) };
      }
    }
  }
  
  // ============================================================
  // 6. ABBREVIATION CHECK
  // "AWS" should match if text contains "Amazon Web Services"
  // ============================================================
  if (!opts.freeText && brandName.length <= 6 && brandName === brandName.toUpperCase()) {
    const words = cleanText.split(/\s+/);
    for (let i = 0; i < words.length - brandName.length + 1; i++) {
      const segment = words.slice(i, i + brandName.length + 3).join(' ');
      if (isAbbreviationOf(brandName, segment)) {
        return { found: true, matchedText: segment, matchType: 'abbreviation', confidence: 0.85 };
      }
    }
  }
  
  // Full name to abbreviation
  const brandAbbreviations = opts.freeText ? [] : generateAbbreviation(brandName);
  for (const abbrev of brandAbbreviations) {
    const abbrevPattern = rx(`${S}${escapeRegex(abbrev)}${E}`, 'iu');
    if (abbrevPattern.test(cleanText)) {
      const match = cleanText.match(abbrevPattern);
      return { found: true, matchedText: match?.[0] || abbrev, matchType: 'fullname', confidence: 0.85 };
    }
  }
  
  // ============================================================
  // 7. SUFFIX EXPANSION - UNIVERSAL!
  // Try brand + common business suffixes
  // "Google Cloud" → try "Google Cloud Platform", "Google Cloud Services", etc.
  // ============================================================
  const commonSuffixes = COMMON_SUFFIXES;
  
  for (const suffix of freeEnd ? [] : commonSuffixes) {
    // Try brand + suffix
    const withSuffix = `${brandClean} ${suffix}`;
    if (!textLower.includes(withSuffix)) continue; // cheap test first: most suffixes are not in the answer
    const withSuffixPattern = rx(`${cleanStart}${escapeRegex(withSuffix)}${E}`, 'iu');
    if (withSuffixPattern.test(cleanText)) {
      const match = cleanText.match(withSuffixPattern);
      return { found: true, matchedText: match?.[0] || withSuffix, matchType: 'fuzzy', confidence: 0.82 };
    }
  }
  
  // Remove suffix from brand and search. Only a whole last word: as a bare ending, a name ending in "net" lost it and
  // was counted wherever an answer named the rest, and "Disco" became "dis".
  for (const suffix of commonSuffixes) {
    if (brandLower.endsWith(` ${suffix}`)) {
      const withoutSuffix = brandLower.slice(0, -suffix.length).trim();
      if (withoutSuffix.length >= 3 && textLower.includes(withoutSuffix)) {
        const withoutSuffixPattern = rx(`${S}${escapeRegex(withoutSuffix)}${E}`, 'iu');
        if (withoutSuffixPattern.test(cleanText)) {
          const match = cleanText.match(withoutSuffixPattern);
          return { found: true, matchedText: match?.[0] || withoutSuffix, matchType: 'fuzzy', confidence: 0.80 };
        }
      }
    }
  }
  
  // ============================================================
  // 8. FUZZY MATCH - Handle variations
  // ============================================================
  const fuzzyVariations = [
    brandClean,
    brandClean.replace(/\s+/g, ''),
    brandClean.replace(/\s+/g, '-'),
    brandClean.replace(/\s+/g, '.'),
    brandLower.replace(/-/g, ' '),
    brandLower.replace(/-/g, ''),
    brandLower.replace(/\./g, ' '),
    brandLower.replace(/\./g, ''),
  ];
  
  for (const variation of fuzzyVariations) {
    if (variation.length < 2 || !textLower.includes(variation)) continue;
    const edge = nameEdges(variation);
    const fuzzyPattern = rx(`${edge.start}${escapeRegex(variation)}${edge.end}`, 'iu');
    if (fuzzyPattern.test(cleanText)) {
      const match = cleanText.match(fuzzyPattern);
      if (edge.end !== E && !sameCapital(match?.[0] ?? '', brandName)) continue;
      return { found: true, matchedText: match?.[0] || variation, matchType: 'fuzzy', confidence: 0.70 };
    }
  }
  
  // FALLBACK: Try original text if cleaned text didn't match (rare edge cases)
  if (!opts.freeText && text !== cleanText) {
    const originalTextLower = text.toLowerCase();
    if (originalTextLower.includes(brandLower)) {
      return { found: true, matchedText: brandName, matchType: 'fuzzy', confidence: 0.65 };
    }
  }
  
  return { found: false, matchedText: null, matchType: 'none', confidence: 0 };
}

/**
 * Extract meaningful phrases from text (for word matching)
 * Returns phrases that look like company/brand names
 */
function extractPhrases(text: string): string[] {
  const phrases: string[] = [];
  
  // Extract capitalized phrases (likely proper nouns/brand names)
  // Capitals and letters in every language: [A-Z][a-z]+ never saw a capital like "Ö" and cut words at "ö".
  const capitalizedPattern = new RegExp(`${S}(\\p{Lu}\\p{Ll}+(?:\\s+\\p{Lu}\\p{Ll}+)*(?:\\s+(?:Platform|Services|Cloud|Inc|LLC|Ltd|Corp|Co|Solutions|Technologies|Tech|Software|Systems|App|Labs|Studio|Digital|Online|Web|Shop|Store|Pro|Plus))?)${E}`, 'gu');
  let match;
  while ((match = capitalizedPattern.exec(text)) !== null) {
    if (match[1].length >= 3) {
      phrases.push(match[1]);
    }
  }
  
  // Extract phrases from numbered lists (common in AI responses)
  // e.g., "1. Google Cloud Platform (GCP)"
  const listPattern = new RegExp('\\d+\\.\\s*\\*?\\*?(\\p{L}[\\p{L}\\s\\-.]+?)(?:\\s*[(:\\-*]|$)', 'gmu');
  while ((match = listPattern.exec(text)) !== null) {
    const phrase = match[1].trim().replace(/\*+/g, '');
    if (phrase.length >= 3) {
      phrases.push(phrase);
    }
  }
  
  // Extract bold text (often brand names in markdown)
  const boldPattern = new RegExp('\\*\\*(\\p{L}[\\p{L}\\s\\-.]+?)\\*\\*', 'gu');
  while ((match = boldPattern.exec(text)) !== null) {
    if (match[1].length >= 3) {
      phrases.push(match[1]);
    }
  }
  
  return [...new Set(phrases)]; // Remove duplicates
}

/**
 * Helper to escape special regex characters
 */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Normalizes a brand name for consistent matching
 * @param name The brand name to normalize
 * @returns Normalized brand name
 */
export function normalizeBrandName(name: string): string {
  const config = getBrandDetectionConfig();
  const suffixPattern = rx(`${S}(${config.ignoredSuffixes.join('|')})${E}\\.?$`, 'giu');
  
  return name
    .toLowerCase()
    .trim()
    // Preserve important punctuation but normalize spacing
    .replace(/\s+/g, ' ')
    // Remove possessive forms
    .replace(rx(`'s${E}`, 'gu'), '')
    // Remove configured suffixes
    .replace(suffixPattern, '')
    // "Stripe, Inc." leaves "stripe," behind: the comma before the removed company form goes with it
    .replace(/[,\s]+$/u, '')
    .trim();
}

/**
 * Generates variations of a brand name for matching
 * @param brandName The original brand name
 * @returns Array of possible variations
 */
export function generateBrandVariations(brandName: string): string[] {
  const normalized = normalizeBrandName(brandName);
  const variations = new Set<string>();
  
  // Add original and normalized
  variations.add(brandName.toLowerCase());
  variations.add(normalized);
  
  // Without spaces
  variations.add(normalized.replace(/\s+/g, ''));
  
  // With dashes instead of spaces
  variations.add(normalized.replace(/\s+/g, '-'));
  
  // With underscores instead of spaces
  variations.add(normalized.replace(/\s+/g, '_'));
  
  // With dots instead of spaces (e.g., "open.ai")
  variations.add(normalized.replace(/\s+/g, '.'));
  
  // Camel case variations
  const words = normalized.split(' ');
  if (words.length > 1) {
    // PascalCase
    variations.add(words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(''));
    // camelCase
    variations.add(words[0] + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(''));
    // lowercase with no separators
    variations.add(words.join('').toLowerCase());
    // Each word capitalized with space
    variations.add(words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ').toLowerCase());
  }
  
  // Symbols that stand for a word ("&", "+"): spelled out, never dropped (src/words.ts NAME_SYMBOLS). Dropped, "Oak&"
  // was the word "oak" and "oak and pine" counted as the company (found 2026-12-20). Between two parts of the name
  // the symbol is written several ways ("bluefrog Plumbing + Drain" as "bluefrog Plumbing and Drain" and "Plumbing &
  // Drain", open round 2), so it may be any of them. Glued to one word at the edge it is spelled into that word only
  // ("Oak&" → "oakand", "Disney+" → "disneyplus"). A symbol with no word next to it ("& Other Stories") gets no
  // other spelling: "and other stories" is ordinary words.
  const spelledEdge = spellEdgeSymbols(normalized);
  if (spelledEdge !== normalized) variations.add(spelledEdge);
  // A word ("and", "n", "plus") only where the symbol stands alone between two words: inside a word it makes another
  // word ("P&G" → "png", "H&S" → "hands", "S&S" → "sands"). The other symbol may stand in either place ("H+M").
  const inner = (word: string, symbol: RegExp) => normalized.replace(symbol, (m: string, at: number) => {
    const gap = /^[&+]$/.test(word) ? '\\s*' : '\\s+';
    return rx(`[\\p{L}\\p{N}]${gap}$`, 'u').test(normalized.slice(0, at)) && rx(`^${gap}[\\p{L}\\p{N}]`, 'u').test(normalized.slice(at + 1)) ? word : m;
  });
  for (const [symbol, words] of [[/&/g, ['and', 'n', '+']], [/\+/g, ['plus', 'and', '&']]] as const) {
    for (const word of words) {
      const spelled = inner(word, symbol);
      if (spelled !== normalized) variations.add(spelled);
    }
  }
  
  // Handle numbers written as words, in every language we sell in: a Swedish answer writes "3 Bröder" as
  // "Tre Bröder", not "Three Bröder". The name has no language of its own here, so each list adds its own variation;
  // a variation only counts when it stands as the whole name in the answer. A new language adds its own row.
  const numberWords: Record<string, string[]> = {
    en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
    sv: ['noll', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio'],
  };
  for (const words of Object.values(numberWords)) {
    words.forEach((word, digit) => {
      if (normalized.includes(String(digit))) variations.add(normalized.replace(new RegExp(String(digit), 'g'), word));
    });
  }
  
  // Common abbreviations
  const abbrevMap: Record<string, string[]> = {
    'artificial intelligence': ['ai'],
    'machine learning': ['ml'],
    'natural language': ['nl', 'nlp'],
    'technologies': ['tech'],
    'laboratories': ['labs'],
    'solutions': ['sol'],
    'systems': ['sys'],
    'software': ['sw'],
    'hardware': ['hw'],
    'incorporated': ['inc'],
    'corporation': ['corp'],
    'limited': ['ltd'],
  };
  
  Object.entries(abbrevMap).forEach(([full, abbrevs]) => {
    if (normalized.includes(full)) {
      abbrevs.forEach(abbrev => {
        variations.add(normalized.replace(full, abbrev));
      });
    }
  });
  
  // Add variations with common TLDs if the brand name looks like a domain
  if (!brandName.includes('.') && brandName.length > 2) {
    const commonTlds = ['com', 'io', 'ai', 'dev', 'co', 'net', 'org', 'app'];
    commonTlds.forEach(tld => {
      variations.add(`${normalized.replace(/\s+/g, '')}.${tld}`);
    });
  }
  
  return Array.from(variations);
}

/**
 * Creates regex patterns for brand detection with word boundaries
 * @param brandName The brand name
 * @param variations Optional additional variations
 * @returns Array of regex patterns
 */
export function createBrandRegexPatterns(brandName: string, variations?: string[]): RegExp[] {
  return brandPatterns(brandName, variations).map((p) => p.re);
}

/** The patterns with the lowercase text each needs: a pattern whose text is not in the answer cannot match. */
function brandPatterns(brandName: string, variations?: string[]): { key: string; re: RegExp }[] {
  const config = getBrandDetectionConfig();
  
  // Get aliases from config if available
  // brandName comes here with its apostrophe marks folded (detectBrandMention): a key set with another mark is found
  // too, with the same exact-then-lower-case lookup as before, and its aliases are folded like the text.
  const aliasesFor = (name: string) => {
    for (const [key, list] of config.brandAliases) if (foldApostrophes(key) === name) return list;
    return undefined;
  };
  const configAliases = (aliasesFor(brandName) || aliasesFor(brandName.toLowerCase()) || []).map(foldApostrophes);
  
  // Initials are not a mention: "ABC" in an answer is not "Acme Brand Co". A short form only counts
  // when it is set as an alias for the brand.
  const allVariations = new Set([
    ...generateBrandVariations(brandName),
    ...configAliases,
    ...(variations || [])
  ]);
  
  const patterns: { key: string; re: RegExp }[] = [];

  allVariations.forEach(variation => {
    // Escape special regex characters
    const escaped = variation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const key = variation.toLowerCase();
    // A name that begins or ends with a free-standing symbol has its own edges (nameEdges).
    const { start, end } = nameEdges(variation);
    // A name ending in a free-standing symbol ("Oak &") is only matched with its capital (smartBrandMatch): here, without case, never.
    if (end !== E) return;

    // Create patterns with word boundaries
    // Basic word boundary pattern
    patterns.push({ key, re: rx(`${start}${escaped}${end}`, 'iu') });

    // Pattern for hyphenated compounds (e.g., "brand-name-based")
    patterns.push({ key, re: rx(`${start}${escaped}(?:-[\\p{L}\\p{N}_]+)*${end}`, 'iu') });

    // Pattern for possessive forms
    patterns.push({ key, re: rx(`${start}${escaped}'s?${E}`, 'iu') });

    // Pattern allowing for common suffixes
    if (end === E) patterns.push({ key, re: rx(`${start}${escaped}(?:\\s+(?:inc|llc|ltd|corp|corporation|company|co)\\.?)?${E}`, 'iu') });
  });
  
  return patterns;
}

/**
 * Detects if a brand is mentioned in text using multiple strategies
 * @param text The text to search in
 * @param brandName The brand name to search for
 * @param options Detection options
 * @returns Detection result with details
 */
export interface BrandDetectionResult {
  mentioned: boolean;
  matches: {
    text: string;
    index: number;
    pattern: string;
    confidence: number;
  }[];
  confidence: number;
}

export interface BrandDetectionOptions {
  caseSensitive?: boolean;
  wholeWordOnly?: boolean;
  includeVariations?: boolean;
  customVariations?: string[];
  excludeNegativeContext?: boolean;
  includeUrlDetection?: boolean;
  brandUrls?: string[];
}

export function detectBrandMention(
  text: string, 
  brandName: string, 
  options: BrandDetectionOptions = {}
): BrandDetectionResult {
  const {
    caseSensitive = false,
    wholeWordOnly = true,
    includeVariations = true,
    customVariations = [],
    excludeNegativeContext = false
  } = options;
  // Apostrophe marks as one, in the answer, the name and its spellings (words.ts). Only compared, never shown.
  text = foldApostrophes(text);
  brandName = foldApostrophes(brandName);
  const variationsGiven = customVariations.map(foldApostrophes);
  
  // Strip markdown formatting for cleaner matching
  const cleanedText = maskOrdinaryUse(stripMarkdown(text), brandName);
  const searchText = caseSensitive ? cleanedText : cleanedText.toLowerCase();
  const matches: BrandDetectionResult['matches'] = [];
  
  // FIRST: Try smart brand matching (handles abbreviations, parentheses, etc.)
  // Pass original text - smartBrandMatch handles markdown stripping internally
  const smartMatch = smartBrandMatch(text, brandName, { freeText: true });
  
  
  if (smartMatch.found && smartMatch.matchedText) {
    const matchIndex = cleanedText.toLowerCase().indexOf(smartMatch.matchedText.toLowerCase());
    matches.push({
      text: smartMatch.matchedText,
      index: matchIndex >= 0 ? matchIndex : 0,
      pattern: `smart:${smartMatch.matchType}`,
      confidence: smartMatch.confidence
    });
  }
  
  // THEN: Also try traditional pattern matching for additional matches
  // A whole-word pattern is only run when its text is in the answer at all (cheap test first).
  const lowerText = cleanedText.toLowerCase();
  const patterns = wholeWordOnly
    ? brandPatterns(brandName, variationsGiven).filter((p) => lowerText.includes(p.key)).map((p) => p.re)
    : [new RegExp(escapeRegex(brandName), caseSensitive ? 'g' : 'gi')];
  
  // Search with each pattern
  patterns.forEach(pattern => {
    const regex = rx(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
    let match;
    
    while ((match = regex.exec(searchText)) !== null) {
      const matchText = match[0];
      const matchIndex = match.index;
      
      // Check for negative context if requested
      if (excludeNegativeContext) {
        const contextStart = Math.max(0, matchIndex - 50);
        const contextEnd = Math.min(searchText.length, matchIndex + matchText.length + 50);
        const context = searchText.substring(contextStart, contextEnd);
        
        const negativePatterns = [
          /\bnot\s+(?:recommended|good|worth|reliable)/i,
          /\bavoid\b/i,
          /\bworse\s+than\b/i,
          /\binferior\s+to\b/i,
          /\bdon't\s+(?:use|recommend|like)\b/i
        ];
        
        const hasNegativeContext = negativePatterns.some(np => np.test(context));
        if (hasNegativeContext) continue;
      }
      
      // Calculate confidence based on match quality
      let confidence = 0.5; // Base confidence
      
      // Exact match (case-insensitive)
      if (matchText.toLowerCase() === brandName.toLowerCase()) {
        confidence = 1.0;
      }
      // Exact match with suffix
      else if (matchText.toLowerCase().startsWith(brandName.toLowerCase() + ' ')) {
        confidence = 0.9;
      }
      // Variation match
      else if (includeVariations) {
        confidence = 0.7;
      }
      
      matches.push({
        text: matchText,
        index: matchIndex,
        pattern: pattern.source,
        confidence
      });
    }
  });
  
  // Remove duplicate matches at the same position
  const uniqueMatches = matches.reduce((acc, match) => {
    const existing = acc.find(m => m.index === match.index);
    if (!existing || match.confidence > existing.confidence) {
      return [...acc.filter(m => m.index !== match.index), match];
    }
    return acc;
  }, [] as typeof matches);
  
  // Calculate overall confidence
  const overallConfidence = uniqueMatches.length > 0
    ? Math.max(...uniqueMatches.map(m => m.confidence))
    : 0;
  
  return {
    mentioned: uniqueMatches.length > 0,
    matches: uniqueMatches.sort((a, b) => b.confidence - a.confidence),
    confidence: overallConfidence
  };
}

/**
 * Detects multiple brands in text
 * @param text The text to search in
 * @param brands Array of brand names
 * @param options Detection options
 * @returns Map of brand names to detection results
 */
export function detectMultipleBrands(
  text: string,
  brands: string[],
  options: BrandDetectionOptions = {}
): Map<string, BrandDetectionResult> {
  const results = new Map<string, BrandDetectionResult>();
  
  brands.forEach(brand => {
    results.set(brand, detectBrandMention(text, brand, options));
  });
  
  return results;
}

/**
 * Extracts context around brand mentions
 * @param text The full text
 * @param match The match details
 * @param contextWords Number of words to include on each side
 * @returns Context string with the match highlighted
 */
export function extractMatchContext(
  text: string,
  match: BrandDetectionResult['matches'][0],
  contextWords: number = 10
): string {
  const words = text.split(/\s+/);
  const matchStart = text.substring(0, match.index).split(/\s+/).length - 1;
  const matchEnd = matchStart + match.text.split(/\s+/).length;
  
  const contextStart = Math.max(0, matchStart - contextWords);
  const contextEnd = Math.min(words.length, matchEnd + contextWords);
  
  const contextWords_arr = words.slice(contextStart, contextEnd);
  
  // Highlight the match
  const matchWordIndices = Array.from(
    { length: matchEnd - matchStart },
    (_, i) => matchStart - contextStart + i
  );
  
  const highlighted = contextWords_arr.map((word, idx) => {
    if (matchWordIndices.includes(idx)) {
      return `**${word}**`;
    }
    return word;
  }).join(' ');
  
  const prefix = contextStart > 0 ? '...' : '';
  const suffix = contextEnd < words.length ? '...' : '';
  
  return `${prefix}${highlighted}${suffix}`;
}
