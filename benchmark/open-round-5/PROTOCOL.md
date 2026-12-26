# Open round 5: protocol (written before the run)

**Approved by the owner of AI Brand Track on 26 December 2026, before the run.**

This file is committed and pushed **before any part of open round 5 is run**. The commit time on GitHub is the proof.
After the run, results go in this folder next to this file. This protocol is not changed after the run has started (except
after a stopped first run, section 3); if the run had to differ from it, the results say where and why. A correction made
before the run starts is added at the end of this file with its date, and the old text stays.

Open round 5 tests **the whole AI Brand Track product** as a customer gets it, with the targets of
[open round 4](../open-round-4/PROTOCOL.md). Since round 4, the product was changed to fix round 4's findings (section 8).
This round checks those changes on businesses they were **not** tuned on, and fixes the weak points in how round 4 was
run (section 8). Inside AI Brand Track this round is called "round 6".

## 1. Businesses

These are well-known, real businesses that show up in AI answers:
- **None of them is a customer** of AI Brand Track. None was asked or told, and AI Brand Track has no relationship with any of them.
- **None of them sells AI visibility** or anything like AI Brand Track.
- **Nothing is sent to them.** Every e-mail the test makes goes only to AI Brand Track's own inbox (section 7).

**How they were picked:**
- **Can buy on the site:** a customer can buy directly on the business's own site. Three are online shops and three sell software subscriptions.
- **At least half are new, and untouched:** four of the six, and all four reserves, were never tested before and do not
  appear anywhere in the product's code, prompts or tests. Checked on 26 December 2026:
  - **Earlier rounds:** none of them is a tested business in any `PROTOCOL.md` or `README.md` under `benchmark/` (open
    rounds 1 to 4, the internal round of 22 December 2026). Some appear inside earlier rounds' saved AI answers, only as
    names an AI mentioned, never as a business that was tested.
  - **The product:** a search of the product's `lib/`, `app/` and `tests/` (main branch, commit `6c603a0a`) for each
    name, whole word, any case: Bellroy, Basecamp, Our Place, Tracksmith, Harvest (and getharvest), Toggl: 0 hits.
    Tally: 0 hits as a name (3 hits are a code variable named `tally`, which counts things). Away (and awaytravel): no
    hit as a name (the hits are the ordinary word, such as "while you're away").
  - **The product's `data/` folder too:** it holds two files. `data/SCOWL-Copyright.txt` is the word list's licence
    text and contains none of this round's names. `data/brand-name-words.ts` is a list of ordinary
    English words and places. It contains "away", "tally", "harvest", "ghost" and "fellow" (and "place"),
    and no other name of this round. **This list does affect counting:** a first word of a longer name that is on it is
    never counted on its own (that is why round 4 counted only "Fellow Products", F1). A one-word name is counted as the
    whole name (Ghost was counted this way in round 4). So if the product saves "Away Travel" or "Tally Forms" as the
    name, "Away" or "Tally" alone is counted only after the short-name question and a Yes (section 3), exactly as for
    Fellow. This is kept on purpose: it tests the F1 fix on two more businesses. The results say which name the product
    saved for each business.
  - **Dropped for this reason:** Allbirds (an example in the product's own prompts) and Fathom Analytics (a test case
    behind round 4's F1 fix) were in the first draft of this protocol and were replaced. Cal.com (a name in the product's
    tests) was dropped as a reserve.
- **The site can be read (new, round 4 finding F3):** the home page must answer a plain request with real text. The check is in the next table.

| # | Business | Site given to the product | Kind | Before |
| --- | --- | --- | --- | --- |
| 1 | Fellow | fellowproducts.com | Coffee equipment, online shop | Open round 4; after-the-round live test |
| 2 | Away | awaytravel.com | Luggage, online shop | **New** |
| 3 | Bellroy | bellroy.com | Wallets and bags, online shop | **New** |
| 4 | Ghost | ghost.org | Publishing and newsletters, subscription software | Open round 4; after-the-round live test |
| 5 | Basecamp | basecamp.com | Project management, subscription software | **New** |
| 6 | Tally | tally.so | Online forms, subscription software (free plan and paid plans) | **New** |

**Reserves (all new and untouched):**
- **Shops, in this order:** Our Place (fromourplace.com, cookware), then Tracksmith (tracksmith.com, running clothes).
- **Software, in this order:** Harvest (getharvest.com, time tracking), then Toggl (toggl.com, time tracking).
- **When a reserve is used:** only if a business cannot be run at all before its first check, for example when the product cannot read its site (as Tattly in round 4). A replacement is reported.

**Overlap with earlier work, said plainly:**
- **Fellow and Ghost** were in open round 4 and in the live test after it. Round 4's two biggest counting faults were
  found on them (round 4, F1 "Fellow Products" and F2, the ghost.io blog), and the product's code and tests now name
  them because of those fixes. Ghost is also in Fixer's code (`lib/fixaren/write.ts`, `lib/fixaren/run.ts`) and in
  Fixer test files (`tests/fixtures/round5/ghost-pricing-*`), from the Fixer fixes after round 4 (F4). They are kept on purpose, to see whether the fixes hold in a full round. Their results
  can be compared with round 4. They are not a test of new businesses.
- **Ghost was read as the United Kingdom in round 4** (its site says `en-gb`). If that happens again, the run is kept and the results say so.
- **Away, Basecamp and Tally are also ordinary words** ("away", "base camp", "a tally"). That is on purpose: it tests that the count tells the business from the word.
- **The four new businesses** say how the product does on businesses nobody tuned it on.

### The readability check (26 December 2026)

Done by Claude Code for AI Brand Track, free: a plain `curl` request with a normal browser user agent, from AI Brand
Track's test network, no product and no paid service. The script is [`scripts/readability-check.py`](scripts/readability-check.py).
"Main text" = words left after scripts, styles, the page head, menus, header and footer are removed.

**A site passes when** the home page answers HTTP 200 with the business's own page (not a bot-check page such as
"Verifying your connection..." or "Just a moment..."), with **at least 150 words of main text** (`MIN_WORDS` in the
script, shown as `textpass`), and the site sells on its own pages (a shop with products, or a pricing page with paid
plans). How many tries must pass:
- **A new business:** every try, at least 5 tries.
- **A business kept from round 4 to test a fix made after round 4:** either the rule for a new business (every try, at
  least 5; Ghost passes this way, 10 of 10), or at most 1 bot-check page in at least 12 tries (Fellow, 18 of 19), and in both cases
  every try of the re-check before the start (below). This only lets a business stay whose result is needed to test a
  fix; it is never used to pick a new business.

