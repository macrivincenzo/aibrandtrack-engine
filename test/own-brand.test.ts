// The own-brand counter (the same rule as the AI Brand Track product): the brand's names and aliases as whole words in
// the words a person reads, the case rule for a one-word name, and links to the brand's own site. Every brand and site
// here is made up; the wordings are the shapes real answers use (a table row, "X Roaster’s Pick", "Y or X:").
import test from 'node:test';
import assert from 'node:assert/strict';
import { detectBrandMention } from '../src/detection/brand-detection-utils.js';
import { getBrandDetectionOptions } from '../src/detection/brand-detection-config.js';
import { brandNamesFor, linksToOwnSite, ownBrandNamedIn, readableText, recountOwnBrand } from '../src/detection/own-site.js';

const BRAND = { name: 'Northwind Coffee Roasters', aliases: ['Northwind'], url: 'https://northwindcoffee.com' };
const named = (md: string, sources: { url?: string; domain?: string }[] = []) => ownBrandNamedIn(md, BRAND, sources);

test('a short name, a table row, a possessive and a list entry are counted', () => {
  for (const t of [
    '| **Northwind Coffee Roasters** | Classic, balanced profiles |',
    'Northwind Coffee Roasters\tClassic, balanced profiles',
    '- **Northwind Roaster’s Pick:** Best for a curated subscription',
    '- **Fabrikam Beans or Northwind:** Good quality for the price',
  ]) assert.equal(named(t), true, t);
});

test('no false hits: the short name as an ordinary lowercase word, other roasters, the name inside a longer word', () => {
  for (const t of ['a northwind of a place', '| **Fabrikam Beans** | Sustainable |', 'Contoso Roaster’s Choice', 'Northwinders love it']) {
    assert.equal(named(t), false, t);
  }
});

test('the full name alone does not count the short name: without the alias, "Northwind" is not the brand', () => {
  assert.equal(ownBrandNamedIn('Try Northwind for a light roast.', { name: 'Northwind Coffee Roasters' }), false);
  assert.equal(ownBrandNamedIn('Try Northwind for a light roast.', { name: 'Northwind Coffee Roasters', aliases: ['Northwind'] }), true);
});

test('a link to the own site counts; an address inside another, an e-mail address, or a shared host does not', () => {
  assert.equal(named('Order at northwindcoffee.com/subscribe.'), true);
  assert.equal(named('[their plans](https://www.northwindcoffee.com/plans)'), true);
  assert.equal(named('See the list.', [{ url: 'https://www.northwindcoffee.com/pages/subscribe' }]), true);
  assert.equal(named('See the list.', [{ domain: 'shop.northwindcoffee.com' }]), true);
  assert.equal(named('reddit.example/r/coffee/northwindcoffee.com_review'), false);
  assert.equal(named('Mail info@northwindcoffee.com'), false);
  assert.equal(named('notnorthwindcoffee.com is a different site'), false);
  assert.equal(linksToOwnSite('facebook.com/x', 'https://facebook.com/northwind'), false);
});

test('a cited address is not a mention of the name: the name is looked for in the words a person reads', () => {
  const md = 'Good options: [[1]](https://reviews.example/northwind-coffee-roasters) Contoso and Fabrikam.';
  assert.equal(readableText(md).includes('northwind'), false);
  assert.equal(ownBrandNamedIn(md, { name: 'Northwind Coffee Roasters' }), false);
});

test('names: the name first, aliases after, each once whatever its case, blanks dropped', () => {
  assert.deepEqual(brandNamesFor({ name: ' Northwind Coffee Roasters ', aliases: ['northwind coffee roasters', 'Northwind', '', ' '] }), [
    'Northwind Coffee Roasters',
    'Northwind',
  ]);
});

test('recount from saved answers: no key, no network; the flag is set again by the rule, answers without text keep theirs', () => {
  const saved = [
    { provider: 'Anthropic', response: 'Northwind is a solid pick.', brandMentioned: false },
    { provider: 'Perplexity', response: 'See the plans.', brandMentioned: false, sources: [{ url: 'https://northwindcoffee.com/x', domain: 'northwindcoffee.com' }] },
    { provider: 'OpenAI', response: 'Contoso and Fabrikam.', brandMentioned: true },
    { provider: 'Google', response: '', brandMentioned: true },
  ];
  const before = JSON.stringify(saved);
  const out = recountOwnBrand(saved, BRAND);
  assert.deepEqual(out.map((r) => r.brandMentioned), [true, true, false, true]);
  assert.equal(JSON.stringify(saved), before, 'the input is not changed');
});

test('the rule per name is the detection every engine uses', () => {
  const text = readableText('- **Northwind Roaster’s Pick:** Best for a curated subscription');
  assert.equal(detectBrandMention(text, 'Northwind', getBrandDetectionOptions('Northwind')).mentioned, true);
});
