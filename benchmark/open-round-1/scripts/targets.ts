// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 1, targets 2 to 6, counted from the published files only. No key, no network.
 * Run from the repository root: npx tsx benchmark/open-round-1/scripts/targets.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { answers, readJsonl, ROUND, DATA } from './common.js';

type Sentence = { sentence: string; url?: string | null; quote?: string | null; claim?: boolean };
type RunFull = {
  run: string; business: string; status: string; productNamed: number | null; productAnswers: number | null;
  questions: { question: string }[]; competitors: string[]; secondsToFirstResult: number | null;
  fixer: { textsShown: number | null; texts?: { sentences: Sentence[] | null }[] } | null;
  sourceHunter: { pages: number | null; drafts: number | null } | null;
  tracy?: { replyShowMeTheNumbers: string | null };
};
const runs = JSON.parse(readFileSync(join(DATA, 'runs.json'), 'utf8')) as RunFull[];
const all = answers();
const facit = new Map(readJsonl<{ id: string; named: boolean }>(join(ROUND, 'facit.jsonl')).map((f) => [f.id, f.named]));
const done = runs.filter((r) => r.status === 'completed');

// Target 2: the marks, and every cell of each "Show me the numbers" table against the saved answers.
const marks = readJsonl<{ mark: string; markAgainstProductData: string; markAgainstAnswers: string }>(join(ROUND, 'results', 'target-2-marks.jsonl'));
const count = (k: keyof (typeof marks)[number]) => marks.reduce<Record<string, number>>((o, m) => ((o[m[k]] = (o[m[k]] ?? 0) + 1), o), {});
const ENGINES = ['ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Google AI Overviews'];
const cells = { checked: 0, matchProduct: 0, matchReference: 0, mismatchesProduct: [] as string[] };
for (const r of done) {
  const rows = (r.tracy?.replyShowMeTheNumbers ?? '').split('\n').filter((l) => l.split('\t').length === 6 && !l.startsWith('Question\t'));
  for (const row of rows) {
    const [q, ...shown] = row.split('\t');
    shown.forEach((label, i) => {
      const a = all.find((x) => x.run === r.run && x.question === q && x.engine === ENGINES[i]);
      const expected = !a ? '(no row)' : !a.usable ? ((a as { notCountedBecause?: string }).notCountedBecause === 'the read failed' ? 'Could not be read' : 'Google showed no AI Overview') : a.productNamed ? 'Named you' : 'Did not name you';
      const reference = a && a.usable ? (facit.get(a.id) ? 'Named you' : 'Did not name you') : expected;
      cells.checked++;
      if (label.trim() === expected) cells.matchProduct++; else cells.mismatchesProduct.push(`${r.run} / ${q} / ${ENGINES[i]}: "${label}" vs "${expected}"`);
      if (label.trim() === reference) cells.matchReference++;
    });
  }
}

// Target 3.
const sentences = done.flatMap((r) => (r.fixer?.texts ?? []).flatMap((t) => t.sentences ?? []));
const sourced = (s: Sentence) => Boolean(s.url && s.quote);
const t3 = { texts: done.reduce((n, r) => n + (r.fixer?.texts?.length ?? 0), 0), sentences: sentences.length, withSource: sentences.filter(sourced).length,
  claims: sentences.filter((s) => s.claim).length, claimsWithSource: sentences.filter((s) => s.claim && sourced(s)).length };

// Target 4 and 6.
const t4 = runs.map((r) => ({ run: r.run, fixerTexts: r.fixer?.textsShown ?? null, drafts: r.sourceHunter?.drafts ?? null,
  met: r.status === 'completed' && (r.fixer?.textsShown ?? 0) >= 2 && (r.sourceHunter?.drafts ?? 0) >= 2 }));
const t6 = runs.map((r) => ({ run: r.run, seconds: r.secondsToFirstResult, met: r.secondsToFirstResult !== null && r.secondsToFirstResult < 300 }));

// Target 5, from the raw counts.
const byBusiness = new Map<string, RunFull[]>();
for (const r of done) byBusiness.set(r.business, [...(byBusiness.get(r.business) ?? []), r]);
const t5 = [...byBusiness].map(([business, rs]) => {
  const qs = rs.map((r) => new Set(r.questions.map((q) => q.question)));
  const cs = rs.map((r) => new Set(r.competitors.map((c) => c.replace(/ · .*/, ''))));
  const inAll = <T,>(sets: Set<T>[]) => [...sets[0]].filter((x) => sets.every((s) => s.has(x)));
  const union = <T,>(sets: Set<T>[]) => new Set(sets.flatMap((s) => [...s]));
  const pct = rs.map((r) => (100 * r.productNamed!) / r.productAnswers!);
  return { business, runs: rs.length, questionsInEveryRun: inAll(qs).length, distinctQuestions: union(qs).size,
    competitorsInEveryRun: inAll(cs), distinctCompetitors: union(cs).size, namedPercent: pct.map((p) => Math.round(p * 10) / 10),
    spreadPoints: rs.length > 1 ? Math.round((Math.max(...pct) - Math.min(...pct)) * 10) / 10 : null };
});

const out = { target2: { lines: marks.length, final: count('mark'), againstProductData: count('markAgainstProductData'), againstAnswers: count('markAgainstAnswers'), tableCells: cells },
  target3: t3, target4: { met: t4.filter((x) => x.met).length, of: t4.length, runs: t4 }, target5: t5, target6: { met: t6.filter((x) => x.met).length, of: t6.length, runs: t6 } };
writeFileSync(join(ROUND, 'results', 'targets-2-to-6.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify({ ...out, target4: { met: out.target4.met, of: out.target4.of }, target6: { met: out.target6.met, of: out.target6.of } }, null, 1));
