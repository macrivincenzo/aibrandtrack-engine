# Open round 4: results

This is our own quality test of the whole AI Brand Track product, and the fourth round that anyone can check. The test was decided in [`PROTOCOL.md`](PROTOCOL.md) before anything was run:
- **Approved:** 25 December 2026, merged as `6bdbce2`.
- **Correction before the start:** `ee81be7`, pushed at 14:48:35 UTC.
- **Product:** the test server, branch `staging`, at exactly the product's main-branch commit `de30876`, with default settings. Tracy's questions were skipped.
- **Timing:** the first check started at 14:53:14 UTC and the last first check at 16:09:28 UTC. The two moved weeks ran from 16:34 to 18:13 UTC.
- **This engine:** commit `c6c3102` (version 1.2.0). The scripts reproduce engine = product with that counting code. The engine's main branch now has counter version 4, which counts one Ghost answer differently (see "Files").
- **Before the start:** the vendor balances were read, as protocol section 2 says (amounts not published).
- **No code was changed** while the round ran.
- **First run:** Wool& ran first, alone, and went well by the conditions of protocol section 3, so the other runs started.

**Not yet verified by anyone outside AI Brand Track.**

## In short

Six businesses were planned, plus reserves, one run each, with two moved weeks per run. Seven runs were started and six reached a check:
- **Tattly** stopped before its first check, so it was never checked. The product said: "I couldn't open that site. I found nothing on that page that tells me about your business."
- **Baggu**, the reserve for shops, replaced Tattly, as protocol section 1 says.

All 18 checks were saved: 6 first checks and 12 weeks. No e-mail went to anyone outside AI Brand Track, and no draft was sent. "Approve and send" was not used, because no draft had AI Brand Track's own address (deviation 7).

| # | Target | Round 4 | Met? |
| --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | **1,153 of 1,256 (91.8 %).** 98 of the 103 differences are Fellow (F1); without Fellow it is 1,054 of 1,059. Hand check (seed 20261225): 20 of 20 with the reference reading, 18 of 20 with the product | **No** |
| 1 | Engine = product on every answer and every check | 1,256 of 1,256; 18 of 18 checks give the same "X of Y" | **Yes** |
| 2 | Only the truth: 0 false and 0 partly true lines | **258 lines: 176 true, 18 partly true, 29 false, 35 without a claim** | **No** |
| 3 | Every sentence Fixer wrote has a source | 86 of 100. The 14 without a source are question headings; all 86 claims have a page and a quote. A separate reader found 85 supported, 1 partly supported and 0 unsupported. Live check of the quotes: 63 found, 3 not found (Fellow), 20 could not be fetched | **No** (headings, the same rule as round 3) |
| 4a | At least 2 Fixer texts in every run | 4 of 6 (Ghost 0, Baggu 1) | **No** |
| 4b | Source Hunter: every good page gets a draft, at most 10 | 6 of 6, no miss. Old target (at least 2 drafts): 3 of 6 | **Yes** |
| 5 | The same questions every week | 12 of 12 weeks, word for word | **Yes** |
| 6 | First result shown in under 5 minutes | 6 of 6 (115–187 s) | **Yes** |

## Runs

| Run | Market | Seconds to first result | Named, day 1 / week 2 / week 3 (product) | Reference reading | Fixer texts, day 1 | Source Hunter, day 1 |
| --- | --- | --- | --- | --- | --- | --- |
| wooland-1 | United States | 175 | 24/66, 19/68, 23/68 | 25, 20, 25 | 3 | 27 pages, 1 draft |
| fellow-1 | United States | 115 | 1/66, 1/67, 0/64 | 34, 35, 31 | 3 | 29 pages, 1 draft |
| savvycal-1 | United States | 163 | 22/68, 17/71, 22/71 | same | 3 | 26 pages, 2 drafts |
| ghost-1 | **United Kingdom** (the site says `en-gb`) | 145 | 45/75, 44/73, 44/73 | 45, 43, 44 | 0 | 26 pages, 3 drafts |
| tuple-1 | United States | 184 | 46/72, 48/75, 42/70 | same | 2 | 10 pages, 1 draft |
| baggu-1 (reserve) | United States | 187 | 40/69, 39/70, 43/70 | same | 1 | 5 pages, 2 drafts |
| tattly-1 | – | – | stopped before the check | – | – | – |

The short-name question was not asked in any run.

