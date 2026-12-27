# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
# Open round 5, target 3 (protocol section 4): every sentence Fixer wrote and the product shows names a page and quotes
# words from it; headings are counted on their own; the separate reader's marks.
#   sentences: marking/target-3/sentences.jsonl         (every Fixer sentence shown, written before the reading)
#   reading:   results/fixer-sentences-reading.jsonl     (the sentence reader; format in marking/README.md):
#              {"id", "headingIsClaim": true|false|null, "mark": "supported|partly supported|not supported|heading",
#               "checkedAgainst": "live page|saved page text|not checked|n/a", "live": "found|not found|bot-check page|proxy refusal|no answer in 30 s|n/a", "reason"}
# Part 1 (from the saved data, no reading needed): a sentence that is not a heading has a source when it names a page
#   (citedPage) and quotes words (a non-empty quote). Headings are the heading candidates; the reader decides per heading
#   whether it is a claim (rule in marking/target-3/instruction.md); a heading that is a claim counts as a sentence.
#   Before the reading every heading candidate counts as a heading (said in the output).
# Part 2 (needs the reading): 0 sentences "not supported"; partly supported and "not checked" are listed. The headline
#   counts are by `checkedAgainst` first: a "not checked" quote counts as "not checked" whatever its mark (corrected after the reading).
# Met: 100 % of the sentences that are not headings have a page and a quote, and 0 are not supported.
# Run from the repository root: python3 benchmark/open-round-5/scripts/target-3.py   (writes results/target-3.json)
import json, os, collections
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def jl(f):
    p = os.path.join(D, f)
    return [json.loads(l) for l in open(p) if l.strip()] if os.path.exists(p) else None

S = jl('marking/target-3/sentences.jsonl')
R = jl('results/fixer-sentences-reading.jsonl')
rd = {r['id']: r for r in R} if R is not None else {}
if R is not None:
    missing = [s['id'] for s in S if s['id'] not in rd]
    if missing: print(f'NOT READ: {len(missing)} sentences, e.g. {missing[:5]}')

def is_heading(s):
    if not s['headingCandidate']: return False
    r = rd.get(s['id'])
    return not (r and r.get('headingIsClaim') is True)

headings = [s for s in S if is_heading(s)]
sent = [s for s in S if not is_heading(s)]
with_source = [s for s in sent if s.get('citedPage') and (s.get('quote') or '').strip()]
without = [s for s in sent if s not in with_source]
per_run = {}
for run in dict.fromkeys(s['run'] for s in S):
    xs = [s for s in sent if s['run'] == run]
    per_run[run] = {'texts': len({s['textId'] for s in S if s['run'] == run}), 'headings': sum(1 for h in headings if h['run'] == run),
                    'sentences': len(xs), 'withPageAndQuote': sum(1 for s in xs if s in with_source)}
print(f"{len({s['textId'] for s in S})} Fixer texts, {len(S)} lines: {len(headings)} headings, {len(sent)} sentences")
print(f"part 1: {len(with_source)} of {len(sent)} sentences name a page and quote words" + ('' if R is not None else ' (before the reading: every heading candidate counted as a heading)'))
for s in without: print(f"  no page or quote: {s['id']}: {s['sentence'][:100]}")
marks = collections.Counter(); checked = collections.Counter(); listed = []
for s in sent:
    r = rd.get(s['id'])
    if not r: continue
    # Correction after the reading (27 Dec 2026, see README): a sentence whose quote is "not checked" is counted as
    # "not checked", not under the reader's mark (protocol section 4, target 3: listed, and not counted as supported).
    # The first version counted the reader's `mark` field only, so the 4 not-checked sentences showed as supported.
    headline = 'not checked' if r.get('checkedAgainst') == 'not checked' else r['mark']
    marks[headline] += 1; checked[r.get('checkedAgainst')] += 1
    if r['mark'] in ('partly supported', 'not supported') or r.get('checkedAgainst') in ('not checked', 'saved page text'):
        listed.append({'id': s['id'], 'sentence': s['sentence'], 'mark': r['mark'], 'checkedAgainst': r.get('checkedAgainst'), 'live': r.get('live'), 'reason': r.get('reason')})
if R is not None:
    print('part 2 (reader):', dict(marks), '| checked against:', dict(checked))
    for x in listed: print(f"  {x['mark']:18} {x['checkedAgainst']:16} {x['id']}: {x['sentence'][:90]}")
met = False if len(with_source) != len(sent) else (None if R is None else (marks.get('not supported', 0) == 0 and all(s['id'] in rd for s in S)))
print('met:', {True: 'Yes', False: 'No', None: 'not yet (needs the reading)'}[met])
json.dump({'texts': len({s['textId'] for s in S}), 'headings': [{'id': h['id'], 'heading': h['sentence'], 'headingIsClaim': (rd.get(h['id']) or {}).get('headingIsClaim')} for h in headings],
           'sentences': len(sent), 'withPageAndQuote': len(with_source), 'withoutPageOrQuote': [{'id': s['id'], 'sentence': s['sentence']} for s in without],
           'perRun': per_run, 'reader': dict(marks) if R is not None else None, 'checkedAgainst': dict(checked) if R is not None else None, 'listed': listed, 'met': met},
          open(os.path.join(D, 'results/target-3.json'), 'w'), indent=1, ensure_ascii=False)
