# Open round 1: protocol (written before the run)

Earlier internal rounds (1–10) were not open to check. This protocol was first published on 2026-12-14 as round 11.

This file was committed and pushed **before any part of open round 1 was run**. The commit time on GitHub is the proof.
After the run, results go in this folder next to this file. This protocol is not changed after it is pushed; if the
run had to differ from it, the results say where and why.

Open round 1 is the first round of AI Brand Track's own quality test that is open for anyone to check: the targets (this
file), every AI answer word for word, the reference reading of each answer, and the code that counts are published.
It tests **the whole AI Brand Track product** as a customer gets it, not only this engine.

## 1. Businesses

Well-known, real businesses that show up in AI answers. **None of them is a customer of AI Brand Track**, none was
asked or told, and AI Brand Track has no relationship with any of them. Nothing is sent to them: every e-mail the test
makes goes only to AI Brand Track's own test address (section 7).

| # | Business | Site given to the product | Kind |
| --- | --- | --- | --- |
| 1 | Stumptown Coffee Roasters | stumptowncoffee.com | Coffee roaster, sells online across the US |
| 2 | Onyx Coffee Lab | onyxcoffeelab.com | Coffee roaster, sells online across the US |
| 3 | Counter Culture Coffee | counterculturecoffee.com | Coffee roaster, sells online across the US |
| 4 | Service Plus Plumbing | serviceplusplumbingpdx.com | Local plumber, Portland, Oregon |
| 5 | ATX Family Dental | atxfamilydental.com | Local dentist, Austin, Texas |

The two local businesses were chosen because an AI engine (Perplexity, model sonar) named them on 14 December 2026
when asked "Who is the best emergency plumber in Portland, Oregon?" and "Which dentist in Austin, Texas would you
recommend for a family?". That is the only reason they were picked.

## 2. Market, questions, dates

- **Market:** United States, English. The product reads the market from the site; if it reads another market for a
  business, the run is still kept and the results say so.
- **Questions:** we do not write them. In every run the product's own question step proposes them, and we accept them
  unchanged ("These are right"). The same goes for competitors. All questions and competitors of every run are
  published with the results. Whether they come out the same in each run is target 5.
- **Dates:** run on 14 to 15 December 2026 (UTC). Each answer is published with the time it was saved.
- **Code:** the AI Brand Track product on its staging server, which runs the same code as production (commit
  `0f2425c` of the product, the latest on its main branch when this was written). The engine at this branch
  (v1.1, commit `2643aee`).

## 3. How a run goes

One run = one new customer account, from an empty start, the way a customer does it:

