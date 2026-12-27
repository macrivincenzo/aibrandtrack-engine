// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 5, target 1 (engine = product): this engine counts every saved answer again (day 1 from snapshot C, week 2
 * and week 3 as saved at the end of their week) and must give the product's yes/no on every answer and the product's
 * "named in X of Y" in every check. Each check is counted with the name and aliases it was saved with (`brandNameUsed`,
 * `aliasesCountedWith` of that check: after Fellow's Yes to the short-name question, "Fellow" is an alias).
 * Run from the repository root: npx tsx benchmark/open-round-5/scripts/engine-vs-product.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { ownBrandNamedIn } from '../../../src/index.js';
const D = new URL('..', import.meta.url).pathname;
const jsonl = (f: string) => readFileSync(D + f, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const runs = JSON.parse(readFileSync(D + 'data/runs.json', 'utf8'));
const weekly = JSON.parse(readFileSync(D + 'data/weekly.json', 'utf8'));
const all = [...jsonl('data/answers.jsonl'), ...jsonl('data/weekly-answers.jsonl')].filter((a: any) => a.usable);
let diffs = 0, n = 0; const checks: any[] = []; const different: any[] = [];
for (const run of runs.filter((r: any) => r.status === 'completed')) {
  for (const check of ['day1', 'week2', 'week3']) {
    const w = check === 'day1' ? run : weekly[run.run]?.[check];
    if (!w) continue;
    const brand = { name: w.brandNameUsed ?? run.brandNameUsed ?? run.business, aliases: w.aliasesCountedWith ?? [], url: `https://${run.site}` };
    const own = all.filter((a: any) => a.run === run.run && a.check === check);
    const counted = own.filter((a: any) => !ownBrandNamedIn(a.question, { name: brand.name, aliases: brand.aliases }));
    let named = 0;
    for (const a of own) {
      n++;
      const e = ownBrandNamedIn(a.text, brand, a.sources);
      if (e !== a.productNamed) { diffs++; different.push({ id: a.id, engine: e, product: a.productNamed }); console.log('  diff', a.id, 'engine', e, 'product', a.productNamed); }
      if (e && counted.includes(a)) named++;
    }
    const same = named === w.productNamed && counted.length === w.productAnswers;
    checks.push({ run: run.run, check, countedWith: { name: brand.name, aliases: brand.aliases }, engine: [named, counted.length], product: [w.productNamed, w.productAnswers], same });
    console.log(`${run.run} ${check}: engine ${named} of ${counted.length}, product ${w.productNamed} of ${w.productAnswers} ${same ? 'same' : 'DIFFERENT'}`);
  }
}
console.log('answers', n, 'different yes/no', diffs, 'checks same', checks.filter((c) => c.same).length, 'of', checks.length);
writeFileSync(D + 'results/engine-vs-product.json', JSON.stringify({ answers: n, differentYesNo: diffs, different, checks }, null, 1) + '\n');
