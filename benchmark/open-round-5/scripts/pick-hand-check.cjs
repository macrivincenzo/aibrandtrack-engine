// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
// Open round 5 hand check (protocol section 4, target 1: "20 answers, picked as before, with the seed 20261226"): day-1 usable answers sorted by id, Fisher-Yates with mulberry32(20261226), first 20.
// Run from the repository root: node benchmark/open-round-5/scripts/pick-hand-check.cjs
const fs = require('fs');
const SEED = 20261226;
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const all = fs.readFileSync(__dirname + '/../data/answers.jsonl', 'utf8').split('\n').filter((l) => l.trim()).map(JSON.parse);
const ids = all.filter((a) => a.usable && a.check === 'day1').map((a) => a.id).sort();
const rnd = mulberry32(SEED);
for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
console.log(ids.length, 'day-1 answers; picked:', ids.slice(0, 20).join(' '));