**Where the numbers come from:** "Main text" and the pricing pages come from one run of the published script at
15:43 UTC (home pages, then each software business's pricing page). That run is the last try in each row. The shops'
product counts come from the published script's run with `--shop` at 13:27–13:28 UTC; at 15:43 the shops' public product
lists answered with a bot-check page (after many requests that day), so they are not counted from that run. The earlier
tries were made with earlier drafts of the same check (the same request) and count only for "Result". Nothing in the
table was counted by hand.

**How a bot-check page is found:** by its title ("Verifying your connection...", "Just a moment...", "Vercel Security
Checkpoint" and the like), and, since 15:56 UTC, also by known markers in the page body (Cloudflare, PerimeterX, Vercel
and DataDome challenge code). The tries before 15:56 used the title only. At 15:56 UTC the script with the body check
was run once more on all ten: none was a bot check, and the main-text counts were the same as at 15:43; Field Notes and
Baggu were flagged, as expected. That extra try is not in the table's counts. **The limit:** a bot check with a normal
title and no known marker would not be caught by the script; the 150-word line and the business's own title are then
the only guard, and the product's own read before each first check (section 3) decides in the end.

| Business | Tries (UTC, 26 Dec 2026) | Result | Main text (15:43) | Sells on its own site |
| --- | --- | --- | --- | --- |
| Fellow (kept) | 19, 12:47–15:43 | 18 × HTTP 200 with the page; **1 × a "Verifying your connection..." page (about 12:47)** | 1,042 words | Shop: the public product list gave 250 products at 13:27 (the most one request returns) |
| Away | 8, 13:16–15:43 | 8 × HTTP 200 with the page | 1,086 words | Shop: the public product list gave 250 products at 13:27 |
| Bellroy | 24, 12:47–15:43 | 24 × HTTP 200 with the page | 345 words | Shop: 45 product links and a cart on the home page |
| Ghost (kept) | 10, 12:47–15:43 | 10 × HTTP 200 with the page | 663 words | Pricing page (ghost.org/pricing/): title "Ghost(Pro) - Official managed hosting for Ghost", prices shown |
| Basecamp | 10, 12:47–15:43 | 10 × HTTP 200 with the page | 855 words | Pricing page: title "Basecamp — Pricing", monthly prices shown |
| Tally | 15, 12:47–15:43 | 15 × HTTP 200 with the page | 1,636 words | Pricing page: title "Tally Pricing \| Free Form Builder with Unlimited Responses", prices shown |
| Our Place (reserve) | 8, 13:16–15:43 | 8 × HTTP 200 with the page | 260 words | Shop: the public product list gave 124 products at 13:27 |
| Tracksmith (reserve) | 11, 13:16–15:43 | 11 × HTTP 200 with the page | 338 words | Shop: 9 product links and a cart on the home page |
| Harvest (reserve) | 6, 15:41–15:43 | 6 × HTTP 200 with the page | 804 words | Pricing page (getharvest.com/pricing), prices shown |
| Toggl (reserve) | 6, 15:41–15:43 | 6 × HTTP 200 with the page | 1,780 words | Pricing page (toggl.com/pricing), prices shown |

- **Fellow, said plainly:** one try of 19 got a bot-check page, so Fellow passes only under the rule for a kept
  business. In round 4's live test Fellow's site also answered a later quote check with a bot check. Fellow is kept
  because the product read it in round 4 and in the live test, and because it is the test of the F1 fix. Since round 4
  the product treats such a page as a refusal and tries once more (round 4, after the round, fix 4). If the product
  still cannot read Fellow, Our Place replaces it.
- **Checked and not picked:** Tattly (22 words of main text by this script, under the line; round 4's README says 11 words, which is the product's own reading of the page, a different measure; the cause of round 4's F3, which this check would have caught),
  Brooklinen (1 try of 13 got a bot-check page; as a new business it must pass every try), Ridge (HTTP 403), Bombas
  (HTTP 429), Field Notes (HTTP 403, "Just a moment..." on 5 of 5 tries), Peak Design (105 words of main text, under the
  150-word line), Baggu (HTTP 429, "Vercel Security Checkpoint", 3 of 3 tries). Allbirds, Fathom Analytics and Cal.com
  passed the check but are not untouched (above). Readwise passed too and was not needed.
- **Checked again just before the start:** the six and the reserves are checked once more with the published script, 3 tries each, and the result is written in the results.
  - Every try must pass, for new and kept businesses alike.
  - If a try fails, the business gets one more re-check of 3 tries 10 minutes later.
  - If that fails too, its reserve replaces it before the start (the reserve must pass the same re-check), and a correction is written in section 9.

## 2. Market, questions, dates, code

- **Market:** United States, English, as the product reads it from the site. If it reads another market for a
  business, the run is still kept and the results say so.
- **Questions and competitors:** we do not write them. The product's own question step proposes them, and we accept them
  unchanged ("These are right"). All of them are published with the results.
- **Dates:** the round starts after this file is on this repository's main branch. The start time is written in the
  results, and each answer is published with the time it was saved.
- **Code, frozen:**
  - **The product:** commit **`6c603a0a`** of the product's main branch (merge of its pull request 132, 26 December 2026), the main-branch commit when this was written.
    - Staging is fast-forwarded to exactly `6c603a0a` (fast-forward only) before the start, and the commit of the staging deployment is checked just before the first run and written in the results.
    - If the product's main branch moves after this is written and before the start, staging is not moved: a dated correction in section 9 names the new commit and what changed first.
  - **This engine:** its counting code is frozen at merge **`243a012`** (the last change to `src/` is `c1bee39`, "Counter 4", round 4 F2; on 26 December 2026 `git log -- src` on main shows no later change).
    - The round uses the engine's main-branch commit at the start, named in section 9 before the start. It is accepted only if `git diff 243a012 <that commit> -- src package.json` is empty; otherwise a correction says what changed first.
  - **No change while the round runs:** no code is changed on staging, on the product's main branch or on this engine's main branch until the last check of the round is saved (a stopped first run is the only exception, section 3).
- **The daily check at 06:00 UTC:** the product's own daily round of weekly checks runs at 06:00 UTC. Moved weeks make an
  account look due, so a real weekly check could start on its own. No step of the round runs between 05:45 and 06:15
  UTC. If the round is not finished by 05:45 UTC, every `or5` account's weekly check is paused with the product's pause
  button before 06:00 and resumed after 06:15 (both reported), and any check that started on its own anyway is reported.
  In particular, no account is left with its clock moved back but its "Check now" not yet run across 06:00 UTC: a week
  is moved only if its "Check now" can start before 05:45.
- **After the round:** when the last check of the round is saved, every `or5` account's weekly check is paused with the
  product's pause button. Nothing is deleted.
- **Balances before the start:** the balances of the paid services the product uses are read before the start:
  - DataForSEO, Anthropic, OpenAI, Perplexity, Firecrawl and Resend.
  - If they are not enough for the whole round, the round does not start.
  - If one runs out during the round, the round stops and the results say so.
- **Cost limit:** a cost limit set before the start, not published.
  - The cost is measured with the script `scripts/round-cost.ts` in the product's repository, over every saved cost row of every account of the round.
  - It runs **before every step** (every new account, and every moved week), with a reserve for the expected cost of the next step.
  - The round stops if the measured cost plus that reserve would pass the limit. Steps not yet started are not started, and the results say which ones.
  - If an account's cost cannot be read, that counts as a stop too.

## 3. How a run goes

One run = one new customer account, from an empty start, the way a customer does it:

1. **Create the account.** Use its own address in AI Brand Track's own inbox, with the new prefix `or5`: `hello+or5-<business>-<n>@aibrandtrack.com`
   (for example `hello+or5-fellow-1@aibrandtrack.com`). Every e-mail the product sends the account lands in hello@aibrandtrack.com.
   Start the $9 trial in the payment system's test mode (no real money moves).
2. **Give the site.** Accept what the product understood, its questions and its competitors, unchanged. Keep the AI
   employee's default name (Tracy). Leave the weekly check on.
3. **Start the first check** ("These are right" on the competitors). The product then runs the check, then Fixer, then
   Source Hunter, by itself.
4. **The short-name question.** If Watcher asks "Do AI answers call you "X"?", we answer as the business would. The answers are decided here in advance:
   - **Yes, only to exactly these words:** "Fellow" for Fellow, "Away" for Away, "Bellroy" for Bellroy, "Ghost" for
     Ghost, "Basecamp" for Basecamp, "Tally" for Tally; for the reserves, "Our Place" for Our Place, "Tracksmith" for
     Tracksmith, "Harvest" for Harvest, "Toggl" for Toggl. Each is the name the business uses for itself.
   - **No:** any other proposal, for example "Our" or "Place" for Our Place, or "Fellow Products".

   The question is answered as soon as it is shown. Whether it was asked, and the answer, are recorded. If the product
   does not ask, that is recorded too, and nothing is added by hand. For Fellow, round 4's F1 fix says it should ask.
   After a Yes, the driver reads the account back and saves the names the next check is counted with (the check's
   `brandCountedWith`), to show that, for example, "Fellow" is now counted. The results publish it.
5. **Tracy's questions to the owner.** If Tracy asks the owner a question in the app, we press **Skip**. We never make up an answer for a business we do not run. Each question and the Skip are recorded.
   - **New (round 4, deviation 6, the driver script hung once after a Skip):** after each Skip, the script reads the
     account's state again from the product instead of waiting on the page, with a time limit of 10 minutes per step.
     If it hits the limit, it is stopped, the data is read from the product, and that is reported with the run. The
     product is never changed to get past it.
6. **Save everything** the product shows and stores for the account:
   - every answer word for word, with engine and time;
   - the count;
   - **Tracy's view and her two chip replies ("What changed?", "Show me the numbers") right after day 1, before the next run's first check starts** (new: round 4, deviation 5, lost them for three runs), each with the saved first check as it was at that moment (a snapshot);
   - Fixer's texts with their sources, and why each question got no text;
   - Source Hunter's pages, drafts and listing sites, and why each cited page got no e-mail;
   - the day-1 e-mail and the weekly e-mails as they arrived (section 7);
   - how each page read by Fixer and Source Hunter ended;
   - the times.

   **Late answers to a first check (product code at `6c603a0a`):** a job that runs every 10 minutes adds late ChatGPT
   and Gemini answers to a saved first check for up to 24 hours. So "X of Y" can truly change between Tracy's view, the
   day-1 e-mail and later. To mark each line against what was true when it was shown, the saved first check is kept
   as snapshots, each with its `lateReads` state and every answer's saved time:
   - **snapshot A**, when Tracy's view after day 1 is saved;
   - **snapshot B**, when the day-1 e-mail arrives (read within 10 minutes of its received time);
   - **snapshot C**, just before the account's clock is moved for week 2.

   **A Yes to the short-name question counts every saved check of the account again** with the short name (product code
   at `6c603a0a`, `lib/short-name.ts`). So each snapshot records whether the question was answered by then, the answer
   and its time. Lines are marked against their own snapshot, counted as it was then. Target 1 uses each check as it was
   captured (snapshot C for a first check). The product works out whether to ask from the current check each time
   Tracy's page loads, so the question can come late (after late answers, or after a weekly check), after C. If a
   Yes comes after a check was captured, that check is still counted as captured; the Yes, its time and which saved
   checks the product counted again are reported separately.

   A run is not finished until all of this is saved. Anything that could not be saved is written down at once, with the reason.
   If Tracy's view or a chip reply is missing anyway, its lines are reported as **not marked** in target 2 and count as
   not met; they are never rebuilt from a later view.

**One run per business**, 6 runs in all. **The first checks start at least 5 minutes apart**, one at a time, in this order:
Fellow, Away, Bellroy, Ghost, Basecamp, Tally.

### One business first

Fellow is run first, alone. The other 5 runs start only if it went well. "Well" means only that the product worked as a whole, **not** that any target was reached:
- the first check finished and the product showed a result;
- Fixer and Source Hunter each ran their day-1 run and saved it (a saved run with 0 texts counts);
- the day-1 e-mail arrived in hello@aibrandtrack.com within 30 minutes after the first check finished, **and it was exported from the inbox as the original `.eml` (section 7)**, which also shows the export works. This needs the owner, or a session with read access to the inbox, to be present during Fellow's run; the other runs wait until the export is done;
- Tracy's view after day 1 was saved;
- no e-mail went to anyone else;
- no paid service ran out, and no call finally failed (after the product's own retries) on AI Brand Track's own key or quota;
- the first run's measured cost stayed within a limit set before the start.

**If Fellow cannot be read** and never reaches its first check, Our Place replaces it (section 1) and is run first, alone, by the same rules. That is reported.

**If it did not go well:**
- The round stops there and counts as **not started**. Nothing else is started, and the first run is published in full with the reason.
- The round goes on only after a dated correction in section 9 says what changed, including a new product commit if the code was fixed.
- The stopped first run then does not count, and the first business is run again on that code.

**Nothing is edited, retried or picked.** A run that fails is reported as failed. A run may be started again only if it never reached the first check because of the test itself; that is then reported.

### The two moved weeks

Every account gets **two weekly checks**, in order, after all six first checks are done:
1. **The staging tool** moves the account's clock back 7 days. It works on staging only and on test accounts only. It moves the saved times of every check of the account (not only the last), and of its Fixer and Source Hunter runs, so the product sees a week as gone by. So the saved times change at every move: the times published with the results come from the snapshots and saves made before each move, not from the product's rows afterwards.
   - **Snapshot first:** snapshot C of the account's first check (section 3, step 6) is saved just before this.
   - **Known limit:** the job that adds late answers looks only at checks saved in the last 25 hours, by their saved
     time, and gives up a first check's late answers after 24 hours. Moving the clock makes the first check look 7 days old, so late answers that had not come by then are never
     added. In a real week they could still come for up to 24 hours. This concerns only the first check: a weekly
     check started with "Check now" is closed when it is saved, and nothing is added to it later. What was still
     waiting at the move is listed per account from the snapshot.
2. **"Check now"** (the button's label on Tracy's page; round 4's protocol called it "Run now"; it calls the product's `POST /api/monitors/<id>/run`) starts the weekly check. The product then runs Fixer and Source Hunter the way it does in a real week, by its own rules.
3. **Wait for the saved result (new, round 4 deviation 4).** The test does not rely on one long call. After "Check now" it
   reads the account's saved data again every minute, for up to 30 minutes, until the weekly check (its row in
   `brand_analyses`), Fixer's weekly run (`fix_runs`) and, when due, Source Hunter's run (`source_hunts`) are saved.
   What is still missing after 30 minutes is reported as missing for that week, with the time of the last read. The
   next week of that account is not started before this.
   - **The weekly e-mail of a "Check now" check goes at once and is never held** (product code at `6c603a0a`: "Check now"
     runs the check as one a customer is waiting for, and only a check that nobody waits for holds its e-mail for late
     answers). "Sent" means `briefingSent` is true in the answer to the "Check now" call; the product saves no "sent" field
     for it, so the answer is kept. If the answer is lost (as in round 4, deviation 4), the inbox decides: the e-mail is
     sent if it arrived.
   - **Known limit, said plainly:** a "Check now" week is not the same as a week the product starts by itself at 06:00
     UTC. It does not hold the e-mail for late answers, and it does not wait for the slow reads made for real addresses.
     So the moved weeks test the weekly check as a customer gets it after pressing "Check now", not exactly the scheduled
     one.
   - **A check the product starts by itself** (the 06:00 UTC run) is avoided by the 06:00 rule (section 2). If one
     happens anyway, it is a deviation and reported. Such a check can hold its e-mail for up to 60 minutes, sent by a job
     that runs every 10 minutes, with an hourly back-up send 30 minutes after the hold ends; for it the test waits up to
     150 minutes (the hold of up to 60 minutes, the back-up's 30 minutes after it, and up to an hour until the hourly
     back-up runs), does not move that account's clock before the
     saved check's `analysis_data.lateReads.weekly.mailDone` is true (moving the clock makes the check look older than
     24 hours, and the product then gives the e-mail up), and counts the e-mail as sent only if `mailDone` is true,
     `mailGaveUp` is not true, and it is in the inbox. A given-up e-mail counts as not sent, and its lines are "not
     marked" (target 2).
4. **Week 3:** the same again, 7 more days back.

This gives each business two weekly checks and two weekly e-mails to check (targets 2 and 5). The cost stop (section 2) runs before every week. A week the stop prevents is reported as not run.

## 4. The targets

The six targets of round 4. The pass marks of targets 1, 4, 5 and 6 are the same. Target 2 adds one requirement and
target 3 counts headings on their own (both said below and in section 8). What else is new is how some targets are
checked; each change says why.

### Target 1: we count right
- **What is compared:** the product's own reading "names the business: yes/no" against a reference reading, for every
  answer it counts (first checks and weekly checks).
- **Reference reading:** Claude Opus 5.5 in separate sessions that never see the product's reading (section 6), with
  the instruction in appendix A.
  - **New:** appendix A is round 1's instruction word for word plus one rule: words that stand only in image alt text
    do not count. The product and this engine have not read alt text since round 3 (round 3, F2). In round 4 that one
    difference caused all four Wool& differences and 15 false or partly true lines (round 4, F5). The rule makes the
    reference read the answer the way a person sees it.
- **Which answers are counted:** for each first check, the answers in snapshot C (the last snapshot before the clock is
  moved); for each weekly check, the answers saved when its week ended (just before the next move, or at the end of the
  round). Answers that came after a line was shown count here, but a line is marked against the snapshot of its moment
  (target 2).
- **Target: 100 %.** Every difference is published word for word.
- **Hand check:** 20 answers, picked as before, with the **seed 20261226**.
- **Engine and product give the same number:** this engine, at the commit written in section 2, counts every saved answer
  again. **Target: the same yes/no on every answer, and the same "named in X of Y" in every run and every week.**

### Target 2: only the truth
- **What is checked:** every line the customer is shown after the first check:
  - Tracy's messages in the app and her two chip replies, after day 1 and after each weekly check;
  - the day-1 e-mail and both weekly e-mails, **as they arrived** (section 7), all three the same way: the subject, every
    sentence and point, and the footer's reason "You get this because the weekly check is on." (it states that the
    weekly check is on, so it is marked). Buttons and date lines are left out.
  - **Fixed parts of an e-mail, marked n/a if present** (appendix B): the employee's name ("Tracy") at the top, a "[TEST] " before the subject, "AI Brand Track ·"
    at the start of the footer, "Unsubscribe" with its link, "To stop these emails, write to hello@aibrandtrack.com.",
    and the sender's postal address. They are text of the sender, not claims about the check. None of them is expected
    in every e-mail (checked in the product at `6c603a0a`: real day-1 and weekly e-mails carry no "[TEST] " prefix, which only the
    test tools add; an account with a user id gets "Unsubscribe" with its own link in place of "To stop these emails…";
    the postal address is printed only in e-mails that ask for it, not in day-1 or weekly e-mails).