**Fixer in the weeks** (target 4a counts day 1; from the run log):

| Run | Week 2 | Week 3 |
| --- | --- | --- |
| wooland-1 | full, 3 waiting | full, 3 waiting |
| fellow-1 | full, 3 waiting | full, 3 waiting |
| savvycal-1 | full, 3 waiting | full, 3 waiting |
| ghost-1 | no saved response (deviation 4) | no saved response |
| tuple-1 | nothing written, stopped after 1 gap | no saved response |
| baggu-1 | wrote 2 texts | full, 3 waiting |

"Full" means every place for a text already had one waiting for the owner.

**Wool& and SavvyCal compared with round 3 (day 1, named / counted answers):** Wool& 24/68, 21/68 and 23/70 in round 3, 24/66 now. SavvyCal 29/73, 29/75 and 36/75 in round 3, 22/68 now. Round 3 had three accounts each; this round had one. The questions are found anew for each account, so the numbers are not a measure of change.

**The one partly supported Fixer sentence (Baggu):** "Our Large Nylon Market Bag is a versatile everyday Market Bag in a signature plaid." The quote does not name that product, and it says the plaid is a designer's, not Baggu's own.

## Findings

**F1, Fellow is counted only as "Fellow Products".**
- The product saved the name as "Fellow Products" and counted only that form. The answers write "Fellow", or a product name such as "Fellow Stagg EKG".
- The question "Do AI answers call you Fellow?" never came.
- So every number Fellow's owner saw was wrong: 1, 1 and 0, where the reference reading finds 34, 35 and 31. That includes the e-mails and Tracy's "Claude, Perplexity, Gemini and Google's AI don't mention you yet".
- This is the second naming fault, after Wool& in round 3. It explains 98 of the 103 differences in target 1 and 16 of the 29 false lines in target 2.

**F2, a third-party blog on ghost.io counted as Ghost.**
- In week 2, the Gemini answer to "Which tool should I use to send email newsletters?" only cites narrareach-blog.ghost.io and never names Ghost. The product counted it as a mention.
- That gave 44 instead of 43, and a change that did not happen: "Gemini stopped mentioning you". Together these explain 7 false and 5 partly true lines.

**F3, Tattly's site could not be read.** Onboarding stopped before the first check. A plain request to the site answered before the run. The cause was found after the round (see "After the round" below): the site's home page has almost no text.

**F4, Fixer wrote fewer than 2 texts for Ghost (0) and Baggu (1).** Whether Ghost's 0 was the right stop (no sentence without a source) is checked separately before any change.

