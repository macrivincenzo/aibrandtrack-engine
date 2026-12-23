// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 3, targets 2 to 6, counted from the published files only. No key, no network.
 * Run from the repository root: npx tsx benchmark/open-round-3/scripts/targets.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readJsonl, ROUND, DATA } from './common.js';

type Sentence = { sentence: string; url?: string | null; quote?: string | null; claim?: boolean };
type Reads = Record<string, number> | null;
type RunFull = {
  run: string; business: string; kind: 'shop' | 'local' | 'software'; status: string; rerunOf: string | null;
  productNamed: number | null; productAnswers: number | null; questions: string[] | null;
  secondsToFirstResultShown: number | null;
  fixer?: { textsShown: number | null; texts?: { sentences: Sentence[] | null }[]; noText?: string[] | null; readOutcomes?: Reads } | null;
  sourceHunter?: { pages: number | null; drafts: number | null; listingSites: number | null; readOutcomes?: Reads } | null;
  tracy?: { showMeTheNumbers: string | null } | null;
  dayOne?: { hunts?: { drafts: number }[] | null } | null;
};
type Weekly = { run: string; business: string; questions: string[] | null; sameQuestionsAsDay1: boolean; tracy?: { showMeTheNumbers: string | null } | null };
type A = { id: string; run: string; engine: string; question: string; usable: boolean; productNamed: boolean | null; notCountedBecause?: string };

const runs = JSON.parse(readFileSync(join(DATA, 'runs.json'), 'utf8')) as RunFull[];
const weekly = JSON.parse(readFileSync(join(DATA, 'weekly.json'), 'utf8')) as Weekly[];
const day1 = readJsonl<A>(join(DATA, 'answers.jsonl'));
const week = readJsonl<A>(join(DATA, 'weekly-answers.jsonl'));
const facit = new Map(readJsonl<{ id: string; named: boolean }>(join(ROUND, 'facit.jsonl')).map((f) => [f.id, f.named]));
const done = runs.filter((r) => r.status === 'completed');
const tally = <T,>(xs: T[], k: (x: T) => string) => xs.reduce<Record<string, number>>((o, x) => ((o[k(x)] = (o[k(x)] ?? 0) + 1), o), {});

// Target 2: the marks (both passes, final = the worse), per group; and every cell of every "Show me the numbers" table.
type Mark = { id: string; run: string; where: string; mark: string; markAgainstProductData: string; markAgainstAnswers: string; causedByTestAddress: boolean };
const marks = readJsonl<Mark>(join(ROUND, 'results', 'target-2-marks.jsonl'));
const group = (w: string) => (w.startsWith('day1-tracy') ? 'tracyDay1' : w === 'day1-email' ? 'dayOneEmail (new)' : w === 'weekly-email' ? 'weeklyEmail' : 'tracyAfterWeek (new)');
const t2groups = Object.fromEntries([...new Set(marks.map((m) => group(m.where)))].map((g) => [g, tally(marks.filter((m) => group(m.where) === g), (m) => m.mark)]));
const ENGINES = ['ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Google AI Overviews'];
const cells = { checked: 0, matchProduct: 0, matchReference: 0, mismatches: [] as string[] };
const checkTable = (run: string, table: string | null | undefined, rows: A[], label: string) => {
  for (const row of (table ?? '').split('\n').filter((l) => l.split('\t').length === 6 && !l.startsWith('Question\t'))) {
    const [q, ...shown] = row.split('\t');
    shown.forEach((cell, i) => {
      const a = rows.find((x) => x.run === run && x.question === q && x.engine === ENGINES[i]);
      const c = cell.trim();
      const shownNamed = c.startsWith('Mentions you') ? true : c.startsWith("Doesn't mention you") ? false : null;
      const expect = (named: boolean | null | undefined) =>
        !a ? c === 'No answer in this check'
          : !a.usable ? (a.notCountedBecause === 'the read failed' ? c === 'Could not be read' || c === 'No answer in this check' : c === 'Google showed no AI answer')
          : shownNamed === named;
      cells.checked++;
      if (expect(a?.productNamed)) cells.matchProduct++; else cells.mismatches.push(`${label} ${run} / ${q} / ${ENGINES[i]}: "${c}"`);
      if (expect(a ? facit.get(a.id) : null)) cells.matchReference++;
    });
  }
};
for (const r of done) checkTable(r.run, r.tracy?.showMeTheNumbers, day1, 'day1');
for (const w of weekly) checkTable(w.run, w.tracy?.showMeTheNumbers, week, 'week');

