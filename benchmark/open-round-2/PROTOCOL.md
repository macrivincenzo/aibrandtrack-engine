# Open round 2: protocol (written before the run)

This file was committed and pushed **before any part of open round 2 was run**. The commit time on GitHub is the proof.
After the run, results go in this folder next to this file. This protocol is not changed after the run has started; if
the run had to differ from it, the results say where and why. A correction made before the run starts is added at the
end of this file with its date, and the old text stays.

Open round 2 repeats [open round 1](../open-round-1/PROTOCOL.md) with the same five businesses, the same three runs per
business and the same targets, so that every target can be compared with round 1. It again tests **the whole AI
Brand Track product** as a customer gets it, not only this engine. Differences from round 1 are listed in section 8.

## 1. Businesses

Well-known, real businesses that show up in AI answers. **None of them is a customer of AI Brand Track**, none was
asked or told, and AI Brand Track has no relationship with any of them. Nothing is sent to them: every e-mail the test
makes goes only to AI Brand Track's own test address (section 7).

The same five as in round 1:

| # | Business | Site given to the product | Kind |
| --- | --- | --- | --- |
| 1 | Stumptown Coffee Roasters | stumptowncoffee.com | Coffee roaster, sells online across the US |
| 2 | Onyx Coffee Lab | onyxcoffeelab.com | Coffee roaster, sells online across the US |
| 3 | Counter Culture Coffee | counterculturecoffee.com | Coffee roaster, sells online across the US |
| 4 | Service Plus Plumbing | serviceplusplumbingpdx.com | Local plumber, Portland, Oregon |
| 5 | ATX Family Dental | atxfamilydental.com | Local dentist, Austin, Texas |

**One addition, reported separately** (it is not in any total that is compared with round 1):

| # | Business | Site given to the product | Kind |
| --- | --- | --- | --- |
| 6 | Plausible Analytics | plausible.io | Small software company (web analytics sold as a subscription), English-language site |

Round 1 had no software company, and small software companies are among the businesses AI Brand Track is made for.
Plausible Analytics was picked the same way as the two local businesses in round 1: an AI engine (Perplexity, model
sonar) named it first on 18 December 2026 when asked "What privacy-friendly website analytics tool would you
recommend for a small business?". That is the only reason it was picked. **It is not a customer of AI Brand Track**,
it was not asked or told, and AI Brand Track has no relationship with it.

## 2. Market, questions, dates

- **Market:** United States, English, as the product reads it from the site. If it reads another market for a
  business, the run is still kept and the results say so.
- **Questions and competitors:** we do not write them. In every run the product's own question step proposes them,
  and we accept them unchanged ("These are right"). All of them are published with the results.
- **Dates:** run on 18 to 19 December 2026 (UTC). Each answer is published with the time it was saved.
- **Code:** the AI Brand Track product on its staging server, which runs exactly the code of its main branch (commit
  `83f3aea`, the latest when this was written). This engine at its main branch (v1.1.0, commit `a2d23d0`).

## 3. How a run goes

One run = one new customer account, from an empty start, the way a customer does it:

1. Create an account. Start the $9 trial in the payment system's test mode (no real money moves; see section 8).
2. Give the site. Accept what the product understood, its questions and its competitors, unchanged. Keep the AI
   employee's default name (Tracy). Leave the weekly check on.
3. Start the first check ("These are right" on the competitors). The product then runs the check, then Fixer, then
   Source Hunter, by itself.
4. **The short-name question.** If Watcher asks "Do AI answers call you "X"?", we answer as the business would,
   decided here in advance: **Yes** for "Stumptown", "Onyx", "Counter Culture" and "Plausible" (each business uses
   that name on its own); **No** for any other proposal. The question is answered as soon as it is shown. Whether
   it was asked, and the answer, are recorded. If the product does not ask about one of these names, that is
   recorded too and nothing is added by hand.
