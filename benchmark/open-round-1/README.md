# Open round 1: results

Earlier internal rounds (1–10) were not open to check. This protocol was first published on 2026-12-14 as round 11.

Our own quality test of the whole AI Brand Track product, open round 1, the first that is open for anyone to check. The
test was decided in [`PROTOCOL.md`](PROTOCOL.md) and pushed before anything was run (commit `08e46e6`,
14 December 2026 20:01 UTC). The 15 test accounts were made between 20:08 and 20:57 UTC the same evening, the first
checks ran between 20:17 and 20:55 UTC, and the product's last work on them (Fixer, Source Hunter) ended 21:03 UTC.

The product was the version on AI Brand Track's test server (branch `staging`, the same code as production at commit
`0f2425c`), with its default settings: market United States, language English, AI employee named Tracy, weekly check
on. It shares nothing with this engine except the counting rule, which target 1 checks.

**Not yet verified by anyone outside AI Brand Track.** Everything needed to check it is here: every answer word for
word, the reference reading, the code that counts, and the 20 answers for a hand check.

## In short

| # | Target | Result | Met? |
| --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | 721 of 792 answers the same (91.0 %). 70 of the 71 differences are one business: answers that write "Counter Culture" are not counted for Counter Culture Coffee | **No** |
| 1 | Engine = product on every answer and every run | 792 of 792 answers and 11 of 11 runs the same | **Yes** |
| 2 | Only the truth: 0 false and 0 partly true sentences | Tracy's messages in 11 runs, 84 lines: 62 true, **10 partly true, 12 false**. Weekly e-mails (5), 20 lines: 12 true, **8 partly true**, 0 false | **No** |
| 3 | Every sentence Fixer wrote has a source | 168 of 191 sentences (88.0 %) | **No** |
| 4 | At least 2 Fixer texts and 2 Source Hunter drafts in every run | 2 of 15 runs (both Stumptown) | **No** |
| 5 | Stability (measured, no pass mark) | 0 to 2 of 15 questions the same in every run of a business; the share named moved up to 12.6 points | measured |
| 6 | First result in under 5 minutes in every run | 11 of 11 runs that reached a result: 118 to 216 seconds. 4 of 15 runs never reached one | **No** (4 runs) |

**What did not work, in plain words:**

1. **4 of 15 runs stopped before the check** with "I couldn’t open that site. Something went wrong on my side. Try
   again in a few minutes." (Onyx Coffee Lab run 1, ATX Family Dental runs 2 and 3, Service Plus Plumbing run 3.) The
   same sites were read fine in other runs. Per the protocol, these were not retried.
2. **The product misses "Counter Culture".** The product counts a short name only after the customer says Yes to it,
   and it only ever proposes the first word of the name. For Counter Culture Coffee the first word, "Counter", is an
   ordinary word, so it never asks, and every answer that writes "Counter Culture" is counted as not naming the
   business: 9 of 73 counted where the reference reading finds 33, 12 where it finds 35, 6 where it finds 29. So
   what Tracy tells Counter Culture Coffee about its numbers is false (target 2).
3. **Fixer wrote fewer texts than promised.** In 6 of 11 runs it wrote 0 texts; the product said "Read the site: 6
   unanswered questions, 0 texts written." without a reason. Source Hunter drafted 0 or 1 e-mail in 9 of 11 runs.
4. **The questions are not the same from run to run.** Each run of the same business got its own 15 questions; at
   most 2 were worded the same in every run.

## Target 1: we count right

- **Compared:** the 792 answers of the 11 runs that reached a check. Every answer the product counts; failed reads
  and questions where Google showed no AI Overview are in no count, on both sides.
- **The product's reading:** the yes/no it saved for each answer, after the short-name answer of the protocol (Yes to
  "Stumptown" in 3 runs and "Onyx" in 2; no other short name was asked about). The product shows the same count in
  the app ("named in X of Y"), and its own recount tool agreed on every run.
- **Which questions count:** as in the product, a question that itself contains the business's name is left out of
  the count (none of the 165 questions in this round did).
- **The reference reading:** Claude Opus 5.5 (`claude-opus-5-5`), in four separate Claude Code sessions that saw the
  business, its site and the answer, never the product's reading. The instruction, word for word:
  [`facit-instruction.md`](facit-instruction.md). Every reading with the words that decided it and its reason:
  [`facit.jsonl`](facit.jsonl).
