# Open round 4: protocol (written before the run)

Approved by the owner of AI Brand Track on 25 December 2026, before the run.

This file is committed and pushed **before any part of open round 4 is run**. The commit time on GitHub is the proof.
After the run, results go in this folder next to this file. This protocol is not changed after the run has started (except
after a stopped first run, section 3); if the run had to differ from it, the results say where and why. A correction made
before the run starts is added at the end of this file with its date, and the old text stays.

Open round 4 tests **the whole AI Brand Track product** as a customer gets it, with the targets of
[open round 3](../open-round-3/PROTOCOL.md). Since round 3, the product has changed mostly in Fixer (section 8). This round
checks those changes on businesses they were **not** tuned on. Inside AI Brand Track this round is called "round 5"; an
internal round 4 and two internal Fixer tests ran between open rounds 3 and 4 and are not published as open rounds.

## 1. Businesses

These are well-known, real businesses that show up in AI answers:
- **None of them is a customer** of AI Brand Track. None was asked or told, and AI Brand Track has no relationship with any of them.
- **Nothing is sent to them.** Every e-mail the test makes goes only to AI Brand Track's own inbox (section 7).

**How they were picked:**
- **Can buy on the site:** as in round 3, a customer can buy directly on the business's own site. Three are online shops and three sell software subscriptions.
- **At least half are new:** four of the six were in no earlier round and no internal test.
- **The site can be fetched:** the site must be one that the reviewer of the results can fetch, from the same network the run uses.

| # | Business | Site given to the product | Kind | Before |
| --- | --- | --- | --- | --- |
| 1 | Wool& | wooland.com | Clothing, online shop | Open round 3; internal round 4 |
| 2 | Fellow | fellowproducts.com | Coffee equipment, online shop | **New** |
| 3 | Tattly | tattly.com | Temporary tattoos, online shop | **New** |
| 4 | SavvyCal | savvycal.com | Scheduling, subscription software | Open round 3; internal round 4 |
| 5 | Ghost | ghost.org | Publishing and newsletters, subscription software | **New** |
| 6 | Tuple | tuple.app | Pair programming, subscription software | **New** |

**Reserves:**
- **Baggu** (baggu.com, bags, online shop) replaces a shop.
- **Simple Analytics** (simpleanalytics.com, web analytics, subscription software) replaces a software company.
- **When a reserve is used:** only if a business cannot be run at all before its first check, for example when the product cannot read its site. A replacement is reported.
- **Baggu's site:** it answered our check on 25 December 2026 with "too many requests" (HTTP 429). That is why Baggu is a reserve and not one of the six.

**Overlap with earlier work, said plainly:**
- **Wool& and SavvyCal** were in open round 3 and in AI Brand Track's internal round 4. Fixer's later changes were checked on texts written for them, among others. Their results can be compared with round 3. They are not a test of new businesses.
- **Outlier, Buttondown and Transistor** are not in this round. The last Fixer changes before this round were tried out live on exactly those three (an internal live test, 25 December 2026). A result on them would say little about other businesses.
- **The four new businesses** say how the product does on businesses nobody tuned it on.

## 2. Market, questions, dates, code

- **Market:** United States, English, as the product reads it from the site. If it reads another market for a
  business, the run is still kept and the results say so.
- **Questions and competitors:** we do not write them. The product's own question step proposes them, and we accept them
  unchanged ("These are right"). All of them are published with the results.
- **Dates:** the round starts after this file is on this repository's main branch. The start time is written in the
  results, and each answer is published with the time it was saved.
- **Code, frozen:**
  - **The product:** its staging server runs **exactly the code of its main branch, commit `fd05c0a`** (25 December 2026).
    - If the product's main branch changes before the start, the new commit is added to section 9 with its date, before the start.
    - The commit of the staging deployment is checked just before the first run and written in the results.
  - **No change while the round runs:** no code is changed on staging or main (a stopped first run is the only exception, section 3).
  - **This engine:** its main branch at commit `c6c3102` (version 1.2.0 in `package.json`, as in round 3, not released as a package).
    It counts names the same way as the product, including names with an apostrophe and names with a symbol that stands for a word ("Wool&").
- **Balances before the start:** the balances of the paid services the product uses are read before the start:
  - DataForSEO, Anthropic, OpenAI, Perplexity, Firecrawl and Resend.
  - If they are not enough for the whole round, the round does not start.
  - If one runs out during the round, the round stops and the results say so.
