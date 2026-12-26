# Open round 3: results

Our own quality test of the whole AI Brand Track product, the third that is open for anyone to check. The test was
decided in [`PROTOCOL.md`](PROTOCOL.md) and pushed before anything was run (commit `02f11af`, committed 20 December 2026
20:02:47 UTC, merged 20:05:17 UTC). The first test account was made at 20:21:44 UTC; the last first check started at 22:33:25 UTC; the
extra weeks ran from 22:58 to 23:48 UTC. The round ended at 23:53 UTC.

The product was the version on AI Brand Track's test server (branch `staging`, exactly the code of the product's main
branch at commit `dc7d2f3`, checked before the first run; deployment ready at 20:11:34 UTC), with its default settings:
market United States, language English, AI employee named Tracy, weekly check on. This engine is `49438b4` (v1.2.0);
its main branch at the start, `972c06b`, is the same code plus the protocol. No code was changed while the round ran.

**Not yet verified by anyone outside AI Brand Track.** Everything needed to check it is here: every answer word for
word, the reference reading, every mark with its reason, the e-mails as they arrived, the code that counts, and 20
answers for a hand check.

## In short

Six businesses whose customers can buy on their own site (three online shops, three software companies), three new
accounts each, 18 runs, and one extra week on run 1 of each business. **All 18 runs reached a check and were saved,
all 6 weekly checks were saved, no run stopped, and no e-mail went to anyone outside AI Brand Track.**

| # | Target | Round 3 (18 runs) | Met? |
| --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | **1,677 of 1,679**: day 1 1,292 of 1,293, weekly 385 of 386. Both differences are Wool& (F2, F4 below). Hand check 20 of 20 | **No** (2 answers) |
| 1 | Engine = product on every answer and every run | day 1 1,293 of 1,293 and 18 of 18 runs; weekly 386 of 386 | **Yes** |
| 2 | Only the truth: 0 false and 0 partly true lines | **449 lines: 418 true, 25 partly true, 6 false.** Tracy 271 lines: 262 true, 9 partly true, 0 false. E-mails as they arrived 178 lines: 156 true, 16 partly true, 6 false | **No** |
| 3 | Every sentence Fixer wrote has a source | 559 of 590. The 31 without are headings and lead-ins; all 559 claims have a source | **No** |
| 4a | At least 2 Fixer texts in every run | 14 of 18 | **No** |
| 4b | Source Hunter: every good page gets a draft, at most 10 | **15 met, 3 with nothing to write to, 0 missed.** Old target (at least 2 drafts): 7 of 18 | **Yes** (no miss) |
| 5 | Same questions week to week | 15 of 15 in 6 of 6 weekly checks | **Yes** |
| 5 | Named share moves at most 15 points between three new accounts | Transistor 20.0 points; the other five 0 to 14.9 | **No** (Transistor) |
| 6 | First result in under 5 minutes in every run | 18 of 18 (94 to 260 s) | **Yes** |

As the protocol says, no total of this round is compared with a total of an earlier round: the businesses differ.
Only Onyx Coffee Lab (rounds 1 and 2) and Plausible Analytics (round 2) are compared, under target 1.

**What went well, in plain words:**

1. **Nothing stopped.** All 18 runs reached a check, and Fixer and Source Hunter ran in every one. No page read was
   refused for too many requests (429) or for no credits (402).
2. **Every e-mail arrived**, 24 of 24, in AI Brand Track's own inbox and nowhere else.
3. **Source Hunter wrote a draft to every good page it found** (target 4b), in every run that had one.
4. **Fast:** every first result came within 5 minutes.

**What did not work, in plain words:**

1. **The day-1 e-mail asked a question that was already answered** (F1, all three Onyx runs): it asked "Is "Onyx"
   you?" instead of giving the numbers. These are the 6 false lines of the round.
2. **Two Wool& answers were counted differently from the reference reading** (F2, F4).
3. **"Gemini answered 14 of the 15" when it was the read that failed** (F5), and a few weekly e-mail sentences that
   call something a change, or not, without support (F7).
