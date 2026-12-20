// Apostrophe marks in names: an answer can write "Cornel’s" (U+2019) where the name is written "Cornel's", or the other
// way round. Every name comparison reads ' ‘ ’ as one mark, in both directions, with the same rule as the AI Brand Track
// product. Only the comparison changes: the answer text keeps the mark it was written with. Brands and sites are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectBrandMention, smartBrandMatch } from '../src/detection/brand-detection-utils.js';
import { getBrandDetectionOptions } from '../src/detection/brand-detection-config.js';
import { brandNamesFor, ownBrandNamedIn, recountOwnBrand } from '../src/detection/own-site.js';
import { analyzeCompetitors, findMatchingTrackedCompany } from '../src/scoring/scoring.js';
import { escapeRegex, foldApostrophes, nameKey, nameSource, sameName, wholeWord } from '../src/words.js';
import type { AIResponse } from '../src/types.js';

const STRAIGHT = "'";
const CURLY = '\u2019';
const OPENING = '\u2018';
const forms = (base: string) => [`${base}${STRAIGHT}s`, `${base}${CURLY}s`, `${base}${OPENING}s`];

for (const base of ['Cornel', 'Joe', 'Macy']) {
  for (const name of forms(base)) {
    for (const written of forms(base)) {
      const label = `name ${JSON.stringify(name)}, answer ${JSON.stringify(written)}`;
      const answer = `For a leak, call **${written} Plumbing** in Portland. They answer the phone at night.`;

      test(`${label}: the own-brand count sees the answer as naming the brand`, () => {
        const brand = { name: `${name} Plumbing`, aliases: [] as string[], url: 'https://plumbing.example' };
        assert.equal(ownBrandNamedIn(answer, brand), true);
        assert.equal(detectBrandMention(answer, `${name} Plumbing`, getBrandDetectionOptions(`${name} Plumbing`)).mentioned, true);
        assert.equal(smartBrandMatch(answer, `${name} Plumbing`).found, true);
        const [r] = recountOwnBrand([{ response: answer, brandMentioned: false }], brand);
        assert.equal(r.brandMentioned, true);
        assert.equal(r.response, answer, 'the answer text is not changed');
      });

      test(`${label}: an alias is found the same way`, () => {
        assert.equal(ownBrandNamedIn(answer, { name: 'Example Pipe Co', aliases: [`${name} Plumbing`], url: 'https://pipe.example' }), true);
      });

      test(`${label}: a competitor is counted under the name on the list`, () => {
        const tracked = new Set(['Example Pipe Co', `${name} Plumbing`]);
        assert.equal(findMatchingTrackedCompany(`${written} Plumbing`, tracked), `${name} Plumbing`);
        assert.equal(detectBrandMention(answer, `${name} Plumbing`, getBrandDetectionOptions(`${name} Plumbing`)).mentioned, true);
      });
    }
  }
}

test('analyzeCompetitors counts a competitor written with the other mark once, under the list spelling', () => {
  const response = {
    provider: 'Perplexity', prompt: 'Who fixes leaks in Portland?', response: `Call Joe${CURLY}s Plumbing.`,
    competitors: [`Joe${CURLY}s Plumbing`], brandMentioned: false, sentiment: 'neutral', confidence: 1, timestamp: new Date(0),
  } satisfies AIResponse;
  const out = analyzeCompetitors({ name: 'Example Pipe Co' }, [response], ["Joe's Plumbing"]);
  assert.equal(out.find((c) => c.name === "Joe's Plumbing")?.mentions, 1);
  assert.equal(out.length, 2);
});

test('an alias that differs only in the mark maps to the brand', () => {
  const aliases = new Map([[`Cornel${CURLY}s`, 'Example Pipe Co']]);
  assert.equal(findMatchingTrackedCompany("Cornel's", new Set(['Example Pipe Co']), aliases), 'Example Pipe Co');
});

test('brandNamesFor keeps one of two spellings that differ only in the apostrophe mark', () => {
  assert.deepEqual(brandNamesFor({ name: "Joe's Plumbing", aliases: [`Joe${CURLY}s Plumbing`], url: null }), ["Joe's Plumbing"]);
  assert.equal(sameName("Macy's", `MACY${CURLY}S`), true);
  assert.equal(nameKey(` Cornel${CURLY}s `), "cornel's");
});

test('folding keeps the length, so a position found in folded text is the same in the original', () => {
  const text = `Try Cornel${CURLY}s, Joe${OPENING}s and Macy's.`;
  assert.equal(foldApostrophes(text).length, text.length);
  assert.equal(foldApostrophes(text), "Try Cornel's, Joe's and Macy's.");
});

