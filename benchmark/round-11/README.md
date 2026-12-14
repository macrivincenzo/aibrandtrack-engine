# Round 11: results

Our own quality test of the whole AI Brand Track product, round 11, the first that is open for anyone to check. The
test was decided in [`PROTOCOL.md`](PROTOCOL.md) and pushed before anything was run (commit `08e46e6`,
14 December 2026 20:01 UTC). The runs started 20:03 UTC the same evening and ended 21:00 UTC.

**Not yet verified by anyone outside AI Brand Track.** Everything needed to check it is here: every answer word for
word, the reference reading, the code that counts, and the 20 answers for a hand check.

## In short

| # | Target | Result | Met? |
| --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | 721 of 792 answers the same (91.0 %). 70 of the 71 differences are one business: answers that write "Counter Culture" are not counted for Counter Culture Coffee | **No** |
| 1 | Engine = product on every answer and every run | 792 of 792 answers and 11 of 11 runs the same | **Yes** |
| 2 | Only the truth: 0 false and 0 partly true sentences | Tracy's messages in 11 runs: 76 true, **8 partly true**, 0 false. Weekly e-mail: not yet (see below) | **No** |
| 3 | Every sentence Fixer wrote has a source | 168 of 191 sentences (88.0 %); 168 of the 170 that make a claim (98.8 %) | **No** |
| 4 | At least 2 Fixer texts and 2 Source Hunter drafts in every run | 2 of 15 runs (both Stumptown) | **No** |
| 5 | Stability (measured, no pass mark) | 0 to 2 of 15 questions the same in every run of a business; the number moved up to 12.7 points | measured |
| 6 | First result in under 5 minutes in every run | 11 of 11 runs that reached a result: 118 to 216 seconds. 4 of 15 runs never reached one | **No** (4 runs) |

**What did not work, in plain words:**

1. **4 of 15 runs stopped before the check** with "I couldn’t open that site. Something went wrong on my side. Try
   again in a few minutes." (Onyx Coffee Lab run 1, ATX Family Dental runs 2 and 3, Service Plus Plumbing run 3.) The
   same sites were read fine in other runs. Per the protocol, these were not retried.
2. **The product misses "Counter Culture".** The product counts a short name only after the customer says Yes to it,
   and it only ever proposes the first word of the name. For Counter Culture Coffee the first word, "Counter", is an
   ordinary word, so it never asks, and every answer that writes "Counter Culture" is counted as not naming the
   business: 9 of 73 counted where the reference reading finds 33, 12 where it finds 35, 6 where it finds 29.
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
  counts every saved answer again with this engine (`ownBrandNamedIn`, the names and site the product counted with).
  Result: the same yes/no on 792 of 792 answers and the same "named in X of Y" in 11 of 11 runs
  ([`results/engine-vs-product.json`](results/engine-vs-product.json)). The engine has the same Counter Culture gap:
  it counts the names it is given.

## Target 2: only the truth

What was marked: everything Tracy shows the customer after the first check in the 11 runs that reached one: her
inbox page (Source Hunter's e-mail drafts left out: they are drafts for the customer to edit, not Tracy's messages),
and her replies to the two buttons "What changed?" and "Show me the numbers" (the second has a question-by-engine
table, 75 cells). Claude Opus 5.5 marked each sentence against the data the product saved, in a separate session; a
table counts as one line, with every cell checked by a script against the saved answers (825 cells).

**84 lines: 76 true, 8 partly true, 0 false.** Target 0 and 0: not met. All marks with their reasons:
[`results/target-2-marks.jsonl`](results/target-2-marks.jsonl).

The 8 partly true:

- **5 runs** (`atx-1`, `counterculture-1`, `-2`, `-3`, `onyx-2`): "Fixer went through your site and found 6 questions
  it doesn't answer." True, but Fixer then wrote no text and nothing says why, so the customer waits for texts that
  do not come.
- **`serviceplus-2`:** "Fixer read your site." True as far as it goes, but the step that finds unanswered questions
  failed and Fixer did not finish; the sentence reads as if nothing on the site needs fixing.
- **`onyx-2` (2 cells) and `onyx-3` (1 cell)** of the "Show me the numbers" table: Google AI Overviews "Could not be
  read" where no answer is saved, while every other such cell says "Google showed no AI Overview". The counts are not
  affected.

Everything else held: every "named in X of Y", "Watcher checked 15 questions in 5 AI engines", every "Claude doesn't
name you yet" and the like, and every count of Fixer texts and Source Hunter pages and drafts.

**The weekly e-mail** is not marked yet: see "How the run went".

## Target 3: Fixer's sentences have a source

Fixer wrote texts in 5 of 11 runs (12 texts, 191 sentences). **168 of 191 sentences have a source (88.0 %).** 21 of
the 23 without one are headings or lead-ins that make no claim ("Here is what every subscription includes:"); 2 make
a claim and have none: "Our recommendation: the Stumptown Coffee Club" and "We recommend the Stumptown Coffee Club,
our own coffee subscription." Of the 170 sentences that make a claim, 168 have a source (98.8 %). Target 100 %: not
met.

