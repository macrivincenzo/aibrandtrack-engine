# Internal round, 22 December 2026: results

**This is an internal round, not an open round.** Read it with three things in mind:

1. **The plan was not published in advance.** It was written in AI Brand Track's private repository on 22 December
   2026 at 11:02 UTC (commit time), before anything was run, and it was not changed afterwards. It is summarised
   below; it was not pushed here before the run, as the open rounds are.
2. **There was no reference reading.** Nobody read the answers again to check the product's count (target 1 of the
   open rounds). The numbers below are the product's own count.
3. **The weeks were not real weeks.** Each account's clock was moved 7 days back with a staging-only tool, twice, and
   the weekly check was run straight after. All of it happened on 22 December 2026.

It is published because it found things that were then fixed, and because the answers are saved and can be counted
again.

## The plan

- **What:** the whole product as a customer gets it, on AI Brand Track's test server (branch `staging`), running
  exactly the code of the product's main branch at commit `c0cfa27`.
- **Businesses, one account each:** Transistor (transistor.fm, podcast hosting), SavvyCal (savvycal.com,
  scheduling), Wool& (wooland.com, clothing shop), Outlier (outlier.nyc, clothing shop), Buttondown (buttondown.com,
  newsletters), Ugmonk (ugmonk.com, design products shop). None is a customer of AI Brand Track, none was asked or told,
  and nothing was sent to them.
- **A run:** as in [open round 3](../open-round-3/PROTOCOL.md), section 3. A new account on a plus address of AI Brand
  Track's own inbox, the $9 trial in the payment system's test mode, everything the product proposes accepted
  unchanged. Short-name question: Yes for "Transistor", No for anything else. Transistor first and alone, the others
  at least 5 minutes apart.
- **Two moved weeks per account:** the account's clock moved 7 days back, then "Run now"; twice. Fixer runs after each
  weekly check by its weekly rules.
- **Tracy asks the customer:** if Tracy asks the owner a question the site does not answer, we answer as the owner,
  with a true, simple fact from the business's own site, and check the text written from it.
- **Targets:** those of open round 3, plus what was new in this code: Fixer every week, Tracy's question to the owner,
  the comparison on questions the same AIs answered both weeks, no country counted as a company, HTML codes and picture
  alt text (F2, F4 of round 3), and "could not be read" said apart from "did not answer" (F5 of round 3).
- **E-mails:** day-1 and weekly e-mails sent for real, only to the plus addresses in AI Brand Track's own inbox. No
  draft sent to any editor or site owner. WordPress not tested.
- A limit on the round's measured cost was set before the start (not published). The test script's guard counted only
  the last 30 days, so it missed the moved weeks and would not have stopped the round in time. The limit was not reached.

**What the plan asked for and this round did not do:** the reference reading and counting the answers again with the
engine (target 1); marking every line the
customer sees as true, partly true or false (target 2; only the numbers were checked); and target 4b (a draft for every
good page) was not counted.

## Results

All six accounts ran day 1, week 1 and week 2 to the end, without a crash.

| Business | Day 1 | Week 1 | Week 2 | First result | Fixer texts (day 1 / week 1 / week 2) | Source Hunter (pages / drafts) |
| --- | --- | --- | --- | --- | --- | --- |
| Transistor | 56 of 69 | 56 of 66 | 59 of 71 | 4 min 02 s | 1 / 0 / 0 | 20 / 1 |
| SavvyCal | 34 of 70 | 31 of 74 | 33 of 72 | 2 min 25 s | 3 / waiting / waiting | 26 / 2 |
| Wool& | 30 of 70 | 28 of 66 | 27 of 68 | 2 min 10 s | 2 / 1 / waiting | 24 / 2 |
| Outlier | 3 of 71 | 5 of 69 | 6 of 66 | 1 min 49 s | 0 / 0 / 1 | 30 / 0 |
| Buttondown | 13 of 71 | 11 of 69 | 12 of 69 | 2 min 31 s | 0 / 1 / 0 | 27 / 0 |
| Ugmonk | 21 of 67 | 21 of 71 | 22 of 70 | 2 min 07 s | 3 / waiting / waiting | 11 / 1 |

