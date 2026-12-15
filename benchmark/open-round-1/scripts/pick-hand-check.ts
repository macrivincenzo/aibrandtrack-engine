// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
/**
 * Open round 1, target 1: the 20 answers for the hand check. The compared answers sorted by id, shuffled with Fisher-Yates
 * and mulberry32(20261214), the first 20 taken. Same input, same 20, on any machine.
 * Run from the repository root: npx tsx benchmark/open-round-1/scripts/pick-hand-check.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { answers, ROUND } from './common.js';

export const SEED = 20261214;
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ids = answers().filter((a) => a.usable).map((a) => a.id).sort();
const rnd = mulberry32(SEED);
for (let i = ids.length - 1; i > 0; i--) {
  const j = Math.floor(rnd() * (i + 1));
  [ids[i], ids[j]] = [ids[j], ids[i]];
}
const picked = ids.slice(0, 20);
const byId = new Map(answers().map((a) => [a.id, a]));
const lines = [
  '# Open round 1: hand check (20 answers)',
  '',
  `Picked by \`scripts/pick-hand-check.ts\`: the ${ids.length} compared answers sorted by id, shuffled with Fisher-Yates and mulberry32, seed ${SEED}, the first 20.`,
  '',
  'For each answer: read the text and write **yes** or **no** after "Named (by hand):": does the answer name the business?',
  'The product\'s and the reference reading\'s answers are not shown here, so they do not steer the hand check. They are in `facit.jsonl` and `data/answers.jsonl`.',
  '',
];
picked.forEach((id, n) => {
  const a = byId.get(id)!;
  lines.push(`## ${n + 1}. ${id}`, '', `- Business: ${a.business} (${a.site})`, `- Engine: ${a.engine}, saved ${a.savedAt}`, `- Question: ${a.question}`, '- Named (by hand): ', '', '<details><summary>Answer, word for word</summary>', '', '```text', (a.text ?? '').replace(/```/g, "'''"), '```', '', '</details>', '');
});
writeFileSync(join(ROUND, 'hand-check.md'), lines.join('\n'));
writeFileSync(join(ROUND, 'results', 'hand-check-ids.json'), JSON.stringify({ seed: SEED, compared: ids.length, picked }, null, 1) + '\n');
console.log(picked.join('\n'));