- **Agreement:** 721 of 792 (91.0 %). The product said "named" where the reference said "not named" in 1 answer;
  the other way round in 70.

| Run | Answers | Product: named | Reference: named | Same |
| --- | --- | --- | --- | --- |
| `atx-1` | 71 | 17 | 16 | 70 |
| `counterculture-1` | 73 | 9 | 33 | 49 |
| `counterculture-2` | 73 | 12 | 35 | 50 |
| `counterculture-3` | 71 | 6 | 29 | 48 |
| `onyx-2` | 71 | 35 | 35 | 71 |
| `onyx-3` | 68 | 34 | 34 | 68 |
| `serviceplus-1` | 75 | 28 | 28 | 75 |
| `serviceplus-2` | 75 | 27 | 27 | 75 |
| `stumptown-1` | 72 | 31 | 31 | 72 |
| `stumptown-2` | 69 | 21 | 21 | 69 |
| `stumptown-3` | 74 | 29 | 29 | 74 |
| **All** | **792** | **249** | **318** | **721** |

- **Every difference, word for word:** [`results/target-1-differences.md`](results/target-1-differences.md).
  - 70 are Counter Culture Coffee answers that write "Counter Culture" (see "What did not work", point 2).
  - 1 is ATX Family Dental (`atx-1-43`): the name stands only in the alt text of an image under another dentist's
    entry. The product counts it; the reference reading does not, because the answer never refers to the business.
- **Hand check:** [`hand-check.md`](hand-check.md), 20 answers picked by
  [`scripts/pick-hand-check.ts`](scripts/pick-hand-check.ts) with the seed 20261214, for the owner of AI Brand Track
  to mark by hand.
- **Engine and product give the same number:** [`scripts/engine-vs-product.ts`](scripts/engine-vs-product.ts)
  counts every saved answer again with this engine (`ownBrandNamedIn`, the names and site the product counted with;
  `recountOwnBrand` is the same function applied to a list of answers, so it gives the same result).
  Result: the same yes/no on 792 of 792 answers and the same "named in X of Y" in 11 of 11 runs
  ([`results/engine-vs-product.json`](results/engine-vs-product.json)). The engine has the same Counter Culture gap:
  it counts the names it is given.

## Target 2: only the truth

**What was marked:** everything Tracy shows the customer after the first check in the 11 runs that reached one:
- her inbox page (Source Hunter's e-mail drafts left out: they are drafts for the customer to edit, not Tracy's
  messages, and they are published in `data/runs.json`);
- her replies to the two buttons "What changed?" and "Show me the numbers" (the second has a question-by-engine
  table, 75 cells per run).

Every text, word for word, is in `data/runs.json` (`tracy`). A table counts as one line.

**How it was marked:** Claude Opus 5.5, in a separate session, marked each line twice:
1. against the data the product saved (does Tracy say what the product found?), and
2. against the answers themselves, read by the reference reading of target 1 (is what Tracy says true about the
   answers?).

The final mark is the worse of the two. Every table cell was also checked by a script
([`scripts/targets.ts`](scripts/targets.ts)): all 825 cells match the product's saved reading, 754 match the
reference reading.

**84 lines: 62 true, 10 partly true, 12 false.** Target 0 and 0: not met. Against the product's data alone it would
be 78 true, 6 partly true, 0 false; against the answers alone 68 true, 4 partly true, 12 false. All marks with both
reasons: [`results/target-2-marks.jsonl`](results/target-2-marks.jsonl).

The 12 false, all Counter Culture Coffee (4 lines in each of its 3 runs):
- "You're named in 9 of 73 answers" (and 12 of 73, 6 of 71), in the inbox, in "What changed?" and in "Show me the
  numbers". The answers name the business in 33, 35 and 29 (target 1).
- "Claude, Perplexity and Google AI Overviews don't name you yet" and the like: the answers do name it there.
- The table in "Show me the numbers": many cells say "not named" where the answer writes "Counter Culture".

The 10 partly true:
- **5 runs** (`atx-1`, `counterculture-1`, `-2`, `-3`, `onyx-2`): "Fixer went through your site and found 6
  questions it doesn't answer." True, but Fixer then wrote no text and nothing says why, so the customer waits for
  texts that do not come.