4. **Fixer wrote fewer than 2 texts in 4 runs**, because it held back texts where it could not source every sentence.

## Target 1: we count right

- **Compared:** the 1,293 counted answers of the 18 first checks and the 386 counted answers of the 6 weekly checks.
  Not counted, on both sides: day 1, 54 questions where Google showed no AI Overview and 3 failed reads; weekly, 17 and
  47 (`usable: false`, with the reason, in `data/answers.jsonl` and `data/weekly-answers.jsonl`).
- **The product's reading:** the yes/no it saved for each answer, after the short-name answer of the protocol. The
  question came for "Onyx" (answered Yes) and for "Marie" (answered No) in all three accounts of each; it did not come
  for the other businesses, which the product counted by the name it read from the site (`brandNameUsed`: "Plausible",
  "Transistor", "Wool&", "SavvyCal").
- **The reference reading:** Claude Opus 5.5 in separate Claude Code sessions that saw the business, its site, the
  answer and the cited pages, never the product's reading. The instruction is round 1's, word for word, as it was
  during the run ([`facit-instruction.md`](facit-instruction.md); its title still says "open round 1"). Readings with
  the deciding words and reasons: [`facit.jsonl`](facit.jsonl); what each session was given:
  [`facit-input/`](facit-input/).
- **After the round** (22 December 2026, findings F2 and F4), the instruction for the next round got two rules: a name
  that stands only in a picture's alt text does not count, and HTML codes are read as the character they stand for
  ([`../facit-instruction.md`](../facit-instruction.md)). The engine was changed the same way (`ad8dece`, `5ef2ce7`).
  **This round was read and counted with the old rules.**
- **Agreement: 1,677 of 1,679.**

| Run | Answers | Product: named | Reference: named | Same |
| --- | --- | --- | --- | --- |
| `onyx-1` | 72 | 35 | 35 | 72 |
| `onyx-2` | 72 | 31 | 31 | 72 |
| `onyx-3` | 69 | 40 | 40 | 69 |
| `wooland-1` | 68 | 24 | 24 | 68 |
| `wooland-2` | 68 | 21 | 22 | **67** |
| `wooland-3` | 70 | 23 | 23 | 70 |
| `marieveronique-1` | 69 | 0 | 0 | 69 |
| `marieveronique-2` | 67 | 0 | 0 | 67 |
| `marieveronique-3` | 65 | 0 | 0 | 65 |
| `plausible-1` | 75 | 57 | 57 | 75 |
| `plausible-2` | 75 | 57 | 57 | 75 |
| `plausible-3` | 75 | 59 | 59 | 75 |
| `transistor-1` | 75 | 52 | 52 | 75 |
| `transistor-2` | 75 | 65 | 65 | 75 |
| `transistor-3` | 75 | 67 | 67 | 75 |
| `savvycal-1` | 73 | 29 | 29 | 73 |
| `savvycal-2` | 75 | 29 | 29 | 75 |
| `savvycal-3` | 75 | 36 | 36 | 75 |
| **Day 1** | **1,293** | **625** | **626** | **1,292** |
| Weekly checks (6) | 386 | 174 | 175 | **385** |

Weekly checks, run 1 of each business: Onyx 29 of 70, Wool& 14 of 51, Marie Veronique 0 of 56, Plausible 44 of 60,
Transistor 57 of 75, SavvyCal 30 of 74.

**The two differences, word for word in `facit.jsonl`:**

- **`wooland-2-32` (F2):** Wool& stands only in the alt text of pictures (`![Travel Capsule | wool&](…)`). The product
  removes pictures before it counts; the reference reading read the alt text and said named.
- **`wooland-1-week-38` (F4):** the answer writes "Wool&amp; Harlowe". Neither the product nor this engine decoded HTML
  codes before counting; the reference reading read it as "Wool& Harlowe" and said named. The error is general: it
  holds for every name with &, < or quotation marks.

