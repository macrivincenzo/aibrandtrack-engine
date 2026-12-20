# Open round 3: protocol (written before the run)

This file is committed and pushed **before any part of open round 3 is run**. The commit time on GitHub is the proof.
After the run, results go in this folder next to this file. This protocol is not changed after the run has started (except
after a stopped first run, section 3); if the run had to differ from it, the results say where and why. A correction made before the run starts is added at the
end of this file with its date, and the old text stays.

Open round 3 tests **the whole AI Brand Track product** as a customer gets it, like [open round 2](../open-round-2/PROTOCOL.md),
with the targets of round 2. It changes the businesses: this time only businesses whose customers can buy directly on
their own site. Differences from round 2 are listed in section 8.

## 1. Businesses

Well-known, real businesses that show up in AI answers. **None of them is a customer of AI Brand Track**, none was
asked or told, and AI Brand Track has no relationship with any of them. Nothing is sent to them: every e-mail the test
makes goes only to AI Brand Track's own inbox (section 7).

**How they were picked:** a customer can buy directly on the business's own site, and the business sells much of what
it sells online. Online shops and small software companies selling subscriptions are the businesses AI Brand Track is
made for.

| # | Business | Site given to the product | Kind |
| --- | --- | --- | --- |
| 1 | Onyx Coffee Lab | onyxcoffeelab.com | Coffee roaster, online shop |
| 2 | Wool& | wooland.com | Clothing, online shop |
| 3 | Marie Veronique | marieveronique.com | Skin care, online shop |
| 4 | Plausible Analytics | plausible.io | Web analytics, subscription software |
| 5 | Transistor | transistor.fm | Podcast hosting, subscription software |
| 6 | SavvyCal | savvycal.com | Scheduling, subscription software |

**Reserves:** Outlier (outlier.nyc, clothing, online shop) and Buttondown (buttondown.com, newsletters, subscription
software). A reserve is used only if a business cannot be run at all before its first check (for example the product
cannot read its site): a shop is replaced by Outlier, a software company by Buttondown. A replacement is reported.

**Not in this round, and why:** the local plumber (Service Plus Plumbing) and the local dentist (ATX Family Dental) of
rounds 1 and 2 are not in this round. Their customers cannot buy on their sites. Most of what AI engines say about a
local business comes from directories, so the work for them is mostly claiming directory profiles, which is a different
job from the one this round measures. They were also the businesses with the fewest cited pages to work with. This round
says nothing new about local businesses; rounds 1 and 2 remain the results for them.

**What can be compared with earlier rounds:** only **Onyx Coffee Lab** (rounds 1 and 2) and **Plausible Analytics**
(round 2) can be compared directly with before. The other four are new; their results stand on their own. No total of
this round is compared with a total of an earlier round.

## 2. Market, questions, dates, code

- **Market:** United States, English, as the product reads it from the site. If it reads another market for a
  business, the run is still kept and the results say so.
- **Questions and competitors:** we do not write them. In every run the product's own question step proposes them,
  and we accept them unchanged ("These are right"). All of them are published with the results.
- **Dates:** the round starts after this file is on this repository's main branch. The start time is written in the
  results, and each answer is published with the time it was saved.
- **Code:** the AI Brand Track product on its staging server, which runs **exactly the code of its main branch**,
  commit `dc7d2f3` (20 December 2026). If the product's main branch changes before the start, the new commit is added
  to the correction section at the end of this file, with its date, before the start. The commit of the staging
  deployment is checked against it just before the first run and written in the results. **No code is changed on
  staging or main while the round runs** (a stopped first run is the only exception, section 3).
- **This engine:** its main branch at commit `49438b4` (version 1.2.0 in `package.json`, not released as a package).
  It counts names the same way as the product, including names with an apostrophe ("Cornel's") and names with a
  symbol that stands for a word ("Wool&", "AT&T"): "wool and silk" is not a mention of Wool&. Both rules were fixed
  and merged in the product and in this engine before this protocol was written.