- **`serviceplus-2`:** "Fixer read your site." True as far as it goes, but the step that finds unanswered questions
  failed and Fixer did not finish; the sentence reads as if nothing on the site needs fixing.
- **`atx-1`, 4 lines:** "named in 17 of 71" (3 times) and the table. The reference reading finds 16: one answer has
  the name only in an image's alt text (target 1).

One correction during marking: the marking session called 3 cells of the Onyx tables ("Could not be read" for Google
AI Overviews) partly true. The product's saved record shows that Google's answer for those questions failed to read,
so "Could not be read" is true, and they were marked true.

### The weekly e-mail

One weekly check per business, on one account each (`stumptown-1`, `onyx-2`, `counterculture-1`, `serviceplus-1`,
`atx-1`), as the protocol says; how they were run is under "The weekly check". Each e-mail is short: a headline that
is also the subject, the date of the check, a link to the report, and a footer. Every line, word for word:
[`data/weekly.json`](data/weekly.json) (`weeklyEmail`).

Marked the same way as above, by Claude Opus 5.5 in a separate session: against the product's own data (both checks,
and the product's second asks of changed questions), and against the answers themselves, read by the marking session.
The answers of the weekly check are in [`data/weekly-answers.jsonl`](data/weekly-answers.jsonl); those of the first
check in `data/answers.jsonl`.

**5 e-mails, 20 lines: 12 true, 8 partly true, 0 false.** All marks and reasons, and what each e-mail leaves out:
[`results/target-2-weekly-marks.jsonl`](results/target-2-weekly-marks.jsonl).

- **True in all 5:** the date ("Check of 15 Dec 2026") and the footer ("You get this because the weekly check is on").
  ATX Family Dental's e-mail is true in every line ("Perplexity stopped naming you for one question").
- **Partly true, 4 e-mails** (the subject and the headline, which say the same thing):
  - `onyx-2`: "Perplexity stopped naming you for one question." It stopped for 2 questions, both confirmed by asking
    again, and the answers agree.
  - `serviceplus-1`: "Google AI stopped naming you for one question, but named you for another." The product
    confirmed 2 lost questions (the answers show 3); "named you for another" is true.
  - `counterculture-1`: "Gemini stopped naming you for one question." The product confirmed 2. In one of them Gemini's
    answer still writes "Counter Culture" (the short-name gap of target 1); read by the answers, Gemini stopped for 4
    questions and started for 3.
  - `stumptown-1`: "Google AI named you in fewer answers." True for this week's Google AI answers (0 of 11, last week
    4 of 12), but the product's own second asks named Stumptown again in 2 of the 3, and it does not count the change
    as confirmed.

**What the e-mails leave out** (not counted as marks, listed in the file):
- **ChatGPT could not be read in any of the 5 weekly checks** (15 of 15 reads failed in each). No e-mail says so. On
  the first check ChatGPT named the business 4 to 7 times in each of these five runs.
- The headline is one change; bigger or good changes are not mentioned: Onyx Coffee Lab was up overall, with Gemini naming it
  for 5 more questions; Service Plus Plumbing got 3 new Gemini answers; Stumptown a confirmed new Perplexity answer; ATX
  Family Dental's overall number fell more than the one Perplexity question.
- Counter Culture Coffee: by the answers, the business gained this week (Claude writes "Counter Culture" in all 15
  answers both weeks), but the product counts almost none of them.

Tracy's messages after the weekly check were not marked: by the time they were read, the test server ran newer code
(see "The weekly check"), so they would not be this round's product.

## Target 3: Fixer's sentences have a source

Fixer wrote texts in 5 of 11 runs (12 texts, 191 sentences). **168 of 191 sentences have a source (88.0 %).**
Target 100 %: not met.

The 23 without a source, all listed in the file below:
- 2 that the product itself marks as a claim: "Our recommendation: the Stumptown Coffee Club" and "We recommend the
  Stumptown Coffee Club, our own coffee subscription."
- 21 that the product marks as no claim: mostly headings and lead-ins ("Here is what every subscription includes:"),
  but also twice "Yes." as the answer to a question, which does say something.

Which sentence "makes a claim" is the product's own flag, not our judgment, so we do not use it for the result.