// Target 3: every sentence of every shown Fixer text has a page address and a quote.
const sentences = done.flatMap((r) => (r.fixer?.texts ?? []).flatMap((t) => t.sentences ?? []));
const sourced = (s: Sentence) => Boolean(s.url && s.quote);
const t3 = { texts: done.reduce((n, r) => n + (r.fixer?.texts?.length ?? 0), 0), sentences: sentences.length, withSource: sentences.filter(sourced).length,
  // The product's own flag, given for comparison only (round 1 did the same): headings and lead-ins it marks as no claim.
  productMarksNoClaim: sentences.filter((s) => !s.claim).length, productMarksClaim: sentences.filter((s) => s.claim).length,
  claimsWithSource: sentences.filter((s) => s.claim && sourced(s)).length };

// Target 4: 4a two Fixer texts; 4b every good page of the day-1 hunt gets a draft, at most 10 (protocol section 4).
const cnt = (o: Record<string, number> | undefined, k: string) => (o && typeof o[k] === 'number' ? o[k] : 0);
const t4 = runs.map((r) => {
  const texts = r.fixer?.textsShown ?? 0;
  const h = r.sourceHunter as (RunFull['sourceHunter'] & { record?: { trigger?: string; leftOut?: { counts?: Record<string, number> } } | null; couldNotLook?: unknown; savedDrafts?: number | null }) | null | undefined;
  const c = h?.record?.leftOut?.counts;
  const saved = r.dayOne?.hunts?.[0]?.drafts ?? null;
  const draftCount = saved ?? 0;
  const good = draftCount + cnt(c, 'over_draft_cap') + cnt(c, 'no_time_to_draft') + cnt(c, 'draft_failed');
  const noRow = !h || saved === null;
  const could = Boolean(h?.couldNotLook);
  const nothing = !noRow && !could && good === 0;
  const b = r.status === 'completed' && !noRow && !could && good >= 1 && draftCount === Math.min(good, 10);
  return { run: r.run, kind: r.kind, status: r.status, trigger: h?.record?.trigger ?? null, fixerTexts: texts, drafts: draftCount, goodPages: good,
    neverLookedAt: { over_read_cap: cnt(c, 'over_read_cap'), over_list_cap: cnt(c, 'over_list_cap'), no_time_to_read: cnt(c, 'no_time_to_read') },
    a: r.status === 'completed' && texts >= 2, b, bNothingToWriteTo: nothing, bMiss: !b && !nothing,
    oldTargetTwoDrafts: r.status === 'completed' && draftCount >= 2, fixerNoText: r.fixer?.noText ?? null };
});
const sumReads = (k: 'fixer' | 'sourceHunter') => done.reduce<Record<string, number>>((o, r) => {
  for (const [x, n] of Object.entries(r[k]?.readOutcomes ?? {})) o[x] = (o[x] ?? 0) + n;
  return o;
}, {});

// Target 5: weekly questions the same; spread of the named share between new accounts; questions shared between accounts.
// Three new accounts per business: runs 1, 2 and 3; where run 3 stopped in the vendor outage, its rerun 3b.
const three = done;
const byBusiness = new Map<string, RunFull[]>();
for (const r of three) byBusiness.set(r.business, [...(byBusiness.get(r.business) ?? []), r]);
const t5 = [...byBusiness].map(([business, rs]) => {
  const qs = rs.map((r) => new Set(r.questions ?? []));
  const pct = rs.map((r) => (100 * r.productNamed!) / r.productAnswers!);
  return { business, runs: rs.map((r) => r.run), namedPercent: pct.map((p) => Math.round(p * 10) / 10),
    spreadPoints: rs.length > 1 ? Math.round((Math.max(...pct) - Math.min(...pct)) * 10) / 10 : null,
    questionsInEveryRun: [...qs[0]].filter((q) => qs.every((s) => s.has(q))).length };
});
const t5weekly = weekly.map((w) => ({ run: w.run, questions: w.questions?.length ?? 0, sameAsDay1: w.sameQuestionsAsDay1 }));

