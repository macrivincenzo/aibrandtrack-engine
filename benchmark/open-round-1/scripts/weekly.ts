// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 1, the weekly check: this engine counts every weekly answer again and must give the product's yes/no, with
 * the names the product counted with (`countedWith` in data/weekly.json: "name|name@site"). Also prints the once-a-day
 * rule as measured. Run from the repository root: npx tsx benchmark/open-round-1/scripts/weekly.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ownBrandNamedIn } from '../../../src/index.js';
import { readJsonl, ROUND, DATA } from './common.js';

type W = { run: string; usable: boolean; productNamed: boolean | null; text: string | null; question: string; sources: { url: string; domain: string }[] };
type Run = { run: string; onceADayRule: Record<string, { status: number }>; weeklyCheck: { countedWith: string } };
const weekly = JSON.parse(readFileSync(join(DATA, 'weekly.json'), 'utf8')) as Run[];
const all = readJsonl<W>(join(DATA, 'weekly-answers.jsonl')).filter((a) => a.usable);
const out = [];
let diffs = 0;
for (const r of weekly) {
  // "stumptown|stumptown coffee roasters@stumptowncoffee.com": the names (lower case, | between) and the site.
  const [names, site] = r.weeklyCheck.countedWith.replace(/^\d+:/, '').split('@');
  const list = names.split('|');
  const name = list[list.length - 1];
  const brand = { name, aliases: list.slice(0, -1), url: `https://${site}` };
  const own = all.filter((a) => a.run === r.run);
  let named = 0; let product = 0; const different: number[] = [];
  own.forEach((a, i) => {
    const engine = ownBrandNamedIn(a.text ?? '', brand, a.sources);
    if (engine) named++;
    if (a.productNamed) product++;
    if (engine !== a.productNamed) different.push(i);
  });
  diffs += different.length;
  const rule = Object.fromEntries(Object.entries(r.onceADayRule).filter(([, v]) => typeof (v as { status?: number }).status === 'number').map(([k, v]) => [k, (v as { status: number }).status]));
  out.push({ run: r.run, answers: own.length, engine: named, product, same: different.length === 0, onceADayRule: rule });
  console.log(`${r.run.padEnd(18)} answers ${own.length}  engine named ${named}  product named ${product}  rule ${JSON.stringify(rule)}`);
}
console.log(`weekly answers compared: ${all.length}, different yes/no: ${diffs}`);
writeFileSync(join(ROUND, 'results', 'weekly.json'), JSON.stringify({ answersCompared: all.length, differentAnswers: diffs, runs: out }, null, 1) + '\n');
