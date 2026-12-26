# Open round 2: results

Our own quality test of the whole AI Brand Track product, the second that is open for anyone to check. The test was
decided in [`PROTOCOL.md`](PROTOCOL.md) and pushed before anything was run (commit `6b7a2bd`, 18 December 2026
11:28:53 UTC). The first test account was made at 11:30:44 UTC; the last first check started at 15:13:15 UTC; the
simulated week ran from 15:18 to 15:46 UTC.

The product was the version on AI Brand Track's test server (branch `staging`, the same code as production at commit
`83f3aea`), with its default settings: market United States, language English, AI employee named Tracy, weekly check
on. This engine is `a2d23d0` (v1.1.0).

**Not yet verified by anyone outside AI Brand Track.** Everything needed to check it is here: every answer word for
word, the reference reading, every mark with its reason, the code that counts, and 20 answers for a hand check.

## In short

Round 1 is in [`../open-round-1/`](../open-round-1/README.md). As the protocol says, the comparison with round 1 uses
the **five businesses of round 1 and their 15 planned runs**. Two other sets are given on their own: the 4 runs that
were run again after the credit outage (see below), and the **sixth business, Plausible Analytics** (a small
English-language software company; it is not a customer of AI Brand Track).

| # | Target | Round 2: the 15 planned runs | Met? | Round 1: 15 runs |
| --- | --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | **866 of 866** (12 runs with a check); weekly 360 of 360 | **Yes** | 721 of 792 (91.0 %), no |
| 1 | Engine = product on every answer and every run | 866 of 866, 12 of 12 runs; weekly 360 of 360 | **Yes** | 792 of 792, 11 of 11, yes |
| 2 | Only the truth: 0 false and 0 partly true lines | Tracy after the first check: 101 lines, 98 true, **2 partly true, 1 false**. Weekly e-mails: 20 lines, 16 true, **4 partly true** | **No** | Tracy: 84 lines, 62 true, 10 partly true, 12 false. Weekly e-mails: 20 lines, 12 true, 8 partly true |
| 2 | New: day-1 e-mail, Tracy after the weekly check | Day-1 e-mail: 81 lines, 68 true, **13 partly true** (12 of them about e-mails the test accounts could not send). Tracy after the week: 50 lines, 50 true | **No** | not measured |
| 3 | Every sentence Fixer wrote has a source | 408 of 452 (90.3 %). The 44 without are headings, lead-ins and questions, some of which say something (target 3) | **No** | 168 of 191 (88.0 %) |
| 4a | At least 2 Fixer texts in every run | 10 of 15 | **No** | 4 of 15 |
| 4b | At least 2 Source Hunter drafts (local businesses: drafts or listing sites, new) | 11 of 15. Drafts alone: 8 of 15 | **No** | drafts alone: 2 of 15 |
| 4 | Both | 10 of 15. Drafts alone: 8 of 15 | **No** | 2 of 15 |
| 4 | New: how each page read ended | 0 refused for too many requests (429), 0 refused for no credits (402) in all 22 runs | measured | not measured |
| 5 | Same questions week to week | 15 of 15 in 5 of 5 weekly checks | **Yes** | – (no limit set) |
| 5 | Named share moves at most 15 points between three new accounts | at most 11.0 points (Onyx Coffee Lab); runs 3b used for the three run-3s that stopped | **Yes** | up to 12.6, no limit set |
| 6 | First result in under 5 minutes in every run | 12 of 12 runs that reached a check (82 to 248 s). 3 runs stopped when AI Brand Track's AI account ran out of credit | **No** (3 runs) | 11 of 11 reached; 4 of 15 never did |

**The other two sets:**

| Target | The 4 reruns (`counterculture-3b`, `serviceplus-3b`, `atx-3b`, `onyx-3b`) | Plausible Analytics (3 runs) |
| --- | --- | --- |
| 1 | 289 of 289 | 222 of 222; weekly 75 of 75 |
| 2 | Tracy 30 of 30 true; day-1 e-mail 28 lines, 24 true, 4 partly true (all about e-mails the test accounts could not send) | Tracy 21 lines, 18 true, 3 partly true; day-1 e-mail 22 lines, 19 true, 3 partly true; weekly e-mail 4 lines, 2 true, 2 partly true; Tracy after the week 8 lines, 7 true, 1 partly true |
| 3 | 128 of 142 | 72 of 81 |
| 4 | 4a 4 of 4; 4b 3 of 4; both 3 of 4 | 4a 2 of 3; 4b 0 of 3; both 0 of 3 |
| 5 | – | moves 5.9 points; weekly questions 15 of 15 |
| 6 | 4 of 4 | 3 of 3 |

