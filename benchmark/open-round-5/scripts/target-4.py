# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 4 (protocol section 4): delivery, from data/runs.json and data/weekly.json.
# 4a. Fixer: at least 2 Fixer texts in every run (day 1). Also reported, no pass mark: texts per weekly check and why there was no text.
# 4b. Source Hunter, day-1 hunt (trigger day1): good pages = draft_count + leftOut.counts.over_draft_cap + no_time_to_draft + draft_failed;
#     met when draft_count = min(good pages, 10) and good pages >= 1. A hunt that could not look, or with no saved row, is a miss.
#     A run with 0 good pages is reported on its own. The old target (at least 2 drafts) is reported next to it.
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-4.py   (writes results/target-4.json)
import json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
runs = json.load(open(os.path.join(D, 'data/runs.json'))); weekly = json.load(open(os.path.join(D, 'data/weekly.json')))
out = {'4a': [], '4b': [], 'weeks': []}
print('4a. Fixer texts on day 1 (at least 2)')
for r in runs:
    fx = r.get('fixer') or {}
    n = fx.get('textsShown') or 0
    out['4a'].append({'run': r['run'], 'texts': n, 'met': n >= 2, 'noText': fx.get('noText'), 'triedNoText': (fx.get('counts') or {}).get('triedNoText'),
                      'asks': fx.get('asks')})
    print(f"  {r['run']:12} {n} {'yes' if n >= 2 else 'NO'}  " + ' | '.join(fx.get('noText') or []))
m4a = sum(x['met'] for x in out['4a'])
print(f'  4a: {m4a} of {len(runs)} runs -> {"Yes" if m4a == len(runs) else "No"}')
print('Fixer in the weeks (no pass mark)')
for r in runs:
    for w in ('week2', 'week3'):
        x = weekly[r['run']][w]
        frs = x.get('fixerRuns') or []
        texts = sum(f.get('textsShown') or 0 for f in frs)
        out['weeks'].append({'run': r['run'], 'week': w, 'fixerRunsSaved': len(frs), 'texts': texts, 'fixerWeek': x.get('fixerWeek'),
                             'noText': [t for f in frs for t in (f.get('noText') or [])], 'missing': x.get('missing')})
        print(f"  {r['run']:12} {w}: {len(frs)} run(s) saved, {texts} text(s); Check-now answer: {json.dumps(x.get('fixerWeek'))}; " + ' | '.join(t for f in frs for t in (f.get('noText') or [])))
print('4b. Source Hunter, day-1 hunt')
for r in runs:
    h = r.get('sourceHunter')
    if not h or h.get('trigger') != 'day1' or h.get('couldNotLook'):
        out['4b'].append({'run': r['run'], 'met': False, 'why': 'no saved day-1 hunt' if not h else ('could not look' if h.get('couldNotLook') else f"trigger {h.get('trigger')}")}); continue
    c = ((h.get('leftOut') or {}).get('counts') or {})
    drafts = h.get('drafts') or 0
    good = drafts + (c.get('over_draft_cap') or 0) + (c.get('no_time_to_draft') or 0) + (c.get('draft_failed') or 0)
    met = good >= 1 and drafts == min(good, 10)
    out['4b'].append({'run': r['run'], 'pages': h.get('pages'), 'drafts': drafts, 'goodPages': good, 'zeroGoodPages': good == 0, 'met': met,
                      'oldTargetAtLeast2Drafts': drafts >= 2, 'leftOutCounts': c})
    print(f"  {r['run']:12} pages {h.get('pages')}, good {good}, drafts {drafts} -> {'yes' if met else 'NO'}; old target (>=2 drafts): {'yes' if drafts >= 2 else 'no'}")
m4b = sum(x['met'] for x in out['4b'])
print(f'  4b: {m4b} of {len(runs)} runs -> {"Yes" if m4b == len(runs) else "No"}; old target: {sum(x.get("oldTargetAtLeast2Drafts", False) for x in out["4b"])} of {len(runs)}')
out['met'] = {'4a': m4a == len(runs), '4b': m4b == len(runs), '4aRuns': m4a, '4bRuns': m4b}
json.dump(out, open(os.path.join(D, 'results/target-4.json'), 'w'), indent=1, ensure_ascii=False)
