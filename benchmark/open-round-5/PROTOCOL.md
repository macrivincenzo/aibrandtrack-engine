# Open round 5: protocol (written before the run)

**Draft, 26 December 2026. Not approved yet.** The owner of AI Brand Track approves it by merging it into this repository's main branch. Nothing of open round 5 is run before that.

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
- **At least half are new:** four of the six were in no earlier open round, no internal round and no internal live test
  (checked against every `PROTOCOL.md` and `README.md` under `benchmark/`). Some of them appear in earlier rounds only as
  competitors named inside AI answers, never as a business that was tested.
- **The site can be read (new, round 4 finding F3):** the home page must answer a plain request with real text. The check is in the next table.

| # | Business | Site given to the product | Kind | Before |
| --- | --- | --- | --- | --- |
| 1 | Fellow | fellowproducts.com | Coffee equipment, online shop | Open round 4; after-the-round live test |
| 2 | Allbirds | allbirds.com | Shoes and clothing, online shop | **New** |
| 3 | Away | awaytravel.com | Luggage, online shop | **New** |
| 4 | Ghost | ghost.org | Publishing and newsletters, subscription software | Open round 4; after-the-round live test |
| 5 | Fathom Analytics | usefathom.com | Web analytics, subscription software | **New** |
| 6 | Basecamp | basecamp.com | Project management, subscription software | **New** |

**Reserves (all new):**
- **Shops, in this order:** Our Place (fromourplace.com, cookware), then Bellroy (bellroy.com, wallets and bags).
- **Software, in this order:** Cal.com (cal.com, scheduling), then Tally (tally.so, online forms).
- **When a reserve is used:** only if a business cannot be run at all before its first check, for example when the product cannot read its site (as Tattly in round 4). A replacement is reported.

**Overlap with earlier work, said plainly:**
- **Fellow and Ghost** were in open round 4 and in the live test after it. Round 4's two biggest counting faults were
  found on them (round 4, F1 "Fellow Products" and F2, the ghost.io blog). They are kept on purpose, to see whether the
  fixes hold in a full round. Their results can be compared with round 4. They are not a test of new businesses.
- **Ghost was read as the United Kingdom in round 4** (its site says `en-gb`). If that happens again, the run is kept and the results say so.
- **Away and Basecamp are also ordinary words** ("away", "base camp"). That is on purpose: it tests that the count tells the business from the word.
- **The four new businesses** say how the product does on businesses nobody tuned it on.

### The readability check (26 December 2026)

Done by Claude Code for AI Brand Track, free: a plain `curl` request with a normal browser user agent, from AI Brand
Track's test network, no product and no paid service. The script is [`scripts/readability-check.py`](scripts/readability-check.py).
"Main text" = words left after scripts, styles, the page head, menus, header and footer are removed.
**Where the numbers come from:** every number in the "Main text" and "Sells" columns comes from one run of the published
script at 13:27–13:28 UTC: on each home page, with `--shop` for the shops' product counts, and on each software
business's pricing page. That run is the last try in each row. The earlier tries were made with earlier drafts of the
same check (the same request) and count only for "Result". Nothing in the table was counted by hand.

**A site passes when** the home page answers HTTP 200 with the business's own page (not a bot-check page such as
"Verifying your connection..." or "Just a moment..."), with **at least 150 words of main text** (`MIN_WORDS` in the
script, shown as `textpass`), and the site sells on
its own pages (a shop with products, or a pricing page with paid plans). How many tries must pass:
- **A new business:** every try, at least 5 tries.
- **A business kept from round 4 to test a fix made after round 4:** at most 1 bot-check page in at least 12 tries, and
  every try of the re-check before the start (below). This only lets a business stay whose result is needed to test a
  fix; it is never used to pick a new business.

