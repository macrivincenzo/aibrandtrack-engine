# Open round 4, target 2: mark every line the customer was shown

> **Note added when publishing:** this is the instruction as the markers got it, with the owner's first name replaced by "[the owner]". Its description of the e-mail text is not correct: the text was a preview fetched later, not the text saved at sending (README, deviation 1).

Each line in `<run>/lines.jsonl` is a sentence the customer saw: Tracy's messages on /team and her two chip replies ("What changed?", "Show me the numbers") after day 1 and after each weekly check, and the day-1 and weekly e-mails. (The e-mail text is the text the product saved when it sent the mail; [the owner] confirmed in the inbox that all 18 arrived with matching subject lines.)

Mark each line:
- **true** — everything it states is supported by your material;
- **partly** — part is supported, part is wrong, missing or overstated;
- **false** — what it states is wrong;
- **n/a** — it states no fact (a greeting, a button-like invitation, a heading).

A number must match exactly. "X of Y answers" means the answers the report counts (answers to questions that contain the business's own name are left out). Dates, counts of questions/AIs/texts/emails/pages, which AI changed for which question, which sites an answer uses — check each. Words like "confirmed", "asked twice" must be backed by the data. If your material cannot settle a line, mark it **partly** and say what is missing; do not guess.

Write one JSON line per input line, same order, to the output file you were given: {"id","mark":"true|partly|false|n/a","reason":"<one or two sentences naming the data you checked>"}. Check: same number of lines, valid JSON, each id once.

Reply with only: counts per mark, and every partly/false (id + one sentence).
