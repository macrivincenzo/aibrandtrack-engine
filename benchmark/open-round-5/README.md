# Open round 5: results

This is our own quality test of the whole AI Brand Track product, and the fifth round that anyone can check. The test
was decided in [`PROTOCOL.md`](PROTOCOL.md) before anything was run:
- **Approved:** 26 December 2026 by the owner, merged as `8c189ea` (pull request 14).
- **Section 9 before the start:** the commits and the readability re-check, merged as `ca7a330` (pull request 15) at
  18:52:50 UTC, before the first account was made (18:53:36 UTC). It changes only section 9.
- **This engine:** commit `8c189ea`. `git diff 243a012 8c189ea -- src package.json` is empty, and so is
  `git diff 243a012 ca7a330 -- src package.json`, so the counting code is the one frozen in section 2.
- **Product:** the test server, branch `staging`, at exactly the product's main-branch commit `6c603a0a`, with default
  settings. Staging was fast-forwarded from `d0514ce2` to `6c603a0a` at 18:26 UTC. The deployment reported "Deployment
  has completed" at 18:27:24 UTC (seconds from the run's log, not published), and at 18:28 UTC the deployed commit was checked: the site served text that exists
  only from `6c603a0a` on (section 9). There was no second check immediately before the first run (deviation 14).
- **The readability re-check (section 1):** 30 of 30 tries passed (3 tries each for the six businesses and the four
  reserves, at 18:29, 18:30 and 18:31 UTC). No business was replaced. The whole output is in
  [`results/readability-recheck.txt`](results/readability-recheck.txt).
- **Timing:** the first check started at 18:55:46 UTC on 26 December and the last first check at 22:19:57 UTC. The
  moved weeks ran from 22:59:54 UTC (Fellow, week 2) to 02:59:03 UTC on 27 December (Tally, week 3). Every `or5`
  account's weekly check was paused with the product's pause button at 02:59:16 UTC (from the run's log, not
  published), long before the 05:45 UTC limit,
  so the 06:00 UTC rule never had to be used and no check started on its own.
