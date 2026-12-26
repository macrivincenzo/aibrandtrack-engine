# How we measure AI visibility

This is the methodology of AI Brand Track, as published at
<https://www.aibrandtrack.com/methodology> (text taken on 2026-12-02). It describes the whole product. This package
contains the parts that read ChatGPT, Gemini and Google AI Overviews through DataForSEO, ask Claude and Perplexity
through their APIs (from v1.1, with the product's models and settings), detect who is named, and compute the scores. It
does not write the questions (section 2), run weekly checks or keep history: you bring the questions and store the
answers. A few product-specific sentences (about account features and notifications) are left out; sections 1 to 8 are
otherwise the page's own words, except section 3, which is updated to the counting rule in use since 2026-12-13 (see
"Changes since the page was taken" at the end).

A score is only worth something if you can check how it was made. So we publish how ours works: which engines we read
and how, which questions we ask, the formula behind every number, what counts as a citation, what happens when a read
fails, and what the data can't tell you. The examples at the end are from our own runs, with their dates.

## 1. Engine by engine: read from the screen or asked through the API

We follow five engines. Three are read from the screen, the way a person sees the answer. Two are asked through the
provider's API. All five are in every check.

| Engine | How we get the answer | What that means |
| --- | --- | --- |
| ChatGPT | Read from the screen | The answer as ChatGPT shows it to a person, with the pages it cites. Read for your country and language. We do not choose the model: it is whatever ChatGPT serves. |
| Gemini | Read from the screen | The answer as Gemini shows it to a person, with the pages it cites. Read for your country and language. We do not choose the model. |
| Google AI Overviews | Read from the screen | The AI box in Google's ordinary search results for the question, with the pages it cites. Read for your country and language. Google shows it for some questions and not for others. |
| Claude | Asked through the API | Anthropic's API, model Claude Sonnet 5.5, without web search. The answer comes from what the model knows. Not localized. |
| Perplexity | Asked through the API | Perplexity's API, model Sonar. It searches the web for every answer and returns its citations with the answer. Not localized. |

The screen reads are made for us by DataForSEO, a search data provider. We never use the API as a stand-in for an
engine we read from the screen: that would mix two ways of measuring in one number.

Gemini and Google AI Overviews are two engines. They are counted and shown apart, never as one "Google".

We don't track Google AI Mode, Microsoft Copilot, Grok, DeepSeek or Meta AI.

## 2. Which questions we ask, and how often

We read your website, look up what people really search for in your market, and write up to 15 questions a buyer
would type. Each question is tied to a search term from that data. The questions we write never contain your own brand
name: such a question is always answered with your name and would inflate the number. You see the questions before the
check runs and can remove them or add your own.

Every question is sent exactly as written, with no hidden instruction in front of it. Each engine gets each question
once per check.

Weekly checks ask the same saved questions (up to 15) about the same competitors, in the same market, so a change
reflects the answers and not what we asked.

**Asking twice.** In a weekly check, when an engine's answer to a question has flipped since last week (it named you
and no longer does, or the other way round), we ask that engine that question once more before we say anything about
it. If both asks agree, the change is reported. If they disagree, the answer varies and the change is not reported. At
most 5 questions are asked again per check, at most 2 of them on Claude, losses first. It does not change the score.

## 3. How each answer is read

You are named in an answer when your brand name, a spelling variant of it, or another name you go by (for example a
short name you have confirmed) stands in the text of the answer as a whole word, or when the answer links to your own
site, in its text or among the pages it cites. Link addresses and citation markers are taken out before the names are
looked for, so a page of yours that is only cited is not counted as a mention of the name; a link to your own site
counts by the link rule. The text is the words a reader sees: a picture is taken out whole, so a name that stands only
in a picture's hidden description (its alt text) is not counted, and HTML codes are read as the character they stand
for ("Wool&amp;amp; Harlowe" is "Wool&amp; Harlowe"). A one-word name only counts with its capital letter, so an ordinary word is not taken for the
brand. A link counts only for a site of your own: a page on a shared host (a social network, a website builder's
address, a directory) does not, and neither does your address inside another address or in an e-mail address.
Competitors are found by their names. The text alone decides, the same rule is used for every engine, and the same rule
is used for the scores of the report and the numbers per engine.