Each sentence with the link to its source and the words quoted from it:
[`results/target-3-fixer-sentences.md`](results/target-3-fixer-sentences.md). The product's code checked each quote
against the page text when it wrote the text. In 21 sentences the saved quote is shortened with "...", so it cannot be
compared word for word. We could not open the pages again from the test machine (its network allows only the test
server), so the links are there for anyone to check.


## Target 4: delivery

| Run | Fixer texts | Source Hunter pages | Source Hunter drafts | ≥ 2 and ≥ 2 |
| --- | --- | --- | --- | --- |
| `atx-1` | 0 | 22 | 0 | no |
| `atx-2` | stopped before the check | – | – | no |
| `atx-3` | stopped before the check | – | – | no |
| `counterculture-1` | 0 | 26 | 0 | no |
| `counterculture-2` | 0 | 27 | 0 | no |
| `counterculture-3` | 0 | 26 | 1 | no |
| `onyx-1` | stopped before the check | – | – | no |
| `onyx-2` | 0 | 28 | 1 | no |
| `onyx-3` | 1 | 26 | 1 | no |
| `serviceplus-1` | 3 | 13 | 0 | no |
| `serviceplus-2` | 0 | 11 | 0 | no |
| `serviceplus-3` | stopped before the check | – | – | no |
| `stumptown-1` | 3 | 28 | 3 | yes |
| `stumptown-2` | 3 | 27 | 3 | yes |
| `stumptown-3` | 2 | 26 | 1 | no |

2 of 15 runs met the target. In the runs with 0 Fixer texts, the product said only "Read the site: 6 unanswered
questions, 0 texts written." (in `serviceplus-2`: "Read the site: 0 unanswered questions, 0 texts written.", where
its record shows the step that finds them failed). It gave no reason. Its own record shows Fixer used 181 to 214 seconds
in those runs (`fixer.secondsUsed` in `data/runs.json`); whether time ran out is not in the record. Source Hunter gave
no reason for 0 drafts either.

## Target 5: stability