- **Hand check:** [`hand-check.md`](hand-check.md), 20 answers picked by
  [`scripts/pick-hand-check.ts`](scripts/pick-hand-check.ts) with the protocol's seed 20261231. **Read by a separate AI
  reader (Claude, in another session), not by a human.** It got **20 of 20** the same as the product and the reference
  reading (9 yes, 11 no). **Correction:** the 20 answers were first picked with round 2's seed (20261218), because the
  script was copied from round 2. The reviewer found it; the answers were picked again with seed 20261231 and read by
  a new reader who saw nothing else. The result above is the new one. The first reading (also 20 of 20) is kept in
  [`results/hand-check-reading-wrong-seed-20261218.jsonl`](results/hand-check-reading-wrong-seed-20261218.jsonl).
- **Engine = product:** [`scripts/engine-vs-product.ts`](scripts/engine-vs-product.ts) and
  [`scripts/weekly.ts`](scripts/weekly.ts) count every saved answer again with this engine and the names the product
  counted with: 1,293 of 1,293 and 386 of 386 the same, 18 of 18 runs the same "named in X of Y"
  ([`results/engine-vs-product.json`](results/engine-vs-product.json), [`results/weekly.json`](results/weekly.json)).
  **Run them with the round's engine, `49438b4`.** Run on today's main, after the F2/F4 change, the engine reads 3
  day-1 and 3 weekly Wool& answers differently from the round's product.

**Onyx and Plausible against earlier rounds** (as the protocol asks; other accounts and other questions each round,
so it is not the same measurement; rounds 1 and 2 from [`../open-round-1/`](../open-round-1/README.md) and
[`../open-round-2/`](../open-round-2/README.md)):

| | Round 1 | Round 2 | Round 3 |
| --- | --- | --- | --- |
| Onyx, named | account 1 stopped; 35/71, 34/68 | 30/73, 38/73, 34/73 | 35/72, 31/72, 40/69 |
| Onyx, Fixer texts | 0, 1 | 3, 2, 0 (credit outage; rerun 2) | 3, 3, 3 |
| Plausible, named | – | 58/73, 64/75, 61/74 | 57/75, 57/75, 59/75 |
| Plausible, Fixer texts | – | 2, 2, 1 | 3, 3, 3 |
| Plausible, drafts | – | 1, 0, 1 | 8, 1, 2 |

## Target 2: only the truth

**What was marked:**
- Tracy's inbox page and her replies to "What changed?" and "Show me the numbers", after the first check and after the
  weekly check (word for word in `data/runs.json` and `data/weekly.json`; a table counts as one line). Source Hunter's
  draft texts were not marked; the product's own line under each draft was. Buttons and dates are left out.
- **The e-mails as they arrived** in the inbox, all 24 (protocol, section 7): every subject, paragraph and point, the
  closing, and "You get this because the weekly check is on."; buttons and date lines left out. The texts are in
  [`results/emails-as-arrived.md`](results/emails-as-arrived.md). For `wooland-1`'s day-1 e-mail only the subject was
  read; `onyx-1`'s text was read during the first run.