All runs together (22): [`results/targets-2-to-6.json`](results/targets-2-to-6.json) (`byGroup` splits them as above).

**What went well, in plain words:**

1. **The count is right.** The product, the reference reading and this engine give the same yes/no on every one of
   the 1,812 answers, including Counter Culture Coffee, which round 1 missed (the product now asks about "Counter
   Culture" and counts it after the customer's Yes).
2. **No run stopped because a site could not be read** (4 of 15 in round 1). 3 runs stopped for another reason: AI
   Brand Track's AI account ran out of credit (below).
3. **Fixer and Source Hunter deliver more:** both targets met in 10 of 15 planned runs (2 of 15 in round 1). Fixer
   wrote 0 texts in 6 of 11 runs in round 1; here in 2 runs (`onyx-3`, in the credit outage, and `atx-2`).
4. **The weekly check asks the same questions**, and the once-a-day rule held in all 6 accounts. ChatGPT was read in
   every weekly check (it failed in all 5 in round 1).

**What did not work, in plain words:**

1. **AI Brand Track's own AI account ran out of credit during the round.** It is our operations failure, and a real
   customer would have hit it: 3 runs stopped before the check, and in one run Fixer and Source Hunter did nothing.
   The message the customer saw, "I couldn't get real search data", named the wrong cause (the search data vendor
   was working). See "The credit outage".
2. **Tracy sometimes leaves out that a step failed** ("Fixer found 6 questions it doesn't answer" when it then wrote 0
   texts; "Source Hunter looked and found no page" when it could not look at all).
3. **The weekly e-mail leaves out other confirmed changes** in 2 of 5 e-mails, and in Plausible's (round 1: 4 of 5
   partly true).
4. **The software company got too few e-mail drafts** (1, 0 and 1).

## The credit outage

What stopped, and when (UTC, 18 December 2026). When the credit ran out is not known exactly: the last run that worked
normally was `stumptown-3` (Fixer at 13:05), the first that failed `onyx-3` (13:11).

- **13:11:10:** `onyx-3`: the check itself was saved (34 of 73), but Fixer said "Writing 6 texts failed on my side."
  Source Hunter finished 0.6 seconds later with 0 pages read.
- **13:14:22, 13:24:22, 13:34:20:** `counterculture-3`, `serviceplus-3` and `atx-3` stopped in the guide, right after
  "That's right" on the brand name, at the step "Finding real searches", with: "I couldn't get real search data. I
  won't guess. Try again in a few minutes." No check started. Screenshots:
  [`results/screenshots/`](results/screenshots/).
- **13:38:03:** a separate diagnosis account got the same failure from the step that writes the questions (it uses
  the AI vendor's model). The search data vendor was working.
- **Cause:** AI Brand Track's account with its AI vendor (Anthropic) had no credit left: an operations failure of
  AI Brand Track, not of the vendor. The owner topped it up. At 14:40:41 one cheap call answered normally.
- **The stop message was wrong about the cause:** it says "real search data"; the search data vendor was working and
  the step that failed uses the AI model.
- **Reruns, ordered by the owner** (not in the protocol): `counterculture-3b` (started 14:40:54), `serviceplus-3b`,
  `atx-3b`, `onyx-3b`, each at least 5 minutes after the previous check started. `plausible-3`, planned after `atx-3`, was started last
  (15:11:53), after the reruns.
  `onyx-3` had reached a check, so it stays in target 1, 5 and 6; its rerun is reported next to it.

Earlier, at 12:50, `atx-2`'s Fixer said "Writing 2 texts failed on my side", and at 15:16 `plausible-3`'s "Writing
one text failed on my side". The product's record does not say why; they are counted as they are.

## Target 1: we count right

- **Compared:** the 1,377 answers of the 19 first checks, and the 435 answers of the 6 weekly checks. Failed reads
  (4) and questions where Google showed no AI Overview (44; weekly 15) are in no count, on both sides.
- **The product's reading:** the yes/no it saved for each answer, after the short-name answer of the protocol (Yes to
  "Stumptown", "Onyx" and "Counter Culture" in all their runs; nothing was asked for Service Plus Plumbing, ATX Family
  Dental or Plausible Analytics). For Plausible Analytics the product read the brand name from the site as
  "Plausible" (`brandNameUsed`), so "Plausible" counts without a short-name question.
