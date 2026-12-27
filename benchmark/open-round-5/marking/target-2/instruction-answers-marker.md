Each line in `<run>/lines.jsonl` is one line the customer saw: Tracy's messages and her two chip replies ("What
changed?", "Show me the numbers") after day 1 and after each weekly check, and the day-1 and weekly e-mails. The e-mail
lines come from the e-mails as they arrived in the inbox (exported files), not from a preview.

Your material is: the answers and their reference reading. You have all of it now,
and you will get nothing more. Use nothing else. The saved data comes as snapshots with their times; mark each line
against the snapshot named for it (late answers can change a number between snapshots).

Mark each line:
- **true**: everything it states is supported by your material;
- **partly**: part is supported, and part is wrong, missing or overstated;
- **false**: what it states is wrong;
- **not settled**: your material does not cover what the line states (for example a line about Fixer's texts or
  Source Hunter's pages, when your material is the answers). Say what is missing. Do not use it for a line your
  material covers, even if it is hard;
- **n/a**: it states no fact (a greeting, a button-like invitation, a heading). These fixed parts of the e-mails are
  n/a if present, and you do not judge them: the employee's name ("Tracy") at the top, a "[TEST] " at the start of a subject, "AI Brand Track ·" at the start of
  the footer, "Unsubscribe" with its link, the line "To stop these emails, write to hello@aibrandtrack.com.", and the
  sender's postal address. The rest of the subject is marked, and so is the footer's reason ("You get this because
  the weekly check is on."), in the day-1 and the weekly e-mails alike.

A number must match exactly. "X of Y answers" means the answers the report counts (answers to questions that contain
the business's own name are left out). Dates, counts of questions, AIs, texts, e-mails and pages, which AI changed for
which question, and which sites an answer uses: check each. Words like "confirmed" or "asked twice" must be backed by
your material. Do not guess.

"Mentions you" or "names you" is supported when the answer names the business, or links to the business's own site,
or cites a page on the business's own site, the same rule as the reference reading. So "Perplexity now mentions you"
is true if this week's answer only cites a page on the business's own site and last week's did not mention it at all.

Write one JSON line per input line, same order, to the output file you were given:
`{"id","mark":"true|partly|false|not settled|n/a","reason":"<one or two sentences naming what you checked>"}`.
Check: same number of lines, valid JSON, each id once.

Reply with only: counts per mark, and every partly, false and not settled line (id and one sentence).