| Business | Runs with a check | Questions in every run | Different questions in all | Competitors in every run | Different competitors in all | Named, per run | Moves (points) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ATX Family Dental | 1 | – (one run) | 15 | – (one run) | 8 | 23.9 % | – (one run) |
| Counter Culture Coffee | 3 | 1 | 37 | 2 (Atlas Coffee Club, Trade Coffee) | 9 | 12.3 %, 16.4 %, 8.5 % | 8.0 |
| Onyx Coffee Lab | 2 | 1 | 29 | 5 (Atlas Coffee Club, Bean Box, Driftaway Coffee, Podium Coffee Club, Trade Coffee) | 7 | 49.3 %, 50.0 % | 0.7 |
| Service Plus Plumbing | 2 | 2 | 28 | 2 (Black Cat Plumbing; Cornel's Plumbing, Heating & Air Conditioning) | 8 | 37.3 %, 36.0 % | 1.3 |
| Stumptown Coffee Roasters | 3 | 0 | 43 | 2 (Atlas Coffee Club, Trade Coffee) | 6 | 43.1 %, 30.4 %, 39.2 % | 12.6 |

- **Questions:** each run has 15. "Questions in every run" counts the questions worded exactly the same in all runs
  of the business; "different questions in all" counts every distinct wording. For example Counter Culture Coffee:
  1 question in common out of 37 different ones.
- **Moves:** the highest minus the lowest share named, from the exact counts (for example Stumptown 31/72 − 21/69 =
  12.6 points). The rounded percentages in the table can differ by 0.1.
- **ATX Family Dental** had only one run with a check, so nothing to compare; its competitor list in that run has one
  cut-off name, "The Cosmetic Dentists of", as the product saved it.

Each run asks the product to find questions from scratch, and it found different ones each time. The number then
moves with the questions. No pass mark in this round; the limit for open round 2 is set from this and published here
before open round 2. Computed by [`scripts/targets.ts`](scripts/targets.ts).

## Target 6: speed

From the click that starts the first check ("These are right" under the competitors) to "Your first result is ready."
on screen:

| Run | Seconds |
| --- | --- |
| `atx-1` | 149.6 |
| `atx-2` | no result (stopped before the check) |
| `atx-3` | no result (stopped before the check) |
| `counterculture-1` | 180.0 |
| `counterculture-2` | 140.6 |
| `counterculture-3` | 157.3 |
| `onyx-1` | no result (stopped before the check) |
| `onyx-2` | 216.2 |
| `onyx-3` | 164.8 |
| `serviceplus-1` | 157.2 |
| `serviceplus-2` | 118.1 |
| `serviceplus-3` | no result (stopped before the check) |
| `stumptown-1` | 166.5 |
| `stumptown-2` | 130.1 |
| `stumptown-3` | 152.7 |

All 11 runs that reached a check showed the first result within 5 minutes (118 to 216 seconds). The 4 runs that
stopped at "I couldn’t open that site" never did, so the target "in every run" is not met.

## How the run went, and where it differs from the protocol

- **15 runs, 15 new accounts,** three per business, made between 20:08 and 20:57 UTC.
- **One restart:** the script for `stumptown-1` stopped at the first step of the guide (before the site was read and
  before any check). It was started again on the same account from where it stopped. Nothing had run, so nothing
  was repeated. This is not one of the 4 failed runs, which were not retried.
- **Payment:** the payment page of the payment provider (test mode) could not load on the test machine: its network
  replaces the key the page uses. So the test card (4242, test mode) was saved to the new test customer through the
  provider's test API, and the trial was bought with the product's own "saved card" button (Confirm). No real money
  moved.
- **The guide changed since the protocol was written** in one place: there is no "Meet your AI employee" screen any
  more; the guide is a chat, and the first check starts at "These are right" under the competitors. Target 6 is
  timed from that click.
- **Short names:** asked about "Stumptown" (3 runs, Yes) and "Onyx" (2 runs, Yes). Never asked about anything for
  Counter Culture Coffee, Service Plus Plumbing or ATX Family Dental.
- **The weekly check** (for target 2): run on 15 December 2026, see the next section.
- **Approve (live test):** done on 15 December 2026 07:12 UTC, on `stumptown-1`, after a small test-only change in
  the product (staging only, approved by its owner, AI Brand Track pull request 65):
  1. one of Source Hunter's drafts (to the editors of homegrounds.co) had its recipient replaced with AI Brand Track's
     own test address, a tool that works only on the test server, only for test accounts, and only for that one
     address;
  2. the site was marked as confirmed with the test server's own tool (such a proof never counts in production);
  3. the real "Approve and send" was pressed on the account's team page.

  The product answered "Sent", the draft is saved as sent, and nothing went to homegrounds.co. Whether the e-mail
  arrived, and arrived right, is checked by the owner of AI Brand Track in that inbox.
  - One difference from a real send: replies go to the test address, because a test account's own address cannot
    receive mail. The card and the e-mail's footer still name the test account's address.
  - Screenshots and the log are kept internally (they show the test address).
- **Cost** is measured for AI Brand Track internally and is not published, by decision of its owner.

## The weekly check

"Run now" runs a weekly check at most once in 24 hours. To run it the morning after the first check (the owner's
decision, 15 December 2026), a staging-only tool moved each of the 5 test accounts' last check time 25 hours back.
The tool works only on the test server and only for test accounts; it changes nothing else, and not the rule.

- **Product version:** commit `3aafc76` on the test server (the product code of `0f2425c` plus staging-only test
  tools), live from 08:05:21 UTC. All 5 checks were started at 08:05:37 UTC and saved between 08:11:21 and 08:12:28 UTC
  (344 to 410 seconds) on that version. At 08:10:03 UTC another work session put newer code on the test server
  (`892ec3b`, fixes that come after this round). A check that has started finishes on the version it started on, so
  the checks are this round's. Everything read after 08:10 (the e-mails the test server sent, Tracy's messages) came
  from the newer code, so the weekly e-mails published and marked here are made by the product's own functions at
  `3aafc76` from the saved checks. Their subjects are the same as the e-mails the test server sent.
- **The once-a-day rule, measured on all 5 accounts** ([`data/weekly.json`](data/weekly.json), `onceADayRule`):
  - before the clock was moved: refused, "This check already ran in the last 24 hours." (5 of 5);
  - during the check, 5 minutes in: refused (5 of 5);
  - after the check was saved, 08:31 UTC: refused (5 of 5).
  It held every time. The last two were answered by the newer code; the rule's code (`app/api/monitors/[id]/run`)
  is the same in both versions.