test('nothing new is counted: names without an apostrophe give the same pattern and result as before', () => {
  const texts = [
    `Example Plus Plumbing and Cornel${CURLY}s both answer at night.`,
    'Call Example Plus Plumbing.',
    'Call ExamplePlus Plumbing.',
    'Rosie’s on Main Street bakes bread.',
    'Fabrikam or Contoso? It depends.',
  ];
  for (const name of ['Example Plus Plumbing', 'Fabrikam', 'Contoso', 'Rosie', 'Main Street']) {
    assert.equal(nameSource(name), escapeRegex(name), 'the pattern is the old one');
    for (const t of texts) assert.equal(wholeWord(nameSource(name)).test(t), wholeWord(escapeRegex(name)).test(t), `${name} in ${t}`);
  }
});

test('nothing new is counted: other marks and a missing apostrophe are still different', () => {
  const joe = new RegExp(nameSource("Joe's"), 'iu');
  assert.equal(joe.test('Call Joes Plumbing.'), false, 'no apostrophe at all');
  assert.equal(joe.test('Call Joe`s Plumbing.'), false, 'a backtick is not an apostrophe');
  assert.equal(joe.test('Call Joe\u2032s Plumbing.'), false, 'a prime is not an apostrophe');
  for (const t of ['Call Joe`s Plumbing.', 'Call Joe\u2032s Plumbing.']) {
    assert.equal(ownBrandNamedIn(t, { name: "Joe's Plumbing", aliases: [], url: null }), false, t);
  }
  // Unchanged from before this fix: the count already drops the possessive, so "Joes Plumbing" was and is a hit.
  assert.equal(ownBrandNamedIn('Call Joes Plumbing.', { name: "Joe's Plumbing", aliases: [], url: null }), true);
});

test('nothing new is counted: ʼ (U+02BC, a letter in Unicode) is left as it was', () => {
  const text = 'Try Joe\u02BCs Pizza today.';
  assert.equal(foldApostrophes(text), text);
  assert.equal(detectBrandMention(text, 'Joe', getBrandDetectionOptions('Joe')).mentioned, false, 'as before this fix');
});

// The same yes/no as the AI Brand Track product on every case. The table was made by running each case through the
// product's code (the same rule, product pull request 98) and through this engine; they gave the same answer on all.
// "check": own = ownBrandNamedIn with the name, alias = ownBrandNamedIn with the name as an alias,
// detect = detectBrandMention(...).mentioned, smart = smartBrandMatch(...).found.
type ParityCase = { check: 'own' | 'alias' | 'detect' | 'smart'; name: string; text: string; expected: boolean };
const parity: ParityCase[] = JSON.parse(readFileSync(new URL('./apostrophe-parity.json', import.meta.url), 'utf8'));

test(`the engine gives the product's yes/no on all ${parity.length} cases`, () => {
  assert.ok(parity.length > 150);
  for (const c of parity) {
    const got =
      c.check === 'own' ? ownBrandNamedIn(c.text, { name: c.name, aliases: [], url: 'https://plumbing.example' })
      : c.check === 'alias' ? ownBrandNamedIn(c.text, { name: 'Example Pipe Co', aliases: [c.name], url: 'https://pipe.example' })
      : c.check === 'detect' ? detectBrandMention(c.text, c.name, getBrandDetectionOptions(c.name)).mentioned
      : smartBrandMatch(c.text, c.name).found;
    assert.equal(got, c.expected, `${c.check} ${JSON.stringify(c.name)} in ${JSON.stringify(c.text)}`);
  }
});

test('aliases set in the config are found whatever mark the brand name or the alias uses (review)', async () => {
  const { addBrandAliases, resetBrandDetectionConfig } = await import('../src/detection/brand-detection-config.js');
  try {
    addBrandAliases('Example Pipe Co', [`Joe${CURLY}s Tools`]);
    assert.equal(detectBrandMention(`Try Joe${CURLY}s Tools today.`, 'Example Pipe Co').mentioned, true);
    assert.equal(detectBrandMention("Try Joe's Tools today.", 'Example Pipe Co').mentioned, true);
    addBrandAliases(`Cornel${CURLY}s Plumbing`, ['CP Pros']);
    assert.equal(detectBrandMention('Call CP Pros now.', `Cornel${CURLY}s Plumbing`).mentioned, true);
    assert.equal(detectBrandMention('Call CP Pros now.', "Cornel's Plumbing").mentioned, true);
    addBrandAliases('Fabrikam', ['Fab Labs']);
    assert.equal(detectBrandMention('Ask Fab Labs.', 'FABRIKAM').mentioned, false, 'the lookup is not widened for names without an apostrophe');
  } finally {
    resetBrandDetectionConfig();
  }
});
