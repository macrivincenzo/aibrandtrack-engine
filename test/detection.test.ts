// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/** Brand detection in free text: whole words in every language, and no guessing from initials. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { detectBrandMention, detectMultipleBrands, hasWholePhrase, wholeWord, escapeRegex, getBrandDetectionOptions } from '../src/index.js';

const named = (text: string, brand: string) => detectBrandMention(text, brand, getBrandDetectionOptions(brand)).mentioned;

test('a name that stands in the text is found, also in markdown', () => {
  assert.equal(named('For small teams we recommend Northwind CRM.', 'Northwind CRM'), true);
  assert.equal(named('1. **Northwind CRM**: a clear pipeline view', 'Northwind CRM'), true);
  assert.equal(named('northwind crm is popular', 'Northwind CRM'), true, 'case-insensitive');
});

test('whole words in every language: a name is not found inside a longer word, and a name may start with a non-ASCII letter', () => {
  // JavaScript's \b would see an edge before "ö" and find "Ober" inside "Oberösterreich".
  assert.equal(named('Wir liefern nach Oberösterreich.', 'Ober'), false);
  assert.equal(named('Wir empfehlen Ökotest für Vergleiche.', 'Ökotest'), true);
  assert.equal(hasWholePhrase('Wir empfehlen Ökotest heute', 'ökotest'), true);
  assert.equal(hasWholePhrase('Oberösterreich', 'Ober'), false);
  assert.equal(wholeWord('skyrocket', { prefix: true }).test('skyrocketing'), true);
  assert.equal(wholeWord('skyrocket').test('skyrocketing'), false);
  assert.equal(escapeRegex('a.b*c'), 'a\\.b\\*c');
});

test('in free text, initials are not a mention and a similar product name is not the brand', () => {
  assert.equal(named('ABC is popular with small teams.', 'Acme Brand Co'), false);
  assert.equal(named('Many teams use Northwind Tools for sales.', 'Northwind CRM'), false);
});

test('detectMultipleBrands: one result per brand', () => {
  const results = detectMultipleBrands('Contoso and Tailspin are both good.', ['Contoso', 'Tailspin', 'Litware']);
  assert.deepEqual([...results.entries()].map(([b, r]) => [b, r.mentioned]), [['Contoso', true], ['Tailspin', true], ['Litware', false]]);
});