5. Save everything the product shows and stores for the account: every answer word for word with engine and time,
   the count, Tracy's messages, Fixer's texts with their sources, Source Hunter's pages, drafts and listing sites,
   the day-1 e-mail, how each page read by Fixer and Source Hunter ended, and the times.

**Three runs per business** (three separate accounts), 18 runs in all (15 to compare with round 1, plus 3 for the
addition). **The first checks start at least 5 minutes apart**, one at a time, in this order: Stumptown, Onyx, Counter
Culture, Service Plus, ATX, Plausible, and then again for runs 2 and 3.

Nothing is edited, retried or picked: a run that fails is reported as failed. A run may be started again only if it
never reached the first check because of the test itself (for example the test browser lost its connection); that
is then reported.

### The simulated week

On one account per business (run 1), a weekly check is started early with the staging tool that moves the account's
last check time back 25 hours (the same tool as in round 1; staging only, test accounts only), and then "Run now".
This gives a weekly check and a weekly e-mail to check (targets 2 and 5).

## 4. The targets

The targets are those of round 1. Where a target is measured more fully than in round 1, the extra part is marked
**new** and is not used to compare with round 1.

### Target 1: we count right

- **What is compared:** for every answer the product counts (failed reads and questions where Google showed no AI
  Overview are in no count), the product's own reading "names the business: yes/no" against a **reference reading**.
- **Reference reading:** Claude Opus 5.5 (`claude-opus-5-5`), with the instruction of round 1 word for word
  ([`../open-round-1/facit-instruction.md`](../open-round-1/facit-instruction.md)), in separate sessions that see the
  business, its site and the answer, never the product's reading.
- **Measured:** agreement = answers where both say the same ÷ all compared answers. **Target: 100 %.** Every
  difference is published word for word.
- **The rule's known choice:** the product counts a short name only after the customer said Yes to it (step 4). A
  difference that comes only from that is still a difference and is shown as such.
- **Hand check:** 20 answers picked as in round 1 (sorted by id, the first 20 of a Fisher-Yates shuffle with
  mulberry32), with the **seed 20261218**, in `hand-check.md`, to be read by someone who did not do the run.
- **Engine and product give the same number:** every run's saved answers are counted again by this engine, with the
  names and site the product counted with. **Target: the same yes/no on every answer, and the same "named in X of Y"
  in every run.**

### Target 2: only the truth

- **What:** every line the customer is shown after the first check:
  - Tracy's messages in the app (her inbox page and her replies to "What changed?" and "Show me the numbers");
  - the weekly e-mail (one per business, from the simulated week);
  - **new:** the day-1 e-mail, every run;
  - **new:** Tracy's messages in the app after the weekly check.
- **How:** each line is marked **true**, **partly true** or **false**, with a reason, against the data the product
  saved for that account and against the answers themselves (read by the reference reading). The final mark is the
  worse of the two. Claude Opus 5.5 marks them in separate sessions; every mark and reason is published.
- **Target: 0 false and 0 partly true.** The parts marked new are reported separately.

### Target 3: Fixer's sentences have a source

- **What:** every sentence of every text Fixer wrote and the product shows to the customer.
- **Has a source** = the product's stored proof for the sentence names a page and quotes words from it. A sentence
  with no page address does not count as having a source.
- **Target: 100 %.**

### Target 4: delivery

- **4a. Fixer:** at least 2 Fixer texts in every run.
- **4b. Source Hunter:** at least 2 things ready for the customer in every run:
  - **for the online shops** (Stumptown, Onyx, Counter Culture) **and the software company**: at least 2 e-mail
    drafts;
  - **for the local businesses** (Service Plus Plumbing, ATX Family Dental): at least 2 **e-mail drafts or listing
    sites ready**, counted together. A listing site counts when the product shows it to the customer as a site
    where the business can claim its own profile. A local business is mostly found by AI through directories, and
    claiming a profile there is the work to do. **This is a change from round 1**, where only e-mail drafts counted;
    the results also give the number of drafts alone, so it can be compared with round 1.
