// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/** "Ask twice": a changed answer is asked once more before it is reported. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmFlips, findFlips, MAX_CLAUDE_REASKS, MAX_REASKS, reaskOrder, weeklyTotals, type AIResponse, type Flip } from '../src/index.js';

const row = (provider: string, prompt: string, brandMentioned: boolean, extra: Partial<AIResponse> = {}): AIResponse =>
  ({ provider, prompt, brandMentioned, response: 'answer', competitors: [], rankings: [], sentiment: 'neutral', confidence: 1, timestamp: new Date(), answerSource: 'screen', ...extra }) as AIResponse;

test('findFlips: only answers whose verdict changed, losses first, then the answers with the most sources', () => {
  const previous = [
    { provider: 'OpenAI', prompt: 'best crm', brandMentioned: false, answerSource: 'screen' as const },
    { provider: 'OpenAI', prompt: 'easiest crm', brandMentioned: true, answerSource: 'screen' as const },
    { provider: 'Google', prompt: 'best crm', brandMentioned: true, answerSource: 'screen' as const },
    { provider: 'Google', prompt: 'simplest crm', brandMentioned: false, answerSource: 'screen' as const },
    { provider: 'Anthropic', prompt: 'best crm', brandMentioned: false }, // asked through the API before
  ];
  const current = [
    row('OpenAI', 'Best  CRM', true, { sources: [{ url: 'https://a.example', domain: 'a.example' }] }), // won (prompt compared normalized)
    row('OpenAI', 'easiest crm', true), // unchanged
    row('Google', 'best crm', false), // lost, no sources
    row('Gemini', 'simplest crm', true, { sources: [{ url: 'https://a.example', domain: 'a.example' }, { url: 'https://b.example', domain: 'b.example' }] }), // won, same engine under another label
    row('Anthropic', 'best crm', true), // read from the screen now: a new ruler, not a change
  ];
  const flips = findFlips(current, previous);
  assert.deepEqual(flips.map((f) => [f.provider, f.now]), [['Google', false], ['Gemini', true], ['OpenAI', true]]);
  assert.deepEqual(findFlips(current, undefined), []);
  assert.deepEqual(findFlips(current, []), []);
});

test('reaskOrder: at most MAX_REASKS, and at most MAX_CLAUDE_REASKS of them on Claude; a skipped Claude slot goes to the next flip', () => {
  assert.equal(MAX_REASKS, 5);
  assert.equal(MAX_CLAUDE_REASKS, 2);
  const flip = (provider: string, i: number): Flip => ({ index: i, provider, prompt: `q${i}`, now: false, before: true });
  const flips = [flip('Anthropic', 0), flip('Anthropic', 1), flip('Anthropic', 2), flip('OpenAI', 3), flip('Google', 4), flip('Perplexity', 5), flip('OpenAI', 6), flip('Google', 7)];
  assert.deepEqual(reaskOrder(flips).map((f) => f.index), [0, 1, 3, 4, 5]);
  assert.deepEqual(reaskOrder(flips, 2).map((f) => f.index), [0, 1]);
});

test('confirmFlips: agree -> confirmed, disagree -> unstable, a failed re-ask marks nothing', async () => {
  const lastWeek = [row('OpenAI', 'a', true), row('Google', 'b', true), row('Perplexity', 'c', true)];
  const thisWeek = [row('OpenAI', 'a', false), row('Google', 'b', false), row('Perplexity', 'c', false)];
  const flips = findFlips(thisWeek, lastWeek);
  const reasks = await confirmFlips(thisWeek, flips, async (provider, prompt) => {
    if (provider === 'Perplexity') throw new Error('network');
    return row(provider, prompt, provider === 'Google'); // OpenAI agrees (still not named); Google disagrees
  });
  const by = (p: string) => reasks.find((r) => r.provider === p)!;
  assert.equal(by('OpenAI').agreed, true);
  assert.equal(by('Google').agreed, false);
  assert.equal(by('Google').second, true);
  assert.deepEqual({ agreed: by('Perplexity').agreed, second: by('Perplexity').second }, { agreed: false, second: null });
  assert.equal(thisWeek[0].confirmed, true);
  assert.equal(thisWeek[1].unstable, true);
  assert.equal(thisWeek[2].confirmed, undefined, 'could not check: not marked');
  assert.equal(thisWeek[2].unstable, undefined);
  // The confirmed-only total keeps only the confirmed change: OpenAI's loss. The other two count as last week's answer.
  assert.deepEqual(weeklyTotals(thisWeek, flips, reasks), { raw: { mentioned: 0, answered: 3 }, confirmedOnly: { mentioned: 2, answered: 3, reverted: 2 } });
});

test('ask twice: a second ask without an AI Overview never confirms a lost question', async () => {
  const lastWeek = [row('Google AI Overview', 'best crm', true), row('Google AI Overview', 'easiest crm', false)];
  const thisWeek = [row('Google AI Overview', 'best crm', false), row('Google AI Overview', 'easiest crm', true)];
  const flips = findFlips(thisWeek, lastWeek);
  assert.equal(flips.length, 2);

  // Google shows no AI Overview on the second ask of either question.
  const reasks = await confirmFlips(thisWeek, flips, async () => null);
  assert.deepEqual(reasks.map((r) => ({ agreed: r.agreed, second: r.second, noAnswer: r.noAnswer })), [
    { agreed: false, second: null, noAnswer: true },
    { agreed: false, second: null, noAnswer: true },
  ]);
  assert.ok(thisWeek.every((r) => !r.confirmed), 'neither the loss nor the win is confirmed');
  assert.ok(thisWeek.every((r) => r.unstable), 'the answer varies: an AI Overview one time, none the next');
  // The confirmed-only total counts both as last week's answer.
  assert.deepEqual(weeklyTotals(thisWeek, flips, reasks).confirmedOnly, { mentioned: 1, answered: 2, reverted: 2 });

  // A second AI Overview that agrees still confirms.
  const again = [row('Google AI Overview', 'best crm', false)];
  const confirmed = await confirmFlips(again, findFlips(again, lastWeek), async (provider, prompt) => row(provider, prompt, false));
  assert.equal(confirmed[0].agreed, true);
  assert.equal(again[0].confirmed, true);
});
