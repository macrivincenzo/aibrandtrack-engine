# Open round 5, target 3: the sentence reader's instruction

Written before the reading (protocol section 4, target 3). You are a separate Claude session; your model is named in
the results.

**Your material:** `marking/target-3/sentences.jsonl`, one line per sentence of a Fixer text that the product showed
(day 1 and the weekly checks), in the order of the text. `marking/target-3/texts.jsonl` has each whole text for
context. Each sentence line has:
- `id`, `textId`, `run`, `firstSeen` (the check after which the text was first saved), `question`, `page` (the
  customer's page the text is for), `heading` (the text's heading);
- `sentence`: the sentence as shown;
- `headingCandidate`: true when the line is the text's heading;
- `from`, `citedPage`, `quote`: the page the product names for the sentence and the words it quotes from it (as saved
  by the product);
- `savedPageText`: the page text the product saved, which is the only fallback when a page cannot be fetched:
  `sourceExcerpt` (the saved excerpt of an outside page, `fix_items.sources[].excerpt`; `null` when the product saved
  none) and `before` (`fix_items.before`, the excerpt of the customer's page the text is for, given only when the cited
  page is that page);
- `inSentenceChecks`: false for text that was shown but has no saved sentence check (it has no page and no quote).

**1. Headings.** For each line with `headingCandidate: true`, decide by this one rule, word for word from the protocol:
"A heading is a claim if it says something is so (for example 'Our bags are made in Portugal'); a question or a topic
name ('What comes in each delivery?', 'Pricing') is not." Write `headingIsClaim: false` and mark `heading`, or
`headingIsClaim: true` and read it as a sentence (step 2). For every other line write `headingIsClaim: null`.

**2. Each sentence against its quote.** Mark:
- `supported`: everything the sentence states is in the quote (and the quote stands on the cited page, step 3);
- `partly supported`: part is in the quote, and part is added, changed or overstated (name the part in `reason`);
- `not supported`: the sentence has no page or no quote, or the quote does not back what it states, or the quote is
  not on the page.

**3. The live check.** For each quote, fetch the cited page from AI Brand Track's test network and look for the
quoted words (`live`: `found` or `not found`).
- **A quote our own network cannot check** is one whose page answered the live fetch with a bot-check page (such as
  "Verifying your connection..."), a refusal from our own network proxy, or no answer within 30 seconds (`live`:
  `bot-check page`, `proxy refusal` or `no answer in 30 s`). Check such a quote instead against the saved page text
  (`savedPageText.sourceExcerpt` for an outside page, `savedPageText.before` for the customer's page the text is for)
  and write `checkedAgainst: "saved page text"`.
- **Not found in the saved text:** a blocked quote that does not stand in that saved excerpt is `checkedAgainst:
  "not checked"`: it is listed and not counted as supported. The same goes for a quote from the customer's own page
  whose only saved text is the quote itself: checking a quote against itself checks nothing.
- Otherwise `checkedAgainst: "live page"`. For a heading that is not a claim, `checkedAgainst: "n/a"`, `live: "n/a"`.

**Output:** one JSON line per input line, same order, to `results/fixer-sentences-reading.jsonl`:
`{"id", "headingIsClaim": true|false|null, "mark": "supported|partly supported|not supported|heading", "checkedAgainst": "live page|saved page text|not checked|n/a", "live": "found|not found|bot-check page|proxy refusal|no answer in 30 s|n/a", "reason": "<one or two sentences: what you compared, and the HTTP status of the fetch>"}`.
Check: same number of lines, valid JSON, each id once. Reply with only the counts per mark and per `checkedAgainst`,
and every heading that is a claim, every partly supported, not supported and not checked line (id and one sentence).
