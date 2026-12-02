// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Who is named in an answer, and the rules for engines and citations:
 *  (d) the answer text decides, not a reader model's list;
 *  (c) one rule for every count;
 *  (a) an engine without answers has no numbers (a dash, never 0 %);
 *  (b) only real citations count as cited sources.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeCompetitors,
  calculateBrandScores,
  citedSourcesOf,
  comparisonCell,
  engineAnswered,
  namedInResponse,
  rankingsWithAnswers,
  type AIResponse,
  type Company,
} from '../src/index.js';

const company: Company = { id: 'c1', name: 'Northwind CRM', url: 'https://www.northwind.example' };
const COMPETITORS = ['Contoso', 'Fabrikam CRM', 'Tailspin'];
const tracked = new Set([company.name, ...COMPETITORS]);

const answer = (provider: string, prompt: string, extra: Partial<AIResponse> = {}): AIResponse => ({
  provider,
  prompt,
  response: 'Contoso is a common pick for small teams.',
  competitors: [],
  rankings: [],
  brandMentioned: false,
  sentiment: 'neutral',
  confidence: 1,
  timestamp: new Date('2026-11-29T08:00:00Z'),
  ...extra,
});

const Q = ['Which CRM is best for a small sales team?', 'Which CRM is easiest to set up?', 'Which CRM has the best pipeline view?'];

// ---------- (d) the text decides, not the reader model's list ----------

test('(d) a brand the reader model lists, whose name is not in the answer text, is not counted as named', () => {
  // The answer names only Contoso. The reader model listed Northwind CRM and Fabrikam CRM anyway.
  const listedOnly = answer('Anthropic', Q[0], {
    brandMentioned: false,
    competitors: ['Contoso'],
    rankings: [
      { position: 1, company: 'Northwind CRM', sentiment: 'positive' },
      { position: 2, company: 'Contoso', sentiment: 'neutral' },
      { position: 3, company: 'Fabrikam CRM', sentiment: 'neutral' },
    ],
  });
  const rankings = analyzeCompetitors(company, [listedOnly], COMPETITORS);
  const by = (name: string) => rankings.find((c) => c.name === name)!;

  assert.equal(by('Northwind CRM').mentions, 0, 'the own brand is not in the text');
  assert.equal(by('Northwind CRM').visibilityScore, 0);
  assert.equal(by('Northwind CRM').averagePosition, 99, 'and gets no position from the list');
  assert.equal(by('Fabrikam CRM').mentions, 0, 'the same for a competitor the text does not name');
  assert.equal(by('Contoso').mentions, 1);
  assert.equal(by('Contoso').averagePosition, 2, 'a name that is in the text keeps its place in the list');
  assert.equal(by('Contoso').shareOfVoice, 100);

  assert.equal(calculateBrandScores([listedOnly], 'Northwind CRM', rankings).visibilityScore, 0);
});

test('(d) the same for a Perplexity answer: the score equals the count of answers whose text names the brand', () => {
  const responses = [
    answer('Perplexity', Q[0], { brandMentioned: false, rankings: [{ position: 1, company: 'Northwind CRM' }] }),
    answer('Perplexity', Q[1], { brandMentioned: true, brandPosition: 2, sentiment: 'positive', response: 'Northwind CRM is easy to set up.' }),
    answer('Anthropic', Q[0], { brandMentioned: false, rankings: [{ position: 4, company: 'Northwind CRM Suite' }] }),
    answer('Anthropic', Q[1], { brandMentioned: true, response: 'Northwind CRM is one option.', rankings: [{ position: 3, company: 'Northwind CRM', sentiment: 'positive' }] }),
  ];
  const own = analyzeCompetitors(company, responses, COMPETITORS).find((c) => c.isOwn)!;
  const inText = responses.filter((r) => r.brandMentioned).length;
  assert.equal(inText, 2);
  assert.equal(own.mentions, inText);
  assert.equal(own.visibilityScore, 50);
  assert.equal(own.averagePosition, 2.5, 'positions only from the two answers that name it: 2 and 3');
  assert.equal(own.sentiment, 'positive');
  assert.equal(own.sentimentScore, 100);
});

test('(d) a competitor name in the answer never makes the own brand named', () => {
  const named = namedInResponse(answer('Anthropic', Q[0], { competitors: ['Northwind CRM', 'Contoso'] }), company, tracked);
  assert.deepEqual([...named.keys()], ['Contoso']);
});

