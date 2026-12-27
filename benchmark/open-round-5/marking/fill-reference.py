# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5: put the reference reading into the answers marker's packet (protocol section 6: "the marker against the
# answers gets the answers, the reference reading and the exported e-mails"). Run once, after results/reference-reading.jsonl
# is complete and before the answers marker starts. Refuses if any answer of the packet has no reference line.
# Run from the repository root: python3 benchmark/open-round-5/marking/fill-reference.py
import json, os, sys, glob
D = os.path.dirname(os.path.abspath(__file__))
ref_path = os.path.join(D, '..', 'results', 'reference-reading.jsonl')
if not os.path.exists(ref_path): sys.exit('results/reference-reading.jsonl is not there yet')
ref = {}
for l in open(ref_path):
    if l.strip():
        x = json.loads(l); ref[x['id']] = {'named': x['named'], 'words': x.get('words', ''), 'reason': x.get('reason', '')}
todo = []
for f in sorted(glob.glob(os.path.join(D, 'target-2', 'answers-marker', '*', '*.jsonl'))):
    if os.path.basename(f) not in ('answers.jsonl', 'second-asks.jsonl'): continue
    rows = [json.loads(l) for l in open(f) if l.strip()]
    for r in rows:
        if r.get('answer') is None: continue
        if r['id'] not in ref: sys.exit(f'no reference line for {r["id"]} ({f}); nothing written')
        r['reference'] = ref[r['id']]
    todo.append((f, rows))
for f, rows in todo:
    with open(f, 'w') as out:
        for r in rows: out.write(json.dumps(r, ensure_ascii=False) + '\n')
print(f'filled {sum(len(r) for _, r in todo)} lines in {len(todo)} files')
