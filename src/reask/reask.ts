// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * "Ask twice": AI answers vary from run to run, so a question whose answer changed since the previous run is asked
 * once more before anything is said about it. Both asks agree → a real change (`confirmed`). They disagree → the answer
 * varies (`unstable`) and it is not reported. The second answers are kept as evidence; the first is never overwritten.
 */
import type { AIResponse } from '../types.js';
import { engineOrNull } from '../engines/engines.js';
import { LOG_PREFIX, silentLogger, type Logger } from '../logger.js';

export const MAX_REASKS = 5;
/**
 * At most this many of a run's re-asks go to Claude: its answers are the longest of the run. A slot Claude can't take
 * goes to the next flip of another engine; MAX_REASKS stays the cap for the run.
 */
export const MAX_CLAUDE_REASKS = 2;

/** The flips that get a second ask, in the given order (losses first): at most `max`, at most MAX_CLAUDE_REASKS on Claude. */
export function reaskOrder(flips: Flip[], max = MAX_REASKS, maxClaude = MAX_CLAUDE_REASKS): Flip[] {
  const out: Flip[] = [];
  let claude = 0;
  for (const f of flips) {
    if (out.length >= max) break;
    if (engineOrNull(f.provider) === 'Claude') {
      if (claude >= maxClaude) continue;
      claude += 1;
    }
    out.push(f);
  }
  return out;
}

/** An answer from the previous run: only what is needed to see whether it changed. */
export interface PreviousResponse {
  provider?: string;
  prompt?: string;
  brandMentioned?: boolean;
  answerSource?: 'api' | 'screen';
}

export interface Flip {
  /** Index in this run's responses. */
  index: number;
  provider: string;
  prompt: string;
  now: boolean;
  before: boolean;
}

export interface Reask {
  provider: string;
  prompt: string;
  first: boolean;
  second: boolean | null;
  agreed: boolean;
  /** The second ask gave no answer at all (Google showed no AI Overview): nothing to compare with, so never `agreed`. */
  noAnswer?: boolean;
  response?: string;
  sources?: AIResponse['sources'];
  at: string;
}

export function normalizePrompt(p: string | undefined) {
  return (p ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function key(provider: string | undefined, prompt: string | undefined) {
  return `${engineOrNull(provider) ?? (provider ?? '').toLowerCase()}|${normalizePrompt(prompt)}`;
}

/**
 * Questions whose answer about the brand changed since the previous run, per engine. An engine measured a new way this
 * run (API before, screen now) is skipped: that is a new ruler, not a change.
 * Losses come first, then the answers with the most sources (the ones we can say most about).
 */
export function findFlips(current: AIResponse[], previous: PreviousResponse[] | undefined): Flip[] {
  if (!previous?.length) return [];
  const before = new Map<string, PreviousResponse>();
  for (const p of previous) before.set(key(p.provider, p.prompt), p);

  const flips: Flip[] = [];
  current.forEach((r, index) => {
    const prev = before.get(key(r.provider, r.prompt));
    if (!prev || typeof prev.brandMentioned !== 'boolean') return;
    if ((prev.answerSource ?? 'api') !== (r.answerSource ?? 'api')) return;
    if (prev.brandMentioned === r.brandMentioned) return;
    flips.push({ index, provider: r.provider, prompt: r.prompt, now: r.brandMentioned, before: prev.brandMentioned });
  });

  return flips.sort((a, b) => {
    if (a.now !== b.now) return a.now ? 1 : -1; // losses first
    return (current[b.index].sources?.length ?? 0) - (current[a.index].sources?.length ?? 0);
  });
}

export interface WeeklyTotal {
  mentioned: number;
  answered: number;
}

export interface WeeklyTotals {
  /** The run as read: answers from a known engine that name the brand, out of all such answers. */
  raw: WeeklyTotal;
  /**
   * The same run with only confirmed changes: every answer that flipped since the previous run and was NOT confirmed by
   * the re-ask (it disagreed, it failed, or it was beyond MAX_REASKS or MAX_CLAUDE_REASKS) counts as the previous run's
   * answer. A swing made of answers that vary between asks disappears here.
   */
  confirmedOnly: WeeklyTotal & { reverted: number };
}

/** The raw total and the confirmed-only total of a run, side by side. */
export function weeklyTotals(responses: AIResponse[], flips: Flip[], reasks: Reask[]): WeeklyTotals {
  const raw: WeeklyTotal = { mentioned: 0, answered: 0 };
  for (const r of responses) {
    if (!engineOrNull(r.provider)) continue;
    raw.answered += 1;
    if (r.brandMentioned) raw.mentioned += 1;
  }
  const agreed = new Set(reasks.filter((r) => r.agreed).map((r) => key(r.provider, r.prompt)));
  let mentioned = raw.mentioned;
  let reverted = 0;
  for (const f of flips) {
    if (!engineOrNull(f.provider) || agreed.has(key(f.provider, f.prompt))) continue;
    mentioned += Number(f.before) - Number(f.now);
    reverted += 1;
  }
  return { raw, confirmedOnly: { mentioned, answered: raw.answered, reverted } };
}

/**
 * Ask each flipped question once more, through the same path the engine used (`ask`). Marks the response
 * `confirmed` or `unstable` in place and returns the evidence. A re-ask that fails leaves the
 * response unmarked: we could not check, so we do not claim to have asked twice. A re-ask that comes
 * back with no answer at all (no AI Overview shown) marks it `unstable`, never `confirmed`.
 */
export async function confirmFlips(
  responses: AIResponse[],
  flips: Flip[],
  ask: (provider: string, prompt: string) => Promise<AIResponse | null>,
  max = MAX_REASKS,
  opts: { logger?: Logger } = {},
): Promise<Reask[]> {
  const logger = opts.logger ?? silentLogger;
  // The few re-asks run side by side; each is one question to one engine.
  return Promise.all(
    reaskOrder(flips, max).map(async (flip): Promise<Reask> => {
      const at = new Date().toISOString();
      try {
        const second = await ask(flip.provider, flip.prompt);
        // No answer on the second ask (Google showed no AI Overview this time) is not "doesn't name you". Counting it
        // as that would let a lost question be confirmed by an AI Overview that simply wasn't there. The two asks
        // did not show the same thing: the answer varies, and the change is not reported.
        if (!second) {
          responses[flip.index].unstable = true;
          return { provider: flip.provider, prompt: flip.prompt, first: flip.now, second: null, agreed: false, noAnswer: true, at };
        }
        const secondMentioned = second.brandMentioned;
        const agreed = secondMentioned === flip.now;
        if (agreed) responses[flip.index].confirmed = true;
        else responses[flip.index].unstable = true;
        return { provider: flip.provider, prompt: flip.prompt, first: flip.now, second: secondMentioned, agreed, response: second.response, sources: second.sources, at };
      } catch (e) {
        logger.error(`${LOG_PREFIX} re-ask failed for ${flip.provider}:`, e instanceof Error ? e.message : e);
        return { provider: flip.provider, prompt: flip.prompt, first: flip.now, second: null, agreed: false, at };
      }
    }),
  );
}
