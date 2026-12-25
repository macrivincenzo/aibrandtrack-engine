# Open round 4: results (DRAFT, not published)

> **Draft.** This file has not yet been approved for publishing by the owner of AI Brand Track.

This is our own quality test of the whole AI Brand Track product, and the fourth round that anyone can check. The test was decided in [`PROTOCOL.md`](PROTOCOL.md) before anything was run:
- **Approved:** 25 December 2026, merged as `6bdbce2`.
- **Correction before the start:** `ee81be7`, pushed at 14:48:35 UTC.
- **Product:** the test server, branch `staging`, at exactly the product's main-branch commit `de30876`, with default settings. Tracy's questions were skipped.
- **Timing:** the first check started at 14:53:14 UTC and the last first check at 16:09:28 UTC. The two moved weeks ran from 16:34 to 18:13 UTC.
- **No code was changed** while the round ran.

**Not yet verified by anyone outside AI Brand Track.**

## In short

Seven businesses were planned, one run each, with two moved weeks per run. Six runs reached a check:
- **Tattly** stopped before its first check, so it was never checked. The product said: "I couldn't open that site. I found nothing on that page that tells me about your business."
- **Baggu**, the reserve for shops, replaced Tattly, as protocol section 1 says.

All 18 checks were saved: 6 first checks and 12 weeks. No e-mail went to anyone outside AI Brand Track, and no draft was sent.

| # | Target | Round 4 | Met? |
| --- | --- | --- | --- |
| 1 | We count right: product = reference reading on every answer | **1,153 of 1,256 (91.8 %).** 98 of the 103 differences are Fellow (F1); without Fellow it is 1,054 of 1,059. Hand check (seed 20261225): 20 of 20 with the reference reading, 18 of 20 with the product | **No** |
| 1 | Engine = product on every answer and every check | 1,256 of 1,256; 18 of 18 checks give the same "X of Y" | **Yes** |
| 2 | Only the truth: 0 false and 0 partly true lines | **258 lines: 176 true, 18 partly true, 29 false, 35 without a claim** | **No** |
| 3 | Every sentence Fixer wrote has a source | 86 of 100. The 14 without a source are question headings; all 86 claims have a page and a quote. A separate reader found 85 supported, 1 partly supported and 0 unsupported | **No** (headings, the same rule as round 3) |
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

## Findings

**F1, Fellow is counted only as "Fellow Products".**
- The product saved the name as "Fellow Products" and counted only that form. The answers write "Fellow", or a product name such as "Fellow Stagg EKG".
- The question "Do AI answers call you Fellow?" never came.
- So every number Fellow's owner saw was wrong: 1, 1 and 0, where the reference reading finds 34, 35 and 31. That includes the e-mails and Tracy's "Claude, Perplexity, Gemini and Google's AI don't mention you yet".
- This is the second naming fault, after Wool& in round 3. It explains 98 of the 103 differences in target 1 and 16 of the 29 false lines in target 2.

**F2, a third-party blog on ghost.io counted as Ghost.**
- In week 2, the Gemini answer to "Which tool should I use to send email newsletters?" only cites narrareach-blog.ghost.io and never names Ghost. The product counted it as a mention.
- That gave 44 instead of 43, and a change that did not happen: "Gemini stopped mentioning you". Together these explain 7 false and 5 partly true lines.

**F3, Tattly's site could not be read.** Onboarding stopped before the first check. A plain request to the site answered before the run.

**F4, Fixer wrote fewer than 2 texts for Ghost (0) and Baggu (1).** Whether Ghost's 0 was the right stop (no sentence without a source) is checked separately before any change.

**F5, Wool&'s four differences come from the reference instruction, not from the product.**
- The instruction (round 1's, word for word) reads image alt text, such as "wool& Europe" in an image caption. Since round 3 the product and this engine do not read alt text (round 3, F2).
- The same cause is behind all 15 Wool& lines in target 2 that are not true.

**F6, Tuple:**
- "Perplexity now mentions you" rests only on a cited tuple.app page, not on the name in the text.
- "Pair" in the competitor list is the words "pair programming", not a product.

**F7, Baggu, week 3:** 5 changes were confirmed by asking twice; Tracy names 3.

## Where the run differs from the protocol

1. **The e-mail text.**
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

## Files

- **Day 1:** `data/answers.jsonl`, every answer word for word, with the product's yes/no.
- **Weeks:** `data/weekly-answers.jsonl`, both weeks.
- **Runs:** `data/runs.json` and `data/weekly.json`, the saved data per run. Test-inbox addresses and unsubscribe tokens are removed.
- **Reference reading:** `facit.jsonl`, with `facit-input/` and `facit-instruction.md`. One fresh session read each input file.
- **Target 2:**
  - `results/target-2-marks.jsonl` has every line with both marks and their reasons;
  - `results/target-2-instruction.md` is the instruction the markers got.
- **Target 3:** `results/fixer-sentences.jsonl` holds each sentence with its page and quote, and `results/fixer-sentences-reading.jsonl` holds the separate reader's marks.
- **Hand check:** `results/hand-check-input.jsonl` and `results/hand-check-reading.jsonl`.

## Who judged what

The reference reading, the hand check, the sentence reader, the three target-2 markers and the results review were separate Claude sessions that did not run the round. They were Claude Opus 5.5, except the results reviewer, who was Claude Fable 5.2. The same company built the product and runs this test, which is why everything needed to check it is published here.