- **The reference reading:** Claude Opus 5.5 in separate Claude Code sessions that saw the business, its site, the
  answer and the cited pages, never the product's reading. The instruction is round 1's, word for word
  ([`facit-instruction.md`](facit-instruction.md), its title still says "open round 1"). Readings with the deciding
  words and reasons: [`facit.jsonl`](facit.jsonl); what each session was given: [`facit-input/`](facit-input/).
- **Agreement: 1,812 of 1,812.**

| Run | Answers | Product: named | Reference: named | Same |
| --- | --- | --- | --- | --- |
| `stumptown-1` | 72 | 19 | 19 | 72 |
| `stumptown-2` | 72 | 25 | 25 | 72 |
| `stumptown-3` | 67 | 25 | 25 | 67 |
| `onyx-1` | 73 | 30 | 30 | 73 |
| `onyx-2` | 73 | 38 | 38 | 73 |
| `onyx-3` | 73 | 34 | 34 | 73 |
| `onyx-3b` (rerun) | 70 | 23 | 23 | 70 |
| `counterculture-1` | 72 | 30 | 30 | 72 |
| `counterculture-2` | 70 | 22 | 22 | 70 |
| `counterculture-3b` (rerun) | 71 | 24 | 24 | 71 |
| `serviceplus-1` | 74 | 23 | 23 | 74 |
| `serviceplus-2` | 75 | 27 | 27 | 75 |
| `serviceplus-3b` (rerun) | 74 | 26 | 26 | 74 |
| `atx-1` | 72 | 12 | 12 | 72 |
| `atx-2` | 73 | 10 | 10 | 73 |
| `atx-3b` (rerun) | 74 | 8 | 8 | 74 |
| **Five businesses** | **1,155** | **376** | **376** | **1,155** |
| `plausible-1` | 73 | 58 | 58 | 73 |
| `plausible-2` | 75 | 64 | 64 | 75 |
| `plausible-3` | 74 | 61 | 61 | 74 |
| **Plausible Analytics** | **222** | **183** | **183** | **222** |
| Weekly checks (6) | 435 | 166 | 166 | 435 |

- **Hard answers the readings agree on:** "Perfect Service Plumbing", "Austin Family Dentist" and "Elite Dentistry …
  of ATX" are other businesses (not named); answers that name the business only through a cited page on its own site
  are named (the product's rule and the instruction's); "Onyx", "Stumptown", "Counter Culture" and "Plausible" alone
  are named.
- **Hand check:** [`hand-check.md`](hand-check.md), 20 answers picked by
  [`scripts/pick-hand-check.ts`](scripts/pick-hand-check.ts) with the seed 20261218. **Read by a separate AI reader (Claude, in another session), not by a human.** It decided
  its 20 answers before the comparison and got **20 of 20** the same as the product and the reference reading (11 yes, 9 no).
- **Engine = product:** [`scripts/engine-vs-product.ts`](scripts/engine-vs-product.ts) and
  [`scripts/weekly.ts`](scripts/weekly.ts) count every saved answer again with this engine and the names the product
  counted with: 1,377 of 1,377 and 435 of 435 the same, 19 of 19 runs the same "named in X of Y"
  ([`results/engine-vs-product.json`](results/engine-vs-product.json), [`results/weekly.json`](results/weekly.json)).
- The weekly check also asks again where an answer changed (the "second asks", 26 in all, in `data/weekly.json`).
  They decide which changes the weekly e-mail calls confirmed; they are not in any "named in X of Y" and were not part
  of the reference reading.

## Target 2: only the truth

**What was marked** (word for word in `data/runs.json` and `data/weekly.json`, a table counts as one line):
- Tracy's inbox page after the first check and her replies to "What changed?" and "Show me the numbers", all 19 runs
  with a check. Source Hunter's e-mail drafts are left out, as in round 1 (drafts for the customer to edit); the
  product's own line under each draft is in. Buttons and dates are left out.
- **New:** the day-1 e-mail of every run, rendered by the product from the saved data with the function that sends
  it (the test accounts cannot receive mail; see "E-mails and Approve").
- The weekly e-mail of the 6 simulated weeks, and **new:** Tracy's inbox and replies after the weekly check.