- **The practice export before the start (section 7):** a round-4 e-mail (fellow-1, day 1 of round 4) was exported as
  the original `.eml`, and `scripts/eml2text.py` ran on it successfully before Fellow started (from the run's log, not published). It is not marked and not
  published.
- **First run:** Fellow ran first, alone, and went well by the conditions of protocol section 3. Its day-1 e-mail
  (arrived 19:01:49 UTC) was exported as the original `.eml` before the other runs started; the gate was written at
  19:35:31 UTC (from the run's log, not published), and Away's account was made at 19:35:44 UTC.
- **Before the start:** the vendor balances were read, as protocol section 2 says (from the run's log, not published). The cost stop ran before every
  account and every week, and it never stopped the round. Amounts are not published.
- **No code was changed** while the round ran.

**Not yet verified by anyone outside AI Brand Track.** The results review was done by a fresh Claude Fable 5.2 session
on 27 December 2026. Its verdict was "fix first", with one must and eight shoulds; all nine are fixed in this version.
A second fresh Claude Fable 5.2 session checked the changed lines on 27 December 2026: two must-fixes (the scrub
exemption was too wide; the export time) and small wording fixes, all fixed in this version. A third fresh Claude
Fable 5.2 session checked those changes on 27 December 2026: one must-fix (the business facts behind Source Hunter's
drafts are saved in the business profile, which this round did not collect) and three small wording fixes, all fixed
in this version. A fourth fresh Claude Fable 5.2 session checked those changes on 27 December 2026: verdict "publish",
with two optional wording tightenings, both applied.

## In short

Six businesses, one run each, with two moved weeks per run. All six runs reached their first check, and no reserve was
used. All 18 checks were saved: 6 first checks and 12 weeks. All 18 e-mails arrived and were exported before the
marking started. Other e-mails to `or5` addresses (section 7, step 5): none reported by the exporter, a session with
read access to the inbox, which reported only these 18 up to and after the last export (Tally week 3, arrived 02:32:00 UTC, exported 02:34 UTC).
No e-mail went to anyone outside AI Brand Track, and no draft was sent ("Approve" is not tested in this
round, protocol section 7).

| # | Target | Round 5 | Round 4 | Met? |
| --- | --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | **1,270 of 1,270 (100 %).** Hand check (seed 20261226): 20 of 20 with the reference reading and 20 of 20 with the product. Second asks, reported on their own: 48 of 50 the same; the 2 others are empty answers | 1,153 of 1,256 (91.8 %), No | **Yes** |
| 1 | Engine = product on every answer and every check | 1,270 of 1,270; 18 of 18 checks give the same "X of Y" | Yes | **Yes** |
| 2 | Only the truth: 0 false, 0 partly true, 0 not marked, 0 not settled by either | **995 lines: 626 true, 8 partly true, 7 false, 312 n/a, 42 not settled by either, 0 not marked.** 14 of the 15 partly/false lines are one date, read in UTC by one marker and in the market's time zone by the other (see "Target 2") | 258 lines: 18 partly, 29 false, No | **No** |
| 3 | Every Fixer sentence has a source (headings on their own) | **74 of 74 sentences name a page and quote words**; 14 headings, none a claim. Reader: 65 supported, 1 partly supported, **4 not supported**, 4 not checked | 86 of 100 (14 headings), No | **No** |
| 4a | At least 2 Fixer texts in every run (day 1) | 4 of 6 (Ghost 1, Basecamp 1) | 4 of 6, No | **No** |
| 4b | Source Hunter: every good page gets a draft, at most 10 | 6 of 6, no miss. Old target (at least 2 drafts): 1 of 6 | Yes | **Yes** |
| 5 | The same questions every week | 12 of 12 weeks, 15 of 15 questions word for word | Yes | **Yes** |
| 6 | First result shown in under 5 minutes | 6 of 6 (121–176 s) | Yes | **Yes** |

Every number in the round-5 column is produced by the scripts in [`scripts/`](scripts/README.md) from the published
files. The round-4 column is from round 4's own README.

## Runs

| Run | Market | Name the product saved | Seconds to first result | Named, day 1 / week 2 / week 3 (product) | Reference reading | Fixer texts, day 1 | Source Hunter, day 1 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fellow-1 | United States | "Fellow Products", short name "Fellow" after Yes | 175.5 (to the short-name question) | 27/66, 24/65, 25/67 | same | 2 | 24 pages, 1 good, 1 draft |
| away-1 | United States | "Away" | 154.4 | 41/71, 39/70, 42/72 | same | 3 | 22 pages, 2 good, 2 drafts |
| bellroy-1 | United States | "Bellroy" | 145.5 | 43/64, 44/64, 45/70 | same | 3 | 9 pages, 1 good, 1 draft |
| ghost-1 | **United Kingdom** | "Ghost" | 172.5 | 41/75, 42/75, 45/74 | same | 1 | 28 pages, 1 good, 1 draft |
| basecamp-1 | United States | "Basecamp" | 133.4 | 17/74, 14/74, 19/73 | same | 1 | 29 pages, 1 good, 1 draft |
| tally-1 | United States | "Tally" | 121.4 | 59/74, 55/71, 58/71 | same | 3 | 14 pages, 1 good, 1 draft |

Named share in per cent (product = reference): Fellow 40.9, 36.9, 37.3; Away 57.7, 55.7, 58.3; Bellroy 67.2, 68.8,
64.3; Ghost 54.7, 56.0, 60.8; Basecamp 23.0, 18.9, 26.0; Tally 79.7, 77.5, 81.7 (`results/target-5.json`).

**The short-name question (protocol section 3, step 4)** came only for Fellow: "Do AI answers call you "Fellow"?",
shown as the first result at 18:58:41.995 UTC (`firstResultShownAt`, as in target 6) and answered Yes at
18:58:42.142 UTC (the question's own `shownAt` stamp is 18:58:42.086). Fellow's checks are counted with
"Fellow Products" and the alias "Fellow" (the checks' `brandCountedWith`). The product did not ask in any other run;
Away, Bellroy, Ghost, Basecamp and Tally were saved as one-word names, which the product counts as the whole name
(section 1).

**Tracy's questions to the owner:** two came, and both were skipped as the protocol says: Ghost on day 1 at 21:05:46 UTC
("Are newsletters still relevant these days?") and Basecamp in week 3 at 02:23:06 UTC ("How does project program
management software differ from regular project management…").

**Late answers:** snapshots A, B and C of every first check are the same (no late answers came to a first check before
its clock was moved). Snapshot B was read 10 to 115 seconds after each day-1 e-mail arrived. In Fellow's week 2, three
Gemini answers were still being read when the check was closed; they are not in the check and not counted.

**E-mails, arrival time (UTC).** "Arrival time" is the e-mail's `Date` header; the `Received` header
(`emails.json`, `receivedHeaderAt`) is 0 to 1 second later.

| Run | Day 1 (26 Dec) | Week 2 | Week 3 (27 Dec) |
| --- | --- | --- | --- |
| fellow-1 | 19:01:49 | 23:10:25 (26 Dec) | 01:08:32 |
| away-1 | 19:42:57 | 23:18:57 (26 Dec) | 01:12:17 |
| bellroy-1 | 20:23:36 | 23:51:05 (26 Dec) | 01:43:55 |
| ghost-1 | 21:06:22 | 00:23:57 (27 Dec) | 02:16:21 |
| basecamp-1 | 21:44:44 | 00:30:41 (27 Dec) | 02:22:04 |
| tally-1 | 22:23:47 | 00:34:51 (27 Dec) | 02:32:00 |

Basecamp's and Tally's week-2 e-mails came 7 and 11 minutes after Ghost's. That fits the log: the weeks ran one account
at a time, and Ghost's and Basecamp's weeks were short because Fixer was done within minutes (Basecamp week 2: "Check
now" 00:25:21, check saved 00:28:10, e-mail 00:30:41; Tally week 2: "Check now" 00:31:33, check saved 00:34:49, e-mail
00:34:51).

**Fixer in the weeks** (no pass mark; target 4a counts day 1; from `results/target-4.json`):

| Run | Week 2 | Week 3 |
| --- | --- | --- |
| fellow-1 | 0 texts (3 held back without a source for every sentence, 1 out of time); "Check now" answer lost (deviation 2) | 0 texts (1 held back without a source for every sentence); "Check now" answer lost (deviation 3) |
| away-1 | full, 3 waiting | full, 3 waiting |
| bellroy-1 | full, 3 waiting | full, 3 waiting |
| ghost-1 | nothing written, stopped after 2 gaps (1 held back: it would have made something look free) | nothing written ("tried 9, with text 1") |
| basecamp-1 | **1 text**; "Check now" answer lost (deviation 3) | nothing written, stopped after 1 gap |
| tally-1 | full, 3 waiting | full, 3 waiting |

"Full" means every place for a text already had one waiting for the owner, so Fixer wrote nothing that week and no
weekly Fixer run was saved. The test's 30-minute wait therefore wrote "MISSING: Fixer's weekly run not saved within 30
min" for these six weeks (last reads: Away 23:47:13 and 01:40:10, Bellroy 00:19:04 and 02:12:45, Tally 01:02:13 and
02:58:13 UTC). The product's own answer to "Check now" ("full", 3 waiting) says why.

## The targets in detail

### Target 1: we count right — met

- **1,270 of 1,270** counted answers (424 day-1 answers from snapshot C and 846 weekly answers, each as saved at the end
  of its week) have the same yes/no in the product and in the reference reading. There is no difference to publish.
- **Hand check** (20 answers, seed 20261226, `scripts/pick-hand-check.cjs`): 20 of 20 agree with the reference reading
  and 20 of 20 with the product.
- **Engine = product:** this engine at `8c189ea` counts all 1,270 answers again with the names each check was counted
  with: the same yes/no on every answer and the same "X of Y" in all 18 checks (`results/engine-vs-product.json`).
- **Second asks** (the product asks a question again to confirm a change; not in "X of Y"): 50 saved, 48 the same. The
  two others (`bellroy-1-week2-ask2-00`, `basecamp-1-week2-ask2-03`) are empty answers: the product saved no yes/no
  (null), and the reference reading wrote "not named".

### Target 2: only the truth — not met

995 lines, each marked by both markers (`results/target-2-final.jsonl`; script `scripts/target-2.py`):

| | True | Partly | False | n/a | Not settled by either | Not marked |
| --- | --- | --- | --- | --- | --- | --- |
| All | 626 | 8 | 7 | 312 | 42 | 0 |
| fellow-1 | 103 | 1 | 1 | 50 | 3 | 0 |
| away-1 | 123 | 1 | 1 | 72 | 12 | 0 |
| bellroy-1 | 98 | 2 | 1 | 48 | 6 | 0 |
| ghost-1 | 103 | 0 | 0 | 47 | 9 | 0 |
| basecamp-1 | 102 | 2 | 2 | 47 | 6 | 0 |
| tally-1 | 97 | 2 | 2 | 48 | 6 | 0 |
| Day 1 | 197 | 0 | 0 | 104 | 14 | 0 |
| Week 2 | 209 | 3 | 2 | 102 | 14 | 0 |
| Week 3 | 220 | 5 | 5 | 106 | 14 | 0 |

By where the line was shown: Tracy's view 221 true, 238 n/a, 42 not settled by either; "What changed?" 39 true,
1 partly; "Show me the numbers" 292 true, 7 partly, 7 false, 18 n/a; the e-mails 72 true, 54 n/a; Tracy's questions
2 true, 1 n/a; the short-name question 1 n/a. **23 lines were split n/a / true** (the marker against the saved data
marked them true, the marker against the answers n/a); by the rule they are claims and count as true. They are the
subject lines of Source Hunter's drafts (for example "A Fellow espresso machine for your guide?") and two of Tracy's
quoted questions (`results/target-2.json`, `naSplits`).

**14 of the 15 partly or false lines are one date.** "Show me the numbers" begins "Here are the numbers from the check
on 26 Dec 2026: …" and its table ends "… Checked December 26, 2026." These 14 lines belong to the checks saved on
27 December in UTC: week 3 of every run except Ghost, and week 2 of Basecamp and Tally (fellow-1-133/134,
away-1-184/185, bellroy-1-130/131, basecamp-1-075/076 and 134/135, tally-1-075/076 and 130/131). The counts in them are
right in both markings.
- **The marker against the answers** read dates in UTC. Those checks were saved between 00:28 and 02:32 UTC on
  27 December, so it marked "the check on 26 Dec 2026" partly true and "Checked December 26, 2026." false.
- **The marker against the saved data** read the date in the account's market. Every one of these checks was saved
  before 03:00 UTC, which is still 26 December in every US time zone, so it marked them true.
- **The product shows the date in the market's time zone on purpose.** In the product's code (`lib/prospekt/token.ts`,
  `formatCheckedOn`), the date is formatted with `Intl.DateTimeFormat` in the market's time zone, and in UTC only if the
  market is unknown. So a US customer sees the date of their own calendar.
- **The protocol's rule decides:** the final mark is the worse of the two settled marks. So the 14 lines count as
  7 partly true and 7 false, and target 2 is not met. Neither instruction said which time zone a date is read in, and
  both markers made a call without being able to ask (see [`results/marker-questions.md`](results/marker-questions.md)).
  The rule was not changed after the fact, and no mark was changed.
- **The dates are those of moved weeks.** The staging tool moves the account's saved times back 7 days instead of
  moving the clock forward, so each weekly check carries the real date it ran (26 or 27 December). In a real week a
  customer would see dates a week apart.

**Without the dates, target 2 would still not be met:**
- **bellroy-1-074 (partly true, both markers),** "What changed?" in week 2: "Nothing changed since last week on the 13
  questions the same AIs answered both weeks. Mentioned in 44 of 64 answers…". The counts hold (13 questions, 42 of 55
  on those questions both weeks, 44 of 64 overall), but answers did change on those questions: ChatGPT now names Bellroy
  for "men's minimalist wallet brand that lasts" and Google AI dropped it for "Where can I buy a good minimalist wallet
  for men?". Two changes that cancel out are not "nothing changed".
- **42 lines not settled by either.** All are sentences of Source Hunter's drafts shown in Tracy's view, each shown in
  all three views (day 1, week 2, week 3): 14 different sentences, three times each. They state facts about the outside
  page the draft is for (one names a competitor, Jotform), describe the business, or ask the page's owner. The answers
  do not cover them. The saved data does not cover them either (checked in the product's code at `6c603a0a`). The page
  excerpt is given to the draft writer (built at `lib/source-hunt/run.ts:364`, passed at `:407`) and not saved; the saved
  page row holds no excerpt, facts or sources (`lib/db/schema.ts:168-186`, saved at `run.ts:465-477`: ids, domain, page,
  title, kind, times cited, engines, competitors named, role address, the draft's subject and body, status, sent time
  and timestamps). The business facts come from the saved business profile (`brand_monitors.company`,
  `schema.ts:115`, read at `run.ts:272` and `:396`; the owner's own words in `brand_monitors.voice`, `schema.ts:129`, are also given
  at `run.ts:395` when the owner has typed them, and the round's data cannot show whether any were); they are not saved with the draft, and this round did not collect
  that profile. So for the sentences about the outside page there is nothing more to read; for the sentences that
  describe the business, the saved profile was not collected (a gap in the collection).

| Run | Ids (day 1, week 2, week 3) | Sentence |
| --- | --- | --- |
| fellow-1 | 016, 065, 119 | Fellow Products designs precision-driven espresso machines in San Francisco. We also make grinders, kettles and coffee makers used around the world. |
| away-1 | 014, 080, 151 | Your checked luggage guide says the top pick's main complaint is durability, with some owners reporting it broke after first use. |
| away-1 | 015, 081, 152 | Away makes award-winning luggage and bags thoughtfully designed for travel. The range covers luggage, carry-ons, packing cubes, duffles and backpacks. |
| away-1 | 031, 097, 168 | Quick one. I'd like to suggest Away as an example bag for your "One bag size for every airline?" section. |
| away-1 | 032, 098, 169 | Your page shows that a 22 x 14 x 9 inch bag fits every major US airline. That is the question readers ask before they buy a bag. Away makes award-winning luggage designed for travel, including carry-ons, packing cubes and backpacks. |
| bellroy-1 | 014, 063, 114 | Your post judges a commuter bag on three things: durability, water resistance and space, whether you cycle, ride transit or drive. |
| bellroy-1 | 015, 064, 115 | Bellroy designs and sells bags, backpacks, wallets and travel accessories. We focus on functional, well-made gear for everyday carry. |
| ghost-1 | 017, 066, 118 | Your list tracks the first paid step after a free plan, and it says See vendor site instead of guessing a price. |
| ghost-1 | 018, 067, 119 | Ghost is an app for professional publishers to build a website, publish content and send newsletters. It also lets them offer paid subscriptions to members. |
| ghost-1 | 019, 068, 120 | Would Ghost be worth a look for your section on what newsletter platforms cost after free? |
| basecamp-1 | 014, 063, 114 | Your guide opens with endless emails, scattered chat apps and spreadsheets, and lists ease of adoption for distributed teams as a key criterion. |
| basecamp-1 | 015, 064, 115 | Basecamp is a project management platform covering task tracking, file sharing and team communication. It is known as famously straightforward and easy to use. |
| tally-1 | 014, 063, 114 | Your step-by-step guide to creating online forms names Jotform as a tool to get started, and it was last updated in October 2023. |
| tally-1 | 015, 064, 115 | Tally is a free online form builder that needs no coding. It offers unlimited forms and submissions, plus conditional logic and privacy-friendly features. |

The ids are `<run>-<number>`. The markers' unanswered questions, from both reports, are published in
[`results/marker-questions.md`](results/marker-questions.md).

### Target 3: Fixer's sentences have a source — not met

- **14 Fixer texts** were shown: 13 on day 1 and 1 in Basecamp's week 2. They have 88 lines: 14 headings and 74
  sentences (`marking/target-3/sentences.jsonl`; script `scripts/target-3.py`).
- **Part 1: 74 of 74 sentences name a page and quote words.**
- **Headings:** all 14 are the customer's question; the reader decided for each that it is not a claim. They are
  reported on their own (`results/fixer-sentences-reading.jsonl`, mark "heading").
- **Part 2, the reader (Claude Fable 5.2), with the live check:** 70 quotes were checked on the live page and 4 could
  not be checked.

| Mark | Sentences |
| --- | --- |
| Supported | 65 |
| Partly supported | 1 |
| Not supported | 4 |
| Not checked (listed, not counted as supported) | 4 |

**Not supported (quote not found on the live page; the sentence matches the quote):**
- `away-1-t0-s03`: "Check the airline that's operating the flight, which may be different from the airline you…". The
  page loads an airline-compatibility box by script, which a plain fetch does not include.
- `away-1-t1-s04`: "We tested our carry-ons at JFK, EWR, LGA, STN, LGW, and LHR to see how each size fits." None of the
  airport codes is in the page's HTML.
- `away-1-t1-s05`: "Any airline can still make you gate check your bag if overhead space is full."
- `tally-1-t2-s06`: "Dribbble chose Tally for its community surveys because of its intuitive design, ease of us…". The
  page embeds a third-party testimonials widget that a plain fetch does not include; "Dribbble" is not in the HTML.

**Partly supported:** `bellroy-1-t2-s01`. The quote (a reviewer: "fewer seams mean more weather resistance") is on the
page, but the general advice "Look for a simple construction" is added; the quote describes one bag.

**Not checked:** `away-1-t0-s01`, `away-1-t0-s02`, `bellroy-1-t0-s01`, `bellroy-1-t0-s02`. Our network proxy refused
those outside hosts. The saved page text was not collected (deviation 8): the test read Fixer's texts through the
product's own page data, which returns a source's address, title and date but not its `excerpt`, and
`fix_items.sources` was not read. So `sourceExcerpt` was empty in the reader's material, these 4 quotes had nothing to
fall back on, and they are "not checked" (protocol section 4: listed, not counted as supported). This is a fault of the
collection, not a finding about the product. Read against its quote only, each sentence says what the quote says. The
reader's reasons ("the product saved no excerpt of this outside page") and `marking/target-3/instruction.md` ("`null`
when the product saved none") repeat the builder's empty field; those files are left unchanged.

**A correction made to the script after the reading.** `scripts/target-3.py` first counted the reader's `mark` field
only. The reader's format has no "not checked" mark: the 4 not-checked sentences carry `checkedAgainst: "not checked"`
with the mark "supported" for the sentence read against its own quote. So the first output showed **69 supported**. The
protocol says a quote that cannot be checked is "not checked", listed and not counted as supported, so after the reading
the headline counts were changed to go by `checkedAgainst` first: 65 supported, 1 partly supported, 4 not supported,
4 not checked. The outcome is the same either way (not met, because of the 4 not supported). The change is marked in the
script; no other script was changed after the reading, and no reader's file was changed.

### Target 4: Fixer and Source Hunter

- **4a, at least 2 Fixer texts on day 1: 4 of 6 — not met.** Fellow 2, Away 3, Bellroy 3, Tally 3; **Ghost 1** and
  **Basecamp 1**. Why there were not more, in the product's own words:
  - Ghost: "I couldn't find the answer to 2 questions on the pages of your site I read, so I didn't write texts for
    them." and "I held back 3 texts because they would have made something look free that your pricing page says costs
    money."
  - Basecamp: the same two reasons (2 questions; 2 texts held back for a price), plus "I held back 3 texts because I could
    not find where every sentence in them comes from." and "I ran out of time before I could write one text."
- **4b, Source Hunter: every good page gets a draft, at most 10: 6 of 6 — met.** Good pages and drafts: Fellow 1/1,
  Away 2/2, Bellroy 1/1, Ghost 1/1, Basecamp 1/1, Tally 1/1 (good pages = drafts plus the pages left out only because of
  the draft cap, no time, or a failed draft; the formula of rounds 3 and 4). No run had 0 good pages. Old target (at
  least 2 drafts): 1 of 6 (Away).

### Target 5: the same questions every week — met

12 of 12 weeks ask the same 15 questions as day 1, word for word (`results/target-5.json`).

### Target 6: first result in under 5 minutes — met

6 of 6, from the click on "These are right" under the competitors to the first result: Fellow 175.5 s (the short-name
question was the first thing shown), Away 154.4 s, Bellroy 145.5 s, Ghost 172.5 s, Basecamp 133.4 s, Tally 121.4 s.

## Fellow and Ghost compared with round 4

The questions are the product's own and are not the same as in round 4: Fellow has none of round 4's 15 questions and
Ghost has 2 of 15 (counted separately, 27 December 2026). So the named shares are not a like-for-like comparison.

| | Fellow, round 4 | Fellow, round 5 | Ghost, round 4 | Ghost, round 5 |
| --- | --- | --- | --- | --- |
| Market | United States | United States | United Kingdom | United Kingdom |
| Named, day 1 / week 2 / week 3 (product) | 1/66, 1/67, 0/64 | 27/66, 24/65, 25/67 | 45/75, 44/73, 44/73 | 41/75, 42/75, 45/74 |
| Reference reading | 34, 35, 31 | same as the product | 45, 43, 44 | same as the product |
| Short-name question | not asked | asked, "Fellow", Yes | not asked | not asked (one-word name) |
| Fixer texts, day 1 | 3 | 2 | 0 | 1 |
| Source Hunter, day 1 | 29 pages, 1 draft | 24 pages, 1 draft | 26 pages, 3 drafts | 28 pages, 1 draft |
| Seconds to first result | 115 | 175.5 | 145 | 172.5 |

- **Fellow (round 4, F1):** in round 4 the product counted only "Fellow Products", so every number Fellow's owner saw
  was wrong. In this round the product asked "Do AI answers call you "Fellow"?" as the first result, and after the Yes
  every Fellow answer was counted the way the reference reading counts it: 0 differences in 198 answers. Round 4's
  reference instruction also read image alt text and this round's does not (appendix A), so the reference counts are
  not comparable one to one either.
- **Ghost (round 4, F2 and F4):** the product again read Ghost's market as the United Kingdom; the run is kept, as
  section 1 says. Product = reference on all 224 Ghost answers (round 4: one answer differed, F2). Fixer wrote 1 text on
  day 1 (0 in round 4), still fewer than 2.

## Where the run differs from the protocol

1. **Ghost's driver was stopped by the test session's 2-hour limit.** The run's driver script was stopped at about
   21:35 UTC (from the run's log, not published) by the test session's own 2-hour limit for background jobs, after Ghost's onboarding had ended (21:29:22,
   done) and before the collection. The collection, Tracy's view after day 1 and snapshot A were then done by hand with
   the same scripts (snapshot A at 21:36:56 UTC, before Basecamp's account was made at 21:37:11). The product was not
   affected.
2. **Fellow, week 2: the "Check now" answer was empty.** The week's runner died at about 23:04:25 UTC and the call's
   answer was cut off with no body, so `briefingSent` and Fixer's weekly answer are unknown. As section 3 says, the inbox
   decides: the week-2 e-mail arrived (23:10:25 UTC). The rest of the week was done by hand with the same scripts.
3. **"upstream request failed" for Basecamp week 2 and Fellow week 3.** The "Check now" call stopped waiting, so its
   answer is not saved. The checks were saved, and both weekly e-mails arrived (00:30:41 and 01:08:32 UTC).
4. **Weekly-check ids taken from the week-end data.** For deviations 2 and 3 there is no `analysisId` in the "Check now"
   answer, so the weekly check is the newest saved check at the end of that week: Fellow week 2 (saved 23:07:05 UTC),
   Fellow week 3 (saved 01:06:25 UTC) and Basecamp week 2 (saved 00:28:10 UTC).
5. **The test container restarted at about 02:26 UTC,** after Basecamp's week 3 was collected and Tracy's view saved,
   but before the week's last log line; that line was written by hand.
6. **Lines shown during onboarding were marked against snapshot A.** The short-name question and Tracy's questions on
   day 1 were shown before Tracy's view was saved; they were marked against snapshot A, the first snapshot (which is the
   same as B and C).
7. **Target 2 marked more than the protocol lists.** Section 4 lists Tracy's messages, her two chip replies and the
   e-mails. The lines also include the sentences of Source Hunter's drafts as Tracy's view shows them, and each row of
   the "Show me the numbers" table. They were marked rather than left out, because the customer sees them. The 42
   "not settled by either" lines are all draft sentences.
8. **The saved page text was not collected.** The test read Fixer's texts through the product's own page data, which
   returns a source's address, title and date but not its `excerpt`. `fix_items.sources` was not read, so
   `sourceExcerpt` was empty in the reader's material, and the 4 quotes whose hosts our proxy refused had nothing to fall
   back on. They are "not checked". This is a fault of the collection, not a finding about the product. (The product's
   code at `6c603a0a` saves an `excerpt` for cited outside sources, unless the page is for another market
   (`lib/fixaren/write.ts:1151`). For the customer's own pages it saves, in the item's sources, only the quoted words of sentences that
   contain a number, under `own: true` (`write.ts:1165-1172`); the full quote of every sentence that has one is also saved with the
   run, in `fix_runs.cost.sentenceChecks` (`write.ts:1162-1164`, `lib/fixaren/run.ts:892-893`), which this round did not collect.) The reader's reasons and `marking/target-3/instruction.md` ("`null` when the product saved
   none") repeat the builder's empty field; those files are left unchanged, and `marking/README.md` has a dated note.
9. **Ghost was read as the United Kingdom,** as in round 4. As section 1 says, the run is kept and the results say so.
10. **Only Fellow was asked the short-name question.** The protocol expected it for Fellow and said a question that does
    not come is recorded, not added by hand. Away, Bellroy, Ghost, Basecamp and Tally were saved as one-word names, so
    no short name applied.
11. **No late answers came to any first check** (snapshots A, B and C are the same), so the late-answer rules of
    section 3 were never used. In Fellow's week 2, three Gemini answers still being read were left out when the check
    was closed (a "Check now" check is closed when it is saved, section 3).
12. **The target-3 script was corrected after the reading** (see "Target 3"): the headline counts now go by
    `checkedAgainst`, so the 4 not-checked sentences are not counted as supported. The outcome did not change.
13. **The read-back after Fellow's short-name Yes was empty.** Right after the Yes, the driver's read-back of the
    names the next check is counted with (`brandCountedWith`, section 3 step 4) returned nothing
    (`data/runs.json`, `fellow-1.shortName.afterYesRead`). The counted names come from snapshots A, B and C instead,
    which all show `4:fellow|fellow products@fellowproducts.com` (counter 4; "fellow" and "fellow products" counted;
    the business's site after the "@").
14. **The deployed commit was not checked again just before the first run.** Section 2 asks for it. It was checked at
    18:28 UTC (`6c603a0a`, deployment finished 18:27:24 UTC, seconds from the run's log, not published), and Fellow's account was made at 18:53:36 UTC, 25 minutes
    later. No deployment was made in between, as far as the run knows.
15. **A scrub slip, fixed after the review.** The first scrub turned the counter label in the note of
    `fellow-1.shortName.afterYesRead` into "(role address at fellowproducts.com)", as if it were an e-mail address. It is
    restored in `data/runs.json` in the same form as the `brandCountedWith` fields, and `scripts/scrub.py` now keeps
    exactly the six counter labels of this round. The copy in the saved-data marker's packet (`marking/target-2/saved-data-marker/fellow-1/runs.json`)
    is left as the marker got it.

## What we learned

- **A date in a customer's line is ambiguous to someone checking it against the data.** The product shows the check's
  date in the market's time zone, and the saved data holds UTC times. Two careful markers read the same 14 lines in
  opposite ways. The next protocol should say which time zone a date is checked in; the product could also say it, or
  save the date it showed next to the UTC time.
- **Fixer's quotes that are not in a page's HTML probably load by script.** On Away's product pages and Tally's survey
  page the quoted words are missing from a plain fetch, and those pages load parts by script (an airline box, a
  testimonials widget). This is likely but not proven: the reader did not open the pages in a browser. Either way a
  reader cannot find the words in the page, so Fixer could quote only text that stands in the page's plain HTML, the
  rule it already uses for prices.
- **The next round must read `fix_items.sources` from the database** (the saved page text the protocol names). This
  round read Fixer's texts through the product's page data, which leaves the excerpt out, so 4 quotes could not be
  checked at all (deviation 8).
- **Fixer was "full" every week for three of six accounts** (Away, Bellroy, Tally): 3 texts waiting from day 1, so it
  wrote nothing in either week. With no owner approving texts, the weeks test Fixer only for Fellow, Ghost and Basecamp.

## Who did what

- **The run, the collection, the counting and the building of these files:** Claude Code, on Claude Opus 5.5, working
  for AI Brand Track.
- **The reference reading (target 1):** Claude Opus 5.5, in two separate sessions split by runs, that never saw the
  product's reading (instruction: `marking/reference/instruction.md`, appendix A).
- **The hand check of 20 answers:** Claude Opus 5.5, a separate session (`marking/hand-check/`).
- **The two line markers (target 2):** Claude Opus 5.5, one against the saved data and one against the answers and their
  reference reading, separate sessions (instructions in `marking/target-2/`, appendix B).
- **The sentence reader (target 3):** Claude Fable 5.2, a separate session (`marking/target-3/instruction.md`).
- **The results reviewer:** Claude Fable 5.2, four fresh sessions on 27 December 2026 (see the review status near the top of this README); the last verdict was "publish".

## Files

- **Data:** [`data/`](data/README.md): every answer word for word with engine and time (`answers.jsonl`,
  `weekly-answers.jsonl`, `second-asks.jsonl`), the saved data per run and week (`runs.json`, `weekly.json`), the
  snapshots (`snapshots.json`) and the product's yes/no without the text (`product-reading.jsonl`).
- **E-mails:** `results/emails-as-arrived/`, the 18 e-mails as they arrived, scrubbed, with `emails.json` (arrival time,
  subject and extracted text).
- **Reference reading and hand check:** `results/reference-reading.jsonl` (1,320 lines: 1,270 counted answers and 50
  second asks) and `results/hand-check-reading.jsonl`, with their inputs and instructions in [`marking/`](marking/README.md).
- **Target 2:** `marking/target-2/lines.jsonl` (the 995 lines), `results/target-2-marks-saved-data.jsonl`,
  `results/target-2-marks-answers.jsonl`, `results/target-2-final.jsonl` (both marks, reasons and the final mark),
  `results/target-2.json` (the counts) and `results/marker-questions.md`.
- **Target 3:** `marking/target-3/sentences.jsonl` and `texts.jsonl` (Fixer's texts with their quotes),
  `results/fixer-sentences-reading.jsonl` (the reader's marks) and `results/target-3.json`.
- **Results:** `results/target-1.json` to `results/target-6.json` and `results/engine-vs-product.json`.
- **Scripts:** [`scripts/`](scripts/README.md), for all six targets, and `scrub.py`. `scripts/scrub.py --check` finds
  nothing in any file of this folder except `PROTOCOL.md`, which is not checked (section 5).
- **Readability re-check:** `results/readability-recheck.txt`.
- **Database row ids** (`analysisId`, `fixRunId`, `huntId`, `itemId`) are kept, as round 4 kept `analysisId`: they name
  rows in the product's database and can be used only with that account's signed-in session or a signed link, and neither is published.

What the round cost is not published, here or anywhere.
