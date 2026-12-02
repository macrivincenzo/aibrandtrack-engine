// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The AI Brand Strength formula and the overall score, pinned: every weight, every ranking bucket, the no-position case,
 * share of voice, and the worked example in the README.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeCompetitors,
  calculateAIBrandStrength,
  calculateAIBrandStrengthForAll,
  calculateBrandScores,
  type AIResponse,
  type CompetitorRanking,
  type Sentiment,
} from '../src/index.js';

const row = (over: Partial<CompetitorRanking> = {}): CompetitorRanking => ({
  name: 'Northwind CRM',
  mentions: 0,
  averagePosition: 11, // ranking 20
  sentiment: 'negative', // sentiment 0
  sentimentScore: 0,
  shareOfVoice: 0,
  visibilityScore: 0,
  isOwn: true,
  ...over,
});

test('the baseline: nothing but the lowest ranking bucket gives 0.20 x 20 = 4', () => {
  assert.deepEqual(calculateAIBrandStrength(row()), { score: 4, breakdown: { visibility: 0, sentiment: 0, shareOfVoice: 0, ranking: 20 } });
});

test('every weight: visibility 0.35, sentiment 0.25, share of voice 0.20, ranking 0.20', () => {
  // Each input moved from its lowest to its highest value adds exactly its weight x 100 (on top of the baseline 4).
  assert.equal(calculateAIBrandStrength(row({ visibilityScore: 100 })).score, 4 + 35);
  assert.equal(calculateAIBrandStrength(row({ sentiment: 'positive' })).score, 4 + 25);
  assert.equal(calculateAIBrandStrength(row({ shareOfVoice: 100 })).score, 4 + 20);
  assert.equal(calculateAIBrandStrength(row({ averagePosition: 1 })).score, 100 * 0.2);
  // All at the top: 35 + 25 + 20 + 20 = 100.
  assert.equal(calculateAIBrandStrength(row({ visibilityScore: 100, sentiment: 'positive', shareOfVoice: 100, averagePosition: 1 })).score, 100);
  // A non-round mix, worked by hand: 0.35 x 40 + 0.25 x 100 + 0.20 x 10 + 0.20 x 80 = 14 + 25 + 2 + 16 = 57.
  assert.equal(calculateAIBrandStrength(row({ visibilityScore: 40, sentiment: 'positive', shareOfVoice: 10, averagePosition: 2 })).score, 57);
});

test('sentiment: positive 100, neutral 50, negative 0', () => {
  const s = (sentiment: Sentiment) => calculateAIBrandStrength(row({ sentiment })).breakdown.sentiment;
  assert.equal(s('positive'), 100);
  assert.equal(s('neutral'), 50);
  assert.equal(s('negative'), 0);
});

test('every ranking bucket: <=1 -> 100, <=3 -> 80, <=5 -> 60, <=10 -> 40, >10 -> 20', () => {
  const r = (averagePosition: number) => calculateAIBrandStrength(row({ averagePosition })).breakdown.ranking;
  const cases: Array<[number, number]> = [
    [0.5, 100], [1, 100],
    [1.1, 80], [2, 80], [3, 80],
    [3.1, 60], [4, 60], [5, 60],
    [5.1, 40], [7.5, 40], [10, 40],
    [10.1, 20], [25, 20], [99, 20],
  ];
  for (const [position, expected] of cases) assert.equal(r(position), expected, `average position ${position}`);
});

test('no position (0, undefined or null) -> ranking 20, never 50 and never 100; 99 (analyzeCompetitors) -> 20', () => {
  const r = (averagePosition: number) => calculateAIBrandStrength(row({ averagePosition })).breakdown.ranking;
  assert.equal(r(0), 20);
  assert.equal(r(undefined as unknown as number), 20);
  assert.equal(r(null as unknown as number), 20);
  // analyzeCompetitors stores 99 for a brand with no recorded position: the > 10 bucket, also 20.
  assert.equal(r(99), 20);
});

test('neutral sentiment and no position, nothing else: 0.25 x 50 + 0.20 x 20 = 16.5 -> 17', () => {
  const s = calculateAIBrandStrength(row({ sentiment: 'neutral', averagePosition: 0 }));
  assert.deepEqual(s, { score: 17, breakdown: { visibility: 0, sentiment: 50, shareOfVoice: 0, ranking: 20 } });
});

test('inputs are clamped to 0-100 and the score is rounded to a whole number', () => {
  assert.equal(calculateAIBrandStrength(row({ visibilityScore: 150 })).breakdown.visibility, 100);
  assert.equal(calculateAIBrandStrength(row({ visibilityScore: -5 })).breakdown.visibility, 0);
  assert.equal(calculateAIBrandStrength(row({ shareOfVoice: 120 })).breakdown.shareOfVoice, 100);
  // 0.35 x 33.3 + 4 = 15.655 -> 16; the breakdown rounds visibility to 33.
  const s = calculateAIBrandStrength(row({ visibilityScore: 33.3 }));
  assert.equal(s.score, 16);
  assert.equal(s.breakdown.visibility, 33);
});

