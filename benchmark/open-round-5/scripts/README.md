# Open round 5: scripts

Every script reads only the published files of this folder and runs from the repository root. The scripts for targets
2 to 6 were written before any marking or reading started (protocol section 5); the formats of the readers' and
markers' files that they read are in [`../marking/README.md`](../marking/README.md).

| Script | What it does | Reads | Writes |
| --- | --- | --- | --- |
| `target-1.py` | Target 1: product yes/no against the reference reading, per run and check; second asks on their own; hand check | `data/answers.jsonl`, `data/weekly-answers.jsonl`, `data/second-asks.jsonl`, `results/reference-reading.jsonl`, `results/hand-check-reading.jsonl` | `results/target-1.json` |
| `engine-vs-product.ts` | Target 1, engine = product: this engine counts every saved answer again (`npx tsx`) | `data/runs.json`, `data/weekly.json`, the answers | `results/engine-vs-product.json` |
| `pick-hand-check.cjs` | The 20 answers of the hand check (seed 20261226), picked as in round 4 | `data/answers.jsonl` | prints the ids |
| `target-2.py` | Target 2: final mark per line from the two markers (rules of section 4), counts per run, week and source | `marking/target-2/lines.jsonl`, `results/target-2-marks-saved-data.jsonl`, `results/target-2-marks-answers.jsonl` | `results/target-2.json`, `results/target-2-final.jsonl` |
| `target-3.py` | Target 3: every non-heading Fixer sentence names a page and quotes words; headings on their own; the reader's marks | `marking/target-3/sentences.jsonl`, `results/fixer-sentences-reading.jsonl` | `results/target-3.json` |
| `target-4.py` | Target 4: 4a Fixer texts on day 1, Fixer in the weeks; 4b Source Hunter's day-1 hunt (round 3 and 4 formula) | `data/runs.json`, `data/weekly.json` | `results/target-4.json` |
| `target-5.py` | Target 5: the same questions every week, word for word; the named share day 1 / week 2 / week 3 | `data/runs.json`, `data/weekly.json`, the answers | `results/target-5.json` |
| `target-6.py` | Target 6: seconds from "These are right" under the competitors to the first result (or the short-name question) | `data/runs.json` | `results/target-6.json` |
| `scrub.py` | The scrub list of section 5, items 1 to 8: `scrub.py PATH...` removes them, `scrub.py --check PATH...` looks for them | any file of this folder except `PROTOCOL.md` | in place (without `--check`) |
| `eml2text.py` | Section 7 step 6: an exported e-mail to its subject and the text of its HTML part, button and date line left out | `results/emails-as-arrived/*.eml` | prints JSON |
| `readability-check.py` | Section 1: the readability check of the sites (run before the round) | the sites | prints; the re-check of section 9 is in `results/readability-recheck.txt` |

```
python3 benchmark/open-round-5/scripts/target-4.py
npx tsx benchmark/open-round-5/scripts/engine-vs-product.ts
python3 benchmark/open-round-5/scripts/scrub.py --check benchmark/open-round-5
python3 -I benchmark/open-round-5/scripts/eml2text.py benchmark/open-round-5/results/emails-as-arrived/fellow-1-day1.eml
```

Notes:
- `eml2text.py` is the script used for the e-mails, unchanged. Run on the scrubbed exports in
  `results/emails-as-arrived/` it gives the same text as on the original exports, except that the test-inbox address
  reads `[test inbox: <run>]` (checked for all 18 by the build).
- `scrub.py` keeps the product's counter label, only the six labels of this round (for example `4:fellow|fellow products@fellowproducts.com`: counter
  version, counted names, "@", the business's site) as it is; it is not an e-mail address. This was added on
  27 December 2026, after the first scrub had turned the label inside one note in `data/runs.json` into a role address
  (README, deviation 15).
- `scrub.py --literals FILE` adds exact strings that must never appear (the test server's host name, account ids). That
  file is private; the session that built the data ran the check with it.
- `target-1.py`, `target-2.py` and `target-3.py` stop with a message, or report "not yet", while their readers' files
  are not there.
- **One correction after the reading (27 December 2026), in `target-3.py`:** its part-2 summary first counted the
  reader's `mark` field only. The reader's format has no "not checked" mark, so the 4 sentences whose quote could not be
  checked (`checkedAgainst` "not checked") were counted as supported (69). The protocol says "not checked" is listed and
  not counted as supported, so the headline counts are now by `checkedAgainst` first: 65 supported, 1 partly supported,
  4 not supported, 4 not checked. The outcome (not met) is the same either way, because of the 4 not supported. The
  change is a few lines marked in the script; nothing else in the scripts changed after the reading.