**F5, Wool&'s four differences come from the reference instruction, not from the product.**
- The instruction (round 1's, word for word) reads image alt text, such as "wool& Europe" in an image caption. Since round 3 the product and this engine do not read alt text (round 3, F2).
- The same cause is behind all 15 Wool& lines in target 2 that are not true.

**F6, Tuple:**
- "Perplexity now mentions you" rests only on a cited tuple.app page, not on the name in the text.
- "Pair" in the competitor list is the words "pair programming", not a product.

**F7, Baggu, week 3:** 5 changes were confirmed by asking twice; Tracy names 3.

## Where the run differs from the protocol

1. **The e-mail text (target 2).** All 18 subject lines were seen in AI Brand Track's inbox, but only 2 of the 18 e-mail bodies were read in full. The protocol says the marked text must be the text that arrived.
   - **What the protocol says:** the marked e-mail text is the text that arrived.
   - **What was marked:** a preview that the test script fetched later (`/api/dev/send-test-mails`, `preview: true`). It was taken 16–20 minutes after the day-1 e-mail and a few minutes after each weekly e-mail.
   - **The preview changes with the account's state.** Tuple's day-1 e-mail says "2 texts and 1 email" on day 1, but "1 email" when shown again in week 2.
   - **What was seen in the inbox:** all 18 subject lines were seen in AI Brand Track's inbox. Only 2 of the 18 bodies, Tuple week 3 and Baggu week 3, were read in full; they match the preview word for word. The other 16 bodies were not checked against what arrived.
   - **E-mails were marked as their sentences only.** Round 3 also marked the closing lines.
2. **The markers against the answers marked 111 lines twice.**
   - At first they marked lines the answers cannot settle (Fixer, Source Hunter, pages, "asked twice") as "partly". After a clarification from the session that ran the round, they marked them "not settled", the same method round 3 used.
   - Only the second mark is saved, and the instruction still said "partly".
   - About 18 of these lines could have been settled by the answers. An independent check of all 19 "stopped/now mentions" lines against the reference reading found no hidden error.
3. **The marker against saved data read the answers for Fellow and Ghost.**
   - Marked strictly against saved data, 11 Fellow lines are partly true instead of false, which gives 18 false and 29 partly true. The 47 lines that are not true are the same either way.
4. **Three weekly checks had no saved response.** For Ghost weeks 2 and 3 and Tuple week 3, the test call stopped waiting after 300 s ("upstream request failed"), so their Fixer result and the "briefing sent" flag are not saved. Their weekly e-mails were seen in the inbox.
5. **Tracy's view on day 1 is missing for Wool&, Fellow and SavvyCal.** Their chip replies on day 1 are missing too, so those lines are not marked. Every week's view is there.
6. **The driver script hung once after a Skip (Wool&).** It was stopped, and the data was read from the product. The product was not affected.
7. **"Approve and send" was not used.** The protocol (section 7) asks for one "Approve and send" on a draft addressed to AI Brand Track's own inbox. No draft in this round had that address, so it was not pressed.
8. **The cost stop ran before every account and every week,** as section 2 says. It never stopped the round. The amount is not published.

## After the round: fixes and a live test on 25 December 2026

**This part is not part of round 4.** It does not change any result above, and it is not measured against the round's targets. The round was run on the product as it was (`de30876`). What follows happened afterwards, on a changed product, with fewer accounts and a simpler check than the protocol asks for.

### What was fixed

The product was changed after the round. One Claude session built the changes and a separate Claude Fable 5.2 session reviewed them several times until it found nothing important left. The changes were merged in the product's private repository on 26 December 2026 (merge `bc69d8ca`). This engine got the same counting rule (merge `243a012`).

1. **Short names (F1).**
   - The product can now ask "Do AI answers call you "Fellow"?" when the check's own answers write a short name as a name.
   - It asks only if the short name appears as a name in at least 3 answers and almost never as an ordinary word.
   - Nothing is counted with the short name before the owner says yes.
2. **Source links (F2).**
   - A link whose text is only its own web address, such as `[narrareach-blog.ghost.io](…)`, is a source, not a mention of the business.
   - The engine got the same rule (counter version 4).
3. **Competitors (F6).** A competitor name is dropped when the answers use it only as an ordinary word, such as "pair" in "pair programming".
4. **Sites that refuse to be read (F3).**
   - A "verifying your connection" page now counts as a refusal. The product then tries once more with a stronger read.
   - If the site still refuses, the product says "That site doesn't let me read it."
5. **Fixer (F4).** Seven smaller changes, among them:
   - numbers from a pricing table can be used, but only if the same price also stands as a price in the page's plain HTML. Text that a script sets, or that is hidden, does not count;
   - one extra late round of at most 3 questions when there are fewer texts than places;
   - a saved reason for every text that is held back.
6. **Weekly e-mail (F7).** The heading gives a number only when no confirmed change has been left out.

**No truth rule was made weaker.** Two changes that would have let more of Ghost's sentences through were taken back, because the reviewer showed they also let unsupported sentences through.

**Re-run on saved answers, no new calls** (done in the product's private repository; the round 4 part can be reproduced with this engine at `243a012` on the files here). All 7,068 saved answers from the internal round and open rounds 1 to 4 were counted again with the new rules:
- 96 answers changed: 95 Fellow answers and 1 Ghost answer, all toward the reference reading;
- no new miscounts;
- the engine and the product agree on all 7,068.

For Fellow in this round, the product would now find 97 of the reference reading's 100. The other 3 name Fellow only in image alt text, which the product does not read (F5).

### The live test on 25 December 2026

The live test ran on the test server with the changed product, using new test accounts. It is a smaller check than the round:
- **Accounts:** one run each for Fellow, Tattly, Ghost and a new software business, Simple Analytics.
- **Ghost was run a second time** after one more fix.
- **Scope:** day 1 only, with no moved weeks.
- **Not done:** e-mails were not marked.
- **The short-name question:** the plan was to answer yes for Fellow, Tattly and Ghost and no for Simple Analytics. It came only for Fellow, which answered yes. Tracy's questions were skipped.

| Run | Market | Seconds to first result | Named (product) | Fixer texts |
| --- | --- | --- | --- | --- |
| Fellow | United States | 118 | 35 of 67 | 2 |
| Tattly | – | – | stopped before the check | – |
| Ghost | United Kingdom | 97 | 53 of 73 | 0 |
| Ghost, second run | United Kingdom | 85 | 37 of 73 | 1 |
| Simple Analytics | United States | 199 | 34 of 72 | 3 |

**Fellow.**
- The short-name question came before the first result.
- A separate reference reading of all 67 answers, using the instruction without image alt text, agrees with the product on 67 of 67.
- The day-1 e-mail's subject says "35 of 67".

**Tattly** still stopped, with "I couldn't open that site. I found nothing on that page that tells me about your business." The site did not refuse the reader. Its home page has only 11 words of main text, and its shop listed 0 products. The message is true, and this was not changed further.

**Ghost.**
- The first run gave 0 texts. Looking into it showed three more problems:
  - the late round had no reads left;
  - a question meant for physical subscriptions ("what comes in each delivery") was asked to a software business;
  - most important, the page reader had caught Ghost's price animation mid-frame and read a price that does not exist ("$23").
- The first two were fixed. For the third, a price must now also stand in the page's plain HTML. Ghost was then run once more and got 1 text.

**Every Fixer sentence was checked.** A separate Claude Fable 5.2 session read each of the 37 claims against its saved quote and fetched the live page:
- 0 untrue;
- 34 supported, and 3 partly supported (small shifts in meaning; for example, one sentence turned "allow you to turn" into "turn");
- Simple Analytics' and Ghost's quotes were all found on the live pages;
- Fellow's site answered with a bot check, so Fellow's quotes were checked against the page text the product had saved, where all of them stand.

## Files

- **Day 1:** `data/answers.jsonl`, every answer word for word, with the product's yes/no.
- **Weeks:** `data/weekly-answers.jsonl`, both weeks.
- **Runs:** `data/runs.json` and `data/weekly.json`, the saved data per run. Test-inbox addresses, unsubscribe links and the test server's address are removed, and so are all money amounts, token counts and credits (Source Hunter's `cost` keeps only its count of calls and page reads). Third-party addresses in Tracy's view are written as "(role address at domain)".
- **Reference reading:** `facit.jsonl`, with `facit-input/` and `facit-instruction.md`. One fresh session read each input file.
- **Target 2:**
  - `results/target-2-marks.jsonl` has every line with both marks and their reasons;
  - `results/target-2-instruction.md` is the instruction the markers got.
- **Target 3:** `results/fixer-sentences.jsonl` holds each sentence with its page and quote, and `results/fixer-sentences-reading.jsonl` holds the separate reader's marks.
- **Hand check:** `results/hand-check-input.jsonl` and `results/hand-check-reading.jsonl`.
- **Scripts:** `scripts/target-1.py` (target 1, product against the reference reading), `scripts/engine-vs-product.ts` (engine = product; writes `results/engine-vs-product.json`) and `scripts/pick-hand-check.cjs` (the 20 hand-check answers, seed 20261225). Targets 2 to 6 were counted from the files above, by the counts given in this README. To get the published numbers, use this round's counting code: on `main`, run `git checkout c6c3102 -- src`, then `engine-vs-product.ts`, then `git checkout main -- src`. With the engine's counter version 4 (after the round), one Ghost answer differs from the product's saved yes/no; see "After the round".
- **After the round (not part of the round):** `after-the-round/runs.json` (the five live-test runs), `after-the-round/fellow-answers.jsonl` and `after-the-round/fellow-reference.jsonl` (Fellow's 67 answers and their reference reading), `after-the-round/fixer-texts.jsonl` and `after-the-round/fixer-reading.jsonl` (every Fixer sentence with its quote, and the reviewer's marks). In `runs.json`, `dayOneEmailSubject` is the subject of a preview fetched after the e-mail, the same way as in deviation 1.

## Who judged what

The reference reading, the hand check, the sentence reader, the target-2 markers (one against the saved data, and the markers against the answers) and the results review were separate Claude sessions that did not run the round. They were Claude Opus 5.5, except the results reviewer, who was Claude Fable 5.2. After the round, the Fellow reference reading was a separate Claude Opus 5.5 session, and the Fixer sentence reviewer a separate Claude Fable 5.2 session. The same company built the product and runs this test, which is why everything needed to check it is published here.