test('calculateAIBrandStrengthForAll: one score per brand, by name', () => {
  const all = calculateAIBrandStrengthForAll([row(), row({ name: 'Contoso', visibilityScore: 100, isOwn: false })]);
  assert.deepEqual([...all.keys()], ['Northwind CRM', 'Contoso']);
  assert.equal(all.get('Contoso')!.score, 39);
});

// ---------- the overall score (exports) ----------

test('overall score: 0.30 x visibility + 0.20 x sentiment score + 0.30 x share of voice + 0.20 x position score', () => {
  const responses = [{} as AIResponse];
  const overall = (r: Partial<CompetitorRanking>) => calculateBrandScores(responses, 'Northwind CRM', [row(r)]).overallScore;
  // 0.30 x 50 + 0.20 x 75 + 0.30 x 25 + 0.20 x (11 - 2) x 10 = 15 + 15 + 7.5 + 18 = 55.5
  assert.equal(overall({ visibilityScore: 50, sentimentScore: 75, shareOfVoice: 25, averagePosition: 2 }), 55.5);
  // Position score: (11 - p) x 10 up to 10, then max(0, 100 - 2p).
  const positionPart = (averagePosition: number) => overall({ averagePosition }) / 0.2;
  assert.equal(Math.round(positionPart(1)), 100);
  assert.equal(Math.round(positionPart(10)), 10);
  assert.equal(Math.round(positionPart(10.5)), 79, 'above 10: 100 - 2 x 10.5 = 79');
  assert.equal(Math.round(positionPart(40)), 20);
  assert.equal(positionPart(50), 0);
  assert.equal(positionPart(99), 0, 'never below 0');
});

test('overall score: no answers, or no own brand row, gives zeros', () => {
  const zeros = { visibilityScore: 0, sentimentScore: 0, shareOfVoice: 0, overallScore: 0, averagePosition: 0 };
  assert.deepEqual(calculateBrandScores([], 'Northwind CRM', [row()]), zeros);
  assert.deepEqual(calculateBrandScores([{} as AIResponse], 'Northwind CRM', [row({ isOwn: false })]), zeros);
});

// ---------- share of voice, and the README's worked example ----------

const screenAnswer = (brandMentioned: boolean, competitors: string[]): AIResponse => ({
  provider: 'OpenAI',
  prompt: 'Which CRM is best for a small sales team?',
  response: 'answer text',
  rankings: [],
  competitors,
  brandMentioned,
  sentiment: 'neutral',
  confidence: 1,
  timestamp: new Date('2026-12-01T08:00:00Z'),
  answerSource: 'screen',
});

test('share of voice: your mentions / mentions of all tracked brands x 100, a brand counted at most once per answer', () => {
  const answers = [
    screenAnswer(true, ['Contoso', 'Contoso']), // Contoso repeated in one answer: still one mention
    screenAnswer(false, ['Contoso', 'Fabrikam CRM']),
    screenAnswer(false, []),
  ];
  const rows = analyzeCompetitors({ name: 'Northwind CRM' }, answers, ['Contoso', 'Fabrikam CRM']);
  const by = (n: string) => rows.find((r) => r.name === n)!;
  assert.deepEqual([by('Northwind CRM').mentions, by('Contoso').mentions, by('Fabrikam CRM').mentions], [1, 2, 1]);
  assert.equal(by('Northwind CRM').shareOfVoice, 25);
  assert.equal(by('Contoso').shareOfVoice, 50);
  assert.equal(by('Fabrikam CRM').shareOfVoice, 25);
  assert.equal(by('Contoso').visibilityScore, 66.7, '2 of 3 answers, one decimal');
});

test('the README example: 10 screen answers, named in 4 -> AI Brand Strength 37, overall score 32', () => {
  // Northwind CRM is named in 4 of 10 answers, Contoso in 6, Fabrikam CRM in 2. All are screen reads: no position,
  // neutral sentiment.
  const answers = Array.from({ length: 10 }, (_, i) =>
    screenAnswer(i < 4, [...(i >= 4 ? ['Contoso'] : []), ...(i === 8 || i === 9 ? ['Fabrikam CRM'] : [])]),
  );
  const rows = analyzeCompetitors({ name: 'Northwind CRM' }, answers, ['Contoso', 'Fabrikam CRM']);
  const own = rows.find((r) => r.isOwn)!;

  assert.equal(own.mentions, 4);
  assert.equal(own.visibilityScore, 40, '4 / 10 x 100');
  assert.equal(own.shareOfVoice, 33.3, '4 / (4 + 6 + 2) x 100, one decimal');
  assert.equal(own.sentiment, 'neutral');
  assert.equal(own.averagePosition, 99, 'no position recorded');

  // round(0.35 x 40 + 0.25 x 50 + 0.20 x 33.3 + 0.20 x 20) = round(14 + 12.5 + 6.66 + 4) = round(37.16) = 37
  assert.deepEqual(calculateAIBrandStrength(own), { score: 37, breakdown: { visibility: 40, sentiment: 50, shareOfVoice: 33, ranking: 20 } });

  // Overall score: 0.30 x 40 + 0.20 x 50 + 0.30 x 33.3 + 0.20 x 0 = 12 + 10 + 9.99 + 0 = 31.99 -> 32
  assert.equal(calculateBrandScores(answers, 'Northwind CRM', rows).overallScore, 32);
});
