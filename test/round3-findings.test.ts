/**
 * Round 3 findings F2 and F4 (benchmark/open-round-3, 2026-12-22): the same rule as the product. Answer snippets are
 * copied word for word from the round's answers (wooland-1-week-38, wooland-2-32, wooland-1-10).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownBrandNamedIn, readableText } from '../src/detection/own-site.js';
import { decodeHtmlEntities } from '../src/words.js';

const WOOL = { name: 'Wool&', aliases: [], url: 'https://wooland.com' };

test('F4: HTML codes are read as the character ("Wool&amp; Harlowe" names Wool&)', () => {
  assert.equal(decodeHtmlEntities('Wool&amp; Harlowe &#39;x&#x27; &quot;y&quot; &amp;lt;'), 'Wool& Harlowe \'x\' "y" &lt;');
  const week38 = '## 4\\. Best for a comfortable, stylish ribbed look: Wool&amp; Harlowe\n\n![Harlowe Ribbed Dress](https://images.openai.com/static-rsc-1/x)';
  assert.equal(ownBrandNamedIn(week38, WOOL, []), true);
});

test('F2: a name only in a picture\'s alt text is not counted, glued pictures or not', () => {
  const two32 = '![Travel Pants | Unbound Merino](https://images.openai.com/static-rsc-4/a?purpose=fullsize)![Travel with Merino\n | wool&](https://images.openai.com/static-rsc-4/b)';
  const one10 = '**3\\. Smartwool**\n\n---\n\n![Wool&Prince Menswear\n | wool& Europe](https://images.openai.com/static-rsc-4/c)';
  assert.equal(ownBrandNamedIn(two32, WOOL, []), false);
  assert.equal(ownBrandNamedIn(one10, WOOL, []), false);
  assert.doesNotMatch(readableText('Try [![Fathom](https://i.example.com/f.png)](https://example.com/x) today.'), /Fathom/);
  // The same name in the text the reader sees still counts.
  assert.equal(ownBrandNamedIn('Try wool& for dresses. ![x](https://images.example.com/y)', WOOL, []), true);
});
