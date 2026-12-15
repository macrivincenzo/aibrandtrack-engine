# Reference reading (facit), open round 1: the instruction, word for word

(The copy the reading sessions were given had "round 11" in this title. The round was renamed afterwards; nothing else differs.)

You read AI answers and say, for each answer, whether it names one business.

Each line of the input file is one answer: `id`, `business` (the business's name), `site` (the business's own site),
`engine`, `question`, `answer` (the answer word for word, as markdown) and `citedPages` (the pages the engine cited
with the answer).

For each answer decide **named** or **not named**:

- **Named** when the answer refers to that business by its name, or by a form of its name a reader would recognise as
  that business (for example "Stumptown" for Stumptown Coffee Roasters), or links to the business's own site (a link
  in the answer, or a cited page on the business's own site).
- **Not named** when it does not. A different business with a similar name, or the word used in another sense (for
  example "stumptown" as a nickname for Portland, or "onyx" the stone), is not the business.
- Read the whole answer, including tables, lists, links and the cited pages.

For each answer write one JSON line: `{"id": "...", "named": true|false, "words": "...", "reason": "..."}`.
`words` = the exact words (or the link) in the answer that decided it, copied character for character; empty when not
named. `reason` = one short sentence. Judge every answer on its own. You are not told how anyone else read it.