test('(d) each company is counted once per answer, however often the list repeats it', () => {
  const r = answer('Anthropic', Q[0], {
    brandMentioned: true,
    competitors: ['Contoso', 'Contoso'],
    rankings: [
      { position: 1, company: 'Northwind CRM' },
      { position: 5, company: 'Northwind CRM' },
      { position: 2, company: 'Contoso' },
    ],
  });
  const named = namedInResponse(r, company, tracked);
  assert.deepEqual([...named.keys()].sort(), ['Contoso', 'Northwind CRM']);
  assert.deepEqual(named.get('Northwind CRM')!.positions, [1, 5]);
});

test('(d) a competitor named without a position is entered as 99 and neutral', () => {
  const named = namedInResponse(answer('OpenAI', Q[0], { answerSource: 'screen', competitors: ['Tailspin'] }), company, tracked);
  assert.deepEqual(named.get('Tailspin')!.positions, [99]);
  assert.deepEqual(named.get('Tailspin')!.sentiments, ['neutral']);
});

test('(d) an alias of the brand maps a ranked name to the brand', () => {
  const withAlias: Company = { ...company, aliases: ['Northwind Sales Cloud'] };
  const r = answer('Perplexity', Q[0], { brandMentioned: true, rankings: [{ position: 2, company: 'Northwind Sales Cloud' }] });
  const own = analyzeCompetitors(withAlias, [r], COMPETITORS).find((c) => c.isOwn)!;
  assert.equal(own.averagePosition, 2);
});

// ---------- (c) one rule: the overall counts ----------

/** A check with all five engines, with every trap the text rule must handle. */
const mixed: AIResponse[] = [
  // ChatGPT, read from the screen: the text names Contoso; the saved markdown also holds a link to fabrikam.example.
  answer('OpenAI', Q[0], { answerSource: 'screen', competitors: ['Contoso'], response: 'Contoso is a common pick.[[1]](https://www.fabrikam.example/crm/) Fabrikam CRM' }),
  answer('OpenAI', Q[1], { answerSource: 'screen', brandMentioned: true, competitors: ['Contoso'], response: 'Northwind CRM and Contoso are easy to set up.' }),
  // Claude: the reader model lists Northwind CRM, the text does not name it; and the text contains "Tailspin" but the read did not flag it.
  answer('Anthropic', Q[0], { competitors: ['Contoso'], rankings: [{ position: 1, company: 'Northwind CRM' }, { position: 2, company: 'Contoso' }], response: 'Contoso is the usual pick. Tailspin' }),
  answer('Anthropic', Q[1], { brandMentioned: true, brandPosition: 1, sentiment: 'positive', competitors: ['Fabrikam CRM'], response: 'Northwind CRM first, then Fabrikam CRM.' }),
  // Gemini, read from the screen.
  answer('Google', Q[0], { answerSource: 'screen', competitors: ['Contoso', 'Tailspin'], response: 'Contoso or Tailspin.' }),
  // Perplexity.
  answer('Perplexity', Q[0], { brandMentioned: true, competitors: ['Contoso'], rankings: [{ position: 2, company: 'Northwind CRM', sentiment: 'neutral' }, { position: 1, company: 'Contoso', sentiment: 'positive' }], response: 'Contoso, then Northwind CRM.' }),
  answer('Perplexity', Q[2], { rankings: [{ position: 1, company: 'Fabrikam CRM' }], response: 'It depends on the team.' }),
  // Google AI Overview, shown for one question.
  answer('Google AI Overview', Q[0], { answerSource: 'screen', brandMentioned: true, competitors: ['Fabrikam CRM'], response: 'Northwind CRM and Fabrikam CRM are both named.' }),
];

test('(c) the overall counts come from the text flags only: Northwind CRM 4 of 8, Contoso 5, Fabrikam CRM 2, Tailspin 1', () => {
  const overall = analyzeCompetitors(company, mixed, COMPETITORS);
  const total = (name: string) => overall.find((c) => c.name === name)!.mentions;
  assert.deepEqual([total('Northwind CRM'), total('Contoso'), total('Fabrikam CRM'), total('Tailspin')], [4, 5, 2, 1]);
  assert.equal(overall.find((c) => c.isOwn)!.visibilityScore, 50);
  // Sorted by visibility.
  assert.deepEqual(overall.map((c) => c.name), ['Contoso', 'Northwind CRM', 'Fabrikam CRM', 'Tailspin']);
});