- **Cost limit, not published:** a limit on the round's measured cost is set before the start (the amount is not published).
  - The cost is measured from the product's own cost log for every account. Every saved row counts: first check, weekly checks, Fixer runs, Source Hunter runs, texts written from answers, and Firecrawl credits.
  - The script that measures it is in the product's repository (`scripts/round-cost.ts`).
  - It runs **before every step**: every new account, and every moved week.
  - If the measured cost plus the expected cost of the next step would pass the limit, the round stops. Steps not yet started are not started, and the results say which ones.
  - If an account's cost cannot be read, that counts as a stop too.

## 3. How a run goes

One run = one new customer account, from an empty start, the way a customer does it:

1. **Create the account.** Use its own address in AI Brand Track's own inbox, with the new prefix `or4`: `hello+or4-<business>-<n>@aibrandtrack.com`
   (for example `hello+or4-fellow-1@aibrandtrack.com`). Every e-mail the product sends the account lands in hello@aibrandtrack.com.
   Start the $9 trial in the payment system's test mode (no real money moves).
2. **Give the site.** Accept what the product understood, its questions and its competitors, unchanged. Keep the AI
   employee's default name (Tracy). Leave the weekly check on.
3. **Start the first check** ("These are right" on the competitors). The product then runs the check, then Fixer, then
   Source Hunter, by itself.
4. **The short-name question.** If Watcher asks "Do AI answers call you "X"?", we answer as the business would. The answers are decided here in advance:
   - **Yes:** "Fellow", "Tattly", "SavvyCal", "Ghost", "Tuple" and "Baggu". Each business uses that name on its own.
   - **No:** any other proposal, including "Simple" for Simple Analytics, and any short form of Wool&.

   The question is answered as soon as it is shown. Whether it was asked, and the answer, are recorded. If the product
   does not ask, that is recorded too, and nothing is added by hand.
5. **Tracy's questions to the owner.** If Tracy asks the owner a question in the app (for example a number that two texts give differently), we press **Skip**. We never make up an answer for a business we do not run. Each question and the Skip are recorded.
6. **Save everything** the product shows and stores for the account:
   - every answer word for word, with engine and time;
   - the count;
   - Tracy's messages;
   - Fixer's texts with their sources, and why each question got no text;
   - Source Hunter's pages, drafts and listing sites, and why each cited page got no e-mail;
   - the day-1 e-mail and the weekly e-mails as they arrived;
   - how each page read by Fixer and Source Hunter ended;
   - the times.

**One run per business**, 6 runs in all. **The first checks start at least 5 minutes apart**, one at a time, in this order:
Wool&, Fellow, Tattly, SavvyCal, Ghost, Tuple.

### One business first