// Target 6: from "These are right" to the first result shown, under 5 minutes.
const t6 = runs.map((r) => ({ run: r.run, status: r.status, seconds: r.secondsToFirstResultShown, met: r.secondsToFirstResultShown !== null && r.secondsToFirstResultShown < 300 }));


// Per business, and Onyx and Plausible on their own for the comparison with earlier rounds (protocol section 1).
const GROUPS: Record<string, (r: { run: string }) => boolean> = Object.fromEntries(
  ['onyx', 'wooland', 'marieveronique', 'plausible', 'transistor', 'savvycal'].map((b) => [b, (r: { run: string }) => r.run.startsWith(b + '-')]));
const runOf = new Map(runs.map((r) => [r.run, r]));
const groups = Object.fromEntries(Object.entries(GROUPS).map(([g, f]) => {
  const rs = runs.filter(f); const ds = rs.filter((r) => r.status === 'completed');
  const ms = marks.filter((m) => f(runOf.get(m.run) ?? { run: m.run }));
  const ss = ds.flatMap((r) => (r.fixer?.texts ?? []).flatMap((t) => t.sentences ?? []));
  const t4g = t4.filter((x) => f({ run: x.run }));
  const ans = day1.filter((a) => a.usable && rs.some((r) => r.run === a.run));
  return [g, {
    runs: rs.length, reachedCheck: ds.length,
    target1: { answers: ans.length, same: ans.filter((a) => facit.get(a.id) === a.productNamed).length },
    target2: Object.fromEntries([...new Set(ms.map((m) => group(m.where)))].map((k) => [k, tally(ms.filter((m) => group(m.where) === k), (m) => m.mark)])),
    target2CausedByTestAddress: ms.filter((m) => m.causedByTestAddress).length,
    target3: { sentences: ss.length, withSource: ss.filter(sourced).length },
    target4: { a: t4g.filter((x) => x.a).length, b: t4g.filter((x) => x.b).length, bNothingToWriteTo: t4g.filter((x) => x.bNothingToWriteTo).length,
      bMiss: t4g.filter((x) => x.bMiss).length, oldTargetTwoDrafts: t4g.filter((x) => x.oldTargetTwoDrafts).length, of: t4g.length },
    target6: { under5min: rs.filter((r) => r.secondsToFirstResultShown !== null && r.secondsToFirstResultShown < 300).length, of: rs.length },
  }];
}));

const out = {
  byGroup: groups,
  target2: { lines: marks.length, final: tally(marks, (m) => m.mark), againstProductData: tally(marks, (m) => m.markAgainstProductData),
    againstAnswers: tally(marks, (m) => m.markAgainstAnswers), byGroup: t2groups,
    // Partly true only because the test accounts' addresses cannot receive replies, so the product blocks sending.
    partlyTrueCausedByTestAddress: marks.filter((m) => m.causedByTestAddress).length, tableCells: cells },
  target3: t3,
  target4: { a: { met: t4.filter((x) => x.a).length, of: t4.length }, b: { met: t4.filter((x) => x.b).length, nothingToWriteTo: t4.filter((x) => x.bNothingToWriteTo).length, miss: t4.filter((x) => x.bMiss).length, of: t4.length },
    oldTargetTwoDrafts: { met: t4.filter((x) => x.oldTargetTwoDrafts).length, of: t4.length }, readOutcomes: { fixer: sumReads('fixer'), sourceHunter: sumReads('sourceHunter') }, runs: t4 },
  target5: { weekly: t5weekly, betweenAccounts: t5 },
  target6: { met: t6.filter((x) => x.met).length, of: t6.length, runs: t6 },
};
writeFileSync(join(ROUND, 'results', 'targets-2-to-6.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify({ ...out, target4: { ...out.target4, runs: undefined }, target6: { met: out.target6.met, of: out.target6.of } }, null, 1));
