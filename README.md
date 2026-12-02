# aibrandtrack-engine

An open-source engine that measures whether and how AI engines (ChatGPT, Gemini and Google AI Overviews) name a brand.
It reads the answers the way a person sees them, through DataForSEO's screen reads, and turns them into a 0-100
**AI Brand Strength** score. Built and used by [AI Brand Track](https://www.aibrandtrack.com). Not affiliated with
DataForSEO.

**v0.1 reads three engines through DataForSEO; bring your own adapter for others.** Scoring accepts `AIResponse[]` from
any source, so answers you collect from Claude, Perplexity or any other engine can be scored the same way. The exported
`AnswerProvider` type (`(prompt) => Promise<AIResponse | null>`) is the shape to write such an adapter in.

Planned for v1.1: Claude and Perplexity adapters.

## How the 0-100 score is computed

```
AI Brand Strength = round(0.35 x Visibility + 0.25 x Sentiment + 0.20 x Share of voice + 0.20 x Ranking)
```

- **Visibility**: answers that name you ÷ answers received × 100. An answer names you when your name stands in its text
  as a whole word. A failed read, and a question where Google showed no AI Overview, is in neither number.
- **Sentiment**: positive = 100, neutral = 50, negative = 0, taken from the most common label among the rated answers.
- **Share of voice**: your mentions ÷ mentions of all tracked brands (you and your competitors) × 100. A brand is counted
  at most once per answer.
- **Ranking**, from the average position: 1 → 100, up to 3 → 80, up to 5 → 60, up to 10 → 40, worse → 20, no data
  (an average position of 0 or none given) → 50.

Position and sentiment only exist for answers where a reader model ranks the brands (in the AI Brand Track product:
Claude and Perplexity answers). Screen reads get no position and count as neutral. `analyzeCompetitors` stores an
average position of 99 for a brand that has no recorded position, so for screen reads Ranking is **20**, not 50. The 50
applies only when you pass an average position of 0 (or none) yourself.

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
export DATAFORSEO_LOGIN=your-login
export DATAFORSEO_PASSWORD=your-password
```

```ts
import { screenAnswers, analyzeCompetitors, calculateAIBrandStrength } from 'aibrandtrack-engine';

const brand = { name: 'Northwind CRM' };
const competitors = ['Contoso', 'Fabrikam CRM'];
const questions = ['What is the best CRM for a small sales team?', 'Which CRM is easiest to set up?'];

// Reads ChatGPT, Gemini and Google AI Overviews for each question (United States, English by default).
const run = await screenAnswers(questions, { brandNames: [brand.name], competitors });
console.log(`${run.responses.length} answers, failed reads:`, run.failed);

const rows = analyzeCompetitors(brand, run.responses, competitors);
const own = rows.find((r) => r.isOwn)!;
console.log(`Visibility ${own.visibilityScore}%, share of voice ${own.shareOfVoice}%`);
console.log('AI Brand Strength:', calculateAIBrandStrength(own).score);
```

This is `examples/quickstart.ts`, type-checked with the package. To score answers without any network call, run
`npx tsx examples/score.ts`.

More:

- One question on one engine: `askScreen('chatgpt' | 'gemini' | 'google_ai', prompt, ctx)`. It returns `null` when Google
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
- **Three engines in v0.1.** Claude, Perplexity and others need an adapter of your own.
- **No traffic, clicks or sales.** The engine measures what the answers say, not what people do after reading them.

## Requirements

- Node.js 20.3 or later (the engine uses `AbortSignal.any`). No runtime dependencies.
- A DataForSEO account with API access. Every read is a DataForSEO API call, billed by DataForSEO to your account.

## Methodology

- Full methodology: <https://www.aibrandtrack.com/methodology>
- In this repository: [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md)
- Latest internal test round: [`benchmark/ROUND-10.md`](benchmark/ROUND-10.md)

## Development

```sh
npm install
npm run typecheck
npm test
npm run build
```

Tests run offline: DataForSEO is mocked with small synthetic responses (`test/fixtures.ts`).

## Licence

Apache License 2.0, see [`LICENSE`](LICENSE). Portions are derived from FireGEO (MIT, Copyright (c) 2025 Mendable AI);
see [`NOTICE`](NOTICE).