Each sentence with the link to its source and the words quoted from it:
[`results/target-3-fixer-sentences.md`](results/target-3-fixer-sentences.md). The product's code checked each quote
against the page text when it wrote the text. We could not open the pages again from the test machine (its network
allows only the test server), so the links are there for anyone to check.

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
its record shows the step that finds them failed). It gave no reason. Its own record shows those runs used 181 to 214
seconds; the limit is 200. Source Hunter gave no reason for 0 drafts either.

## Target 5: stability

| Business | Runs with a check | Questions the same in every run | Different questions in all | Competitors in every run | Named, per run | Moves (points) |
| --- | --- | --- | --- | --- | --- | --- |
| ATX Family Dental | 1 | 15 of 15 | 15 | 8 (Austin Artistic Dental, Austin Cosmetic Dentistry, Austin Dental Spa, Blue Sky Family Dentistry, Craft of Dentistry, Family Dentistry on Manchaca, Forest Family Dentistry, The Cosmetic Dentists of) | 23.9 % | – (one run) |
| Counter Culture Coffee | 3 | 1 of 15 | 37 | 2 (Atlas Coffee Club, Trade Coffee) | 12.3 %, 16.4 %, 8.5 % | 7.9 |
| Onyx Coffee Lab | 2 | 1 of 15 | 29 | 5 (Atlas Coffee Club, Bean Box, Driftaway Coffee, Podium Coffee Club, Trade Coffee) | 49.3 %, 50.0 % | 0.7 |
| Service Plus Plumbing | 2 | 2 of 15 | 28 | 2 (Black Cat Plumbing, Cornel's Plumbing, Heating & Air Conditioning) | 37.3 %, 36.0 % | 1.3 |
| Stumptown Coffee Roasters | 3 | 0 of 15 | 43 | 2 (Atlas Coffee Club, Trade Coffee) | 43.1 %, 30.4 %, 39.2 % | 12.7 |

Each run asks the product to find questions from scratch, and it found different ones each time. The number then
moves with the questions. No pass mark in this round; the limit for round 12 is set from this and published here
before round 12.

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

- **15 runs, 15 new accounts,** three per business, started in three waves two minutes apart, 20:03 to 21:00 UTC.
- **Payment:** the payment page of the payment provider (test mode) could not load on the test machine: its network
  replaces the key the page uses. So the test card (4242, test mode) was saved to the new test customer through the
  provider's test API, and the $9 trial was bought with the product's own "saved card" button ("Your saved card will
  be charged $9 now …", Confirm). No real money moved.
- **The guide changed since the protocol was written** in one place: there is no "Meet your AI employee" screen any
  more; the guide is a chat, and the first check starts at "These are right" under the competitors. Target 6 is
  timed from that click.
- **Short names:** asked about "Stumptown" (3 runs, Yes) and "Onyx" (2 runs, Yes). Never asked about anything for
  Counter Culture Coffee, Service Plus Plumbing or ATX Family Dental.
- **Weekly e-mail (target 2):** "Run now" works only 24 hours after the first check, so the weekly checks are run on
  15 December 2026 (within the protocol's dates) and added here then. Until then, the weekly e-mail part of target 2
  is not done.
- **Approve (live test):** not done. See "Not reached".
- **Cost** is measured for AI Brand Track internally and is not published, by decision of its owner.

## Not reached

- Target 1 (counting), 3 (sources), 4 (delivery) and 6 (speed in every run) are not met; target 2 is not met either (8 partly true sentences).
- **The weekly e-mail** is not yet checked (see above).
- **Approve was not tested live.** The protocol says the recipient of one draft is changed to AI Brand Track's own
  test address before Approve is pressed. The product has no way to change a draft's recipient, and sending also
  requires an account that can receive replies and proof that the account owns the site (it does not own any of these
  sites). Doing it needs a small test-only change in the product. That waits for the owner's decision.
- **The quotes behind Fixer's sources** were checked by the product, not again by us (see target 3).
- **Not checked by anyone outside AI Brand Track** yet. The hand check is the first step.

## Files

| File | What |
| --- | --- |
| [`PROTOCOL.md`](PROTOCOL.md) | The test, written before the run |
| [`data/answers.jsonl`](data/answers.jsonl) | Every answer word for word: run, engine, how it was read (screen or API), question, time saved, the cited pages, and the product's reading |
| [`data/runs.json`](data/runs.json) | Every run: questions, competitors, times, the product's count, Fixer's texts with their sentence proofs, Source Hunter's pages and drafts. Test account names and addresses are replaced |
| [`facit.jsonl`](facit.jsonl), [`facit-instruction.md`](facit-instruction.md) | The reference reading and its instruction |
| [`hand-check.md`](hand-check.md) | 20 answers for the hand check |
| [`results/`](results/) | Per target: the numbers and every difference |
| [`scripts/`](scripts/) | The counting code: `npx tsx benchmark/round-11/scripts/engine-vs-product.ts`, `… pick-hand-check.ts`. No key needed |

## Who judged what

- Run, collection, counting: Claude Code (Claude Opus 5.5) for AI Brand Track.
- Reference reading (target 1): Claude Opus 5.5 in four separate sessions that did not see the product's readings.
- Sentence marks (target 2): Claude Opus 5.5 in a separate session, against the saved data.
- A separate reviewer session checked these results against the protocol before publishing.
- Hand check: the owner of AI Brand Track, next.

Claude also wrote much of the product. That is why every answer is published, and anyone can count them again.