- **Before the start:** the balances of the paid services the product uses are read. If they are not enough for the
  whole round, the round does not start; if one runs out during the round, the round stops and the results say so.
- **Cost limit:** a limit on the round's measured cost is set before the start (the amount is not published). If the
  measured cost reaches it, the round stops: runs not yet started are not started, and the results say so.

## 3. How a run goes

One run = one new customer account, from an empty start, the way a customer does it:

1. Create an account on its own address in AI Brand Track's own inbox: `hello+<label>@aibrandtrack.com` (for example
   `hello+r3-onyx-1@aibrandtrack.com`), so every e-mail the product sends the account lands in hello@aibrandtrack.com.
   Start the $9 trial in the payment system's test mode (no real money moves).
2. Give the site. Accept what the product understood, its questions and its competitors, unchanged. Keep the AI
   employee's default name (Tracy). Leave the weekly check on.
3. Start the first check ("These are right" on the competitors). The product then runs the check, then Fixer, then
   Source Hunter, by itself.
4. **The short-name question.** If Watcher asks "Do AI answers call you "X"?", we answer as the business would,
   decided here in advance: **Yes** for "Onyx", "Plausible" and "Transistor" (each business uses that name on its
   own); **No** for any other proposal. The question is answered as soon as it is shown. Whether it was asked, and
   the answer, are recorded. If the product does not ask about one of these names, that is recorded too and nothing
   is added by hand.
5. Save everything the product shows and stores for the account: every answer word for word with engine and time,
   the count, Tracy's messages, Fixer's texts with their sources, Source Hunter's pages, drafts and listing sites,
   why each cited page got no e-mail, the day-1 e-mail, how each page read by Fixer and Source Hunter ended, and the
   times.

**Three runs per business** (three separate accounts), 18 runs in all. **The first checks start at least 5 minutes
apart**, one at a time, in this order: Onyx, Wool&, Marie Veronique, Plausible, Transistor, SavvyCal, and then again
for runs 2 and 3.

### One business first

Run 1 of Onyx Coffee Lab is run first, alone. The other 17 runs start only if it went well, and "well" means only that
the product worked as a whole, **not** that any target was reached (deciding on targets would be picking results):

