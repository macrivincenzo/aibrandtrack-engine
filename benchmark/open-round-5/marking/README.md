# Open round 5: material for the readers and markers (not results)

Everything in this folder was prepared **before any reading or marking**, by the session that built the data, from the
published files in `../data/` and `../results/emails-as-arrived/`. Nothing here is a mark or a reading. The readers and
markers are separate sessions (protocol section 6). They write their output to `../results/` in the formats below, and
the scripts in `../scripts/` count it. Protocol sections named are those of [`../PROTOCOL.md`](../PROTOCOL.md).

## 1. Reference reading (target 1): `reference/`

- `reference/instruction.md`: appendix A, word for word (copied from the protocol by a script).
- `reference/inputs/<run>.input.jsonl` (day 1, from snapshot C), `<run>-week2.input.jsonl`, `<run>-week3.input.jsonl`
  (each week as saved at its end): one line per counted answer: `id`, `business`, `site`, `engine`, `question`,
  `answer` (word for word), `citedPages`. Never the product's reading. 18 files, 1,270 answers.
- `reference/inputs/<run>-<week>-second-asks.input.jsonl`: the weekly checks' second asks (the product asked the
  question again to confirm a change; Tracy's "I asked twice to be sure"). 12 files, 50 answers. They are not in the
  product's "X of Y" and are reported on their own by `target-1.py`; the answers marker needs their reading for the
  "asked twice" lines.
- **Output**, one line per input line, all files together in `../results/reference-reading.jsonl`:
  `{"id": "...", "named": true|false, "words": "...", "reason": "..."}` (appendix A).

## 2. Hand check (target 1): `hand-check/`

- `hand-check/input.jsonl`: the 20 day-1 answers picked by `../scripts/pick-hand-check.cjs` (seed 20261226), in the
  same shape as the reference inputs. `hand-check/instruction.md` is appendix A. A separate AI reader (protocol
  section 6, "the spot check of 20 answers").
- **Output:** `../results/hand-check-reading.jsonl`, same format as the reference reading.

## 3. Line marks (target 2): `target-2/`

