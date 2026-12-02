// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The engines, and how the provider names in saved answers map to them. One place, so every count agrees.
 */
export type EngineName = 'ChatGPT' | 'Claude' | 'Gemini' | 'Perplexity' | 'Google AI';

export const ENGINES: EngineName[] = ['ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Google AI'];

/** Provider display names in saved responses. */
const ENGINE_BY_PROVIDER: Record<string, EngineName> = {
  openai: 'ChatGPT',
  chatgpt: 'ChatGPT',
  anthropic: 'Claude',
  claude: 'Claude',
  google: 'Gemini',
  gemini: 'Gemini',
  perplexity: 'Perplexity',
  'google ai overview': 'Google AI',
  'google ai': 'Google AI',
};

/**
 * The provider label saved with an answer read from Google's AI Overview (the AI box above the ordinary search
 * results). Its own engine: never Gemini's label ("Google"), so the two are counted and shown apart.
 */
export const AI_OVERVIEW_PROVIDER = 'Google AI Overview';

export function engineOrNull(provider: string | undefined): EngineName | null {
  return ENGINE_BY_PROVIDER[(provider ?? '').trim().toLowerCase()] ?? null;
}

export function isAiOverview(provider: string | undefined): boolean {
  return engineOrNull(provider) === 'Google AI';
}

export function engineOf(provider: string | undefined): EngineName | 'Other' {
  return engineOrNull(provider) ?? 'Other';
}

/**
 * Is a source on this answer a real citation, a page the engine actually used?
 * Yes for answers read from the screen and for Perplexity, which searches the web for every answer.
 * No for the other providers' API answers: there the model was asked to "include URLs" and writes
 * addresses from memory, mostly company homepages (checked on a live analysis 2026-11-05: the API answers of
 * OpenAI, Anthropic and Google gave vendor homepages; Perplexity gave articles).
 * Nothing said about "sites the AI cites" may be built on those.
 */
export function isCitation(r: { provider?: string; answerSource?: string }): boolean {
  return r.answerSource === 'screen' || engineOrNull(r.provider) === 'Perplexity';
}

/**
 * Did this engine give at least one answer in the check? Ask before showing a number for an engine: an engine
 * without a single answer has no numbers, and gets a dash. "0 %" would say it answered and named nobody.
 * Compared by engine, so any saved label of the same engine ("OpenAI", "ChatGPT") is one. A provider that is not
 * known is compared by its name.
 */
export function engineAnswered(provider: string, responses: Array<{ provider?: string }> | undefined | null): boolean {
  const engine = engineOrNull(provider);
  const name = provider.trim().toLowerCase();
  return (responses ?? []).some((r) => (engine ? engineOrNull(r.provider) === engine : (r.provider ?? '').trim().toLowerCase() === name));
}

/**
 * The per-engine lists to show: only engines that answered. A set of rankings without its answers is left as it is,
 * since nothing can be told from it.
 */
export function rankingsWithAnswers<T extends { provider: string }>(rankings: T[] | undefined | null, responses: Array<{ provider?: string }> | undefined | null): T[] {
  const all = rankings ?? [];
  if (!responses || responses.length === 0) return all;
  return all.filter((r) => engineAnswered(r.provider, responses));
}

/**
 * What a comparison table shows for one company and one engine: the numbers, or null for a dash. A dash when the
 * engine has no numbers for the company, and also when the engine gave no answer at all in the check. The second
 * case covers results saved with a "0 %" for an engine that never answered.
 */
export function comparisonCell<T>(numbers: T | undefined, provider: string, responses: Array<{ provider?: string }> | undefined | null): T | null {
  if (!numbers) return null;
  if (responses && responses.length > 0 && !engineAnswered(provider, responses)) return null;
  return numbers;
}