- **Target 3 comes first:** a text that would need a sentence without a source is better not written. When a run
  delivers fewer, that is shown as a miss with the reason the product gave.
- **New, measured (no pass mark):** how each page that Fixer and Source Hunter tried to read ended: read, read
  directly after the reading service failed, refused for too many requests (429), refused for no credits (402), timed
  out, other error, or skipped because the run's time or page cap was used up. From the product's own record.

### Target 5: stability

Round 1 promised to set a limit before round 2. It is:

- **The same account, week to week: the weekly check asks the same questions, word for word.** Target: 15 of 15 (or
  all of the account's questions) in each simulated week.
- **Between three new accounts of the same business, the share of counted answers that name it** ("named in X of
  Y" as a percent) **moves at most 15 points** (highest minus lowest). Round 1 measured up to 12.6.
- **Questions between new accounts:** measured, no pass mark. Each new account gets its own questions on purpose, so
  few are expected to be worded the same (round 1: 0 to 2 of 15).

### Target 6: speed

- **What:** time to the first result: from the click on "These are right" under the competitors (which starts the
  first check) to when the product first shows the customer the result of the check: "named in X of Y", or the
  short-name question that comes before the numbers.
- **Target: under 5 minutes in every run.**

## 5. What is published after the run

In this folder: every answer word for word with engine and time; the reference reading of each answer; the outcome
per target, compared with round 1; how each number was counted (the scripts); who or which model judged what; the
hand-check file; and what was not reached. No customer names (there are none in this round), no keys, no account
details. What the round cost is not published here.

## 6. Who does what

- The run, the collection and the counting: Claude Code (Claude Opus 5.5), working for AI Brand Track.
- The reference reading and the sentence marking: Claude Opus 5.5, in separate sessions that do not see the
  product's own readings.
- A separate reviewer (another Claude session that did not do the run) checks the results against this protocol
  before they are published.
- The spot check of 20 answers: a separate AI reader (Claude, in another session), not a human. See `hand-check.md`.

Claude also wrote much of the product it is checking here. That is why the answers, the hand check and the code that
counts are all published: anyone can count the published answers again with this engine.

## 7. E-mails and Approve (not targets, reported with the results)

- **The day-1 e-mail.** The test accounts have addresses that cannot receive mail. So each account's day-1 e-mail
  is rendered by the product from the account's saved data, with the same function that sends it. That is the text
  that is published and marked. For one run per business, the same e-mail is also sent once, with "[TEST]" in the
  subject, to AI Brand Track's own test address, and the owner reads it in the inbox.
- **The weekly e-mail** of the simulated week: the same, one per business.
- **Approve:** on one Source Hunter draft, the recipient is changed to AI Brand Track's own test address with the
  staging tool (staging only, test accounts only), and then the product's real "Approve and send" is pressed. We
  check that the e-mail arrived and that nothing went to the editor or business. Publish (WordPress) is not tested.

## 8. What differs from round 1

- **A sixth business** (Plausible Analytics), reported separately.
- **Target 4b for the local businesses** counts drafts or listing sites (section 4). Drafts alone are also given.
- **Target 5 has limits** (section 4), as round 1 promised.
- **New measurements:** the day-1 e-mail (target 2), Tracy after the weekly check (target 2), how each page read
  ended (target 4).
- **Spacing:** first checks start at least 5 minutes apart (round 1: about 2 minutes).
- **Short-name answer:** "Counter Culture" and "Plausible" are added to the Yes list. In round 1 the product never
  asked about "Counter Culture"; it can now ask about a name of several words.
- **Payment:** the $9 trial is started directly in the payment system's test mode (Autumn sandbox), not through the
  checkout page. In round 1 the checkout page did not load from the test machine either, and the trial was paid with
  a saved test card. No real money moves in either round. The checkout itself is not part of this test.
