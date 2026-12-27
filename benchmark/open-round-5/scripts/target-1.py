# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 1: the product's yes/no against the reference reading, per run and check (protocol section 4).
# Counts the answers of data/answers.jsonl (day 1 = snapshot C) and data/weekly-answers.jsonl (week 2 and week 3 as saved
# at the end of their week). The second asks (data/second-asks.jsonl) are reported on their own and are not in the 100 %.
# The hand check (results/hand-check-reading.jsonl, 20 answers picked by pick-hand-check.cjs) is compared with both.
# Inputs written by the readers (format: marking/README.md): results/reference-reading.jsonl, results/hand-check-reading.jsonl.
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-1.py   (writes results/target-1.json)
import json, os, collections, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def jl(f):
    p = os.path.join(D, f)
    return [json.loads(l) for l in open(p) if l.strip()] if os.path.exists(p) else None

P = {a['id']: a for f in ('data/answers.jsonl', 'data/weekly-answers.jsonl') for a in jl(f) if a['usable']}
S = {a['id']: a for a in jl('data/second-asks.jsonl')}
F = jl('results/reference-reading.jsonl')
if F is None:
    sys.exit('results/reference-reading.jsonl is not there yet (the reference reading is done in separate sessions; see marking/README.md)')
ref = {}
for x in F:
    if x['id'] in ref: sys.exit(f"reference reading: {x['id']} twice")
    if not isinstance(x.get('named'), bool): sys.exit(f"reference reading: {x['id']} has no true/false 'named'")
    ref[x['id']] = x
missing = sorted(set(P) - set(ref)); unknown = sorted(set(ref) - set(P) - set(S))
if missing: print(f'NOT READ by the reference reading: {len(missing)} answers, e.g. {missing[:5]}')
if unknown: print(f'reference lines for unknown ids: {unknown[:5]}')

rows, diffs, same_all, n_all = [], [], 0, 0
by = collections.defaultdict(list)
for i, a in P.items(): by[(a['run'], a['check'])].append(a)
ORDER = [r['run'] for r in json.load(open(os.path.join(D, 'data/runs.json')))]
for (run, check), xs in sorted(by.items(), key=lambda k: (ORDER.index(k[0][0]), k[0][1])):
    read = [a for a in xs if a['id'] in ref]
    same = sum(a['productNamed'] == ref[a['id']]['named'] for a in read)
    pn = sum(a['productNamed'] for a in xs); rn = sum(ref[a['id']]['named'] for a in read)
    same_all += same; n_all += len(xs)
    for a in read:
        if a['productNamed'] != ref[a['id']]['named']:
            diffs.append({'id': a['id'], 'run': run, 'check': check, 'engine': a['engine'], 'question': a['question'], 'product': a['productNamed'],
                          'reference': ref[a['id']]['named'], 'words': ref[a['id']].get('words'), 'reason': ref[a['id']].get('reason')})
    rows.append({'run': run, 'check': check, 'answers': len(xs), 'read': len(read), 'productNamed': pn, 'referenceNamed': rn, 'same': same})
    print(f"{run:12} {check:6} product {pn:3}/{len(xs)}  reference {rn:3}/{len(read)}  same {same}/{len(xs)}")
print(f"ALL same {same_all} of {n_all} ({100 * same_all / n_all:.1f} %); met (100 %, every answer read): {same_all == n_all and not missing}")
print('differences per run:', dict(collections.Counter(d['run'] for d in diffs)))

# second asks (reported on their own)
s_read = [x for x in S.values() if x['id'] in ref]
s_same = sum(x['productNamedSecondAsk'] == ref[x['id']]['named'] for x in s_read)
s_diffs = [{'id': x['id'], 'product': x['productNamedSecondAsk'], 'reference': ref[x['id']]['named'], 'words': ref[x['id']].get('words'), 'reason': ref[x['id']].get('reason')}
           for x in s_read if x['productNamedSecondAsk'] != ref[x['id']]['named']]
print(f'second asks: {s_same} of {len(s_read)} read the same ({len(S)} saved)')

# hand check
H = jl('results/hand-check-reading.jsonl'); hand = None
if H is not None:
    hand = {'answers': len(H), 'sameAsReference': sum(1 for h in H if h['id'] in ref and h['named'] == ref[h['id']]['named']),
            'sameAsProduct': sum(1 for h in H if h['id'] in P and h['named'] == P[h['id']]['productNamed'])}
    print(f"hand check: {hand['sameAsReference']} of {len(H)} with the reference reading, {hand['sameAsProduct']} of {len(H)} with the product")
json.dump({'checks': rows, 'same': same_all, 'answers': n_all, 'notRead': missing, 'met': same_all == n_all and not missing, 'differences': diffs,
           'secondAsks': {'saved': len(S), 'read': len(s_read), 'same': s_same, 'differences': s_diffs}, 'handCheck': hand},
          open(os.path.join(D, 'results/target-1.json'), 'w'), indent=1, ensure_ascii=False)