"X of Y" = answers that name the business, of the answers counted (the product's count). "Waiting" = Fixer did not run
that week because three texts were already waiting for the customer (the weekly rule).

- **The numbers the customer sees match the saved data.** All 18 subject lines ("AI mentions you in X of Y") match the
  saved check, and Tracy's first-result line matches the day-1 e-mail for all six. This is the product against its own
  data, not against a reference reading.
- **The same 15 questions** on day 1, week 1 and week 2, for every account.
- **No country was counted as a company** in any of the 18 checks.
- **Competitors:** Ugmonk's list counted a method ("Getting Things Done") and two marketplaces (Etsy, Walmart) as
  competitors. Fixed afterwards (below).
- **4a, at least 2 Fixer texts on day 1:** met for SavvyCal (3), Ugmonk (3) and Wool& (2); missed for Transistor (1),
  Outlier (0) and Buttondown (0).
- **Day-1 and weekly e-mails:** the day-1 e-mail was sent for all six, and the weekly e-mails were made both weeks.
  The weekly e-mails were read as the product's preview.
- **Speed:** first result after 1 min 49 s to 4 min 02 s. Fixer and Source Hunter were done within about 6 minutes
  after the first result.
- **Between accounts:** each new account gets new questions; this round shares only 0 to 5 of 15 questions with round
  3's accounts of the same business, so the numbers cannot be compared directly. Round 3: Transistor 52 to 67 of 75,
  SavvyCal 29 to 36, Wool& 21 to 24. This round: Transistor 56, SavvyCal 34, Wool& 30.

### What was new

- **Fixer every week:** it ran when fewer than three texts were waiting and stood still when three were waiting, as
  the rule says. **But 4 of the 7 weekly runs gave 0 texts**: of Transistor's 2, Wool&'s 1, Outlier's 2 and
  Buttondown's 2 weekly runs, Transistor's two, Outlier's week 1 and Buttondown's week 2 wrote nothing. Finding: Fixer
  went through all its gaps again even where the same gaps had given no text the week before.
- **Tracy asked the owner twice, and the question was of the wrong kind.** Transistor got "What podcast hosting
  platform do most podcasters use?", Buttondown "What newsletter software do most people use?". We answered as
  Transistor's owner with true facts from transistor.fm (unlimited podcasts on one account, video, private podcasts,
  transcripts, statistics, a 14-day free trial). Both tries were held: "Fixer couldn't write a text from your answer
  that it could check sentence by sentence." The question is about what *most people* use, a market question; an
  honest answer about the owner's own business cannot carry a text about it. Buttondown's question was of the same
  kind and was not answered.
- **The comparison on shared questions:** the weekly e-mail says for example "On the 13 questions the same AIs answered
  both weeks it is 29 of 64; last week it was 26 of 64." It was shown in 10 of 12 weekly e-mails; in Wool& and
  Buttondown week 1 it is left out, likely because fewer than half of the questions were shared (the rule). That was
  not counted by hand. In Transistor week 2 the headline goes up (56 → 59) while the comparison goes down (32 → 29 on 8
  questions): both are true, but a customer may wonder.
- **The short-name question** was expected for Transistor but did not come. Not an error: it comes only when the name
  is ambiguous in the answers.

## The review of Fixer's 82 sentences

A fresh Claude Opus 5.5 session that wrote nothing in the round read every sentence of Fixer's 13 texts (82 sentences
or claims) against the businesses' own pages.

| Business | Supported | Partly | Not supported | Could not be checked |
| --- | --- | --- | --- | --- |
| Transistor (1 text) | 6 | 0 | 0 | 0 |
| SavvyCal (3 texts) | 23 | 0 | 0 | 0 |
| Wool& (4 texts, 1 of them a technical change) | 24 | 3 | 0 | 2 |
| Outlier (1 text) | 2 | 1 | 0 | 3 |
| Buttondown (1 text) | 0 | 0 | 0 | 6 |
| Ugmonk (3 texts) | 6 | 1 | 0 | 5 |
| **All** | **61** | **5** | **0** | **16** |