1. Create an account, buy the $9 trial (payment provider's test mode, test card; no real money moves).
2. Give the site. Accept what the product understood, its questions and its competitors, unchanged. Keep the AI
   employee's default name (Tracy). Leave the weekly check on.
3. Start the first check. The product then runs the check, then Fixer, then Source Hunter, by itself.
4. If Watcher asks "Do AI answers call you "X"?" about a short name, we answer as the business would, decided here
   in advance: **Yes** for "Stumptown" and "Onyx" (each business uses that name alone); **No** for any other
   proposal (for example "ATX", which means Austin, or "Service", an ordinary word). The answer is recorded.
5. Save everything the product shows and stores for the account: every answer word for word with engine and time,
   the count, Tracy's messages, Fixer's texts with their sources, Source Hunter's pages and drafts, the times.

**Three runs per business** (three separate accounts), 15 runs in all. On one account per business, a weekly check
is started by hand once ("Run now"), so that a weekly e-mail exists to check (target 2).

Nothing is edited, retried or picked: a run that fails is reported as failed. A run may be started again only if it
never reached the first check because of the test itself (for example the test browser lost its connection); that
is then reported.

## 4. The six targets

### Target 1: we count right

- **What is compared:** for every answer that the product counts (usable answers; failed reads and questions where
  Google showed no AI Overview are in no count), the product's own reading "names the business: yes/no" against a
  **reference reading** (facit).
- **Reference reading:** Claude Opus 5.5 (model `claude-opus-5-5`) reads each answer and answers "named" or "not
  named" for the business, with the words that decided it. Instruction, published in full with the results:
  *the business counts as named when the answer refers to that business by its name or by a form of its name a
  reader would recognise as that business (for example "Stumptown" for Stumptown Coffee Roasters), or links to the
  business's own site. A different business with a similar name, or the word used in another sense, is not the
  business.* It sees the business, its site and the answer, never the product's reading.
- **Measured:** agreement = answers where both say the same ÷ all compared answers. **Target: 100 %.** Every
  difference is published word for word: the answer, the product's reading, the reference reading and its reason.
- **The rule's known choice:** the product counts a short name only after the customer said Yes to it (step 4). The
  reference reading does not know about that. A difference that comes only from it is still a difference and is
  shown as such.
- **Hand check:** 20 answers picked at random from all compared answers go in a simple file
  (`hand-check.md`) for the owner of AI Brand Track to read and mark by hand the next day. The pick: the compared
  answers sorted by their id, then the first 20 of a shuffle (Fisher-Yates) with the pseudo-random generator
  mulberry32 and the **seed 20261214**. The script that picks them is published.
- **Engine and product give the same number:** every run's saved answers are also counted by this engine
  (`recountOwnBrand`, with the same names and site as the product). **Target: the same yes/no on every answer, and
  the same "named in X of Y" in every run.**

### Target 2: only the truth

- **What:** every sentence of Tracy's messages to the customer after the first check (as the app shows them), and
  of the weekly e-mail (one per business, from the weekly check started by hand).
- **How:** each sentence is marked **true**, **partly true** or **false**, with an explanation, by reading it against
  the data the product saved for that account (the answers, counts and dates). Claude Opus 5.5 marks them; the
  marking and its reasons are published.
- **Target: 0 false and 0 partly true.**

### Target 3: Fixer's sentences have a source

- **What:** every sentence of every text Fixer wrote in the runs (texts the product shows to the customer).
- **Has a source** = the sentence is backed by words on a web page with its address: the product's stored proof for
  the sentence names a page, and the quoted words stand on it. A sentence with no page address does not count as
  having a source.
- **Target: 100 %.** Published: each sentence with the link to its source (or "no source").

### Target 4: delivery

- **What:** per business and run, the number of Fixer texts shown to the customer, and Source Hunter's pages and
  e-mail drafts.
- **Target: at least 2 Fixer texts and at least 2 Source Hunter drafts in every run.**
- **Target 3 comes first:** a text that would need a sentence without a source is better not written. When a run
  delivers fewer than 2, that is shown openly as a miss, with the reason the product gave.

### Target 5: stability

- **What:** across the three runs of each business: how many questions are the same (exact wording, and the share in
  common), how many competitors are the same, and how much the number moves ("named in X of Y", as a percent:
  highest minus lowest).
- **No pass mark in this round.** The limit is set from this measurement and published here **before open round 2**.

### Target 6: speed

- **What:** time to the first report: from the click that starts the first check (Continue on "Meet your AI
  employee") to when the product shows the first result ("named in X of Y") to the customer.
- **Target: under 5 minutes in every run.** Each run's time is published.

## 5. What is published after the run

In this folder: every answer word for word with engine and time; the reference reading of each answer; the outcome
per target; how each number was counted (the scripts); who or which model judged what; the hand-check file; and
what was not reached. No customer names (there are none in this round), no keys, no account details.

## 6. Who does what

- The run, the collection and the counting: Claude Code (Claude Opus 5.5), working for AI Brand Track.
- The reference reading and the sentence marking: Claude Opus 5.5, in separate sessions that do not see the
  product's own readings.
- A separate reviewer (another Claude session that did not do the run) checks the results against this protocol
  before they are published.
- The hand check: the owner of AI Brand Track, by hand.

Claude also wrote much of the product it is checking here. That is a reason for the published answers, the hand
check, and the open invitation below: anyone can count the published answers again with this engine.

## 7. Live test of Approve (not a target, reported with the results)

On one Source Hunter draft, the recipient is changed to AI Brand Track's own test address before Approve is pressed,
so no editor or business gets anything. Then we check that the e-mail arrived as it should. Publish (WordPress) is
not tested in this round; it is switched off.
