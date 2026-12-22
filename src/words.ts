// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Whole words in every language.
 *
 * JavaScript's \b and \w only know a-z. So /\bbest\b/ matches the start of a longer word in another language, a name
 * starting with Å, Ä or Ö is never found, and a short name is found inside a longer word. Every edge here is "no letter
 * or digit on that side" in Unicode terms.
 *
 * The patterns are built with the RegExp constructor and need the u flag and lookbehind (ES2018 or later).
 */

/** No letter or digit before. */
export const WORD_START = '(?<![\\p{L}\\p{N}])';
/** No letter or digit after. */
export const WORD_END = '(?![\\p{L}\\p{N}])';

export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Names: the one place where the apostrophe marks count as the same mark. An answer can write "Cornel’s" (U+2019) where
 * the competitor list has "Cornel's": every name comparison goes through these, in both directions. Only the comparison
 * changes: the text shown and quoted from answers keeps the mark it was written with. The marks: ' (U+0027), ‘ (U+2018),
 * ’ (U+2019). Each is one UTF-16 unit, so folding keeps every position. Not ʼ (U+02BC): it is a letter in Unicode, so
 * folding it would make a word edge where there was none and change names without an apostrophe.
 * Same rule as the AI Brand Track product.
 */
const APOSTROPHE_MARKS = /['\u2018\u2019]/g;
const APOSTROPHE_CLASS = "['\u2018\u2019]";

/** Every apostrophe mark as ' : for comparing, never for showing. Same length as the input. */
export function foldApostrophes(s: string): string {
  return s.replace(APOSTROPHE_MARKS, "'");
}

/** A plain-text name as a regex fragment (escaped) where any apostrophe mark matches any other. */
export function nameSource(name: string): string {
  return escapeRegex(name).replace(APOSTROPHE_MARKS, APOSTROPHE_CLASS);
}

/** A name as a comparison key: trimmed, lower case, every apostrophe mark as ' . */
export function nameKey(name: string): string {
  return foldApostrophes(name).trim().toLowerCase();
}

/** True when two names are the same name, whatever apostrophe mark each one uses. Case-insensitive. */
export function sameName(a: string, b: string): boolean {
  return nameKey(a) === nameKey(b);
}

/**
 * Symbols that stand for a word in a name: "&" (and), "+" (plus), "@" (at). They are part of the name and are never
 * dropped to make another spelling of it: without its "&", "Oak&" is the ordinary word "oak" and "oak and pine"
 * counted as the company (found 2026-12-20); "AT&T" became the Swedish word "att", "H&M" the "hm" of "Hm, ...".
 */
export const NAME_SYMBOLS = /[&+@]/;

const SPELLED_SYMBOL: Record<string, string> = { '&': 'and', '+': 'plus', '@': 'at' };

/**
 * A name with each "&", "+" and "@" that is glued to a word on one side only spelled out: "Oak&" → "Oakand" (its site would be
 * oakand.com), "Disney+" → "Disneyplus", "@Home" → "atHome". A symbol inside a word ("H&M", "AT&T") or standing alone ("Barnes & Noble")
 * stays as it is. For spellings that have no symbols: host labels and spelled variations of a name.
 */
export function spellEdgeSymbols(name: string): string {
  return name.replace(/[&+@]/g, (m: string, at: number) => {
    const left = /[\p{L}\p{N}]$/u.test(name.slice(0, at));
    const right = /^[\p{L}\p{N}]/u.test(name.slice(at + 1));
    return left !== right ? SPELLED_SYMBOL[m] : m;
  });
}

/**
 * A regex for a whole word or phrase. `source` is a regex fragment (use escapeRegex for plain text).
 * `prefix: true` only needs the start to be a word start ("skyrocket" also matches "skyrocketing").
 */
export function wholeWord(source: string, opts: { prefix?: boolean; flags?: string } = {}): RegExp {
  return new RegExp(`${WORD_START}(?:${source})${opts.prefix ? '' : WORD_END}`, opts.flags ?? 'iu');
}

/** True when `phrase` (plain text, not a regex) stands in `text` as whole words. Case-insensitive. */
export function hasWholePhrase(text: string, phrase: string): boolean {
  return wholeWord(escapeRegex(phrase)).test(text);
}

/**
 * HTML character codes decoded ("Wool&amp; Harlowe" is "Wool& Harlowe", round 3 F4): &amp; &lt; &gt; &quot; &apos; &nbsp;,
 * a few typographic ones, and any numeric code (&#39; &#x27;). Decoded until none is left, so a code written twice over
 * ("&amp;amp;") reads as its character too, and decoding again changes nothing (the counter cleans a text more than once).
 * An unknown name is left as written.
 */
const HTML_NAMED: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026',
};
export function decodeHtmlEntities(text: string): string {
  let out = text;
  for (let i = 0; i < 5 && out.includes('&'); i++) {
    const next = decodeOnce(out);
    if (next === out) break;
    out = next;
  }
  return out;
}
function decodeOnce(text: string): string {
  return text.replace(/&(#\d{1,7}|#x[0-9a-f]{1,6}|[a-z]{2,8});/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m;
    }
    return HTML_NAMED[code.toLowerCase()] ?? m;
  });
}

