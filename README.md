# aibrandtrack-engine

An open-source engine that measures whether and how five AI engines (ChatGPT, Gemini, Google AI Overviews, Claude and
Perplexity) name a brand, and turns the answers into a 0-100 **AI Brand Strength** score. It is the measuring part of
[AI Brand Track](https://www.aibrandtrack.com): the same engines, asked the same way, counted by the same rule. Not
affiliated with DataForSEO, Anthropic, Perplexity or OpenAI.

- **ChatGPT, Gemini and Google AI Overviews** are read the way a person sees them, through DataForSEO's screen reads.
- **Claude and Perplexity** are asked through their own APIs, with the product's models and settings (v1.1).

Scoring accepts `AIResponse[]` from any source, so answers you collect from another engine can be scored the same way.
The exported `AnswerProvider` type (`(prompt) => Promise<AIResponse | null>`) is the shape to write such an adapter in.

## Keys: you run it, you pay for it

The engine has no account of its own. Whoever runs it uses their own keys, and every call is billed by that provider to
the owner of the key. Keys are read from the environment when a call is made (or passed in code), never stored and
never logged.

| Engine | What you need | Environment variables |
| --- | --- | --- |
| ChatGPT, Gemini, Google AI Overviews | A DataForSEO account with API access | `DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD` |
| Claude | An Anthropic API key | `ANTHROPIC_API_KEY` |
| Perplexity | A Perplexity API key | `PERPLEXITY_API_KEY` |
| Position and tone of Claude and Perplexity answers (the reader model, OpenAI gpt-4o-mini) | An OpenAI API key | `OPENAI_API_KEY` |
| Counting and scoring answers you saved earlier | **Nothing.** No key, no network call | none |

An engine whose key is missing is skipped and reported (`run.skipped`), never counted as "not named". Without an
OpenAI key, Claude and Perplexity answers are still asked and counted; they just get no position and count as neutral,
like the screen reads.

## How the 0-100 score is computed

```
AI Brand Strength = round(0.35 x Visibility + 0.25 x Sentiment + 0.20 x Share of voice + 0.20 x Ranking)
```

- **Visibility**: answers that name you ÷ answers received × 100. An answer names you when your name stands in its text
  as a whole word. A failed read, and a question where Google showed no AI Overview, is in neither number.
- **Sentiment**: positive = 100, neutral = 50, negative = 0, taken from the most common label among the rated answers.
- **Share of voice**: your mentions ÷ mentions of all tracked brands (you and your competitors) × 100. A brand is counted
  at most once per answer.
- **Ranking**, from the average position: 1 → 100, up to 3 → 80, up to 5 → 60, up to 10 → 40, worse or no
  position → 20. No position = 20.

Position and sentiment only exist for answers a reader model ranks: Claude and Perplexity answers, when an OpenAI key
is set. Screen reads get no position and count as neutral, so their Ranking is 20.

### Who counts as named

One rule for every engine, the product's rule: an answer names you when one of your names (your name, and any alias
you give, such as a short name) stands as a whole word in the words a person reads, or when the answer links to your
own site (in its text, or among the pages it cites). Link addresses and citation markers are taken out before the
names are looked for. A picture is taken out whole, its alt text too: a name only in a picture's hidden description is
not counted, because a reader does not see it. HTML codes are read as the character they stand for ("Wool&amp;amp;" is
"Wool&amp;"). A one-word name only counts with its capital letter, so "a northwind of a place" is not
"Northwind". A link counts only for a site of your own: a page on a shared host (facebook.com/…, sites.google.com/…)
does not, and neither does your address inside another address or an e-mail address. A reader model never decides who
is named.

Known difference from the product: when an answer cites no pages of its own (Claude always, Perplexity when it
returns no citations), the product also saves bare domains and e-mail addresses written in the text as the answer's
sources, so an e-mail address on the brand's own domain ("info@example.com") can count as a link to its own site there.
This package keeps the rule as written and only takes full http(s) links from the text, so such an answer counts as
not naming the brand here. Found in the review of v1.1; the product side is to be fixed, not copied.

### Worked example

10 screen-read answers. Your brand is named in 4, a competitor in 6, another competitor in 2.

| Input | Value |
| --- | --- |
| Visibility | 4 ÷ 10 × 100 = 40 |
| Sentiment | neutral (screen reads) = 50 |
| Share of voice | 4 ÷ (4 + 6 + 2) × 100 = 33.3 |
| Ranking | no position recorded (99) = 20 |

`round(0.35 × 40 + 0.25 × 50 + 0.20 × 33.3 + 0.20 × 20) = round(14 + 12.5 + 6.66 + 4) = round(37.16) = 37`

This exact example is pinned in `test/brand-strength.test.ts` and printed by `examples/score.ts`.

### The overall score (used in exports)

A second, separate formula, kept because exports use it:

```
Overall score = 0.30 x Visibility + 0.20 x Sentiment score + 0.30 x Share of voice + 0.20 x Position score
```

Here the sentiment score is the average over the answers (positive 100, neutral 50, negative 0), and the position score
is (11 − average position) × 10 up to position 10, above that 100 − 2 × average position, never below 0. For the
example above it is 32.

Neither score predicts traffic, clicks or sales. They describe what the answers say.

## Quickstart

```sh
npm install github:macrivincenzo/aibrandtrack-engine
export DATAFORSEO_LOGIN=your-login DATAFORSEO_PASSWORD=your-password
export ANTHROPIC_API_KEY=... PERPLEXITY_API_KEY=... OPENAI_API_KEY=...
```

