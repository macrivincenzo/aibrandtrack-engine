/**
 * Round 4 finding F2 (counter 4, 2026-12-25): a source chip whose label is its own host is a citation, not words. Same rule
 * as the product (lib/brand-names.ts withoutSourceChips). The snippet is from the round's answer ghost-1-week2-27 (Gemini).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownBrandNamedIn, ownNameText, readableText, withoutSourceChips } from '../src/detection/own-site.js';

const GHOST = { name: 'Ghost', aliases: [], url: 'https://ghost.org' };
const PLAUSIBLE = { name: 'Plausible', aliases: [], url: 'https://plausible.io' };

test('F2: a chip to a blog on ghost.io is not the brand Ghost', () => {
  const week2_27 = 'Substack is easiest for writers who want an audience built in. [narrareach-blog.ghost.io](https://narrareach-blog.ghost.io/substack-vs-beehiiv/)\n\nBeehiiv has growth tools. [narrareach-blog.ghost.io](https://narrareach-blog.ghost.io/beehiiv-review/)';
  assert.equal(ownBrandNamedIn(week2_27, GHOST, []), false);
  assert.doesNotMatch(ownNameText(week2_27), /ghost/i);
});

test('F2: a chip to the own site still counts through the link rule', () => {
  assert.equal(ownBrandNamedIn('A privacy-first tool. [plausible.io](https://plausible.io/privacy)', PLAUSIBLE, []), true);
  assert.equal(ownBrandNamedIn('A blog post. [www.ghost.org](https://ghost.org/blog/x)', GHOST, []), true);
});

test('F2: competitors keep the chip (a chip to their own site still names them)', () => {
  assert.match(readableText('Fresh beans matter.[beanbox.com](https://beanbox.com/blog/best)'), /beanbox\.com/);
});

test('F2: a label that is not its own host, and a name label, are kept', () => {
  assert.match(ownNameText('Try Plausible[Plausible](https://plausible.io/) today.'), /Plausible/);
  assert.match(ownNameText('See [ghost.org](https://example.com/review) for more.'), /ghost\.org/);
  assert.match(ownNameText('Read [the Ghost docs](https://ghost.org/docs/)'), /the Ghost docs/);
  assert.equal(withoutSourceChips('[a.example.com](https://a.example.com/x)').trim(), '');
  assert.equal(withoutSourceChips('[A.Example.com](https://www.a.example.com:443/x)').trim(), '');
});