- **The test machine saw no answer** to "Run now": its network cuts a request after 300 seconds (502). The checks ran
  on and were saved; the results were read afterwards.
- **ChatGPT failed** in all 5 checks (0 of 15 read); Google's AI Overview failed in 1 or 2 questions in 3 of them. So
  the weekly checks have 54 to 59 answers, against 71 to 75 on the first check.
- **Engine = product on the weekly answers:** [`scripts/weekly.ts`](scripts/weekly.ts) counts all 280 again with this
  engine and the names the product counted with: the same yes/no on 280 of 280
  ([`results/weekly.json`](results/weekly.json)). One answer (`serviceplus-1`, Perplexity, "How does professional
  leak detection work in a Portland home?") is counted as naming the business only because it cites the business's
  own site; that is the product's rule.

## Not reached

- Targets 1 (counting), 2 (truth: 12 false and 18 partly true lines), 3 (sources), 4 (delivery) and 6 (speed in
  every run) are not met.
- **ChatGPT in the weekly check:** not read in any of the 5 (see "The weekly check").
- **Tracy's messages after the weekly check** were not marked (newer code on the test server by then).
- **Approve: the e-mail's arrival** is confirmed by the owner, not by us (see "How the run went").
- **The quotes behind Fixer's sources** were checked by the product, not again by us (see target 3).
- **Not checked by anyone outside AI Brand Track** yet. The hand check is the first step.

## Files

| File | What |
| --- | --- |
| [`PROTOCOL.md`](PROTOCOL.md) | The test, written before the run |
| [`data/answers.jsonl`](data/answers.jsonl) | Every answer word for word: run, engine, how it was read (screen or API), question, time saved, the cited pages, and the product's reading. Also the 33 that are in no count (`usable: false`, with the reason: Google showed no AI Overview, or the read failed) |
| [`data/runs.json`](data/runs.json) | Every run: market, questions, competitors, times, the product's count, Tracy's texts word for word, the team log, Fixer's texts with their sentence proofs and seconds used, Source Hunter's pages and drafts. Test account names and addresses are replaced |
| [`data/weekly.json`](data/weekly.json), [`data/weekly-answers.jsonl`](data/weekly-answers.jsonl) | The weekly checks: the once-a-day rule as measured, times, failed reads, the second asks, the weekly e-mail word for word; and every weekly answer |
| [`facit.jsonl`](facit.jsonl), [`facit-instruction.md`](facit-instruction.md), [`facit-input/`](facit-input/) | The reference reading, its instruction, and exactly what each reading session was given |
| [`hand-check.md`](hand-check.md) | 20 answers for the hand check |
| [`results/`](results/) | Per target: the numbers and every difference |
| [`scripts/`](scripts/) | The code: `npx tsx benchmark/open-round-1/scripts/engine-vs-product.ts`, `… pick-hand-check.ts`, `… targets.ts` (targets 2 to 6 from the files above), `… weekly.ts` (the weekly answers). No key needed. To get the published numbers, use this round's counting code: on `main`, run `git checkout a2d23d0 -- src`, then the scripts, then `git checkout main -- src`. The engine's main branch on 26 December 2026 (`c8709ce`) counts 1 of the 792 answers differently (`atx-1-43`), so it gives 791 of 792 for engine = product. The scripts rewrite their files in `results/` (and `pick-hand-check.ts` rewrites `hand-check.md` without the readings); `git checkout` restores the published versions. Target 1 and the weekly e-mail marks come from no script: they are counted in this README from the published files |

## Who judged what

- Run, collection, counting: Claude Code (Claude Opus 5.5) for AI Brand Track.
- Reference reading (target 1): Claude Opus 5.5 in four separate sessions that did not see the product's readings.
- Sentence marks (target 2): Claude Opus 5.5 in a separate session, against the saved data (the weekly e-mails in
  another separate session, against the data and the answers); then against the
  reference reading, and the Onyx correction above, by Claude Code.
- A separate reviewer session checked these results against the protocol before publishing.
- Hand check: the owner of AI Brand Track, next.

Claude also wrote much of the product. That is why every answer is published, and anyone can count them again.
