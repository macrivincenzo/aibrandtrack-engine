// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 3, target 1 (last part): this engine counts every saved answer again and must give the product's yes/no on
 * every answer, and the product's "named in X of Y" in every run.
 * Run from the repository root: npx tsx benchmark/open-round-3/scripts/engine-vs-product.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ownBrandNamedIn } from '../../../src/index.js';
import { answers, runs, ROUND } from './common.js';

const all = answers().filter((a) => a.usable);
const out: Record<string, unknown>[] = [];
const diffs: Record<string, unknown>[] = [];
for (const run of runs().filter((r) => r.status === 'completed')) {
  const brand = { name: run.brandNameUsed ?? run.business, aliases: run.aliasesCountedWith, url: `https://${run.site}` };
  const own = all.filter((a) => a.run === run.run);
  // As the product's report counts: an answer to a question that itself contains the brand's name is left out.
  const counted = own.filter((a) => !ownBrandNamedIn(a.question, { name: brand.name, aliases: brand.aliases }));
  let named = 0;
  for (const a of own) {
    const engine = ownBrandNamedIn(a.text, brand, a.sources);
    if (engine !== a.productNamed) diffs.push({ id: a.id, engine, product: a.productNamed });
    if (engine && counted.includes(a)) named++;
  }
  const same = named === run.productNamed && counted.length === run.productAnswers;
  out.push({ run: run.run, engine: `named in ${named} of ${counted.length}`, product: `named in ${run.productNamed} of ${run.productAnswers}`, same });
  console.log(`${run.run.padEnd(18)} engine: named in ${named} of ${counted.length}   product: named in ${run.productNamed} of ${run.productAnswers}   ${same ? 'same' : 'DIFFERENT'}`);
}
console.log(`answers compared: ${all.length}, different yes/no: ${diffs.length}`);
writeFileSync(join(ROUND, 'results', 'engine-vs-product.json'), JSON.stringify({ answersCompared: all.length, differentAnswers: diffs, runs: out }, null, 1) + '\n');
