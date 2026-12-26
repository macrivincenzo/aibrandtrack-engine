# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 4, target 1: the product's yes/no against the reference reading, per run and check.
# Run from the repository root: python3 benchmark/open-round-4/scripts/target-1.py
import json, os, collections
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = {}
for f in ('data/answers.jsonl', 'data/weekly-answers.jsonl'):
    for l in open(os.path.join(D, f)):
        if l.strip():
            a = json.loads(l)
            if a['usable']: P[a['id']] = a
F = [json.loads(l) for l in open(os.path.join(D, 'facit.jsonl')) if l.strip()]
by = collections.defaultdict(list)
for x in F: by[(P[x['id']]['run'], P[x['id']]['check'])].append(x)
same_all = 0; diffs = collections.Counter()
for (run, check), xs in sorted(by.items()):
    same = sum(P[x['id']]['productNamed'] == x['named'] for x in xs); same_all += same
    pn = sum(P[x['id']]['productNamed'] for x in xs); rn = sum(x['named'] for x in xs)
    for x in xs:
        if P[x['id']]['productNamed'] != x['named']: diffs[run] += 1
    print(f"{run:12} {check:6} product {pn:3}/{len(xs)}  reference {rn:3}/{len(xs)}  same {same}/{len(xs)}")
print(f"ALL same {same_all} of {len(F)} ({100*same_all/len(F):.1f} %); differences per run: {dict(diffs)}")
