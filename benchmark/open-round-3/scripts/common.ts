// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
// Open round 3: reading the published files. No key, no network.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROUND = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = join(ROUND, 'data');

export interface Answer {
  id: string;
  run: string;
  business: string;
  site: string;
  engine: string;
  readFrom: 'api' | 'screen';
  question: string;
  savedAt: string;
  usable: boolean;
  /** The product's own reading, as it saved it after the run (and after the short-name answer of the protocol, step 4). */
  productNamed: boolean | null;
  text: string | null;
  sources: { url: string; domain: string }[];
}

export interface Run {
  run: string;
  business: string;
  site: string;
  status: string;
  brandNameUsed: string | null;
  aliasesCountedWith: string[];
  productNamed: number | null;
  productAnswers: number | null;
}

export const readJsonl = <T>(file: string): T[] =>
  existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as T) : [];
export const answers = (): Answer[] => readJsonl<Answer>(join(DATA, 'answers.jsonl'));
export const runs = (): Run[] => JSON.parse(readFileSync(join(DATA, 'runs.json'), 'utf8')) as Run[];
