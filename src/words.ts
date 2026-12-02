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