- **Which saved data a line is marked against:** the snapshot of the moment it was shown. Tracy's view and chip replies
  after day 1 are marked against snapshot A, the day-1 e-mail against snapshot B (section 3, step 6). A weekly line is
  marked against the weekly check as saved when the line was saved or the e-mail arrived. The marker against the saved
  data gets every snapshot, each labelled with its time. A number that differs between snapshots is true if it matches
  the snapshot of its own moment.
- **How:** each line is marked twice, by separate sessions (section 6):
  - against the data the product saved for that account;
  - against the answers themselves, as read by the reference reading.
- **The marks (new, round 4 deviation 2):** true, partly true, false, **not settled**, or **n/a** (the line states no fact). The instruction is in appendix B and is the same for both markers from the start.
  - "Not settled" is for a line the marker's material cannot settle (for example a Fixer or Source Hunter line, for the marker against the answers). It is never used to avoid a hard call.
  - **The final mark** is the worse of the two settled marks, in this order from worst: false, partly true, true. A line settled by only one marker gets that marker's mark. A line that neither marker can settle is reported as "not settled by either" and counts as not met.
  - **n/a:** a line both markers mark n/a is n/a and does not count. If one marks n/a and the other gives a mark, the
    line is treated as a claim and gets the other mark (n/a and true = true; n/a and false = false; n/a and not settled
    = not settled by either). Every such split is listed.
