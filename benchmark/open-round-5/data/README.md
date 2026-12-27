# Open round 5: the published data

Built from what the product saved and showed during the round (26–27 December 2026), by allow-list (only the fields
below are copied), then scrubbed with `../scripts/scrub.py` (protocol section 5). Times are UTC as the product or the
test's driver saved them, **before** the next clock move (section 3: the staging tool moves every saved time back 7
days at each move, so later reads of the product show moved times). Answers are word for word.

| File | What |
| --- | --- |
| `answers.jsonl` | Day 1: every answer of each first check, from snapshot C (the last read before week 2's clock move). One line per question and AI: `id`, `run`, `check`, `business`, `site`, `engine`, `question`, `readFrom` (`api` or `screen`), `savedAt`, `usable`, `productNamed` (the product's yes/no), `text`, `sources`. A cell with no answer has `usable: false` and `notCountedBecause` ("Google showed no AI Overview" or "the read failed"). |
| `weekly-answers.jsonl` | Week 2 and week 3, the same shape, each as saved at the end of its week (week 2 read before week 3's move, week 3 at the end of the round). |
| `second-asks.jsonl` | The weekly checks' second asks (the product asks a question again to confirm a change): `productNamedFirstAsk`, `productNamedSecondAsk`, `text`, `sources`. Not in the product's "X of Y". |
| `runs.json` | Per run: the onboarding (clicks and times, `checkStartedAt` = the click on "These are right" under the competitors, `firstResultShownAt`, `firstResultShown`), the short-name question and answer, the market, the name the product saved (`brandNameUsed`) and what it counts with (`brandCountedWith`, `aliasesCountedWith`), questions, competitors, the day-1 count (`productNamed` of `productAnswers`), the cells not counted, Fixer's day-1 run (texts with sources, sentence checks and quotes, reasons for no text, read outcomes, call counts), Source Hunter's day-1 hunt (pages, drafts, listing sites, why pages got no e-mail in `leftOut`, read outcomes; `cost` keeps only the count of calls and page reads), Tracy's questions that were skipped, the day-1 markers, Tracy's view and her two chip replies after day 1 (with the Source Hunter list and Fixer page as shown), and the day-1 e-mail (file, arrival time, subject). |
| `weekly.json` | Per run and week: the clock move, when "Check now" was pressed, its answer as saved (`runResponse`, with `briefingSent`; `testCallCut` when the call's answer was cut off), the minute-by-minute reads, the run log (the cost-stop amounts removed), the weekly check (counts, `lateReads`, `totals`, questions and whether they are the day-1 questions), the second asks without their text, Fixer's runs saved in that week, Source Hunter, what was missing after 30 minutes, Tracy's view and chip replies, and the weekly e-mail. |
| `snapshots.json` | Per run: snapshots A, B and C of the first check (section 3, step 6), each with its time, counts, `lateReads` state, the short-name state at that time, and every answer's id, engine, question, saved time and the product's yes/no, **no answer text**; `sameAnswersAndCounts` says whether A, B and C are the same; `weekEnd` gives each weekly check's counts and `lateReads` at the end of its week. |
| `product-reading.jsonl` | Per counted answer: `id`, `run`, `week`, `engine`, `question`, `productNamed`, `citedPages`, without the answer text (the saved-data marker's material, section 6). |

The e-mails as they arrived are in `../results/emails-as-arrived/` (scrubbed exports and `emails.json` with arrival
time, subject and the extracted text).
