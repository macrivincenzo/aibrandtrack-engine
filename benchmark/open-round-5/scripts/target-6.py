# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 6 (protocol section 4): speed. From the click on "These are right" under the competitors
# (`checkStartedAt`, the click whose question is "Are these the ones you compete with?" in `clicks`) to the first result the
# product shows, or the short-name question that comes before it (`firstResultShownAt`, `firstResultShown`).
# Target: under 5 minutes (300 s) in every run. Times are the driver's own clock readings saved in data/runs.json.
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-6.py   (writes results/target-6.json)
import json, os
from datetime import datetime
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
runs = json.load(open(os.path.join(D, 'data/runs.json')))
t = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00'))
out = []
for r in runs:
    click = next((c for c in r.get('clicks') or [] if c.get('label') == 'These are right' and c.get('question') == 'Are these the ones you compete with?'), None)
    start = click['at'] if click else r.get('checkStartedAt')
    if start != r.get('checkStartedAt'): print(f"  note {r['run']}: click time {start} differs from checkStartedAt {r.get('checkStartedAt')}")
    s = round((t(r['firstResultShownAt']) - t(start)).total_seconds(), 1) if start and r.get('firstResultShownAt') else None
    out.append({'run': r['run'], 'from': start, 'to': r.get('firstResultShownAt'), 'shown': r.get('firstResultShown'), 'seconds': s, 'met': s is not None and s < 300})
    print(f"{r['run']:12} {s} s  {'yes' if s is not None and s < 300 else 'NO'}  ({r.get('firstResultShown')})")
met = sum(x['met'] for x in out)
print(f'under 5 minutes: {met} of {len(out)} runs -> {"Yes" if met == len(out) else "No"}')
json.dump({'runs': out, 'met': met == len(out)}, open(os.path.join(D, 'results/target-6.json'), 'w'), indent=1, ensure_ascii=False)