- **E-mail lines without an export** (section 7), and Tracy lines whose view was not saved (section 3), are reported as "not marked", never marked from a preview or a later view, and count as not met.
- **Target: 0 false, 0 partly true, and 0 lines not marked or not settled by either.**

### Target 3: Fixer's sentences have a source
- **The rule:** every sentence Fixer wrote and the product shows names a page and quotes words from it.
- **Headings, decided before the start (changed from rounds 1 to 4):** a Fixer text's heading is the customer's question
  (for example "What comes in each delivery?"). It makes no claim and can never have a source. In rounds 1 to 4 headings
  were counted as sentences without a source, so target 3 could never be met (round 4: 86 of 100, all 14 misses were
  headings). In this round headings are counted and reported on their own, and they are not counted as sentences
  without a source. A heading that does make a claim (it states a fact, not a question) is counted as a sentence. The
  sentence reader decides this per heading by one rule, written in its instruction before the start: "A heading is a
  claim if it says something is so (for example 'Our bags are made in Portugal'); a question or a topic name ('What
  comes in each delivery?', 'Pricing') is not." Every heading and the reader's decision are published.
- **Target: 100 %** of the sentences that are not headings.
- **The separate reader:** reads every Fixer sentence against its saved quote and marks it supported, partly supported or not supported.
  - **The live check:** for each quote, the reader fetches the cited page from AI Brand Track's test network and looks for the quote.
  - **A quote our own network cannot check** is one whose page answered the live fetch with a bot-check page (such as
    "Verifying your connection..."), a refusal from our own network proxy, or no answer within 30 seconds. Such a quote
    is checked instead against the page text the product saved, and is reported per quote as "checked against saved
    page text".
  - **"Saved page text" is exactly:** the `excerpt` of that page in the Fixer text's `fix_items.sources` (for an outside
    page, the first part of the page as Fixer read it, at most 1,500 characters), and `fix_items.before` (the excerpt of
    the customer's page the text is for). The product does not save whole pages.
  - **Not found in the excerpt:** a blocked quote that does not stand in that saved excerpt counts as **"not checked"**:
    listed, and not counted as supported. The same goes for a quote from the customer's own page whose only saved text
    is the quote itself (the product saves only the quoted words for the customer's own pages): checking a quote against
    itself checks nothing.
  - Round 4 did not do this: 20 of its quotes could not be fetched and were left as "could not be fetched"; saved page
    text was used only in the live test after the round.
  - Target: 0 sentences not supported, with the partly supported ones and the "not checked" ones listed.

### Target 4: delivery
- **4a. Fixer:** at least 2 Fixer texts in every run (day 1).
  - **Said honestly before the start:** a miss is likely. Fixer would rather write fewer texts than one with a sentence
    it cannot back with a quote, and in round 4 it wrote fewer than 2 for Ghost (0) and Baggu (1). A miss is reported
    with Fixer's saved reason per question; the truth rules are not loosened to meet 4a.
  - Also reported, with no pass mark: the texts per weekly check, and per question why there was no text.
- **4b. Source Hunter:** every good page gets an e-mail draft, at most 10. Exactly as in rounds 3 and 4, with the same formula on the day-1 hunt (`trigger` = `day1`):
  - **good pages** = `draft_count` + `leftOut.counts.over_draft_cap` + `leftOut.counts.no_time_to_draft` + `leftOut.counts.draft_failed`.
  - **Target:** `draft_count` = the smaller of (good pages, 10), with at least 1 good page.
  - **A run with 0 good pages** is reported on its own.
  - **A hunt that could not look**, or that has no saved row, is a miss.
  - **The old target** (at least 2 drafts) is reported next to it.

### Target 5: stability
- **The same questions:** each weekly check asks the same questions as the first check, word for word: 15 of 15 (or all of the account's questions), in both weeks.
- **Measured, no pass mark:** how the named share moves from day 1 to week 2 to week 3, per business.
- **Not measured this round:** the named share between three new accounts of the same business (one account per business, as in round 4).

### Target 6: speed
- **What is timed:** from the click on "These are right" under the competitors to the first result the product shows, or the short-name question that comes before it.
- **Target: under 5 minutes in every run.**

## 5. What is published after the run

In this folder:
- every answer word for word, with engine and time;
- the reference reading of each answer;
- the product's own yes/no per answer without the answer text (`data/product-reading.jsonl`, the first marker's material);
- the outcome per target, with Fellow and Ghost compared to round 4;
- **the counting scripts for all six targets** (new: round 4 published scripts only for target 1 and engine = product, and counted targets 2 to 6 "by the counts given in this README"):
  - `scripts/target-1.py`, `scripts/engine-vs-product.ts` and `scripts/pick-hand-check.cjs`, as in round 4;
  - `scripts/target-2.py` (final marks and counts), `scripts/target-3.py`, `scripts/target-4.py`, `scripts/target-5.py` and `scripts/target-6.py`;
  - `scripts/scrub.py`, which removes what is listed below.

  The scripts produce the targets' numbers (the "Met?" table and the per-run tables) from the published files. The
  scripts for targets 2 to 6 are written before the marking starts. Anything else in the results that is counted by
  hand (for example a count read from the product's screen) is marked as counted by hand, with the date.
- who or which model judged what;
- the hand-check file;
- Fixer's texts with their quotes and the reader's marks;
- **the e-mails as they arrived**, exported and scrubbed (section 7), with the time each arrived;
- what was not reached.

**Removed from the published data and results files (the scrub list), as in round 4.** `scripts/scrub.py` removes
exactly these, and `scripts/scrub.py --check` looks for exactly these; the two lists are the same:
1. **AI Brand Track's own costs:** money amounts the product logged as cost, token counts and credits (Source Hunter's
   `cost` keeps only its count of calls and page reads). Prices that a business, an AI answer or a Fixer quote states
   are not costs and stay word for word.
2. **Keys and tokens:** API keys, secrets and token values, wherever they stand.
3. **Login and session details**, and account ids.
4. **Approve and fix links**, link signatures and tokens inside links, and unsubscribe links (a link is kept as its site
   address only, or removed).
5. **The test server's address.**
6. **Test-inbox addresses** in data and e-mails: each full address is replaced by the run's label, written as
   `[test inbox: <business>-<n>]` (for example `[test inbox: fellow-1]`).
7. **Third parties' e-mail addresses** outside the answers' own text (written as "(role address at domain)").
8. **The sender's postal address**, if an e-mail carries it (written as "(postal address)").

**Kept, as round 4 kept them, and not flagged by the check:** AI Brand Track's public support address
hello@aibrandtrack.com where the product shows it to a customer; the word "token" (or "key") where it is ordinary text in
an AI answer or a quote (for example "an access token" in an answer about calendar tools), as long as no token value
stands with it; and the answers themselves, word for word.

This protocol (`PROTOCOL.md`) is not scrubbed and not checked: it names the account prefix and the trial price on
purpose. Before anything is pushed, `scripts/scrub.py --check` runs on every other file in this folder and must find
nothing from items 1 to 8. The results reviewer checks it again.

**On AI Brand Track's site, after the run:**
- The outcome is also published on the site's page "How we test ourselves" (aibrandtrack.com/test-rounds) and on its methodology page (aibrandtrack.com/methodology), as an open benchmark, the same way as earlier open rounds.
- Both pages link to this folder, so every number can be checked here.
- What the round cost is never published, here or there.

## 6. Who does what

- **The run, the collection and the counting:** Claude Code, working for AI Brand Track (model named in the results).
- **The e-mail export (section 7):** the owner of AI Brand Track, or a session the owner gives read access to the inbox.
- **The judge models, said explicitly:** the reference reading and the two line markers are Claude Opus 5.5, as in rounds 1 to 4, so that their reading can be compared with earlier rounds. The other readers and the results reviewer are separate Claude sessions whose model is named in the results.
- **The reference reading (target 1):** Claude Opus 5.5 in separate Claude Code sessions.
  - They see the business, its site and the answers, never the product's reading.
  - Each session gets the instruction in appendix A, word for word.
- **The line marks (target 2):** Claude Opus 5.5 in separate sessions, one against the saved data and one against the answers.
  - Each marker gets all its material at the start, and the instruction in appendix B, word for word.
  - **The marker against the saved data gets only the saved data and the exported e-mails**, never the answers (new: round 4, deviation 3). "The saved data" is exactly these files, per account:
    - `data/runs.json` and `data/weekly.json`: what the product saved for day 1 and each week (the counts, Tracy's view
      and chip replies, Fixer's runs and texts with their sources and reasons, Source Hunter's runs, pages and drafts,
      how each page read ended, the answers to the "Check now" calls (with `briefingSent`), the times);
    - `data/snapshots.json`: the first check's snapshots A, B and C (section 3, step 6), each with its time, its counts,
      its `lateReads` state and every answer's saved time and the product's yes/no, without answer text;
    - `data/product-reading.jsonl`: per answer, its id, run, week, engine and question, the product's yes/no and the
      cited pages' addresses, without the answer text;
    - the exported e-mails (section 7).
  - **The marker against the answers gets the answers, the reference reading and the exported e-mails.**
  - The session that did the run gives the markers nothing after their first mark: no new material and no clarification.
    If a marker asks, the question and the fact that it was not answered are published. If a line is marked twice
    anyway, both marks and the reason are published.
- **The sentence reading (target 3):** a separate Claude session (model named in the results).
- **The results review:** a separate reviewer (another Claude session that did not do the run) checks the results, the scripts and the scrub against this protocol before they are published.
- **The spot check of 20 answers:** a separate AI reader, not a human.

Claude also wrote much of the product it checks here. That is why the answers, the hand check and the counting code are
published: anyone can count the published answers again with this engine.

## 7. E-mails and Approve (the e-mails are marked in target 2)

- **The day-1 e-mail and both weekly e-mails are sent for real**, only to AI Brand Track's own inbox (hello@aibrandtrack.com).
  - Each account's own address is a plus address of that inbox (section 3), and the product sends to it as it does for any customer.
  - **Practice before the start:** the staging test-send tool cannot send to a `hello+or5-…` address (it accepts only one
    fixed private address). So the export is practised on an e-mail already in the inbox: one of round 4's e-mails to a
    `hello+or4-…` address is exported as the original `.eml`, and the extraction script of step 6 below is run on it. If
    either fails, the round does not start until it works. The practice e-mail is not marked.
- **No e-mail goes to anyone else:** no business, editor or site owner.

### The e-mails as they arrived (new, round 4 deviation 1)

In round 4, all 18 e-mails arrived, but the marked text was a preview fetched later by the test script, and only 2 of 18
bodies were read in the inbox. A preview is built again from the account's state at the time it is fetched, so it can
differ from what was sent. This round marks only the e-mail that arrived:

1. **Who exports:** the owner, from the inbox hello@aibrandtrack.com. If a Claude session is given read access to that
   inbox, it may do the export instead, and the owner checks the count.
2. **What is exported:** each e-mail of the round as a whole file, as it arrived: the original message (`.eml`, "show
   original" or "download message"), with every header, the received time, the full HTML and the plain-text body. A
   screenshot or a copied text alone is not an export.
3. **When:** an e-mail that has arrived does not change, so there is one deadline: every e-mail is exported before any
   marking starts. The one exception is the first run's (Fellow's) day-1 e-mail: it is exported before the other runs
   start, as a gate that shows the export works (section 3).
4. **Where it goes:** a private folder of AI Brand Track's (not in git), one file per e-mail, named
   `<run>-<day1|week2|week3>.eml`. The session that runs the round lists every file with its received time and size.
5. **Count check:** the round expects 18 e-mails (6 day-1 and 12 weekly). **Only these 18 are marked in target 2.** The
   round 4 practice e-mail is also exported, but only to show the export works; it is not marked. Any other e-mail the
   product sends to an `or5` address (for example an address check, a trial reminder, or a Source Hunter e-mail on
   day 1 or in a moved week) is exported and listed with its subject and time, but not marked. The product keeps no
   saved send log (a send is only written to the server log), so the list of exports is matched against the inbox
   (subject and received time) and against the saved checks: one day-1 e-mail per account, and one weekly e-mail per
   saved weekly check. Every e-mail to an `or5` address has an export, and every saved check has its e-mail, or the gap
   is reported.
6. **What the markers get:** for each export, the subject and **the HTML part, the one a mail program shows the
   customer**, turned into text by a script that does not change the words (tags removed, line breaks kept), with nothing
   else added. The script leaves out, by one rule: the button (the link drawn as a button, with its label) and the date
   line (the smaller line under the message that gives the check's date). Everything else stays. The script and its
   output for every e-mail are published. The plain-text part is not marked; it holds the same message, but writes the
   button as "label: link".
   The first line, the employee's name ("Tracy"), is n/a (appendix B). The test script's preview (`/api/dev/send-test-mails`,
   `preview: true`) is **not used** for marking in this round.
7. **What is published:** each export, scrubbed (section 5), as `results/emails-as-arrived/`: received time, subject and
   body text. Headers that show addresses or the test server are removed.
8. **When an export is missing or broken:** that e-mail's lines are reported as **not marked** (target 2), with the
   reason. They are never replaced by a preview, a copy from memory or an e-mail of another account.

**What counts as a deviation (reported in the results):** Fellow's day-1 e-mail not exported before the other runs
start; an e-mail with no export when the marking starts; an export that does not match the inbox, or a saved check without its e-mail; any marked text
that is not taken from an export; and any e-mail that went to an address outside AI Brand Track's own inbox.

### Approve: not tested in this round

- The product never sends a Source Hunter draft by itself; only "Approve and send" does.
- **"Approve and send" is not tested in this round**, decided before the start. The staging tool that changes a draft's
  recipient (so that Approve can be pressed without mailing an editor) accepts only one fixed private address, stored
  in the product's code only as a hash. It is not an address of AI Brand Track's shared inbox, so the e-mail could not
  be exported and published like the others. The product's code is not changed for the round (section 2).
- So no draft is approved and no Source Hunter e-mail is sent. That it was not tested is said with the results, as in
  rounds 3 and 4. It is not a target.
- Publish (WordPress) is not tested.

## 8. What differs from round 4

**What round 4 got wrong in its method, and what this round does about it:**

| Round 4 | This round |
| --- | --- |
| Deviation 1: the e-mail text marked was a preview fetched later; 2 of 18 bodies read | Every e-mail exported from the inbox as the original `.eml` before marking; only exports are marked; a missing export is "not marked" (section 7) |
| Deviation 2: the instruction said "partly" for lines the answers cannot settle; 111 lines marked twice after a clarification | "Not settled" is in the instruction from the start (appendix B); no clarification after the first mark (section 6) |
| Deviation 3: the marker against the saved data read the answers too | That marker gets only the saved data and the e-mails (section 6) |
| Deviation 4: three weekly checks had no saved response after a 300 s call | The test reads the saved data every minute for up to 30 minutes; if the "Check now" answer is lost, the inbox decides whether the e-mail was sent (section 3) |
| Deviation 5: Tracy's day-1 view missing for three runs | Saved before the next run starts; part of "went well"; if missing anyway, its lines are "not marked" and count as not met (section 3) |
| Deviation 6: the driver script hung once after a Skip | After each Skip the script reads the account from the product, with a 10-minute limit per step (section 3) |
| Deviation 7: "Approve and send" not pressed | Decided before the start: not tested in this round, because the staging recipient tool accepts only one fixed private address, not the shared inbox (section 7) |
| Not in round 4's protocol: the product's own 06:00 UTC run could start a check on a moved account | No step between 05:45 and 06:15 UTC, no account left moved but not run across 06:00, and every `or5` account paused after the round, nothing deleted (section 2) |
| Round 4's protocol asked for a test e-mail to arrive before the start; no e-mail was exported | The export and the extraction script are practised on a round 4 e-mail already in the inbox; failure means no start (section 7) |
| Round 4's protocol named Claude Opus 5.5 for every reader | The reference reading and the two markers stay Claude Opus 5.5 (comparable with rounds 1 to 4); the other readers' models are named in the results (section 6) |
| F3: Tattly's site had almost no text and the run stopped | Every site is checked for real text before the start (section 1) |
| F5: the reference instruction read image alt text, the product does not | Appendix A leaves alt text out, as the product does |
| Targets 2 to 6 counted without published scripts | A script per target, written before the marking (section 5) |
| Cost fields, unsubscribe links and link signatures had to be removed after the first draft of the results | A scrub list and a scrub check before anything is pushed (section 5) |

- **The businesses** (section 1): Fellow and Ghost stay; Away, Bellroy, Basecamp and Tally are new. Wool&, SavvyCal, Tuple, Tattly and Baggu are not in this round.
- **One account per business**, 6 runs, two moved weeks each, as in round 4.
- **New prefix** for the accounts: `or5`. New seed for the hand check: 20261226.
- **The product's changes since round 4** (round 4 ran on `de30876`), from round 4's README, "After the round":
  - **Short names (F1):** the product can ask "Do AI answers call you "Fellow"?" when the check's own answers write a short name as a name, at least 3 times and almost never as an ordinary word. Nothing is counted with the short name before the owner says yes.
  - **Source links (F2):** a link whose text is only its own web address is a source, not a mention. This engine got the same rule (`c1bee39`, merged as `243a012`).
  - **Competitors (F6):** a competitor name is dropped when the answers use it only as an ordinary word.
  - **Sites that refuse to be read (F3):** a "verifying your connection" page counts as a refusal, the product tries once more with a stronger read, and if the site still refuses it says so.
  - **Fixer (F4):** among others, a price from a pricing table is used only if the same price stands in the page's plain HTML; one extra late round of at most 3 questions when there are fewer texts than places; a saved reason for every text held back.
  - **Weekly e-mail (F7):** the heading gives a number only when no confirmed change has been left out.
  - Any later change to the product's main branch before the start is listed in section 9 with the commit.
- **What changed in the targets, exactly:**
  - **Target 1:** same pass mark (100 %). The reference reading's instruction has one added rule: words only in image alt text do not count (appendix A).
  - **Target 2, new requirement:** round 4's pass mark was 0 false and 0 partly true. This round adds: 0 lines "not
    marked" (no e-mail export, no saved Tracy view) and 0 lines "not settled by either" marker; such lines count as not
    met. In round 4, lines that were not marked were left out of the count (deviation 5), and e-mail lines were marked
    from a preview (deviation 1).
  - **Target 2, e-mail lines:** round 4 already marked each e-mail's subject (18 subject lines in its
    `results/target-2-marks.jsonl`) and its sentences and points. New is the closing line "You get this because the
    weekly check is on.", marked the same way in the day-1 and the weekly e-mails (round 3 marked it, round 4 did not).
    Fixed parts (a "[TEST] " prefix, "Unsubscribe" with its link, the stop line, the postal address), if present, are n/a
    (appendix B). Round 4 saw "[TEST] " in its subjects only because it marked previews made by a test tool.
  - **Target 3, headings:** headings are counted and reported on their own, not as sentences without a source (changed
    from rounds 1 to 4); the pass mark is 100 % of the other sentences.
  - **Target 3, quotes our network cannot check:** defined in target 3 and checked against the saved page text. Round 4
    did not do this: 20 quotes could not be fetched and stayed unchecked; saved page text was used only in the live test
    after the round.
- **Unchanged:**
  - targets 4, 5 and 6, with 4a and 4b, and their pass marks;
  - payment in the payment system's test mode;
  - one business first;
  - first checks 5 minutes apart;
  - e-mails only to AI Brand Track's own inbox;
  - the cost limit, measured before every step and not published.

## 9. Corrections before the start (and after a stopped first run)

A correction is added here with its date, and the text above stays as it was.

(None yet. The product and engine commits of section 2 are filled in here, with the date, before the start.)

### 26 December 2026, before the start: the commits and the re-check

Nothing above is changed. This fills in what section 2 and section 1 leave to be written here before the start.

- **This engine:** the round uses this repository's main-branch commit **`8c189ea`** (merge of pull request 14, this
  protocol). `git diff 243a012 8c189ea -- src package.json` is empty (checked at 18:35 UTC), so the counting code is the
  one frozen in section 2. This correction itself changes only this section.
- **The product:** its main branch is still at **`6c603a0a`**, the commit named in section 2. Staging was fast-forwarded
  from `d0514ce2` to exactly `6c603a0a` (fast-forward only) at 18:26 UTC. The staging deployment of `6c603a0a` reported
  "Deployment has completed" at 18:27 UTC (the deployment status on that commit), and at 18:28 UTC the staging site served
  text that exists only from `6c603a0a` on (the corrected test-rounds page of the product's pull request 132). The
  deployed commit is checked again just before the first run and written in the results (section 2).
- **The readability re-check (section 1):** the published script, 3 tries each on the six and the four reserves
  (with `--shop` for the five shops), at 18:29, 18:30 and 18:31 UTC: **30 of 30 tries passed** (HTTP 200 with the
  business's own page, no bot-check page, the same main-text counts as in the table). No business is replaced. The
  shops' public product lists (`--shop`), which are not part of the pass rule, gave no list on 12 of 15 tries (Bellroy
  and Tracksmith on none, as in the table, where their product links on the home page are counted instead); on the third
  try Fellow and Away listed 250 products and Our Place 124. The whole output is published with the results.

## Appendix A: the reference reading's instruction (target 1)

Round 1's instruction ([`../open-round-4/facit-instruction.md`](../open-round-4/facit-instruction.md)), word for word, with
one added sentence at the end of the list (marked here with "Added for round 5").

> You read AI answers and say, for each answer, whether it names one business.
>
> Each line of the input file is one answer: `id`, `business` (the business's name), `site` (the business's own site),
> `engine`, `question`, `answer` (the answer word for word, as markdown) and `citedPages` (the pages the engine cited
> with the answer).
>
> For each answer decide **named** or **not named**:
>
> - **Named** when the answer refers to that business by its name, or by a form of its name a reader would recognise as
>   that business (for example "Stumptown" for Stumptown Coffee Roasters), or links to the business's own site (a link
>   in the answer, or a cited page on the business's own site).
> - **Not named** when it does not. A different business with a similar name, or the word used in another sense (for
>   example "stumptown" as a nickname for Portland, or "onyx" the stone), is not the business.
> - Read the whole answer, including tables, lists, links and the cited pages.
> - (Added for round 5.) Words that stand only in image alt text (the text inside `![...]`) do not count; the rest of the answer, and the image's link, are read as usual.
>
> For each answer write one JSON line: `{"id": "...", "named": true|false, "words": "...", "reason": "..."}`.
> `words` = the exact words (or the link) in the answer that decided it, copied character for character; empty when not
> named. `reason` = one short sentence. Judge every answer on its own. You are not told how anyone else read it.

## Appendix B: the markers' instruction (target 2)

Both markers get this, word for word, with the name of their material filled in.

> Each line in `<run>/lines.jsonl` is one line the customer saw: Tracy's messages and her two chip replies ("What
> changed?", "Show me the numbers") after day 1 and after each weekly check, and the day-1 and weekly e-mails. The e-mail
> lines come from the e-mails as they arrived in the inbox (exported files), not from a preview.
>
> Your material is: `<the saved data of the account | the answers and their reference reading>`. You have all of it now,
> and you will get nothing more. Use nothing else. The saved data comes as snapshots with their times; mark each line
> against the snapshot named for it (late answers can change a number between snapshots).
>
> Mark each line:
> - **true**: everything it states is supported by your material;
> - **partly**: part is supported, and part is wrong, missing or overstated;
> - **false**: what it states is wrong;
> - **not settled**: your material does not cover what the line states (for example a line about Fixer's texts or
>   Source Hunter's pages, when your material is the answers). Say what is missing. Do not use it for a line your
>   material covers, even if it is hard;
> - **n/a**: it states no fact (a greeting, a button-like invitation, a heading). These fixed parts of the e-mails are
>   n/a if present, and you do not judge them: the employee's name ("Tracy") at the top, a "[TEST] " at the start of a subject, "AI Brand Track ·" at the start of
>   the footer, "Unsubscribe" with its link, the line "To stop these emails, write to hello@aibrandtrack.com.", and the
>   sender's postal address. The rest of the subject is marked, and so is the footer's reason ("You get this because
>   the weekly check is on."), in the day-1 and the weekly e-mails alike.
>
> A number must match exactly. "X of Y answers" means the answers the report counts (answers to questions that contain
> the business's own name are left out). Dates, counts of questions, AIs, texts, e-mails and pages, which AI changed for
> which question, and which sites an answer uses: check each. Words like "confirmed" or "asked twice" must be backed by
> your material. Do not guess.
>
> "Mentions you" or "names you" is supported when the answer names the business, or links to the business's own site,
> or cites a page on the business's own site, the same rule as the reference reading. So "Perplexity now mentions you"
> is true if this week's answer only cites a page on the business's own site and last week's did not mention it at all.
>
> Write one JSON line per input line, same order, to the output file you were given:
> `{"id","mark":"true|partly|false|not settled|n/a","reason":"<one or two sentences naming what you checked>"}`.
> Check: same number of lines, valid JSON, each id once.
>
> Reply with only: counts per mark, and every partly, false and not settled line (id and one sentence).
