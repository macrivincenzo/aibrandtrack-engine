# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 5 (protocol section 4): stability.
#   The same questions: each weekly check asks the same questions as the first check, word for word (all of the account's
#   questions), in both weeks. Compared here from the saved questions (data/runs.json `questions`, data/weekly.json `questions`)
#   and, independently, from the questions of the saved answers (data/answers.jsonl, data/weekly-answers.jsonl).
#   Measured, no pass mark: the named share day 1 -> week 2 -> week 3 per business (the product's own "X of Y").
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-5.py   (writes results/target-5.json)
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
runs = json.load(open(os.path.join(D, 'data/runs.json'))); weekly = json.load(open(os.path.join(D, 'data/weekly.json')))
qs_of = {}
for f in ('data/answers.jsonl', 'data/weekly-answers.jsonl'):
    for l in open(os.path.join(D, f)):
        a = json.loads(l); qs_of.setdefault((a['run'], a['check']), []).append(a['question'])
out = {'weeks': [], 'share': []}
for r in runs:
    q1 = r['questions']; a1 = list(dict.fromkeys(qs_of[(r['run'], 'day1')]))
    share = [{'check': 'day1', 'named': r['productNamed'], 'answers': r['productAnswers']}]
    for w in ('week2', 'week3'):
        x = weekly[r['run']][w]; qw = x['questions']; aw = list(dict.fromkeys(qs_of[(r['run'], w)]))
        same = sum(1 for q in qw if q in q1) if len(qw) == len(q1) else 0
        exact = qw == q1 and aw == a1
        out['weeks'].append({'run': r['run'], 'week': w, 'questionsDay1': len(q1), 'questionsWeek': len(qw), 'sameWordForWord': same, 'met': exact,
                             'notInDay1': [q for q in qw if q not in q1], 'droppedFromDay1': [q for q in q1 if q not in qw]})
        share.append({'check': w, 'named': x['productNamed'], 'answers': x['productAnswers']})
        print(f"{r['run']:12} {w}: {same} of {len(q1)} questions word for word {'yes' if exact else 'NO'}")
    out['share'].append({'run': r['run'], 'business': r['business'], 'share': share})
met = sum(x['met'] for x in out['weeks'])
print(f'same questions: {met} of {len(out["weeks"])} weeks -> {"Yes" if met == len(out["weeks"]) else "No"}')
print('named share (product), day 1 / week 2 / week 3:')
for s in out['share']:
    print(f"  {s['run']:12} " + ', '.join(f"{x['named']}/{x['answers']} ({100 * x['named'] / x['answers']:.1f} %)" for x in s['share']))
out['met'] = met == len(out['weeks'])
json.dump(out, open(os.path.join(D, 'results/target-5.json'), 'w'), indent=1, ensure_ascii=False)
