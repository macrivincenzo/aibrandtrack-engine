// Names with a symbol that stands for a word: "&" (and), "+" (plus). The symbol is part of the name and is never dropped
// to make another spelling of it: dropped, "Oak&" was the ordinary word "oak" and "oak and pine" counted as the company,
// and "AT&T" was the Swedish word "att". Same rule as the AI Brand Track product; `symbol-parity.json` holds every case
// run through the product, and the engine must agree with each. Brands with ".example" sites are made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectBrandMention, generateBrandVariations, smartBrandMatch } from '../src/detection/brand-detection-utils.js';
import { getBrandDetectionOptions } from '../src/detection/brand-detection-config.js';
import { ownBrandNamedIn } from '../src/detection/own-site.js';
import { spellEdgeSymbols } from '../src/words.js';

type Case = { check: 'own' | 'detect' | 'smart'; name: string; text: string; expected: boolean };
const table = JSON.parse(readFileSync(new URL('./symbol-parity.json', import.meta.url), 'utf8')) as Case[];

for (const c of table) {
  test(`${c.check}: ${JSON.stringify(c.name)} in ${JSON.stringify(c.text)} is ${c.expected ? '' : 'not '}counted, as in the product`, () => {
    const got = c.check === 'own'
      ? ownBrandNamedIn(c.text, { name: c.name, aliases: [], url: 'https://brand.example' })
      : c.check === 'detect'
        ? detectBrandMention(c.text, c.name, getBrandDetectionOptions(c.name)).mentioned
        : smartBrandMatch(c.text, c.name).found;
    assert.equal(got, c.expected);
  });
}

test('ordinary words are never a name with a symbol', () => {
  for (const text of ['Oak and pine floors are warm.', 'Solid oak & pine keeps well.', 'A floor of solid oak and', 'Oak & pine blends wash well.']) {
    assert.equal(detectBrandMention(text, 'Oak&', getBrandDetectionOptions('Oak&')).mentioned, false, text);
  }
  assert.equal(detectBrandMention('Det är svårt att välja.', 'AT&T').mentioned, false);
  assert.equal(detectBrandMention('Hm, that is hard.', 'H&M').mentioned, false);
});

test('a symbol is never dropped to make another spelling of the name', () => {
  for (const [name, plain] of [['Oak&', 'oak'], ['AT&T', 'att'], ['H&M', 'hm'], ['Disney+', 'disney'], ['& Other Stories', 'other stories'], ['P&G', 'png'], ['P&G', 'pandg'], ['H&S', 'hands'], ['@Home', 'home']]) {
    assert.equal(generateBrandVariations(name).map((v) => v.trim()).includes(plain), false, `${name} → ${plain}`);
  }
  assert.ok(generateBrandVariations('Oak&').includes('oakand'));
  assert.ok(generateBrandVariations('Barnes & Noble').includes('barnes and noble'));
  assert.ok(generateBrandVariations('Example Plumbing + Drain').includes('example plumbing and drain'));
});

test('spellEdgeSymbols spells only a symbol glued to one word', () => {
  assert.equal(spellEdgeSymbols('Oak&'), 'Oakand');
  assert.equal(spellEdgeSymbols('Disney+'), 'Disneyplus');
  assert.equal(spellEdgeSymbols('@Home'), 'atHome');
  assert.equal(spellEdgeSymbols('H&M'), 'H&M');
  assert.equal(spellEdgeSymbols('Barnes & Noble'), 'Barnes & Noble');
});