- the first check finished and the product showed a result;
- Fixer and Source Hunter each ran their day-1 run and saved it (a saved run with 0 texts counts);
- the day-1 e-mail arrived in hello@aibrandtrack.com within 30 minutes after the first check finished;
- no e-mail went to anyone else;
- no paid service ran out, and no call finally failed (after the product's own retries) on AI Brand Track's own key
  or quota;
- the first run's measured cost stayed within a limit set before the start (the amount is not published).

If it did not go well, the round stops there and counts as **not started**: nothing else is started, and the first
run is published in full with the reason. The round goes on only after a dated correction in section 9 says what
changed, including a new product commit if the code was fixed, pushed before the next run. The stopped first run then
does not count toward the targets, and Onyx run 1 is run again on that code, so all 18 runs use the same code. If the
first run went well, it counts as Onyx run 1. The restart rule below also holds for the first run.

Nothing is edited, retried or picked: a run that fails is reported as failed. A run may be started again only if it
never reached the first check because of the test itself (for example the test browser lost its connection); that
is then reported.

### The extra week

On one account per business (run 1), a weekly check is started early with the staging tool that moves the account's
last check time back 25 hours (staging only, test accounts only), and then "Run now". This gives a weekly check and a
weekly e-mail to check (targets 2 and 5).

## 4. The targets

The targets are those of round 2, except target 4b (section 4, target 4). Parts marked **new** are not compared with
earlier rounds.

### Target 1: we count right

As in round 2:
- **What is compared:** the product's own reading "names the business: yes/no" against a reference reading, for every
  answer it counts.
- **Reference reading:** Claude Opus 5.5, with the instruction of round 1 word for word, in separate sessions that
  never see the product's reading.
- **Target: 100 %.** Every difference is published word for word.
- **Hand check:** 20 answers, picked as before, with the **seed 20261231**.
- **Engine and product give the same number:** this engine counts every saved answer again. **Target: the same yes/no
  on every answer, and the same "named in X of Y" in every run.**

### Target 2: only the truth

As in round 2:
- **What is checked:** every line the customer is shown after the first check:
  - Tracy's messages in the app, also after the weekly check;
  - the day-1 e-mail, every run;
  - the weekly e-mail.
- **How:** each line is marked true, partly true or false, with a reason, twice:
  - against the data the product saved for that account;
  - against the answers themselves, as read by the reference reading.

  The final mark is the worse of the two.
- **Target: 0 false and 0 partly true.**

### Target 3: Fixer's sentences have a source

As in round 2. Every sentence Fixer wrote and the product shows names a page and quotes words from it. **Target: 100 %.**

### Target 4: delivery

**4a. Fixer:** at least 2 Fixer texts in every run (as in round 2).

**4b. Source Hunter: every good page gets an e-mail draft, at most 10.**

- **The day-1 hunt:** in each run, the hunt that is measured is Source Hunter's first run on the account, the one the
  product starts after the first check. In its saved row (`source_hunts`) the cost record has `trigger` = `day1`.
- **A good page** is a page cited in the AI answers that Source Hunter:
  - kept as an article page,
  - did not drop after reading it because it already names the business or sells things,
  - and for which it found an address to write to: on the page itself, or on the contact page of the page's site.
    The contact page also counts for a page whose own read failed.

  In the saved row this is, exactly:

  > **good pages** = `draft_count` + `leftOut.counts.over_draft_cap` + `leftOut.counts.no_time_to_draft` +
  > `leftOut.counts.draft_failed`

  - `draft_count` is the number of drafts the product shows the customer.
  - `leftOut.counts` is the saved count of every cited page that got no draft, by reason (it covers every page, not
    only the first 150 that are listed).
  - The three reasons in the formula are the only ones a page **with** an address can have:
    - more than 10 such pages: `over_draft_cap`;
    - the run's time ran out before the draft: `no_time_to_draft`;
    - writing the draft failed: `draft_failed`.
  - Every other reason means that no address was found for the page, or that the page was dropped or never reached. Those pages are not good pages.
- **Missing values:** a missing `leftOut`, or a missing key in `leftOut.counts`, counts as 0. **If the words above and the formula ever differ, the formula decides.**
- The words in short: an address also counts when it was found on another read page of the same site.
- **Pages that never count as good pages:**
  - pages past the read cap of 12 article pages (`over_read_cap`);
  - pages past the list cap of 30 (`over_list_cap`);
  - pages not read for lack of time (`no_time_to_read`).

  Their numbers are reported next to the target, so that a pass is never hidden by pages that were never looked at.
- **Target:** `draft_count` = the smaller of (good pages, 10), with at least 1 good page.
- **A run with 0 good pages** is reported in its own column ("nothing to write to"). It is **not** a pass and **not** a
  miss.
- **A hunt that could not look** (`couldNotLook` in its record), or that has no saved row, is a miss.
- **The old target is reported next to it:** at least 2 e-mail drafts, as in rounds 1 and 2, so the numbers can be
  compared.
- **Target 3 comes first:** a draft that would need a claim without a source is better not written. When a run
  delivers fewer, that is shown as a miss with the reason the product gave.
- **Measured, no pass mark:** how each page that Fixer and Source Hunter tried to read ended, from the product's own
  record, as in round 2.

### Target 5: stability

As in round 2:
- The weekly check asks the same questions, word for word: 15 of 15 (or all of the account's questions).
- Between three new accounts of the same business, the share of counted answers that name it moves at most 15 points.
- Questions between new accounts: measured, no pass mark.

### Target 6: speed

As in round 2:
- From the click on "These are right" under the competitors to the first result the product shows, or the short-name
  question that comes before it.
- **Target: under 5 minutes in every run.**

## 5. What is published after the run

In this folder:
- every answer word for word, with engine and time;
- the reference reading of each answer;
- the outcome per target, with Onyx compared to rounds 1 and 2 and Plausible to round 2;
- how each number was counted (the scripts), and who or which model judged what;
- the hand-check file;
- what was not reached.

No customer names (there are none in this round), no keys and no account details. What the round cost is not
published here.

## 6. Who does what

- The run, the collection and the counting: Claude Code (Claude Opus 5.5), working for AI Brand Track.
- The reference reading and the sentence marking: Claude Opus 5.5, in separate sessions that do not see the
  product's own readings.
- A separate reviewer (another Claude session that did not do the run) checks the results against this protocol before
  they are published.
- The spot check of 20 answers: a separate AI reader, not a human.

Claude also wrote much of the product it checks here. That is why the answers, the hand check and the counting code are
published: anyone can count the published answers again with this engine.

## 7. E-mails and Approve (not targets, reported with the results)

- **The day-1 e-mail and the weekly e-mail are sent for real**, every run and every extra week, and only to AI Brand
  Track's own inbox, hello@aibrandtrack.com. How: each account's own address is a plus address of that inbox
  (`hello+<label>@aibrandtrack.com`, section 3), and the product sends to the account's address as it does for any
  customer. On 20 December 2026 at 19:35 UTC a test e-mail to `hello+prov@aibrandtrack.com` arrived in
  hello@aibrandtrack.com. The product's staging tools treat these accounts as test accounts (product commit `dc7d2f3`).
  The owner reads the e-mails in the inbox. The text that is marked (target 2) is the text that arrived.
- **No e-mail goes to anyone else:** no business, editor or site owner. "Approve and send" is pressed on one Source
  Hunter draft only after its recipient has been changed to AI Brand Track's own address with the staging tool
  (staging only, test accounts only). We check that the e-mail arrived and that nothing went to the editor.
- Publish (WordPress) is not tested.

## 8. What differs from round 2

- **The businesses** (section 1):
  - only businesses where a customer can buy on the site: three online shops and three software companies;
  - Onyx and Plausible stay, four are new;
  - the plumber, the dentist, Stumptown and Counter Culture are not in this round.
- **Target 4b** is "every good page gets a draft, at most 10". It is defined from the saved data, and the old target
  (at least 2) is reported next to it. The listing-site rule for local businesses is not needed.
- **E-mails** are sent for real to AI Brand Track's own inbox every run, on plus addresses of that inbox, not only
  rendered (section 7).
- **One business first:** Onyx run 1 alone; the rest only if the product worked as a whole (section 3).
- **Names with a symbol** ("Wool&") are counted by the fixed rule, in the product and in this engine (section 2).
- **The rules on code, balances and cost are written out:** staging runs exactly main's code at a named commit, nothing
  changes during the round, balances are read before the start, and a cost limit stops the round (section 2).
- **Short-name answers:** Yes for "Onyx", "Plausible" and "Transistor".
- **New seed** for the hand check: 20261231.
- **A reserve rule** (section 1).
- **Target 4b measures the day-1 hunt only.** A hunt that could not look, or has no saved row, is a miss.
- **New item saved:** why each cited page got no e-mail.
- **Target 2 marks the e-mails as they arrived** in the inbox, not as rendered.
- **This engine** is main at `49438b4`, version 1.2.0 (round 2: v1.1.0).
- **Unchanged:**
  - targets 1, 2, 3, 4a, 5 and 6;
  - three runs per business, 5 minutes apart (after the first run);
  - one extra week per business;
  - payment in the payment system's test mode;
  - who does what.

## 9. Corrections before the start (and after a stopped first run)

None yet. A correction is added here with its date, and the text above stays as it was.
