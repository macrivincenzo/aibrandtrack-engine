# Changelog

## 1.2.0 (not released; changes from 2026-12-15 and 2026-12-20)

### Fixed

- Round 4 finding F2 (counter 4, 2026-12-25): a source chip, a link whose label is the host of its own target
  ("[narrareach-blog.ghost.io](https://narrareach-blog.ghost.io/x)"), is a citation, not words, and is removed before
  names are looked for. Before, Gemini's chips to a blog on ghost.io counted as the brand "Ghost" (one answer of
  7,068 saved answers of all rounds changes; the reference reading agrees). The link rule still reads the answer as
  saved, so a chip to the brand's own site still counts. Only the own name is read this way (`ownNameText`);
  competitors keep `readableText`, where a chip to their own site still names them. Same rule as the AI Brand Track
  product (`withoutSourceChips`, `ownNameText`, product `BRAND_COUNTER = 4`). Published results are not rewritten.
- Round 3 findings F2 and F4 (2026-12-22): HTML codes in an answer ("Wool&amp;amp; Harlowe") are decoded before names are
  looked for, and a name that stands only in a picture's alt text is no longer counted (a reader does not see it).
  Before, alt texts were kept, and two glued pictures could run their alt texts together, so such a name was counted
  in some answers and missed in others by accident.
- **Apostrophe marks in names count as one mark** (' ‘ ’), in both directions, in every name comparison: the own brand,
  aliases, competitors and the alias and tracked-name matches in scoring. "Cornel’s Plumbing" in an answer is now "Cornel's
  Plumbing" on the list, and the other way round. Only the comparison changes; answer text is untouched. ʼ (U+02BC) is not
  folded. Same rule as the AI Brand Track product (`foldApostrophes`, `nameSource`, `nameKey`, `sameName`, exported).
- **A symbol in a name is never dropped** (`&`, `+`, `@`). Dropped, a name that ends with one became an ordinary word:
  "Oak&" was "oak", so "oak and pine" and "solid oak & pine" counted as the company; "AT&T" was the Swedish word "att"
  and "H&M" the "hm" of "Hm, ...". Now a symbol between two parts of a name may be written "&", "+" or "and"
  ("Plumbing & Drain" = "Plumbing + Drain" = "Plumbing and Drain"); inside a word it is never spelled out ("P&G" was
  "png", "H&S" "hands"), only & and + swap ("H+M"); a symbol glued to one word at the edge is spelled into it ("Oak&"
  → "oakand", "Disney+" → "disneyplus", "@Home" → "athome"); "Oak &" with a space counts only where no word follows and
  with the name's own capital; a name that starts with a free-standing symbol ("& Other Stories") counts with the
  name's own capital ("bread & other stories" does not). Rather missed than counted: "Disney Plus", "Tom and Co" for
  "Tom & Co", and "Oak &" at the end of a list line. Same rule as the AI Brand Track product
  (`NAME_SYMBOLS`, `spellEdgeSymbols`, exported; `test/symbol-parity.json`, 219 cases). Recounting open rounds 1 and 2 changes no
  answer; their published results are not rewritten.

### Changed
- **ChatGPT and Gemini are read as DataForSEO tasks** (`task_post`, then `task_get/advanced/$id`), no longer through
  the live endpoint, which fails when DataForSEO's scraper needs more than 120 s (50401, 40101). The engine asks for the
  answer itself every 5 s (first after 10 s) and waits at most 3 minutes per question and engine, every try together
  (`TASK_READ`). A task the engine's side failed is set again, at most 3 tasks per question. Normal priority.
- **Google's AI Overview: 40101 is tried 5 times** (was 3), with short pauses of 1, 2, 4 and 7 s
  (`DFS_RETRY.engineErrorPausesMs`). Only that read: every other call, and every other failure, keeps its 3 tries.
- A bad request or out of funds at `task_get` stops at once;
  Gemini's "No Search Results" is read again only when a new task could still be back inside the cap.
- `screenAnswers` reads 15 questions at a time (was 8). Google's live reads are limited to 15 at once per process
  (`LIVE_CALLS_AT_ONCE`).
- `dfsPost` keeps the task's `id`.

## 1.1.0 (2026-12-14)

### Added
- **Claude and Perplexity**, asked through their own APIs the way the AI Brand Track product asks them:
  `askApi`, `apiAnswers`, `createApiEngine`. Same models (Claude: claude-sonnet-5-5, then claude-sonnet-5 and
  claude-haiku-5-5 if a model is retired; Perplexity: sonar, then sonar-pro), same settings (Claude: at most 3000
  tokens, no temperature, no web search; Perplexity: temperature 0.7, at most 800 tokens), the question exactly as
  written with no system prompt. The request bodies were checked against the product's client library.
- **The reader model** (OpenAI gpt-4o-mini) reads Claude and Perplexity answers for the order of the brands and their
  tone, with the product's instruction. It never decides who is named. Without an OpenAI key there is no position and
  the answer counts as neutral.
- **Counting saved answers again without a key:** `recountOwnBrand`, `ownBrandNamedIn`, `brandNamesFor`, and
  `examples/recount.ts`.
- `siteUrl` in the context: an answer that links to your own site, or cites a page on it, names you.
- The product's call retries: 408, 409, 429 and server errors are tried twice more (2 s, 4 s), a rate limit gets
  extra waits (3 s, 8 s), and questions are asked three at a time.
- Tests for both engines (mocked, no real call) and for the counter.

### Fixed
- **The own-brand counter.** Until this version an answer counted as naming the brand only when its full name (or a
  variant) stood in the text. It missed a short name the answers use, missed answers that only link to the brand's own
  site, and could count a one-word name on an ordinary lowercase word. The product found this on 2026-12-13; this
  version has the product's rule for every engine: names and aliases as whole words in the words a person reads, a
  one-word name only with its capital letter, and links to the brand's own site (not a shared host, not inside another
  address, not an e-mail address). Runs counted with 1.0 or earlier can be counted again with `recountOwnBrand`.

### Changed
- README: which key each engine needs, and that whoever runs the engine pays for their own calls.
- docs/METHODOLOGY.md: section 3 follows the new counting rule; a section on what changed and what is not done.

### Not done yet
- Known difference from the product: when an answer cites no pages of its own (Claude always, Perplexity when it
  returns no citations), the product also saves bare domains and e-mail addresses written in the text as the answer's
  sources, so an e-mail address on the brand's own domain ("info@example.com") can count as a link to its own site there.
  This package keeps the rule as written and only takes full http(s) links from the text, so such an answer counts as
  not naming the brand here. Found in the review of v1.1; the product side is to be fixed, not copied.
- The short name is not proposed here (the product proposes it and counts it only after the owner says yes): pass it
  yourself as an alias.
- Claude and Perplexity are not localized to a country. Claude is asked without web search.
- Question writing, weekly checks and history are product features, not in this package.

## 0.1.0

First release: ChatGPT, Gemini and Google AI Overviews read through DataForSEO, brand detection, the scores, and asking
a changed answer twice.