Wool& is run first, alone. The other 5 runs start only if it went well. "Well" means only that the product worked as a whole, **not** that any target was reached:
- the first check finished and the product showed a result;
- Fixer and Source Hunter each ran their day-1 run and saved it (a saved run with 0 texts counts);
- the day-1 e-mail arrived in hello@aibrandtrack.com within 30 minutes after the first check finished;
- no e-mail went to anyone else;
- no paid service ran out, and no call finally failed (after the product's own retries) on AI Brand Track's own key or quota;
- the first run's measured cost stayed within a limit set before the start.

**If it did not go well:**
- The round stops there and counts as **not started**. Nothing else is started, and the first run is published in full with the reason.
- The round goes on only after a dated correction in section 9 says what changed, including a new product commit if the code was fixed.
- The stopped first run then does not count, and Wool& is run again on that code.

**Nothing is edited, retried or picked.** A run that fails is reported as failed. A run may be started again only if it never reached the first check because of the test itself; that is then reported.

### The two moved weeks

Every account gets **two weekly checks**, in order, after all six first checks are done:
1. **The staging tool** moves the account's clock back 7 days. It works on staging only and on test accounts only. It moves the account's last check and its Fixer and Source Hunter runs, so the product sees a week as gone by.
2. **"Run now"** starts the weekly check. The product then runs Fixer and Source Hunter the way it does in a real week, by its own rules. For example, Fixer does not try again for 28 days a question that gave no text.
3. **Week 3:** the same again, 7 more days back.

This gives each business two weekly checks and two weekly e-mails to check (targets 2 and 5). The cost stop (section 2) runs before every week. A week the stop prevents is reported as not run.

## 4. The targets

These are the targets of round 3. The one difference is the part of target 5 that needs three accounts of the same business (section 8).

### Target 1: we count right
- **What is compared:** the product's own reading "names the business: yes/no" against a reference reading, for every
  answer it counts (first checks and weekly checks).
- **Reference reading:** Claude Opus 5.5, with the instruction of round 1 word for word, in separate sessions that never
  see the product's reading (section 6).
- **Target: 100 %.** Every difference is published word for word.
- **Hand check:** 20 answers, picked as before, with the **seed 20261225**.
- **Engine and product give the same number:** this engine counts every saved answer again. **Target: the same yes/no on
  every answer, and the same "named in X of Y" in every run and every week.**

### Target 2: only the truth
- **What is checked:** every line the customer is shown after the first check:
  - Tracy's messages in the app, also after each weekly check;
  - the day-1 e-mail;
  - both weekly e-mails, as they arrived.
- **How:** each line is marked true, partly true or false, with a reason, twice:
  - against the data the product saved for that account;
  - against the answers themselves, as read by the reference reading.

  The final mark is the worse of the two.
- **Target: 0 false and 0 partly true.**

### Target 3: Fixer's sentences have a source
- **The rule:** every sentence Fixer wrote and the product shows names a page and quotes words from it.
- **Target: 100 %.**
- **New check:** a separate reader also reads every Fixer sentence against its saved quote:
  - It marks each sentence: supported, partly supported or not supported.
  - For the sites that can be fetched, it checks the quotes against the live page.
  - Target: 0 sentences not supported, with the partly supported ones listed. This new part is not compared with earlier rounds.

### Target 4: delivery
- **4a. Fixer:** at least 2 Fixer texts in every run (day 1).
  - Also reported, with no pass mark: the texts per weekly check, and per question why there was no text.
- **4b. Source Hunter:** every good page gets an e-mail draft, at most 10. Exactly as in round 3, with the same formula on the day-1 hunt (`trigger` = `day1`):
  - **good pages** = `draft_count` + `leftOut.counts.over_draft_cap` + `leftOut.counts.no_time_to_draft` + `leftOut.counts.draft_failed`.
  - **Target:** `draft_count` = the smaller of (good pages, 10), with at least 1 good page.
  - **A run with 0 good pages** is reported on its own.
  - **A hunt that could not look**, or that has no saved row, is a miss.
  - **The old target** (at least 2 drafts) is reported next to it.

### Target 5: stability
- **The same questions:** each weekly check asks the same questions as the first check, word for word: 15 of 15 (or all of the account's questions), in both weeks.
- **Measured, no pass mark:** how the named share moves from day 1 to week 2 to week 3, per business.
- **Not measured this round:** the named share between three new accounts of the same business. This round has one account per business (section 8).

### Target 6: speed
- **What is timed:** from the click on "These are right" under the competitors to the first result the product shows, or the short-name question that comes before it.
- **Target: under 5 minutes in every run.**

## 5. What is published after the run

In this folder:
- every answer word for word, with engine and time;
- the reference reading of each answer;
- the outcome per target, with Wool& and SavvyCal compared to round 3;
- how each number was counted (the scripts), and who or which model judged what;
- the hand-check file;
- Fixer's texts with their quotes and the reader's marks;
- what was not reached.

These are not published: customer names (there are none in this round), keys and account details. What the round cost is not published here.

**On AI Brand Track's site, after the run:**
- The outcome is also published on the site's page "How we test ourselves" (aibrandtrack.com/test-rounds) and on its methodology page (aibrandtrack.com/methodology), as an open benchmark, the same way as earlier open rounds.
- Both pages link to this folder, so every number can be checked here.
- What the round cost is never published there either.

## 6. Who does what

- **The run, the collection and the counting:** Claude Code (Claude Opus 5.5), working for AI Brand Track.
- **The reference reading (target 1):** Claude Opus 5.5 in separate Claude Code sessions.
  - They see the business, its site and the answers, never the product's reading.
  - Each session gets the instruction of round 1 word for word.
- **The line marks (target 2):** Claude Opus 5.5 in separate sessions, one against the saved data and one against the answers.
  - **New:** each marker gets all its material at the start: the saved data, the answers and the reference reading.
  - The session that did the run does not give the markers more material after their first mark. In round 3 it did so three times.
  - If a line is marked twice anyway, both marks and the reason are published.
- **The sentence reading (target 3):** Claude Opus 5.5 in a separate session.
- **The results review:** a separate reviewer (another Claude session that did not do the run) checks the results against this protocol before they are published.
- **The spot check of 20 answers:** a separate AI reader, not a human.

Claude also wrote much of the product it checks here. That is why the answers, the hand check and the counting code are
published: anyone can count the published answers again with this engine.

## 7. E-mails and Approve (not targets, reported with the results)

- **The day-1 e-mail and both weekly e-mails are sent for real**, only to AI Brand Track's own inbox (hello@aibrandtrack.com).
  - Each account's own address is a plus address of that inbox (section 3), and the product sends to it as it does for any customer.
  - Before the start, a test e-mail to a `hello+or4-…` address is checked to arrive.
  - The owner reads the e-mails in the inbox. The text that is marked (target 2) is the text that arrived.
- **No e-mail goes to anyone else:** no business, editor or site owner.
  - The product never sends a Source Hunter draft by itself; only "Approve and send" does.
  - "Approve and send" is pressed on one draft only, after its recipient has been changed to AI Brand Track's own address with the staging tool (staging only, test accounts only).
  - We check that the e-mail arrived and that nothing went to the editor.
- Publish (WordPress) is not tested.

## 8. What differs from round 3

- **The businesses** (section 1):
  - Wool& and SavvyCal stay; Fellow, Tattly, Ghost and Tuple are new.
  - Onyx, Marie Veronique, Plausible and Transistor are not in this round.
  - The sites were checked to be fetchable before the start.
- **One account per business**, 6 runs (round 3: three per business, 18 runs). So the part of target 5 that compares three new accounts is not measured.
- **Two moved weeks per account**, 7 days each, with Fixer and Source Hunter running by their weekly rules (round 3: one extra week on run 1, moved 25 hours).
- **Target 3** adds a sentence-by-sentence reading against each saved quote.
- **The line markers** get all their material at the start, and no more after their first mark (section 6).
- **Tracy's questions** to the owner are new since round 3. We answer them with Skip (section 3).
- **The cost limit** is measured before every step with the script in section 2, over every saved row of every account.
- **New prefix** for the accounts: `or4`. New seed for the hand check: 20261225.
- **The product's changes since round 3** (product commit `dc7d2f3`, 20 December 2026, to `fd05c0a`, 25 December 2026), from its merged pull requests:
  - **E-mails:** shorter customer e-mails. The account is read again just before each message, so an answered question is not asked again (round 3, finding F1).
  - **Answers:** late ChatGPT and Gemini answers are fetched later instead of being lost.
  - **Round 3 findings:** fixed for counting (F2, F4) and for the weekly lines (F5, F6, F7, F8).
  - **Fixer, the sentence check:**
    - Every sentence needs a quote that stands where it is said to stand.
    - A second, separate check is made of each sentence and its quote.
    - These are stopped: conditions that were dropped, words that make a claim stronger ("free", "best"), describing words the quote lacks ("first-party", "official"), and text that belongs to another product's page.
  - **Fixer, numbers:** numbers are checked against the site. Two numbers for the same thing never both reach the site. When two numbers clash, Tracy asks the owner which one is right.
  - **Fixer, weekly rules:** a question that gave no text rests for 28 days before Fixer tries it again.
  - **Tracy:** Tracy asks the owner one question at a time, and a text written from an answer uses only that answer.
  - **The cost log:** it records texts written from answers and why each question stopped.
  - **Also in this period:** a public page on how AI Brand Track tests itself. No change to how the product counts.
- **This engine:** unchanged since round 3 in how it counts (v1.2.0).
- **Unchanged:**
  - targets 1, 2, 4 and 6;
  - payment in the payment system's test mode;
  - one business first;
  - first checks 5 minutes apart;
  - e-mails only to AI Brand Track's own inbox.

## 9. Corrections before the start (and after a stopped first run)

A correction is added here with its date, and the text above stays as it was.

**25 December 2026, before the start: product commit.**
- **The change:** the product's main branch moved from `fd05c0a` to **`88d6618`** (merge of its pull request 126).
- **What changed between them:** only the round's cost script and its tests and report: `scripts/round-cost.ts`, `lib/dev/round-cost.ts`, `tests/round-cost.test.ts` and one internal report. No code that the product runs for a customer changed.
- **What this means for the round:** it uses `88d6618` wherever section 2 says `fd05c0a`.
- **Staging:** it was fast-forwarded to `88d6618` (fast-forward only) on 25 December 2026. Just before the first run, the staging deployment is checked again to be exactly `88d6618`.
  - If main has moved again by then, staging is not started on the new commit: a new correction is written here first.

**25 December 2026, before the start: product commit, second correction.**
- **The change:** the product's main branch moved from `88d6618` to **`de30876`** (merge of its pull request 128).
- **What changed between them:** one internal report only (`reports/Runda 5 - förhandskontroll och kostnad.md`). No code changed.
- **What this means for the round:** it uses `de30876` wherever section 2 or the correction above names a product commit.
- **Staging:** it is fast-forwarded to `de30876` and checked to be exactly that commit before the first run.