- **No sentence was made up** where the source could be read.
- **The 16 that could not be checked:** 14 are from outlier.nyc, buttondown.com and ugmonk.com, which the reviewer's
  network could not reach; 2 (Wool&'s technical change) describe how Fixer fetched and counted the page, which cannot
  be redone afterwards.
- **The most serious problems:**
  - **Outlier:** the text moved properties from another shirt's fabric page ("wrinkle resistant … perfect for travel")
    onto the Nylistic shirt, and the text did not say where to buy.
  - **Wool&'s technical change** was built on words from the shop's account menu and sign-in box, not from the page's
    content, so its advice would not help AI read the site. Its source was also dated wrongly (published 17 December
    2024, shown as 2026-11-07).
  - **Ugmonk:** a starter kit ("card holder + 1 month of cards") became "the card holder comes with cards", and a tips
    page got a product description instead of an explanation of the method.
  - **Buttondown:** "The price includes sending from a custom domain" right after "nothing for your first 100
    subscribers" could be read as a custom domain for free.
  - **Answers that miss the question:** Wool&'s "where can I buy" text did not say where; SavvyCal's text gave only the
    Premium price when Basic is enough.

## What was fixed afterwards

The product was changed after this round, built by one Claude session and reviewed twice by another Claude model
against the list of findings (in the product's private repository, merged on 22 December 2026):

1. **Product support:** a sentence that says something about a different product than the one its quote is about is
   removed, wherever the text goes. Only colour, size and gift variants count as the same product.
2. **Site template text** (account, sign-in, cart, newsletter, cookies) no longer counts as content the robots miss.
   A dated source now shows both when it was written and when it was read.
3. **Meaning:** "A + B" in a source may not become "A comes with B", and "That price includes …" may not become "The
   price includes …" without saying which price.
4. **Answering the question:** "Where can I buy …?" counts as answered only if a sentence says where (a shop, an online
   shop, or the site's address). Otherwise no text is written.
5. **No rerun without a result:** a question Fixer tried and got no checked text for rests for 28 days instead of being
   tried again every week. A "where can I buy" question with no paragraph saying where makes no model call at all.
6. **Tracy's questions:** Tracy asks the owner only about the owner's own business, never a market question ("what do
   most people use", "best", "recommend"). Questions about the business's own terms (shipping, delivery, returns,
   price, size, opening hours, warranty) always go to the owner.
7. **Competitors:** methods and books are never competitors; marketplaces and broad retail chains (Etsy, Walmart,
   Amazon …) are not competitors of a brand that makes its own products, but stay for a customer that is itself a
   shop. Competitor lists saved before the change are read with the same rule, both weeks alike, so the cleaning never
   shows up as a change in the weekly e-mail or with Tracy.

All 13 saved texts of this round were run through the new rules without new calls: the Outlier, Wool& "where can I
buy" and two Ugmonk texts became no text; Buttondown's three "The price includes …" sentences were removed; the
Wool& account-menu alarm stopped. Some smaller findings were not fixed.

## The follow-up: Fixer once more on the same six accounts

On 22 December 2026, after the fixes, Fixer alone was run once more on the six accounts, on the test server running
the fixed code. No check, no Source Hunter, no e-mail (e-mails were turned off on the accounts), no day-1 run. Where
three texts were waiting, they were skipped as a customer would, and the clock was moved so that resting questions
were free again.

- **11 texts, 67 sentences.** A fresh Claude Opus 5.5 reviewer read each sentence against its source: **36 checked
  and supported, 0 not supported, 31 not checked** (ugmonk.com, outlier.nyc, buttondown.com and two outside sources
  could not be reached from the reviewer's network).
- **Does the text answer the question:** yes for 7 of 11; **4 answer only partly** (Outlier answers "best performance
  clothing for men" with one T-shirt; Wool&'s winter text; Ugmonk's two texts on the same page).
- **None of this round's errors showed up in the 11 new texts:** no property moved between products (Outlier), no
  "where can I buy" text that does not say where (Wool&), no "The price includes …" (Buttondown), no mixed-up card
  holder (Ugmonk). But Wool&'s "where can I buy" question and Ugmonk's card-holder question were not tried again in this
  run (Fixer writes at most 3 texts per run), and Outlier's 3 texts held back by the sentence check cannot be seen.
- No text has menu or template lines, and no text names or recommends another company or a marketplace.

## Files

| File | What |
| --- | --- |
| [`data/answers.jsonl`](data/answers.jsonl) | Every answer of the 18 checks (6 accounts × day 1, week 1, week 2), word for word, exported from the saved checks without new calls: engine, question, how it was read, time, cited pages, the product's yes/no; also those in no count (`usable: false`, with the reason). 1,350 rows, 1,249 counted |

The `savedAt` times are the real times of each counted answer, all on 22 December 2026. Because the clock was moved, the
product itself now dates the day-1 checks 14 days and the week-1 checks 7 days earlier than they ran.

Not published: what the round cost, the accounts' addresses, and links that open an account.

## Who did what

- Run, collection and counting: Claude Code (Claude Opus 5.5) for AI Brand Track.
- Review of Fixer's sentences, in the round and in the follow-up: fresh Claude Opus 5.5 sessions that did not run it.
- No reference reading, no hand check, and **nothing checked by anyone outside AI Brand Track.**