// ---------- (a) no answer is a dash, never 0 % ----------

test('(a) the cell: a dash without answers, also for a result saved with an old "0 %"', () => {
  const zero = { visibilityScore: 0, position: 99, mentions: 0, sentiment: 'neutral' as const };
  const responses = [{ provider: 'OpenAI' }, { provider: 'Google' }, { provider: 'Google AI Overview' }];

  assert.equal(comparisonCell(undefined, 'Anthropic', responses), null, 'no numbers: a dash');
  assert.equal(comparisonCell(zero, 'Anthropic', responses), null, 'a saved 0 % for an engine without answers: a dash');
  assert.equal(comparisonCell(zero, 'Perplexity', responses), null);
  assert.equal(comparisonCell(zero, 'OpenAI', responses), zero, 'a real 0 %: ChatGPT answered and did not name the company');
  assert.equal(comparisonCell(zero, 'Google', responses), zero);
  // A result without its saved answers cannot be judged: its numbers are shown as they are.
  assert.equal(comparisonCell(zero, 'Anthropic', undefined), zero);
  assert.equal(comparisonCell(zero, 'Anthropic', []), zero);
});

test('(a) an engine is recognised by any of its saved labels, and Gemini is not Google AI Overviews', () => {
  assert.equal(engineAnswered('OpenAI', [{ provider: 'ChatGPT' }]), true);
  assert.equal(engineAnswered('Anthropic', [{ provider: 'claude' }]), true);
  assert.equal(engineAnswered('Google', [{ provider: 'Google AI Overview' }]), false);
  assert.equal(engineAnswered('Google AI Overview', [{ provider: 'Google' }]), false);
  assert.equal(engineAnswered('Perplexity', []), false);
  assert.equal(engineAnswered('Perplexity', undefined), false);
  assert.equal(engineAnswered('Mistral', [{ provider: 'mistral' }]), true, 'an unknown provider is compared by name');
});

test('(a) only the engines that answered get a list', () => {
  const lists = [{ provider: 'OpenAI' }, { provider: 'Anthropic' }, { provider: 'Google AI Overview' }];
  assert.deepEqual(rankingsWithAnswers(lists, [{ provider: 'OpenAI' }, { provider: 'Google AI Overview' }]).map((l) => l.provider), ['OpenAI', 'Google AI Overview']);
  assert.deepEqual(rankingsWithAnswers(lists, []), lists, 'no saved answers: left as it is');
  assert.deepEqual(rankingsWithAnswers(undefined, []), []);
});

// ---------- (b) only real citations ----------

const source = (url: string) => ({ url, domain: new URL(url).hostname.replace(/^www\./, '') });

test('(b) addresses Claude writes from memory are not cited sources; screen answers and Perplexity are', () => {
  const fromMemory = [source('https://www.contoso.example/'), source('https://www.fabrikam.example/crm/')];
  const article = [source('https://www.reviews.example.com/best/best-crm-for-small-business')];

  assert.deepEqual(citedSourcesOf({ provider: 'Anthropic', sources: fromMemory }), []);
  assert.deepEqual(citedSourcesOf({ provider: 'Anthropic', answerSource: 'api', sources: fromMemory }), []);
  assert.deepEqual(citedSourcesOf({ provider: 'OpenAI', answerSource: 'api', sources: fromMemory }), []);
  assert.deepEqual(citedSourcesOf({ provider: 'Google', sources: fromMemory }), []);

  assert.deepEqual(citedSourcesOf({ provider: 'Perplexity', sources: article }), article);
  assert.deepEqual(citedSourcesOf({ provider: 'OpenAI', answerSource: 'screen', sources: article }), article);
  assert.deepEqual(citedSourcesOf({ provider: 'Google', answerSource: 'screen', sources: article }), article);
  assert.deepEqual(citedSourcesOf({ provider: 'Google AI Overview', answerSource: 'screen', sources: article }), article);
  assert.deepEqual(citedSourcesOf({ provider: 'Perplexity' }), []);
});

test("(b) Google's redirect links and own links are still left out of a real citation's sources", () => {
  const sources = [
    source('https://www.reviews.example.com/best/best-crm-for-small-business'),
    source('https://www.google.com/search?q=best+crm'),
    source('https://google.com/goto?url=CAESabc'),
  ];
  assert.deepEqual(citedSourcesOf({ provider: 'Google AI Overview', answerSource: 'screen', sources }).map((s) => s.domain), ['reviews.example.com']);
});