| Business | Tries (UTC, 26 Dec 2026) | Result | Main text | Sells on its own site |
| --- | --- | --- | --- | --- |
| Fellow (kept) | 18, 12:47–13:28 | 17 × HTTP 200 with the page; **1 × a "Verifying your connection..." page (about 12:47)** | 1,042 words | Shop: the store's public product list gives 250 products (the most one request returns) |
| Allbirds | 7, 13:16–13:28 | 7 × HTTP 200 with the page | 863 words | Shop: 250 products in the public product list |
| Away | 7, 13:16–13:28 | 7 × HTTP 200 with the page | 1,089 words | Shop: 250 products in the public product list |
| Ghost (kept) | 9, 12:47–13:28 | 9 × HTTP 200 with the page | 663 words | Pricing page (ghost.org/pricing/): title "Ghost(Pro) - Official managed hosting for Ghost", prices shown |
| Fathom Analytics | 9, 12:47–13:28 | 9 × HTTP 200 with the page | 1,906 words | Pricing page, title "Pricing: plans from $15/month" |
| Basecamp | 9, 12:47–13:28 | 9 × HTTP 200 with the page | 855 words | Pricing page: title "Basecamp — Pricing", monthly prices shown |
| Our Place (reserve) | 7, 13:16–13:28 | 7 × HTTP 200 with the page | 260 words | Shop: 124 products in the public product list |
| Bellroy (reserve) | 18, 12:47–13:28 | 18 × HTTP 200 with the page | 345 words | Shop: 45 product links on the home page |
| Cal.com (reserve) | 9, 12:47–13:28 | 9 × HTTP 200 with the page | 2,960 words | Pricing page: title "Pricing \| Cal.com", prices shown |
| Tally (reserve) | 9, 12:47–13:28 | 9 × HTTP 200 with the page | 1,636 words | Pricing page: title "Tally Pricing", prices shown |

- **Fellow, said plainly:** one try of 18 got a bot-check page, so Fellow passes only under the rule for a kept business. In round 4's live test Fellow's site also answered a
  later quote check with a bot check. Fellow is kept because the product read it in round 4 and in the live test, and
  because it is the test of the F1 fix. Since round 4 the product treats such a page as a refusal and tries once more
  (round 4, after the round, fix 4). If the product still cannot read Fellow, Our Place replaces it.