For Claude and Perplexity answers, a small AI model (OpenAI gpt-4o-mini) also reads the answer for the order brands are
listed in and whether each mention is positive, neutral or negative. Answers read from the screen get no position and
no sentiment rating. The reading model never decides who is named: a brand it lists whose name is not in the text of
the answer is not counted, and gets no position from that answer.

You can open every original answer in the report and check it yourself.

## 4. The formulas behind every number

**Visibility score**
`Answers that name you ÷ answers received × 100`
All engines together, one decimal. "Answers received" is the base: a read that failed, and a question where Google
showed no AI Overview, is in neither number. An answer names you when your name is in its text. Nothing else makes an
answer count.

**Visibility per engine**
`Answers from that engine that name you ÷ answers received from that engine × 100`
The same rule and the same count inside one engine, so the engines' counts add up to the total. For Google AI Overviews
the base is the questions that showed an AI Overview. An engine that gave no answer at all has no number: the report
shows a dash.

**Share of voice**
`Your mentions ÷ mentions of all tracked brands (you and your competitors) × 100`
A brand is counted at most once per answer, however many times the answer repeats its name.

**Sentiment score**
`Average over the answers that name you: positive = 100, neutral = 50, negative = 0`
With no rated answer the score is 50. Only Claude and Perplexity answers are rated; answers read from the screen always
count as neutral (see the limits below).

**Average position**
`Mean of the positions recorded for the brand`
A position exists only where a Claude or Perplexity answer lists brands in order. A competitor that is named without a
position is entered as 99, and a brand with no position at all is stored as 99.

**AI Brand Strength (Insights tab)**
`0.35 × visibility + 0.25 × sentiment + 0.20 × share of voice + 0.20 × ranking, rounded`
Sentiment here is the most common label among your rated answers: positive = 100, neutral = 50, negative = 0. Ranking
comes from the average position: 1 = 100, up to 3 = 80, up to 5 = 60, up to 10 = 40, higher or no position = 20.

**Overall score (in the export)**
`0.30 × visibility + 0.20 × sentiment score + 0.30 × share of voice + 0.20 × position score`
Position score: (11 − average position) × 10 up to position 10; above that, 100 − 2 × average position, never below 0.

## 5. What counts as a citation

A citation is a page an engine shows as a source for its answer. One rule decides whether a link is a cited site, and
the same rule is used in the report and the export.

### Counts

- A page with its own address that ChatGPT, Gemini or a Google AI Overview shows as a source for the answer we read.
- The citations Perplexity returns with its answer.
- Pages on Google sites that publish pages of their own, such as support.google.com or developers.google.com. They are
  ordinary sites.
- Each address once per answer.

### Does not count as a cited site

- **Google's own search and shopping links.** Product cards and "search for this" links inside an answer go to
  google.com/search or to Google Shopping. They are shown under the answer as "Not counted", labelled "Google product
  card or search".
- **Google Maps, News and Images links**, and any other page on google.com itself, on every country domain. Shown as
  "Google page", never counted.
- **Google's redirect links.** Google often hands over a cited page as a link through google.com that does not contain
  the page's address. The page is listed under the answer with the title and source name Google shows, and it is in the
  number of pages that answer cites. It is never counted for a site or a domain, and never as "google.com", because we
  don't know its address.
- Pages an engine looked at but did not cite.
- **Links Claude writes in its answer.** Claude is asked without web search, so an address in its answer comes from
  memory, not from a page it read. The Sources and Domains tabs of the report never count them.

### Real addresses

When a Google AI Overview cites pages behind redirect links, we read that question a second time with a slower read
that returns the pages' real addresses. If that read is back in time and every cited page in it has a real address, its
whole answer is used: text, names and cited pages from one and the same read. We never combine parts of two reads, and
the choice is made before anything is counted and without looking at who is named. If the second read is late, fails,
or still holds redirect links, the first read stays exactly as it was. Where you are waiting for the result, the check
never waits for the second read.