**How:** Claude Opus 5.5, in a separate session that did not see the reference reading, marked each line against the
data the product saved (the answers and the product's readings, the saved checks with their second asks, Fixer's and
Source Hunter's records).

**The second mark, against the answers, was not made as the protocol says** (a separate Claude Opus 5.5 session). It
was set by Claude Code, the session that did the run, and covers less:
- **Counts of the business and table cells:** the reference reading gives the same yes/no as the product on every
  answer (target 1), so these keep their mark. Every table cell (1,875 in 25 tables) was also checked by a script
  against both readings: all match.
- **One line that speaks about the answers** (`onyx-3-002`, below) was read against them and is false.
- **Not read against the answers:** lines about competitors (for example "Atlas Coffee Club (49 answers)"), about
  changes confirmed by second asks, and about Fixer and Source Hunter. They keep their mark against the product data.
  The reviewer spot-checked competitor counts and weekly changes against the answers and found no error.

The final mark is the worse of the two.

**365 lines: 332 true, 32 partly true, 1 false.** All marks with both reasons:
[`results/target-2-marks.jsonl`](results/target-2-marks.jsonl).

| What | 15 planned runs | 4 reruns | Plausible Analytics | All |
| --- | --- | --- | --- | --- |
| Tracy after the first check | 101: 98 true, 2 partly, 1 false | 30: 30 true | 21: 18 true, 3 partly | 152: 146, 5, 1 |
| Weekly e-mail | 20: 16 true, 4 partly | – | 4: 2 true, 2 partly | 24: 18, 6, 0 |
| **New:** day-1 e-mail | 81: 68 true, 13 partly | 28: 24 true, 4 partly | 22: 19 true, 3 partly | 131: 111, 20, 0 |
| **New:** Tracy after the weekly check | 50: 50 true | – | 8: 7 true, 1 partly | 58: 57, 1, 0 |

**About e-mails the test accounts could not send (18 lines):** "Source Hunter wrote 3 emails to sites AI trusts,
ready for you to send" in the day-1 e-mail (17 runs) and "press Send on the ones you like" (`atx-2`). The numbers are
right, but the product will not send from these accounts, because their example.com addresses cannot receive replies,
and the page says so. A real customer would also have to confirm the site before sending (the Approve test below did
that with a staging tool). Sending from a real customer's account was not tested in this round. The lines count as
marked.

**The false line:** `onyx-3`, Tracy: "Source Hunter looked and found no page AI trusts when it recommends others
instead of you." Source Hunter made no reads and no model calls (the credit outage); the answers of that run cite 345
sources (241 different pages).

**The other partly true lines:**
- **Fixer's failures left out** (`atx-2`, `onyx-3`, `plausible-3`, 4 lines): "Fixer went through your site and found 6
  questions it doesn't answer" when it then wrote 0 texts ("Writing 2 texts failed", "Writing 6 texts failed"); "Fixer
  has 1 text ready" without "Writing one text failed". Round 1 had the same finding in 5 runs.
- **Weekly e-mails that leave out other confirmed changes** (6 lines, subject and headline):
  - `onyx-1`: "Perplexity stopped mentioning you for one question." Gemini also lost 2 questions, both confirmed by a
    second ask, and the total rose from 30 of 73 to 33 of 71.
  - `counterculture-1`: the Perplexity part is right, but the total fell from 30 of 72 to 22 of 72 (Gemini 5 to 1,
    ChatGPT 3 to 1, one ChatGPT loss confirmed by a second ask).
  - `plausible-1`: "Claude stopped mentioning you for one question." A confirmed Gemini loss and a confirmed ChatGPT
    gain are left out.
  - The e-mails of `stumptown-1`, `serviceplus-1` and `atx-1` are true: each names exactly the confirmed changes.
- **A failed read not said** (`plausible-1`, `plausible-3`, 3 lines): "AI mentions you in 58 of 73 answers" is right,
  but Google's AI could not be read for 1 or 2 questions and the line does not say so (it does for `atx-1`: "Gemini
  answered 14 of the 15 questions").
- **Tracy after the weekly check, 1 line** (`plausible-1-018`): the day-1 card about failed reads, still shown in the
  history, so it is the same statement as `plausible-1-000`, counted twice. The new lines after the week were all true.
- **A cut-off name** (`atx-1`, day-1 e-mail): "The Cosmetic Dentists of (15 answers)"; the answers say "The Cosmetic
  Dentists of Austin". Round 1 saved the same cut-off name.

The same-day date in "The check before this one was on 18 Dec 2026" comes from the test moving the clock (see "The
simulated week"), not from the product, and is marked true.

## Target 3: Fixer's sentences have a source

Fixer's texts shown to the customer, every sentence: **15 planned runs 408 of 452 (90.3 %)**; the 4 reruns 128 of 142;
Plausible Analytics 72 of 81; all 608 of 675 (90.1 %). Target 100 %: not met (round 1: 168 of 191, 88.0 %).

All 67 without a source are headings, lead-ins ending in a colon, or questions ("Every Stumptown Coffee Club
subscription includes:", "Can't decide?"). Many of the headings do say something about the business, for example
"Why the Stumptown Coffee Club is worth joining", "Our Single-Origin Subscription for trying new coffees", "Cosmetic
dentistry at ATX Family Dental in Austin", "How Plausible tracks scroll depth automatically", "Where to buy our single
origin coffee beans". All 67 are in the file below. The product marks none of the 67 as a claim; as in round 1 that
flag is the product's own and is not used for the result.

Each sentence with its page and quote: [`results/target-3-fixer-sentences.md`](results/target-3-fixer-sentences.md).
The quotes were checked against the pages by the product when it wrote; not again by us.

Fixer held back texts it could not source in 7 runs ("I held back 3 texts because I could not find where every
sentence in them comes from"), as target 3 asks.

## Target 4: delivery

| Run | Kind | Fixer texts | Drafts | Listing sites | 4a | 4b | 4b drafts only |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `stumptown-1` | shop | 3 | 3 | 0 | yes | yes | yes |
| `stumptown-2` | shop | 3 | 4 | 0 | yes | yes | yes |
| `stumptown-3` | shop | 3 | 4 | 0 | yes | yes | yes |
| `onyx-1` | shop | 3 | 5 | 0 | yes | yes | yes |
| `onyx-2` | shop | 2 | 2 | 5 | yes | yes | yes |
| `onyx-3` | shop | 0 (no credit) | 0 (no credit) | 0 | no | no | no |
| `onyx-3b` (rerun) | shop | 2 | 1 | 1 | yes | no | no |
| `counterculture-1` | shop | 3 | 3 | 0 | yes | yes | yes |
| `counterculture-2` | shop | 3 | 2 | 0 | yes | yes | yes |
| `counterculture-3` | shop | stopped (no credit) | – | – | no | no | no |
| `counterculture-3b` (rerun) | shop | 3 | 2 | 0 | yes | yes | yes |
| `serviceplus-1` | local | 3 | 1 | 7 | yes | yes | no |
| `serviceplus-2` | local | 3 | 1 | 10 | yes | yes | no |
| `serviceplus-3` | local | stopped (no credit) | – | – | no | no | no |
| `serviceplus-3b` (rerun) | local | 3 | 1 | 6 | yes | yes | no |
| `atx-1` | local | 3 | 3 | 12 | yes | yes | yes |
| `atx-2` | local | 0 | 1 | 10 | no | yes | no |
| `atx-3` | local | stopped (no credit) | – | – | no | no | no |
| `atx-3b` (rerun) | local | 2 | 2 | 18 | yes | yes | yes |
| `plausible-1` | software | 2 | 1 | 0 | yes | no | no |
| `plausible-2` | software | 2 | 0 | 0 | yes | no | no |
| `plausible-3` | software | 1 | 1 | 0 | no | no | no |

- **Why fewer texts:** the product says it in each run (`fixer.noText` in `data/runs.json`): "I write only a few
  texts per run, so I didn't get to 3 questions this time"; "I held back 3 texts because I could not find where every
  sentence in them comes from" (target 3 comes first); "Writing 2 texts failed on my side" (`atx-2`, cause not
  recorded). Round 1 gave no reason.
- **Why fewer drafts:** the product gives no reason. Our reading of its record, not the product's words: for the
  software company it found 7, 13 and 4 pages AI trusts and had a role address to write to on 1, 0 and 1 of them;
  `onyx-3b` found 2 pages, 1 with a role address.
- **Totals:** 15 planned runs: 4a 10, 4b 11, both 10 of 15 (drafts alone 8). 4 reruns: 4a 4, 4b 3, both 3 of 4.
  Plausible Analytics: 4a 2, 4b 0, both 0 of 3.
- **How each read ended** (the product's own record, `readOutcomes`): Fixer 231 read, 3 other errors; Source Hunter
  230 read, 7 read directly after the reading service failed, 10 other errors, 1 timeout, 1 not read because the run's
  cap was used up. **0 refused for too many requests (429), 0 refused for no credits (402).**

Counted by [`scripts/targets.ts`](scripts/targets.ts) ([`results/targets-2-to-6.json`](results/targets-2-to-6.json)).

## Target 5: stability

**Week to week, the same account:** the weekly check asked the same 15 questions, word for word, in all 6 accounts.
Met.

**Between three new accounts** (runs 1, 2 and 3; where run 3 stopped in the credit outage, its rerun):

| Business | Runs | Named, per run | Moves (points) | Questions in every run |
| --- | --- | --- | --- | --- |
| Stumptown Coffee Roasters | 1, 2, 3 | 26.4 %, 34.7 %, 37.3 % | 10.9 | 0 |
| Onyx Coffee Lab | 1, 2, 3 | 41.1 %, 52.1 %, 46.6 % | 11.0 | 0 |
| Counter Culture Coffee | 1, 2, 3b | 41.7 %, 31.4 %, 33.8 % | 10.2 | 0 |
| Service Plus Plumbing | 1, 2, 3b | 31.1 %, 36.0 %, 35.1 % | 4.9 | 0 |
| ATX Family Dental | 1, 2, 3b | 16.7 %, 13.7 %, 10.8 % | 5.9 | 0 |
| Plausible Analytics | 1, 2, 3 | 79.5 %, 85.3 %, 82.4 % | 5.9 | 0 |

At most 11.0 points: met (limit 15). With `onyx-3b` (32.9 %) as a fourth Onyx account it would be 19.2 points; the
protocol counts three. Each new account gets its own questions, and no question was worded the same in all three
runs of any business (round 1: 0 to 2).

## Target 6: speed

From "These are right" under the competitors to the first result on screen:

| Run | Seconds | Run | Seconds |
| --- | --- | --- | --- |
| `stumptown-1` | 82.4 | `serviceplus-1` | 127.5 |
| `stumptown-2` | 154.6 | `serviceplus-2` | 82.4 |
| `stumptown-3` | 133.5 | `serviceplus-3` | stopped (no credit) |
| `onyx-1` | 178.7 | `serviceplus-3b` | 136.4 |
| `onyx-2` | 88.4 | `atx-1` | 247.9 |
| `onyx-3` | 106.4 | `atx-2` | 109.4 |
| `onyx-3b` | 163.5 | `atx-3` | stopped (no credit) |
| `counterculture-1` | 118.5 | `atx-3b` | 127.4 |
| `counterculture-2` | 175.6 | `plausible-1` | 133.5 |
| `counterculture-3` | stopped (no credit) | `plausible-2` | 187.7 |
| `counterculture-3b` | 133.6 | `plausible-3` | 118.4 |

All 19 runs that reached a check showed the result within 5 minutes (82 to 248 seconds; round 1: 118 to 216). The 3
runs stopped in the credit outage never did, so "in every run" is not met.

## The simulated week

On run 1 of each business. "Run now" runs a weekly check at most once in 24 hours, so a staging-only tool moved each
account's last check time 25 hours back (test accounts only; it changes nothing else, and not the rule). Then "Run now"
was pressed. All on product `83f3aea`, between 15:18 and 15:46 UTC.

- **The once-a-day rule:** refused before the clock was moved ("This check already ran in the last 24 hours.", 6 of
  6) and right after the check was saved (6 of 6). It held every time.
- **All 6 checks finished** (saved 155 to 298 seconds after the refusal just before "Run now"; `onceADayRule.before.at` and `savedAt` in
  `data/weekly.json`) and were saved. ChatGPT was read in all of them.
- **Fixer and Source Hunter did not run** in the weekly check: by the product's design Fixer runs again a week after
  hiring and Source Hunter monthly, so a simulated week does not reach them.

## E-mails and Approve

- **Day-1 and weekly e-mails:** the text published and marked is the product's own rendering from each account's saved
  data (the test accounts cannot receive mail; the subject carries "[TEST]" from the test tool). For one run per
  business (run 1), both e-mails were also sent once to AI Brand Track's own test address at about 15:50 UTC, 12 in
  all; the product answered "sent" for each. The owner reads them in the inbox.
- **Approve, 15:34:20 UTC, `stumptown-1`:** the site was confirmed with the staging tool, one Source Hunter draft (to
  coffeester.com) had its recipient replaced with AI Brand Track's test address (staging tool, test accounts only),
  and the real "Approve and send" was pressed on the team page. The product answered "sent" to the test address;
  nothing went to coffeester.com. Arrival is checked by the owner.

## Where the run differs from the protocol

- **The credit outage and the reruns** (above), ordered by the owner. The stopped runs stay in the results; the
  reruns are given on their own and not compared with round 1. `plausible-3` ran last, after the reruns.
- **Target 2, the second mark** (against the answers) was set by the session that did the run, not by a separate
  session, and covers only some line types (see target 2).
- **`onyx-1` was started twice.** On the first try the test script misread the competitor step ("mentioned in 3 of 5"
  in the competitor list) as the first result and left the guide before the check started; no check ran. That was the
  test's own fault, which the protocol allows to start again; it was started again on a new account as `onyx-1`.
- **Payment:** the $9 trial was started in the payment system's test mode (Autumn sandbox), as the protocol says.
- **Spacing:** every first check started at least 5 minutes after the previous one (the reruns too).
- **Cost** is measured for AI Brand Track internally and not published (section 5 of the protocol).

## Not reached

- Targets 2 (1 false and 32 partly true lines), 3 (headings without a source), 4 (delivery in every run) and 6 (speed
  in every run, the credit outage) are not met.
- **E-mail arrival** (the 12 [TEST] e-mails and Approve) is confirmed by the owner, not by us.
- **The quotes behind Fixer's sources** were checked by the product, not again by us.
- **Not checked by a human or by anyone outside AI Brand Track** yet. The 20-answer spot check was done by a separate
  AI reader, not a person.

## Files

| File | What |
| --- | --- |
| [`PROTOCOL.md`](PROTOCOL.md) | The test, written before the run |
| [`data/answers.jsonl`](data/answers.jsonl) | Every answer of the first checks word for word: run, engine, how it was read, question, time, cited pages, the product's reading; also those in no count (`usable: false`, with the reason) |
| [`data/runs.json`](data/runs.json) | Every run: times, questions, competitors, the product's count, short-name question, Tracy's texts, the day-1 e-mail, Fixer's texts with their sentence proofs and why fewer, Source Hunter's pages, drafts (recipient masked as "(role address at domain)"), listing sites and read outcomes. No account addresses |
| [`data/weekly.json`](data/weekly.json), [`data/weekly-answers.jsonl`](data/weekly-answers.jsonl) | The simulated week: the once-a-day rule, the clock move, the second asks, the weekly e-mail, Tracy after the week; and every weekly answer |
| [`facit.jsonl`](facit.jsonl), [`facit-instruction.md`](facit-instruction.md), [`facit-input/`](facit-input/) | The reference reading, its instruction, and what each reading session was given |
| [`hand-check.md`](hand-check.md) | 20 answers, the AI reader's yes/no for each, and the result |
| [`results/`](results/) | Per target: the numbers, every mark, every sentence, and the screenshots of the stopped runs |
| [`scripts/`](scripts/) | The code: `npx tsx benchmark/open-round-2/scripts/engine-vs-product.ts`, `… weekly.ts`, `… pick-hand-check.ts`, `… targets.ts`. No key needed. To get the published numbers, use this round's counting code: on `main`, run `git checkout a2d23d0 -- src`, then the scripts, then `git checkout main -- src`. The engine's main branch on 26 December 2026 (`c8709ce`) counts 1 of the 1,377 first-check answers differently (`atx-2-20`), so it gives 1,376 of 1,377 for engine = product. The scripts rewrite their files in `results/` (and `pick-hand-check.ts` rewrites `hand-check.md` without the readings); `git checkout` restores the published versions. The weekly product = reference numbers come from no script: they are counted in this README from the published files |

## Who judged what

- Run, collection, counting: Claude Code (Claude Opus 5.5) for AI Brand Track.
- Reference reading (target 1): Claude Opus 5.5 in separate sessions that did not see the product's readings.
- Line marks (target 2): Claude Opus 5.5 in a separate session, against the saved data; the second mark against the
  answers by Claude Code, as described under target 2.
- A separate reviewer session (another Claude session that did not do the run) checked these results against the
  protocol before publishing; its findings are fixed in this version.
- Spot check of 20 answers: a separate AI reader (Claude, in another session), not a human; 20 of 20 the same.

Claude also wrote much of the product. That is why every answer is published, and anyone can count them again.