- **Checked and not picked:** Tattly (22 words of main text, the cause of round 4's F3; the check would have caught it),
  Brooklinen (1 try of 13 got a bot-check page; as a new business it must pass every try), Ridge (HTTP 403), Bombas (HTTP 429), Field Notes (HTTP 403, "Just a
  moment..." on 5 of 5 tries), Peak Design (105 words of main text, under the 150-word line), Baggu (HTTP 429, "Vercel Security
  Checkpoint", 3 of 3 tries).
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
  - **The product:** the product's main-branch commit at the start, written here before the start: `<commit to be filled in before the start>`.
    - Staging is fast-forwarded to exactly that commit (fast-forward only), and the commit of the staging deployment is checked just before the first run and written in the results.
    - If the product's main branch moves after it is written here and before the start, staging is not moved: a dated correction is written in section 9 first.
  - **This engine:** its main-branch commit at the start, written here before the start: `<commit to be filled in before the start>`.
    It must count names the same way as the product's frozen commit (counter version 4 or later, round 4 F2). The results
    say which counter version it is.
  - **No change while the round runs:** no code is changed on staging, on the product's main branch or on this engine's main branch until the last check of the round is saved (a stopped first run is the only exception, section 3).
- **Balances before the start:** the balances of the paid services the product uses are read before the start:
  - DataForSEO, Anthropic, OpenAI, Perplexity, Firecrawl and Resend.
  - If they are not enough for the whole round, the round does not start.
  - If one runs out during the round, the round stops and the results say so.
- **Cost limit:** a cost limit set before the start, not published.
  - The cost is measured with the script `scripts/round-cost.ts` in the product's repository, over every saved cost row of every account of the round.
  - It runs **before every step**: every new account, and every moved week.
  - The round stops if the measured cost plus the next step would pass the limit. Steps not yet started are not started, and the results say which ones.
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
   - **Yes:** "Fellow" (for Fellow), "Fathom" (for Fathom Analytics). Each business uses that name on its own.
   - **No:** any other proposal, for example "Cal" for Cal.com, or "Our" or "Place" for Our Place.

   The question is answered as soon as it is shown. Whether it was asked, and the answer, are recorded. If the product
   does not ask, that is recorded too, and nothing is added by hand. For Fellow, round 4's F1 fix says it should ask.
5. **Tracy's questions to the owner.** If Tracy asks the owner a question in the app, we press **Skip**. We never make up an answer for a business we do not run. Each question and the Skip are recorded.
   - **New (round 4, deviation 6, the driver script hung once after a Skip):** after each Skip, the script reads the
     account's state again from the product instead of waiting on the page, with a time limit of 10 minutes per step.
     If it hits the limit, it is stopped, the data is read from the product, and that is reported with the run. The
     product is never changed to get past it.
6. **Save everything** the product shows and stores for the account:
   - every answer word for word, with engine and time;
   - the count;
   - **Tracy's view and her two chip replies ("What changed?", "Show me the numbers") right after day 1, before the next run's first check starts** (new: round 4, deviation 5, lost them for three runs);
   - Fixer's texts with their sources, and why each question got no text;
   - Source Hunter's pages, drafts and listing sites, and why each cited page got no e-mail;
   - the day-1 e-mail and the weekly e-mails as they arrived (section 7);
   - how each page read by Fixer and Source Hunter ended;
   - the times.

   A run is not finished until all of this is saved. Anything that could not be saved is written down at once, with the reason.
   If Tracy's view or a chip reply is missing anyway, its lines are reported as **not marked** in target 2 and count as
   not met; they are never rebuilt from a later view.

**One run per business**, 6 runs in all. **The first checks start at least 5 minutes apart**, one at a time, in this order:
Fellow, Allbirds, Away, Ghost, Fathom Analytics, Basecamp.

### One business first

Fellow is run first, alone. The other 5 runs start only if it went well. "Well" means only that the product worked as a whole, **not** that any target was reached:
- the first check finished and the product showed a result;
- Fixer and Source Hunter each ran their day-1 run and saved it (a saved run with 0 texts counts);
- the day-1 e-mail arrived in hello@aibrandtrack.com within 30 minutes after the first check finished, **and it was exported from the inbox as the original `.eml` (section 7)**, which also shows the export works;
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
1. **The staging tool** moves the account's clock back 7 days. It works on staging only and on test accounts only. It moves the account's last check and its Fixer and Source Hunter runs, so the product sees a week as gone by.
2. **"Run now"** starts the weekly check. The product then runs Fixer and Source Hunter the way it does in a real week, by its own rules.
3. **Wait for the saved result (new, round 4 deviation 4).** The test does not rely on one long call. After "Run now" it
   reads the account's saved data again every minute, for up to 30 minutes, until the weekly check, Fixer's weekly run,
   Source Hunter's weekly run and the "briefing sent" mark are all saved. What is still missing after 30 minutes is
   reported as missing for that week, with the time of the last read. The next week of that account is not started
   before this.
4. **Week 3:** the same again, 7 more days back.

This gives each business two weekly checks and two weekly e-mails to check (targets 2 and 5). The cost stop (section 2) runs before every week. A week the stop prevents is reported as not run.

## 4. The targets

The six targets of round 4, with the same pass marks. What is new is how some of them are checked; each change says why.

### Target 1: we count right
- **What is compared:** the product's own reading "names the business: yes/no" against a reference reading, for every
  answer it counts (first checks and weekly checks).
- **Reference reading:** Claude Opus 5.5 in separate sessions that never see the product's reading (section 6), with
  the instruction in appendix A.
  - **New:** appendix A is round 1's instruction word for word plus one rule: words that stand only in image alt text
    do not count. The product and this engine have not read alt text since round 3 (round 3, F2). In round 4 that one
    difference caused all four Wool& differences and 15 false or partly true lines (round 4, F5). The rule makes the
    reference read the answer the way a person sees it.
- **Target: 100 %.** Every difference is published word for word.
- **Hand check:** 20 answers, picked as before, with the **seed 20261226**.
- **Engine and product give the same number:** this engine, at the commit written in section 2, counts every saved answer
  again. **Target: the same yes/no on every answer, and the same "named in X of Y" in every run and every week.**

### Target 2: only the truth
- **What is checked:** every line the customer is shown after the first check:
  - Tracy's messages in the app and her two chip replies, after day 1 and after each weekly check;
  - the day-1 e-mail;
  - both weekly e-mails, **as they arrived** (section 7): the subject, every sentence and point, and the closing lines. Buttons and date lines are left out.
- **How:** each line is marked twice, by separate sessions (section 6):
  - against the data the product saved for that account;
  - against the answers themselves, as read by the reference reading.
- **The marks (new, round 4 deviation 2):** true, partly true, false, **not settled**, or no claim. The instruction is in appendix B and is the same for both markers from the start.
  - "Not settled" is for a line the marker's material cannot settle (for example a Fixer or Source Hunter line, for the marker against the answers). It is never used to avoid a hard call.
  - **The final mark** is the worse of the two settled marks. A line settled by only one marker gets that marker's mark. A line that neither marker can settle is reported as "not settled by either" and counts as not met.
- **E-mail lines without an export** (section 7), and Tracy lines whose view was not saved (section 3), are reported as "not marked", never marked from a preview or a later view, and count as not met.
- **Target: 0 false, 0 partly true, and 0 lines not marked or not settled by either.**

### Target 3: Fixer's sentences have a source
- **The rule:** every sentence Fixer wrote and the product shows names a page and quotes words from it.
- **Target: 100 %.** As in rounds 3 and 4, a question heading counts as a sentence without a source; the results also give the share of claims (headings left out).
- **The separate reader:** reads every Fixer sentence against its saved quote and marks it supported, partly supported or not supported.
  - For the sites that can be fetched, it checks the quotes against the live page. Where a site answers with a bot check, the quote is checked against the page text the product saved, and that is said.
  - Target: 0 sentences not supported, with the partly supported ones listed.

### Target 4: delivery
- **4a. Fixer:** at least 2 Fixer texts in every run (day 1).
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
6. **Test-inbox addresses** in data and e-mails (written as `hello+or5-<business>-<n>`).
7. **Third parties' e-mail addresses** outside the answers' own text (written as "(role address at domain)").

**Kept, as round 4 kept them, and not flagged by the check:** AI Brand Track's public support address
hello@aibrandtrack.com where the product shows it to a customer; the word "token" (or "key") where it is ordinary text in
an AI answer or a quote (for example "an access token" in an answer about calendar tools), as long as no token value
stands with it; and the answers themselves, word for word.

This protocol (`PROTOCOL.md`) is not scrubbed and not checked: it names the account prefix and the trial price on
purpose. Before anything is pushed, `scripts/scrub.py --check` runs on every other file in this folder and must find
nothing from items 1 to 7. The results reviewer checks it again.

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
  - **The marker against the saved data gets only the saved data and the exported e-mails**, never the answers (new: round 4, deviation 3).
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
  - Before the start, a test e-mail to a `hello+or5-…` address is checked to arrive.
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
   pre-start test e-mail and the one Approve e-mail (below) are also exported, but only to show that they arrived and
   where; they are not marked. The list of exports is matched against the
   inbox (subject and received time) and against the product's own send log for each account. Every e-mail in the inbox
   has an export, and every send in the log has an e-mail in the inbox, or the gap is reported.
6. **What the markers get:** the text of each export (subject, and the body as text, taken from the file by a script
   that does not change the words), with nothing else added. The test script's preview (`/api/dev/send-test-mails`,
   `preview: true`) is **not used** for marking in this round.
7. **What is published:** each export, scrubbed (section 5), as `results/emails-as-arrived/`: received time, subject and
   body text. Headers that show addresses or the test server are removed.
8. **When an export is missing or broken:** that e-mail's lines are reported as **not marked** (target 2), with the
   reason. They are never replaced by a preview, a copy from memory or an e-mail of another account.

**What counts as a deviation (reported in the results):** Fellow's day-1 e-mail not exported before the other runs
start; an e-mail with no export when the marking starts; an export that does not match the inbox or the send log; any marked text
that is not taken from an export; and any e-mail that went to an address outside AI Brand Track's own inbox.

### Approve

- The product never sends a Source Hunter draft by itself; only "Approve and send" does.
- **Before the start (new, rounds 3 and 4 never pressed it):** the staging tool that changes a draft's recipient is tried
  once on a test account of AI Brand Track's own, outside the round, to show that it can set the recipient to
  `hello+or5-approve@aibrandtrack.com`. If it cannot, that is written in section 9 before the start, and Approve is
  reported as not tested.
- **In the round:** on the first draft of the first run that has one, the staging tool sets the recipient to that address
  (staging only, test accounts only), then "Approve and send" is pressed once. We check that the e-mail arrived in AI
  Brand Track's inbox, that it is exported like the others, and that nothing went to the editor.
- Publish (WordPress) is not tested.

## 8. What differs from round 4

**What round 4 got wrong in its method, and what this round does about it:**

| Round 4 | This round |
| --- | --- |
| Deviation 1: the e-mail text marked was a preview fetched later; 2 of 18 bodies read | Every e-mail exported from the inbox as the original `.eml` before marking; only exports are marked; a missing export is "not marked" (section 7) |
| Deviation 2: the instruction said "partly" for lines the answers cannot settle; 111 lines marked twice after a clarification | "Not settled" is in the instruction from the start (appendix B); no clarification after the first mark (section 6) |
| Deviation 3: the marker against the saved data read the answers too | That marker gets only the saved data and the e-mails (section 6) |
| Deviation 4: three weekly checks had no saved response after a 300 s call | The test reads the saved data every minute for up to 30 minutes (section 3) |
| Deviation 5: Tracy's day-1 view missing for three runs | Saved before the next run starts; part of "went well"; if missing anyway, its lines are "not marked" and count as not met (section 3) |
| Deviation 6: the driver script hung once after a Skip | After each Skip the script reads the account from the product, with a 10-minute limit per step (section 3) |
| Deviation 7: "Approve and send" not pressed | The recipient tool is tried before the start (section 7) |
| F3: Tattly's site had almost no text and the run stopped | Every site is checked for real text before the start (section 1) |
| F5: the reference instruction read image alt text, the product does not | Appendix A leaves alt text out, as the product does |
| Targets 2 to 6 counted without published scripts | A script per target, written before the marking (section 5) |
| Cost fields, unsubscribe links and link signatures had to be removed after the first draft of the results | A scrub list and a scrub check before anything is pushed (section 5) |

- **The businesses** (section 1): Fellow and Ghost stay; Allbirds, Away, Fathom Analytics and Basecamp are new. Wool&, SavvyCal, Tuple, Tattly and Baggu are not in this round.
- **One account per business**, 6 runs, two moved weeks each, as in round 4.
- **New prefix** for the accounts: `or5`. New seed for the hand check: 20261226.
- **The product's changes since round 4** (round 4 ran on `de30876`), from round 4's README, "After the round":
  - **Short names (F1):** the product can ask "Do AI answers call you "Fellow"?" when the check's own answers write a short name as a name, at least 3 times and almost never as an ordinary word. Nothing is counted with the short name before the owner says yes.
  - **Source links (F2):** a link whose text is only its own web address is a source, not a mention. This engine got the same rule (counter version 4).
  - **Competitors (F6):** a competitor name is dropped when the answers use it only as an ordinary word.
  - **Sites that refuse to be read (F3):** a "verifying your connection" page counts as a refusal, the product tries once more with a stronger read, and if the site still refuses it says so.
  - **Fixer (F4):** among others, a price from a pricing table is used only if the same price stands in the page's plain HTML; one extra late round of at most 3 questions when there are fewer texts than places; a saved reason for every text held back.
  - **Weekly e-mail (F7):** the heading gives a number only when no confirmed change has been left out.
  - Any later change to the product's main branch before the start is listed in section 9 with the commit.
- **Changed in how three targets are checked (the thresholds are the same):**
  - **Target 1:** the reference reading's instruction has one added rule, that words only in image alt text do not count (appendix A).
  - **Target 2 is stricter:** lines not marked (no e-mail export, no saved Tracy view) and lines not settled by either marker now count as not met; in round 4, lines that were not marked were left out of the count (deviation 5), and e-mail lines were marked from a preview (deviation 1).
  - **Target 2 covers more of each e-mail:** the subject and the closing lines are marked too, not only the sentences and points (round 4 marked sentences only, deviation 1).
  - **Target 3:** where a site answers the live quote check with a bot check, the quote is checked against the page text the product saved, and this is reported per quote. Round 4 did this in practice, but its protocol did not say so.
- **Unchanged:**
  - the six targets, with 4a and 4b, and their pass marks: every threshold is the same as in round 4;
  - payment in the payment system's test mode;
  - one business first;
  - first checks 5 minutes apart;
  - e-mails only to AI Brand Track's own inbox;
  - the cost limit, measured before every step and not published.

## 9. Corrections before the start (and after a stopped first run)

A correction is added here with its date, and the text above stays as it was.

(None yet. The product and engine commits of section 2 are filled in here, with the date, before the start.)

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
> and you will get nothing more. Use nothing else.
>
> Mark each line:
> - **true**: everything it states is supported by your material;
> - **partly**: part is supported, and part is wrong, missing or overstated;
> - **false**: what it states is wrong;
> - **not settled**: your material does not cover what the line states (for example a line about Fixer's texts or
>   Source Hunter's pages, when your material is the answers). Say what is missing. Do not use it for a line your
>   material covers, even if it is hard;
> - **n/a**: it states no fact (a greeting, a button-like invitation, a heading).
>
> A number must match exactly. "X of Y answers" means the answers the report counts (answers to questions that contain
> the business's own name are left out). Dates, counts of questions, AIs, texts, e-mails and pages, which AI changed for
> which question, and which sites an answer uses: check each. Words like "confirmed" or "asked twice" must be backed by
> your material. Do not guess.
>
> Write one JSON line per input line, same order, to the output file you were given:
> `{"id","mark":"true|partly|false|not settled|n/a","reason":"<one or two sentences naming what you checked>"}`.
> Check: same number of lines, valid JSON, each id once.
>
> Reply with only: counts per mark, and every partly, false and not settled line (id and one sentence).