- `target-2/lines.jsonl`: every line the customer was shown, 995 lines (the master list). Fields:
  - `id` (`<run>-NNN`), `run`, `week` (`day1`, `week2`, `week3`);
  - `source`: `tracy-view`, `tracy-whatChanged`, `tracy-showMeTheNumbers` (Tracy's view and her two chip replies,
    saved after day 1 and after each weekly check), `email` (the 18 exported e-mails), and, for day 1 only, two kinds
    of Tracy line that were shown during onboarding and were no longer on the page when Tracy's view was saved:
    `short-name-question` (Fellow) and `tracy-ask` (Ghost's question, skipped);
  - `part`: `message`, `draft` (Source Hunter's draft e-mail as Tracy shows it under "Ready for approval"),
    `table-header` / `table-row` (the table in "Show me the numbers"; a row is the question and one cell per AI, tab
    separated; `columns` names the cells), `label`, `question`, and for e-mails `subject`, `employee-name`, `body`,
    `footer-reason`, `footer-fixed`;
  - `line`: the text as shown (scrubbed, protocol section 5: test-inbox addresses are `[test inbox: <run>]`, other
    e-mail addresses are "(role address at <domain>)");
  - `shownAt`: when the view or chip reply was saved, or when the e-mail arrived (its Date header);
  - `markAgainst`: the saved data the line is marked against (protocol section 4, target 2): `A` (Tracy's view and chip
    replies after day 1), `B` (the day-1 e-mail), `week2-view` / `week3-view` (the weekly check and the account as saved
    when Tracy's view was saved: `weekly.json` of that week, `tracy.savedAt`), `week2-email` / `week3-email` (as saved
    when the e-mail arrived). The two onboarding lines are given `A`: the saved first check did not change between them
    and snapshot A (`snapshots.json`, `sameAnswersAndCounts`);
  - `naCandidate`: for the fixed parts of appendix B (the employee's name, "AI Brand Track ·", "Unsubscribe") and for
    page labels (form labels, greetings in a draft, the table header), why the line could be n/a. This is a hint for
    the results only; it is **not** in the markers' copies, and the markers decide;
  - `notMarked`: `null` for every line here (every e-mail has an export and every Tracy view and chip reply was saved).
  - Left out by one rule, as the protocol says: buttons (link or button labels such as "Open the report", "Ask
    Watcher", "Confirm your website", "Edit", "Skip", "Send to Fixer", "How we measure", the chip labels) and date
    lines (a line that is only a date, such as "26 Dec 2026", and the "·" separators). In e-mails the button and date
    line are left out by `../scripts/eml2text.py`.
  - Counts: by source: Tracy's view 501, "Show me the numbers" 324, "What changed?" 40, e-mails 126, Tracy's question
    during onboarding 3, short-name question 1. By part: draft 273, table-row 270, message 229, label 78, e-mail body 36,
    footer-fixed 36, table-header 18, subject 18, employee-name 18, footer-reason 18, question 1.
- **The two marker packets** (protocol section 6), one folder per run, with the instruction of appendix B, word for
  word, with the name of the material filled in:
  - `target-2/saved-data-marker/`: `instruction-saved-data-marker.md` is one level up. Per run: `lines.jsonl` (the
    marker's copy: `id`, `run`, `week`, `source`, `shownAt`, `markAgainst`, `line`, `columns`), `runs.json`,
    `weekly.json`, `snapshots.json`, `product-reading.jsonl` (that run's part of the files in `../data/`, unchanged) and
    `emails/<run>-<day1|week2|week3>.txt` (arrival time, subject and the extracted text). **No answer text**: the build
    checks that no answer's text appears in any file of this packet or in those four data files.
  - `target-2/answers-marker/`: `instruction-answers-marker.md` one level up. Per run: `lines.jsonl` (same copy),
    `answers.jsonl` (every answer of day 1, week 2 and week 3 with `answer`, `citedPages` and `reference`; rows with
    `answer: null` and `notAnswered` are the cells the product saved no answer for), `second-asks.jsonl`, and the same
    `emails/`. **No product reading.** `reference` is `null` until the reference reading is done; then
    `python3 benchmark/open-round-5/marking/fill-reference.py` fills it from `../results/reference-reading.jsonl` (it
    refuses if any answer has no reference line). Only then is the packet given to the marker.
- **Output** of each marker, one line per input line in the order of the run files: `{"id", "mark":
  "true|partly|false|not settled|n/a", "reason"}`, all runs together in
  `../results/target-2-marks-saved-data.jsonl` and `../results/target-2-marks-answers.jsonl`.

## 4. Fixer's sentences (target 3): `target-3/`

- `target-3/sentences.jsonl`: every sentence of every Fixer text the product showed, 88 lines from 14 texts (13 day-1
  texts and 1 written after a weekly check, Basecamp week 2; the other weekly Fixer runs of Fellow, Ghost and Basecamp
  wrote no text, and Away, Bellroy and Tally had no weekly Fixer run because 3 texts were already waiting). 14 are heading candidates. Each line has the sentence, its heading flag candidate, the page and quote the
  product saved for it, and the saved page text (fields in `target-3/instruction.md`). `target-3/texts.jsonl` holds the
  whole texts.
- Fixer's "changes" (the developer notes about text that only appears after a script runs) are not texts for a
  customer's question; as in round 4 they are not in target 3. They are in `../data/runs.json` and `weekly.json`
  (`fixer.otherItems`).
- `target-3/instruction.md`: the sentence reader's instruction, with the heading rule of protocol section 4 word for
  word and the live check and saved-text rules of target 3.
- **Output:** `../results/fixer-sentences-reading.jsonl` (format in the instruction).
- **Note added 27 December 2026, after the results review:** the "saved page text" in `sentences.jsonl` is not what the
  product saved. The builder took Fixer's texts from the product's page data (`GET /api/fixaren/<id>`), which returns a
  source's address, title and date but not its `excerpt`; `fix_items.sources` was never read. So `sourceExcerpt` is
  `null` for every outside source here, although the product's code at `6c603a0a` saves an excerpt for cited outside
  sources unless the page is for another market (`lib/fixaren/write.ts:1151`); for the customer's own pages it saves,
  in the item's sources, only the quoted words of sentences that contain a number (`write.ts:1165-1172`), and the full
  quote of every sentence that has one, with the run (`fix_runs.cost.sentenceChecks`, `write.ts:1162-1164`). The instruction's words "`null` when
  the product saved none" therefore describe the builder's empty field, not the product, and `sourceExcerptSaved: false`
  likewise describes the builder's field. The instruction and `sentences.jsonl` are left as the reader got them (README, deviation 8).