## 6. A failed read is not counted as "not named"

"The engine did not name you" and "we could not read the engine" are different facts. Only the first one is a
measurement. One place in the report does not yet follow this, and it is the last point in this list.

- **Cut-off answers are read again.** A ChatGPT or Gemini answer shorter than 300 characters, or one that is the
  engine's own error message, is not an answer. It is read up to 3 times, with pauses of 4 and 12 seconds. If it still
  fails it is a failed read.
- **Temporary errors are retried.** A read that fails on the search engine's side is tried up to 3 times. A Gemini read
  that comes back with no result is read once more after 5 seconds.
- **A failed read is missing, not "not named".** It has no answer row, so it is in neither the top nor the bottom of
  any percentage.
- **Google AI Overviews have three states per question:** shown, not shown, and could not be read. Only "shown" is
  counted. The report writes the other two in words ("Google showed no AI Overview for this question. It is not
  counted.") and shows a dash, not 0%.
- **When the data source itself is down** and not one screen read comes back, there is no result.
- **A second ask that fails confirms nothing.** A second ask where Google shows no AI Overview does not confirm a loss
  either.
- **An engine without a single answer gets a dash.** When ChatGPT, Claude, Gemini or Perplexity returns no answer at
  all in a check, the comparison table of the report shows a dash for that engine, not 0%. The visibility score leaves
  the engine out.

## 7. What we don't measure, and why

- **One answer per question per engine.** AI answers vary from one ask to the next. A single check is a snapshot;
  several weeks say more than one score. Only changed answers are asked a second time, and at most 5 per check.
- **Claude is measured through the API, without web search.** The Claude app can search the web; the API call we make
  does not. Claude and Perplexity are also not localized to your country.
- **Screen reads are one reader in one country.** They are read for your market's country and language, without your
  account, chat history or personal settings. What a signed-in person sees can differ.
- **Position and sentiment exist only for Claude and Perplexity.** ChatGPT, Gemini and Google AI Overviews answers get
  no position and count as neutral. So average position, the sentiment score and the two composite scores lean on two
  of the five engines. We count how often you are named; we do not claim a ranking inside ChatGPT.
- **Google AI Overviews only where Google shows one.** For other questions there is nothing to measure. Google AI Mode
  is not read.
- **Redirect links hide some addresses.** When the second read is not back in time, a cited page can stay without its
  address and is then in no count per site.
- **Markets.** Screen reads cover the United States, United Kingdom, Ireland, Canada, Australia, Sweden, Spain, Mexico,
  Argentina, Portugal and Brazil, in English, Swedish, Spanish or Portuguese.
- **No traffic, clicks or sales.** We measure what the answers say, not what people do after reading them. A change
  after a fix is "after", not proof of "because".

## 8. Examples from our own runs

These are from our own tests and checks, not customer results, and no promise of the same numbers for anyone else.
Every number is from our dated test logs, and each is already published on the methodology page.

- **Our own site, November 28, 2026.** First check of aibrandtrack.com with all five engines: 15 questions, 74 answers
  (ChatGPT 14, Claude 15, Gemini 15, Perplexity 15, Google AI Overviews 15). AI Brand Track was named in 0 of 74
  answers. We publish that number as it is.
- **Google's product cards, same check.** Before: 5 product cards in one AI Overview, each a link to Google's own
  search, were listed as the cited site "google.com". After: they are shown as "Not counted" and are in no count of
  cited sites.
- **Redirect links, same check.** 70 of 113 cited pages came as Google's redirect link. Before: for one answer the
  export said 1 source where the report listed 8. After: both count the same list of pages.
- **Real addresses, November 28, 2026.** Before: on a Swedish question that morning, 6 of 7 cited pages came as
  redirect links. After: the slower read of a Swedish question returned 10 of 10 pages with their real address. That
  read is not reliable: it succeeded 12 of 17 times that day. That is why the first read is kept whenever the second one
  fails.
- **Failed reads, November 5, 2026.** In the first real weekly check on a software brand we use for testing, Gemini
  lost 4 of 15 reads and Google's AI answers 5 of 15. The lost reads were left out of the count, not counted as "not
  named". Before: 21 of 30 reads went through. After three tries per question: 19 of 20 in a repeat test.
- **A cut-off answer, November 5, 2026.** One Gemini read came back with 91 characters instead of about 4,000. Before:
  it would have been read as an answer that does not name the brand. After: short answers are read again and otherwise
  count as a failed read.
- **Screen instead of API, November 5, 2026.** For the same test brand the visibility score was 91 while ChatGPT and
  Gemini were asked through the API, and 80 in the first check that read them from the screen. We read that as the new
  ruler, not as a change in how often the brand is named. That check also had the lost reads described above, so the
  two numbers are not a clean experiment.
- **Questions with the brand name, November 5, 2026.** Before: a check of our own site showed us named in 9 of 80
  answers. 8 of those were the 8 answers to questions that contained our name; on the neutral questions it was 1 of 72.
  After: questions with the brand name are no longer written. The next checks of our site showed 0 of 60 and 0 of 73.
- **Asking twice, November 7, 2026.** In a live weekly check of the test brand, 5 changed answers were asked a second
  time. 4 were confirmed. 1, from Claude, came back different and was not reported.
- **Why we don't patch an answer afterwards, November 28, 2026.** Google's AI answer cites different pages from one
  read to the next. Matching the pages of a first read against a second read found 11 of 22 when both were made at the
  same moment, 3 of 14 after 4 to 8 minutes, and 0 of 8 hours later. So we use one whole read and never fill in pages
  from another.

The last internal test round with the old score out of 10 (23 November 2026) is in [`benchmark/ROUND-10.md`](../benchmark/ROUND-10.md). The internal round of 22 December 2026 is in [`benchmark/internal-round-2026-12-22`](../benchmark/internal-round-2026-12-22/README.md).

## Changes since the page was taken (this package)

- **v1.1 (2026-12-14): Claude and Perplexity.** `askApi` and `apiAnswers` ask them the way the product does: Claude
  through Anthropic's API, model claude-sonnet-5-5 (then claude-sonnet-5 and claude-haiku-5-5 if a model is retired), at
  most 3000 tokens, no temperature, no web search; Perplexity through its API, model sonar (then sonar-pro), temperature
  0.7, at most 800 tokens, its returned citations as the answer's sources. The question is sent exactly as written, with
  no system prompt. The reader model (OpenAI gpt-4o-mini, temperature 0) gets the product's instruction word for word
  and returns the brands in order and their tone. A position is kept only when the brand's own name is in the answer.
  The request bodies were checked against the product's client library. Each runner pays with their own keys.
- **The own-brand counter (2026-12-13 in the product, 2026-12-14 here).** Until v1.1 this package counted an answer as
  naming the brand only when the full name (or a variant) stood in it. That was an error: it missed a short name the
  answers use ("Northwind" for "Northwind Coffee Roasters"), it missed answers that only link to the brand's own site,
  and a one-word name could be counted on an ordinary lowercase word. The product found this in its own test on
  2026-12-13, where most of the answers that used the short name had been counted as not naming the brand. The same rule is now in this
  package for every engine: names and aliases, the case rule for a one-word name, and links to the own site. Saved
  answers can be counted again with `recountOwnBrand`, without any key.
- **Known difference from the product.** When an answer cites no pages of its own (Claude always, Perplexity when it
  returns no citations), the product also saves bare domains and e-mail addresses written in the text as the answer's
  sources, so an e-mail address on the brand's own domain ("info@example.com") can count as a link to its own site there.
  This package keeps the rule as written and only takes full http(s) links from the text, so such an answer counts as
  not naming the brand here. Found in the review of v1.1; the product side is to be fixed, not copied.
- **Not done yet.** The short name is not proposed by this package: the product proposes it and counts it only after
  the brand's owner says yes; here you pass it yourself as an alias. Claude and Perplexity are not localized. The
  question writing, weekly checks and history of the product are not in this package.