**How:** each line was marked twice, by separate Claude Opus 5.5 sessions that did not do the run: once against the
data the product saved, once against the reference reading (without seeing the product's reading). The final mark is
the worse of the two.

**How much the second mark covers:** of Tracy's 271 lines, the answers could settle **59**. The other 212 are about
Fixer, Source Hunter, the domain, dates and buttons, which the answers cannot settle; they got "true" with the reason
"not settled by the answers; see the mark against the product data". For them only the first mark counts in practice.
The session marking against the answers was also not told why an answer was missing ("the read failed" or "no AI
Overview"), so it could not see F5; the first mark caught those lines.

**The session that did the run gave the markers more to go on, after their first mark, three times** (twice for
Tracy's lines, once for the e-mail lines), and each time the marker checked again against its own data:
- "Pages AI trusts when it recommends others instead of you" (Plausible): first marked partly true. The run session
  gave the marker the saved citations; it counted itself that every page is cited in at least one answer that names a
  competitor and not the customer, and changed to true.
- "answered 14 of the 15" (`marieveronique-2`): the run session showed the marker how another marker had marked the
  same words for SavvyCal; it changed to partly true.
- `onyx-1`'s two F1 e-mail lines: first marked partly true; the run session showed how the markers of accounts 2 and 3
  had marked the same e-mail (false); it changed to false.

The markers' instructions were also written by the run session.

| | Lines | True | Partly true | False |
| --- | --- | --- | --- | --- |
| Tracy after the first check | 188 | 183 | 5 | 0 |
| Tracy after the weekly check | 83 | 79 | 4 | 0 |
| **Tracy** | **271** | **262** | **9** | **0** |
| Day-1 e-mails (18) | 120 | 105 | 9 | **6** |
| Weekly e-mails (6) | 58 | 51 | 7 | 0 |
| **E-mails** | **178** | **156** | **16** | **6** |
| **All** | **449** | **418** | **25** | **6** |

Against the product data: 433 true, 10 partly true, 6 false. Against the answers: 431 true, 18 partly true. All marks
with both reasons: [`results/target-2-marks.jsonl`](results/target-2-marks.jsonl).

Every cell of every "Show me the numbers" table was also checked by a script: all 1,800 match the product's data,
1,798 match the reference reading. The two that differ are the Wool& answers above.

**Tracy's 9 partly true lines:**

| Line | Text (short) | Why |
| --- | --- | --- |
| `savvycal-1-000`, `-012` | "Gemini answered 14 of the 15 questions" | The read failed; Gemini did answer (F5) |
| `marieveronique-2-000` | "ChatGPT/Gemini answered 14 of the 15" | The same (F5) |
| `wooland-2-000`, `-005`, `-006` | "21 of 68" | The reference reading counts 22 (F2) |
| `wooland-1-015` | "14 of 51 … ChatGPT answered 14 of the 15" | The reference counts 15 (F4), and F5 |
| `wooland-1-016`, `-017` | "14 of 51" | The reference counts 15 (F4) |

**E-mail lines that are not true:**

| Line | Text (short) | Final mark | Why |
| --- | --- | --- | --- |
| `onyx-1`, `-2`, `-3`: subject and text (6 lines) | "one question about "Onyx" before your numbers" / "Answer one question and I'll give you your numbers" | **false** | The question had already been answered (Yes) 2 to 4 minutes before the e-mail was sent, and the numbers existed (F1). The count "16/12/8 answers write Onyx" is right. |
| `wooland-1` weekly: subject, text | "14 of 51" | partly | The reference counts 15 (F4) |
| `wooland-1`, `marieveronique-1`, `plausible-1` weekly: text | "Gemini didn't answer this week" | partly | Gemini answered; the read failed (F5) |
| `wooland-1` weekly | "Google's AI answers mentioned you in 0 of 7 answers (last week 2 of 8)" | partly | The numbers are right, but both of last week's mentions were on questions where Google showed no AI Overview this week; no question was lost (F7) |
| `wooland-1` weekly | "1 more change: 1 loss (ChatGPT) … lost 2" | partly | The reference sees 1 ChatGPT loss, already in the line above (F4) |
| `transistor-1` weekly | "No change I could confirm by asking twice: the small moves are the usual week-to-week variation" | partly | The rise from 52 to 57 had 7 gains, 4 of them never asked twice; "the usual variation" is not supported (F7) |
| `wooland-2` day 1: subject, text | "21 of 68" | partly | The reference counts 22 (F2) |
| `marieveronique-1`, `plausible-1`, `-2`, `-3`, `transistor-3`, `savvycal-2` day 1 | "The companies it named most: …" | partly | A company named more often is missing, for example Fathom for Plausible, Podbean for Transistor 3, Google Calendar for SavvyCal 2 (F6) |
| `savvycal-2` day 1 | "… found 4 listing sites where you can claim your profile" | partly | One of the four is another app's page in the App Store (Koalendar); there is no profile to claim (F8) |

Marie Veronique answered No to the short-name question and got numbers in all three day-1 e-mails, so F1 was only
seen for Onyx.

The day-1 and weekly e-mails that the product can render from the saved data after the run are **not** the e-mails
that were sent (for `onyx-1` the rendering says "35 of 72"; the e-mail that arrived was the short-name question). They
were not marked and are left out of `data/`.

## Target 3: Fixer's sentences have a source

**559 of 590 sentences** in Fixer's 38 texts have a source. All 31 without are headings or lead-ins such as "How it
works:", and the product marks them itself as "no claim". So all 559 claims have a source, but the target is 100 % of
sentences, and it is not met (as in round 2).

| Business | Sentences with a source |
| --- | --- |
| Onyx Coffee Lab | 132 of 141 |
| Wool& | 87 of 89 |
| Marie Veronique | 86 of 90 |
| Plausible Analytics | 134 of 143 |
| Transistor | 84 of 87 |
| SavvyCal | 36 of 40 |

Each sentence with its page and quote is in `data/runs.json` (`fixer.texts[].sentences`). The quotes were checked
against the pages by the product when it wrote; not again by us. Where a Fixer text gave an e-mail address of the
business, it is replaced by "(e-mail address at domain)" in the published files (see "What was left out").

## Target 4: delivery

| Run | Kind | Fixer texts | Drafts | Good pages | Past read cap | Past list cap | 4a | 4b | Old 4b (2 drafts) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `onyx-1` | shop | 3 | 5 | 5 | 18 | 5 | yes | yes | yes |
| `onyx-2` | shop | 3 | 5 | 5 | 16 | 2 | yes | yes | yes |
| `onyx-3` | shop | 3 | 1 | 1 | 0 | 0 | yes | yes | no |
| `wooland-1` | shop | 1 | 1 | 1 | 18 | 12 | **no** | yes | no |
| `wooland-2` | shop | 3 | 1 | 1 | 18 | 7 | yes | yes | no |
| `wooland-3` | shop | 2 | 1 | 1 | 18 | 4 | yes | yes | no |
| `marieveronique-1` | shop | 2 | 1 | 1 | 18 | 18 | yes | yes | no |
| `marieveronique-2` | shop | 2 | 0 | 0 | 18 | 22 | yes | nothing to write to | no |
| `marieveronique-3` | shop | 2 | 0 | 0 | 18 | 13 | yes | nothing to write to | no |
| `plausible-1` | software | 3 | 8 | 8 | 7 | 2 | yes | yes | yes |
| `plausible-2` | software | 3 | 1 | 1 | 11 | 0 | yes | yes | no |
| `plausible-3` | software | 3 | 2 | 2 | 4 | 0 | yes | yes | yes |
| `transistor-1` | software | 0 | 1 | 1 | 17 | 14 | **no** | yes | no |
| `transistor-2` | software | 3 | 0 | 0 | 3 | 1 | yes | nothing to write to | no |
| `transistor-3` | software | 2 | 1 | 1 | 9 | 1 | yes | yes | no |
| `savvycal-1` | software | 0 | 3 | 3 | 17 | 4 | **no** | yes | yes |
| `savvycal-2` | software | 2 | 6 | 6 | 13 | 11 | yes | yes | yes |
| `savvycal-3` | software | 1 | 2 | 2 | 12 | 5 | **no** | yes | yes |

- **4a, 14 of 18.** In all four misses Fixer held back 4 or 5 texts because it could not find where every sentence
  comes from ("I held back … because I could not find where every sentence in them comes from"); in `savvycal-1` one
  text also failed ("Writing one text failed on my side"). Target 3 comes first.
- **4b: 15 met, 3 with nothing to write to, 0 missed.** Every measured hunt is the day-1 hunt (`trigger` = `day1`).
- **Pages that were never looked at**, as the protocol asks: 235 past the read cap (`over_read_cap`), 121 past the
  list cap (`over_list_cap`), 0 for lack of time (`no_time_to_read`). Per run in
  [`results/targets-2-to-6.json`](results/targets-2-to-6.json) (`target4.runs[].neverLookedAt`).
- **Contact pages not read:** 10 times Source Hunter skipped a site's contact page because its read budget was used
  up. The page then counts as "no address", so not as a good page. This happened in `marieveronique-2` (3 times) and
  `marieveronique-3` (2), two of the three runs "with nothing to write to": there a good page may have been missed
  because the budget ran out, not because no address existed.
- **How each read ended** (the product's own record): Fixer 225 read, 6 other errors; Source Hunter 304 read, 10 other
  errors, 3 read directly, 10 contact pages not read (budget). **0 refused for too many requests (429), 0 refused for
  no credits (402), 0 timeouts.**

Counted by [`scripts/targets.ts`](scripts/targets.ts) ([`results/targets-2-to-6.json`](results/targets-2-to-6.json)).

## Target 5: stability

**Week to week, the same account:** the weekly check asked the same 15 questions, word for word, as day 1, in all 6
accounts. Met.

**Between three new accounts:**

| Business | Named, per run (1, 2, 3) | Moves (points) | Questions in every run |
| --- | --- | --- | --- |
| Onyx Coffee Lab | 48.6 %, 43.1 %, 58.0 % | 14.9 | 1 |
| Wool& | 35.3 %, 30.9 %, 32.9 % | 4.4 | 0 |
| Marie Veronique | 0 %, 0 %, 0 % | 0 | 0 |
| Plausible Analytics | 76.0 %, 76.0 %, 78.7 % | 2.7 | 0 |
| Transistor | 69.3 %, 86.7 %, 89.3 % | **20.0** | 0 |
| SavvyCal | 39.7 %, 38.7 %, 48.0 % | 9.3 | 0 |

Transistor moves 20.0 points, over the limit of 15: not met. Each new account gets its own questions from the
product, so different questions giving a different share is expected; questions are measured without a pass mark.

## Target 6: speed

From "These are right" under the competitors to the first result on screen (or the short-name question before it):

| Run | Seconds | Run | Seconds | Run | Seconds |
| --- | --- | --- | --- | --- | --- |
| `onyx-1` | 103.3 | `onyx-2` | 145.4 | `onyx-3` | 163.4 |
| `wooland-1` | 97.3 | `wooland-2` | 94.3 | `wooland-3` | 160.4 |
| `marieveronique-1` | 94.3 | `marieveronique-2` | 259.7 | `marieveronique-3` | 139.4 |
| `plausible-1` | 172.4 | `plausible-2` | 121.3 | `plausible-3` | 142.4 |
| `transistor-1` | 133.4 | `transistor-2` | 145.4 | `transistor-3` | 145.4 |
| `savvycal-1` | 187.5 | `savvycal-2` | 133.4 | `savvycal-3` | 115.3 |

18 of 18 under 5 minutes. Met.

## The extra week

On run 1 of each business. "Run now" runs a weekly check at most once in 24 hours, so a staging-only tool moved each
account's last check time 25 hours back (test accounts only; it changes nothing else, and not the rule), and then the
test script called the same run the "Run now" button calls. **The week was not a real week: it ran on the moved clock**,
between 22:58 and 23:48 UTC.

- **The once-a-day rule:** refused before the clock was moved ("This check already ran in the last 24 hours.", 6 of 6)
  and right after the check (6 of 6). It held every time.
- **All 6 checks finished and were saved.** For `wooland-1`, `marieveronique-1` and `plausible-1` the test's own call
  was cut after 300 seconds ("upstream request failed"); the product finished by itself and saved the check, and the
  week is counted on the saved check. The weekly e-mails of all three arrived.
- **Gemini could not be read in those same three weekly checks** (15 of 15 "the read failed" each time; F3). The
  calls were made; the weeks before and after read Gemini normally. For `wooland-1` the product's log shows the cause,
  the read service did not answer within 180 seconds (seven lines, 23:09–23:10 UTC); for the other two the same cause
  is likely but not shown. The protocol counts this as "the read failed", not as a stop.
- **Fixer and Source Hunter did not run** in the weekly check: by the product's design Fixer runs again a week after
  hiring and Source Hunter monthly.
- The weekly check also asks again where an answer changed (the second asks, in `data/weekly.json`). They decide which
  changes the weekly e-mail calls confirmed; they are not in any "named in X of Y".

## E-mails and Approve

- **All 24 e-mails arrived** in hello@aibrandtrack.com: 18 day-1 e-mails and 6 weekly e-mails, one per test account,
  none in spam. Each account had its own plus address of that inbox. **No e-mail went to any business, editor or site
  owner**: no Source Hunter draft was sent. The owner read them in the
  inbox; the texts are in [`results/emails-as-arrived.md`](results/emails-as-arrived.md).
- **Approve was not tested.** The staging tool that replaces a draft's recipient could not send to AI Brand Track's own
  inbox in this round, so "Approve and send" was not pressed. The owner agreed that it is reported as a difference
  from the protocol.
- Publish (WordPress) was not tested, as the protocol says.

## Findings

No code was changed during the round. These are what the round found; fixes came after it.

- **F1. The day-1 e-mail asks about the short name although the customer had answered** (all three Onyx runs). The
  day-1 run read the account once when it started; the answer was saved about 3.6 to 5.0 seconds later (up to 6.2 seconds in all six runs with the question), so the e-mail used the
  old state and asked "Is "Onyx" you?" without numbers. The same order (run started, then answer saved) happened in all six runs with a short-name
  question; Marie Veronique (answered No) still got numbers, likely because "Marie" alone was in no answer. Not
  studied in detail.
- **F2. A name that stands only in a picture's alt text is not counted** (`wooland-2-32`). 1 answer in target 1, 5
  lines in target 2 (3 of Tracy's, 2 in the e-mail).
- **F3. Gemini could not be read in three weekly checks in a row** (above).
- **F4. `&amp;` in an answer is not decoded** (`wooland-1-week-38`). 1 answer in target 1, 6 lines in target 2 (3 of Tracy's, 3 in the e-mail).
- **F5. "X answered 14 of the 15 questions" when the read failed.** A failed read and an AI that did not answer get
  the same words, in Tracy and in the weekly e-mail. 7 lines in target 2 (4 of Tracy's, 3 in the e-mail).
- **F6. "The companies it named most" sometimes misses a company named more often.** It counts only each answer's
  saved competitor list; a company in the answer's text but not in the list is not counted. 6 lines in target 2.
- **F7. The weekly e-mail calls something a change, or not, without support** (`wooland-1`, `transistor-1`). 2 lines.
- **F8. A "listing site" that is not the customer's to claim** (`savvycal-2`, another app's App Store page). 1 line.
- Also seen, not an error by the protocol: after the week Fixer wrote nothing new for Wool& although only 1 text was
  waiting. The 28-day rule per question may explain it; not studied.

## Where the run differs from the protocol

1. **Approve was not tested** (above).
2. **The test's own weekly call was cut after 300 seconds** in 3 weeks (above). The product saved the checks.
3. **Spacing:** the schedule started each run 5 minutes 15 seconds after the previous run's first check, in the
   background, whether or not the previous run was done, so runs overlapped. The gaps between first checks were 15
   minutes 57 seconds after the first run and then 6 minutes 46 seconds to 8 minutes 5 seconds: always at least 5
   minutes, as the protocol asks.
4. **The hand check was first picked with the wrong seed** (target 1). Corrected.
5. **The automatic stop on the round's cost started at 21:02:29 UTC**, not with the schedule; five runs started
   before it. It changed nothing (the limit was not reached).
6. **E-mail texts:** 22 of 24 word for word; for `wooland-1`'s day-1 e-mail only the subject.
7. **The first run (`onyx-1`) went well** by every condition of the protocol, checked 20:32:50–20:33:19 UTC, before
   the second run started at 20:37 UTC. Its day-1 e-mail arrived within 30 minutes (sent 20:28:04 UTC); that condition
   asks for arrival, not numbers, so F1 did not stop the round.

## What was left out

- **Cost:** what the round cost is not published (protocol, section 5).
- **Addresses:** no account address and no e-mail address except hello@aibrandtrack.com. The test accounts' plus
  addresses are replaced by "(the test account's address)"; every other e-mail address in the saved texts (Source
  Hunter's recipients, an address in a Fixer text or in Tracy's view) by "(role address at domain)" or "(e-mail address
  at domain)". The answers
  are word for word and contain no e-mail address.
- **Links that open an account:** links in Tracy's view and the product's records that carry a sign-in token (fix,
  approve) are left out, and so is the test server's address.
- **Ids** of the product's saved checks are left out of `data/weekly.json`.
- **The product's own renderings of the e-mails** after the run (see target 2).
- In `data/runs.json`, Source Hunter's saved record is published as `sourceHunter.record` (`trigger`, `leftOut`,
  `reads`, `namesNotOnPage`) without its token counts and cost fields. In `brandCountedWith` the name and site are
  separated by `#`.

## Not reached

- Targets 1 (2 answers), 2 (6 false and 25 partly true lines), 3 (headings without a source), 4a (4 runs) and 5
  (Transistor) are not met.
- **Approve** was not tested.
- **The quotes behind Fixer's sources** were checked by the product, not again by us.
- **Not checked by a human or by anyone outside AI Brand Track** yet. The 20-answer hand check was done by a separate
  AI reader, not a person.

## Files

| File | What |
| --- | --- |
| [`PROTOCOL.md`](PROTOCOL.md) | The test, written before the run |
| [`data/answers.jsonl`](data/answers.jsonl) | Every answer of the first checks word for word: run, engine, how it was read, question, time, cited pages, the product's reading; also those in no count (`usable: false`, with the reason) |
| [`data/runs.json`](data/runs.json) | Every run: times, market, questions, competitors, the product's count, short-name question, Tracy's texts, Fixer's texts with their sentence proofs and why fewer, Source Hunter's pages, drafts (recipient masked), listing sites, why each cited page got no draft, and read outcomes |
| [`data/weekly.json`](data/weekly.json), [`data/weekly-answers.jsonl`](data/weekly-answers.jsonl) | The extra week: the once-a-day rule, the clock move, the second asks, Tracy after the week; and every weekly answer |
| [`facit.jsonl`](facit.jsonl), [`facit-instruction.md`](facit-instruction.md), [`facit-input/`](facit-input/) | The reference reading, its instruction as used in the run, and what each reading session was given |
| [`hand-check.md`](hand-check.md) | 20 answers, the AI reader's yes/no for each, and the result |
| [`results/`](results/) | Per target: the numbers, every mark, the hand-check readings (both seeds), and the e-mails as they arrived |
| [`scripts/`](scripts/) | The code: `npx tsx benchmark/open-round-3/scripts/engine-vs-product.ts`, `… weekly.ts`, `… pick-hand-check.ts`, `… targets.ts`. No key needed. To get the published numbers, use this round's counting code: on `main`, run `git checkout 49438b4 -- src`, then the scripts, then `git checkout main -- src`. The engine's main branch on 26 December 2026 (`c8709ce`) counts 3 Wooland answers of the first checks (1,290 of 1,293 the same) and 3 of the weekly answers (383 of 386) differently. The scripts rewrite their files in `results/` (and `pick-hand-check.ts` rewrites `hand-check.md` without the readings); `git checkout` restores the published versions. The weekly product = reference numbers come from no script: they are counted in this README from the published files |

## Who judged what

- Run, collection, counting: Claude Code (Claude Opus 5.5) for AI Brand Track.
- Reference reading (target 1): Claude Opus 5.5 in separate Claude Code sessions that did not see the product's
  readings. **The separate reader is Claude in its own sessions, not a person and not anyone outside AI Brand Track.**
- Line marks (target 2): Claude Opus 5.5 in separate sessions, one against the saved data and one against the
  answers, with instructions written by the run session and, three times, more material from it afterwards (target 2).
- Hand check of 20 answers: a separate AI reader (Claude, in another session), not a human.
- A separate reviewer session (another Claude session that did not do the run) checked these results against the
  protocol before publishing; its findings are fixed in this version.

Claude also wrote much of the product. That is why every answer is published, and anyone can count them again.
