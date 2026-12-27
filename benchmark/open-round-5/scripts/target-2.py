# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 2 (protocol section 4): final mark per line from the two markers, and the counts.
#   lines:  marking/target-2/lines.jsonl                      (every line the customer was shown; written before marking)
#   marks:  results/target-2-marks-saved-data.jsonl           (marker against the saved data)
#           results/target-2-marks-answers.jsonl              (marker against the answers and the reference reading)
#   each mark line: {"id", "mark": "true|partly|false|not settled|n/a", "reason"}   (appendix B)
# Rules (section 4, target 2):
#   - a line with `notMarked` set (no e-mail export, no saved Tracy view) is "not marked" and counts as not met;
#   - both markers n/a -> n/a (does not count); one n/a and one mark -> the other mark (n/a + not settled -> not settled by either);
#   - both settled -> the worse of the two, from worst: false, partly, true; one settled -> that mark;
#   - neither settled -> "not settled by either" (not met). A missing mark counts as "not settled" for that marker and is listed.
# Met: 0 false, 0 partly, 0 not marked and 0 not settled by either.
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-2.py   (writes results/target-2.json and results/target-2-final.jsonl)
import json, os, sys, collections
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MARKS = ('true', 'partly', 'false', 'not settled', 'n/a')
WORST = {'false': 0, 'partly': 1, 'true': 2}

def jl(f):
    p = os.path.join(D, f)
    return [json.loads(l) for l in open(p) if l.strip()] if os.path.exists(p) else None

lines = jl('marking/target-2/lines.jsonl')
A = jl('results/target-2-marks-saved-data.jsonl'); B = jl('results/target-2-marks-answers.jsonl')
if A is None or B is None:
    sys.exit('the marks are not there yet: results/target-2-marks-saved-data.jsonl and results/target-2-marks-answers.jsonl (see marking/README.md)')

def index(rows, who):
    out = {}
    for r in rows:
        if r['id'] in out: sys.exit(f'{who}: {r["id"]} marked twice (publish both marks and the reason, protocol section 6; keep one line per id here)')
        if r.get('mark') not in MARKS: sys.exit(f'{who}: {r["id"]} has mark {r.get("mark")!r}')
        out[r['id']] = r
    return out
a, b = index(A, 'saved-data marker'), index(B, 'answers marker')
ids = {l['id'] for l in lines}
for who, m in (('saved-data marker', a), ('answers marker', b)):
    extra = set(m) - ids
    if extra: sys.exit(f'{who}: marks for ids that are not lines: {sorted(extra)[:5]}')

def final(x, y):
    if x == 'n/a' and y == 'n/a': return 'n/a'
    settled = [m for m in (x, y) if m in WORST]
    if not settled: return 'not settled by either'
    return min(settled, key=lambda m: WORST[m])

out, missing, splits = [], [], []
for l in lines:
    ma = a.get(l['id']); mb = b.get(l['id'])
    if l.get('notMarked'):
        f = 'not marked'
    else:
        xa = ma['mark'] if ma else 'not settled'; xb = mb['mark'] if mb else 'not settled'
        if not ma: missing.append((l['id'], 'saved-data marker'))
        if not mb: missing.append((l['id'], 'answers marker'))
        f = final(xa, xb)
        if (xa == 'n/a') != (xb == 'n/a'): splits.append({'id': l['id'], 'savedData': xa, 'answers': xb, 'final': f, 'line': l['line']})
    out.append({'id': l['id'], 'run': l['run'], 'week': l['week'], 'source': l['source'], 'part': l.get('part'), 'line': l['line'], 'markAgainst': l.get('markAgainst'),
                'markSavedData': ma and ma['mark'], 'reasonSavedData': ma and ma.get('reason'), 'markAnswers': mb and mb['mark'], 'reasonAnswers': mb and mb.get('reason'),
                'final': f, 'notMarked': l.get('notMarked')})

KEYS = ['true', 'partly', 'false', 'n/a', 'not settled by either', 'not marked']
def count(rows): c = collections.Counter(r['final'] for r in rows); return {k: c.get(k, 0) for k in KEYS}
tot = count(out)
per_run = {r: count([x for x in out if x['run'] == r]) for r in dict.fromkeys(x['run'] for x in out)}
per_week = {w: count([x for x in out if x['week'] == w]) for w in ('day1', 'week2', 'week3')}
per_source = {s: count([x for x in out if x['source'] == s]) for s in dict.fromkeys(x['source'] for x in out)}
met = tot['false'] == 0 and tot['partly'] == 0 and tot['not marked'] == 0 and tot['not settled by either'] == 0
print(f"{len(out)} lines: " + ', '.join(f'{v} {k}' for k, v in tot.items()))
print(f'met (0 false, 0 partly, 0 not marked, 0 not settled by either): {"Yes" if met else "No"}')
print(f"{'run':12} " + ' '.join(f'{k[:12]:>12}' for k in KEYS))
for r, c in per_run.items(): print(f'{r:12} ' + ' '.join(f'{c[k]:>12}' for k in KEYS))
for x in out:
    if x['final'] in ('partly', 'false', 'not settled by either', 'not marked'):
        print(f"  {x['final']:22} {x['id']}: {x['line'][:100]}")
if splits: print(f'n/a splits: {len(splits)}')
if missing: print(f'missing marks: {len(missing)}')
with open(os.path.join(D, 'results/target-2-final.jsonl'), 'w') as f:
    for x in out: f.write(json.dumps(x, ensure_ascii=False) + '\n')
json.dump({'lines': len(out), 'counts': tot, 'met': met, 'perRun': per_run, 'perWeek': per_week, 'perSource': per_source,
           'naSplits': splits, 'missingMarks': [{'id': i, 'marker': w} for i, w in missing]},
          open(os.path.join(D, 'results/target-2.json'), 'w'), indent=1, ensure_ascii=False)