```ts
import { screenAnswers, apiAnswers, analyzeCompetitors, calculateAIBrandStrength } from 'aibrandtrack-engine';

const brand = { name: 'Northwind CRM', aliases: ['Northwind'], site: 'https://northwindcrm.example' };
const competitors = ['Contoso', 'Fabrikam CRM'];
const questions = ['What is the best CRM for a small sales team?', 'Which CRM is easiest to set up?'];
const ctx = { brandNames: [brand.name, ...brand.aliases], competitors, siteUrl: brand.site };

// ChatGPT, Gemini and Google AI Overviews, read from the screen (United States, English by default) ...
const screen = await screenAnswers(questions, ctx);
// ... and Claude and Perplexity, asked through their APIs.
const api = await apiAnswers(questions, ctx);

const rows = analyzeCompetitors({ name: brand.name, aliases: brand.aliases }, [...screen.responses, ...api.responses], competitors);
const own = rows.find((r) => r.isOwn)!;
console.log(`Visibility ${own.visibilityScore}%, share of voice ${own.shareOfVoice}%`);
console.log('AI Brand Strength:', calculateAIBrandStrength(own).score);
```

This is `examples/quickstart.ts`, type-checked with the package. Other names the brand goes by (here the short name
"Northwind") go after the first one in `brandNames`, and in `aliases` for scoring.

**Without any key:** `npx tsx examples/score.ts` scores answers, and `npx tsx examples/recount.ts [run.json]` counts
saved answers again with today's rule (`recountOwnBrand(responses, { name, aliases, url })`) and scores them.

More:

- One question on Claude or Perplexity: `askApi('claude' | 'perplexity', prompt, ctx)`. Keys, fetch and logging:
  `createApiEngine({ anthropicApiKey, perplexityApiKey, openaiApiKey, fetch, logger })`. A failed call is missing for that
  engine (`run.failed`), not counted.
- One question on one screen engine: `askScreen('chatgpt' | 'gemini' | 'google_ai', prompt, ctx)`. It returns `null` when Google
  shows no AI Overview for the question, which is a fact about the question, not a failure.
- Another market: pass `market: { locationCode, languageCode }` in the context. `COUNTRIES` lists the supported codes
  (for example `{ locationCode: COUNTRIES.GB.code, languageCode: 'en' }`).
- Credentials, fetch and logging per engine: `createEngine({ login, password, fetch, logger })` returns
  `{ askScreen, screenAnswers, dfsPost }`. Logging is silent unless you pass a logger (for example `console`).
- When DataForSEO itself is down or the account is out of funds, the read fails with a `DataUnavailableError`.
  `allReadsUnavailable(run)` tells you a run has no real result.
- Cited pages: `citedPagesOf(answer)` and `isCitedSite(url)` apply the citation rules (Google's redirect links and its
  own search, shopping, Maps, News and Images pages are never counted as cited sites).
- Ask twice: `findFlips(current, previous)` and `confirmFlips(responses, flips, ask)` re-ask a changed answer before it
  is reported.

## Limits

- **One answer per question per engine.** AI answers vary from one ask to the next. A single run is a snapshot; several
  runs say more than one score.
- **Screen reads are one reader in one country.** They are read for one country and language, without an account, chat
  history or personal settings. What a signed-in person sees can differ.
- **No position or sentiment for screen reads.** ChatGPT, Gemini and Google AI Overviews answers count as neutral and
  have no position, so the ranking and sentiment parts of the score only move with answers that carry a ranked list.
- **Google AI Overviews only where Google shows one.** For other questions there is nothing to measure. Google AI Mode
  is not read.
- **Redirect links hide some addresses.** Unless the slower read for real addresses is asked for and back in time, a
  cited page can stay without its address and is then in no count per site.
- **Claude is asked through the API, without web search.** The Claude app can search the web; this call does not.
  Claude and Perplexity are not localized to a country.
- **Position and tone need the reader model.** Without an OpenAI key, Claude and Perplexity answers get no position and
  count as neutral.
- **Not in this package:** writing the questions, Google AI Mode, Microsoft Copilot and other engines (bring an adapter).
- **No traffic, clicks or sales.** The engine measures what the answers say, not what people do after reading them.

## Requirements

- Node.js 20.3 or later (the engine uses `AbortSignal.any`). No runtime dependencies.
- The keys in the table above, for the engines you want. Every call is billed by that provider to your account.

## Methodology

- Full methodology: <https://www.aibrandtrack.com/methodology>
- In this repository: [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md)
- Last internal test round with the old score out of 10 (23 November 2026): [`benchmark/ROUND-10.md`](benchmark/ROUND-10.md)
- Internal round of 22 December 2026: [`benchmark/internal-round-2026-12-22`](benchmark/internal-round-2026-12-22/README.md)

## Development

```sh
npm install
npm run typecheck
npm test
npm run build
```

Tests run offline: DataForSEO, Anthropic, Perplexity and OpenAI are mocked with small synthetic responses
(`test/fixtures.ts`, `test/api-engines.test.ts`). No test makes a real call or needs a key.

Changes: [`CHANGELOG.md`](CHANGELOG.md).

## Licence

Apache License 2.0, see [`LICENSE`](LICENSE). Portions are derived from FireGEO (MIT, Copyright (c) 2025 Mendable AI);
see [`NOTICE`](NOTICE).
