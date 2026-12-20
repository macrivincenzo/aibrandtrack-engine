// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Claude and Perplexity, asked through their own APIs, the way the AI Brand Track product asks them:
 *
 *  - Claude: Anthropic's Messages API, model claude-sonnet-5-5 (then claude-sonnet-5, claude-haiku-5-5 if a model is
 *    retired), max 3000 tokens, no temperature, no web search.
 *  - Perplexity: Perplexity's chat completions API, model sonar (then sonar-pro), temperature 0.7, max 800 tokens. It
 *    searches the web for every answer and returns the pages it used; those are the answer's sources.
 *
 * The question is sent exactly as written: no system prompt and nothing added in front of it. The request bodies are
 * the ones the product's client library sends (checked against it byte for byte, see test/api-engines.test.ts).
 *
 * Who is named is decided by the answer text (ownBrandNamedIn, the same rule as for the screen reads). One known
 * difference: without citations, the product also saves bare domains and e-mail addresses from the text as sources;
 * this package takes only full http(s) links (see the README). A small reader
 * model (OpenAI gpt-4o-mini) then reads the answer for the order the brands are listed in and their tone. It never
 * decides who is named. Without an OpenAI key there is no reader: the answer gets no position and counts as neutral.
 *
 * Keys: ANTHROPIC_API_KEY, PERPLEXITY_API_KEY and OPENAI_API_KEY from the environment, or passed to createApiEngine().
 * Each call is billed by that provider to the key's owner. Keys are read when a call is made and never logged.
 */
import type { AIResponse, CompanyRanking, Sentiment } from '../types.js';
import { detectBrandMention } from '../detection/brand-detection-utils.js';
import { getBrandDetectionOptions } from '../detection/brand-detection-config.js';
import { ownBrandNamedIn, ownDomainOf } from '../detection/own-site.js';
import { sameName } from '../words.js';
import { LOG_PREFIX, silentLogger, type Logger } from '../logger.js';
import type { ScreenContext } from '../screen/screen.js';

export type ApiEngine = 'claude' | 'perplexity';

export const API_ENGINES: ApiEngine[] = ['claude', 'perplexity'];

/** The provider label saved with each answer (the same labels the product saves). */
export const API_PROVIDER: Record<ApiEngine, string> = {
  claude: 'Anthropic',
  perplexity: 'Perplexity',
};

/** The models, in order. The next one is tried only when a model is retired (404 / "not found"). */
export const API_MODELS: Record<ApiEngine, string[]> = {
  claude: ['claude-sonnet-5-5', 'claude-sonnet-5', 'claude-haiku-5-5'],
  perplexity: ['sonar', 'sonar-pro'],
};

/** The reader model that lists the brands in order and rates their tone. */
export const READER_MODEL = 'gpt-4o-mini';

/** The environment variable each key is read from. */
export const API_KEY_ENV = {
  claude: 'ANTHROPIC_API_KEY',
  perplexity: 'PERPLEXITY_API_KEY',
  reader: 'OPENAI_API_KEY',
} as const;

/** Pauses before a rate-limited call (HTTP 429) is tried again on the same model. An object so tests can shorten them. */
export const RATE_LIMIT_RETRY = { pausesMs: [3_000, 8_000] };

/**
 * The client library's own retries, which the product gets on every call: a call that fails with 408, 409, 429 or a
 * server error (5xx, such as Anthropic's 529 "overloaded"), or on the network, is tried twice more, after 2 s and 4 s.
 * An object so tests can shorten them.
 */
export const CALL_RETRY = { pausesMs: [2_000, 4_000] };

/** Questions asked at the same time, as in the product (every engine gets each question of a batch at once). */
export const QUESTION_BATCH = 3;

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const PERPLEXITY_URL = 'https://api.perplexity.ai/chat/completions';
const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const CALL_TIMEOUT_MS = 120_000;
/** At most this many Perplexity calls at once, as in the product: the rest wait their turn instead of being refused. */
const PERPLEXITY_MAX_IN_FLIGHT = 2;
/** The reader is tried this many extra times on an error, as the product's client does. */

export interface ApiEngineOptions {
  /** Default: process.env.ANTHROPIC_API_KEY. */
  anthropicApiKey?: string;
  /** Default: process.env.PERPLEXITY_API_KEY. */
  perplexityApiKey?: string;
  /** For the reader model. Default: process.env.OPENAI_API_KEY. Without it, answers get no position and count as neutral. */
  openaiApiKey?: string;
  /** A fetch implementation. Default: the global fetch. */
  fetch?: typeof fetch;
  /** Where failed and retried calls are reported. Default: silent. */
  logger?: Logger;
}

export interface ApiRun {
  responses: AIResponse[];
  /** Questions per engine whose call failed: missing for that engine in this run, never counted. */
  failed: Partial<Record<ApiEngine, number>>;
  /** Engines not asked because their key is missing. */
  skipped: ApiEngine[];
  /** False when there was no OpenAI key: no positions and no tone for these answers. */
  readerUsed: boolean;
}

export interface ApiEngineClient {
  askApi: (engine: ApiEngine, prompt: string, ctx: ScreenContext) => Promise<AIResponse>;
  apiAnswers: (questions: string[], ctx: ScreenContext, opts?: { engines?: ApiEngine[] }) => Promise<ApiRun>;
  /** True when the key for this engine is there. */
  hasKey: (engine: ApiEngine | 'reader') => boolean;
}

class ApiCallError extends Error {
  constructor(message: string, readonly status: number, readonly body: string) {
    super(message);
    this.name = 'ApiCallError';
  }
}

/** The same test the product uses: a retired model (404, "not found", "no longer available"), never an auth or quota error. */
export function isRetiredModelError(err: unknown): boolean {
  const e = err as { status?: number; message?: string; body?: string };
  if (e?.status === 401 || e?.status === 403 || e?.status === 429) return false;
  const text = `${e?.message ?? ''} ${e?.body ?? ''}`.toLowerCase();
  return (
    e?.status === 404 ||
    text.includes('not_found') ||
    text.includes('no longer available') ||
    text.includes('is not found') ||
    text.includes('not supported for') ||
    text.includes('does not exist')
  );
}

/** What the client library tries again: 408, 409, 429, a server error, or a network error (no HTTP status at all). */
function isRetryableCall(err: unknown): boolean {
  if (err instanceof ApiCallError) return err.status === 408 || err.status === 409 || err.status === 429 || err.status >= 500;
  return !(err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError'));
}

/** A 429 that waiting can fix. An empty balance ("quota", "no credits") is answered with 429 too, and is not retried. */
export function isRateLimitError(err: unknown): boolean {
  const e = err as { status?: number; message?: string; body?: string };
  const text = `${e?.message ?? ''} ${e?.body ?? ''}`.toLowerCase();
  if (text.includes('quota') || text.includes('no credits')) return false;
  return e?.status === 429 || text.includes('rate limit');
}

const RANKING_SCHEMA = {
  type: 'object',
  properties: {
    rankings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          position: { type: 'number' },
          company: { type: 'string' },
          sentiment: { anyOf: [{ type: 'string', enum: ['positive', 'neutral', 'negative'] }, { type: 'null' }] },
        },
        required: ['position', 'company'],
        additionalProperties: false,
      },
    },
    analysis: {
      type: 'object',
      properties: {
        brandMentioned: { type: 'boolean' },
        brandPosition: { type: ['number', 'null'] },
        competitors: { type: 'array', items: { type: 'string' } },
        overallSentiment: { type: 'string', enum: ['positive', 'neutral', 'negative'] },
        confidence: { type: 'number', minimum: 0, maximum: 1 },
      },
      required: ['brandMentioned', 'competitors', 'overallSentiment', 'confidence'],
      additionalProperties: false,
    },
  },
  required: ['rankings', 'analysis'],
  additionalProperties: false,
  $schema: 'http://json-schema.org/draft-07/schema#',
};

const READER_SYSTEM = 'You are an expert at analyzing text and extracting structured information about companies and brand rankings.';

/** The reader's instruction, word for word as the product sends it. */
export function readerPrompt(text: string, brandName: string, competitors: string[]): string {
  return `Analyze this AI response about ${brandName} and its competitors:

Response: "${text}"

Your task:
1. Look for ANY mention of ${brandName} anywhere in the response, including:
   - Direct mentions (exact name)
   - Variations (with or without spaces, punctuation)
   - With suffixes (Inc, LLC, Corp, etc.)
   - In possessive form (${brandName}'s)
   - As part of compound words
2. Look for ANY mention of these competitors: ${competitors.join(', ')}
   - Apply the same detection rules as above
3. For each mentioned company, determine if it has a specific ranking position
4. Identify the sentiment towards each mentioned company
5. Rate your confidence in this analysis (0-1)

IMPORTANT:
- A company is "mentioned" if it appears ANYWHERE in the response text, even without a specific ranking
- Count ALL mentions, not just ranked ones
- Be very thorough - check for variations like "${brandName}", "${brandName.replace(/\s+/g, '')}", "${brandName.toLowerCase()}"
- Look in all contexts: listed, compared, recommended, discussed, referenced, etc.

Examples of mentions to catch:
- "${brandName} is a great tool" (direct mention)
- "compared to ${brandName}" (comparison context)
- "${brandName}'s features" (possessive)
- "alternatives like ${brandName}" (listing context)
- "${brandName.replace(/\s+/g, '')} offers" (no spaces variant)`;
}

interface ReaderResult {
  rankings: { position: number; company: string; sentiment?: Sentiment | null }[];
  analysis: { brandMentioned: boolean; brandPosition?: number | null; competitors: string[]; overallSentiment: Sentiment; confidence: number };
}

const SENTIMENTS = new Set(['positive', 'neutral', 'negative']);

function parseReader(raw: unknown): ReaderResult | null {
  const o = raw as ReaderResult;
  if (!o || !Array.isArray(o.rankings) || !o.analysis) return null;
  const a = o.analysis;
  if (typeof a.brandMentioned !== 'boolean' || !Array.isArray(a.competitors) || !SENTIMENTS.has(a.overallSentiment)) return null;
  if (typeof a.confidence !== 'number' || a.confidence < 0 || a.confidence > 1) return null;
  if (a.brandPosition != null && typeof a.brandPosition !== 'number') return null;
  for (const r of o.rankings) {
    if (typeof r?.position !== 'number' || typeof r?.company !== 'string') return null;
    if (r.sentiment != null && !SENTIMENTS.has(r.sentiment)) return null;
  }
  return o;
}

/** Links written in the answer text, each once: the product's fallback when an engine cites no pages of its own. */
function linksInText(text: string): NonNullable<AIResponse['sources']> {
  const out: NonNullable<AIResponse['sources']> = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/https?:\/\/[^\s<>"'`)\]]+/g)) {
    const url = m[0].replace(/[.,;:!?]+$/, '');
    const domain = ownDomainOf(url);
    if (!domain || seen.has(url.toLowerCase())) continue;
    seen.add(url.toLowerCase());
    out.push({ url, domain });
  }
  return out;
}

function slots(max: number) {
  let inFlight = 0;
  const waiting: (() => void)[] = [];
  return async <T>(fn: () => Promise<T>): Promise<T> => {
    if (inFlight < max) inFlight += 1;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await fn();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else inFlight -= 1;
    }
  };
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createApiEngine(options: ApiEngineOptions = {}): ApiEngineClient {
  const logger = options.logger ?? silentLogger;
  const doFetch: typeof fetch = options.fetch ?? ((input, init) => fetch(input, init));
  const perplexitySlot = slots(PERPLEXITY_MAX_IN_FLIGHT);

  const keyOf = (which: ApiEngine | 'reader'): string | undefined => {
    const given = which === 'claude' ? options.anthropicApiKey : which === 'perplexity' ? options.perplexityApiKey : options.openaiApiKey;
    const value = given ?? (typeof process !== 'undefined' ? process.env[API_KEY_ENV[which]] : undefined);
    return value && value.trim() ? value.trim() : undefined;
  };

  async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<any> {
    const res = await doFetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    });
    const text = await res.text();
    if (!res.ok) {
      // Only the status and a short reason: never the request, never a key.
      throw new ApiCallError(`HTTP ${res.status}`, res.status, text.slice(0, 300));
    }
    try {
      return JSON.parse(text);
    } catch {
      throw new ApiCallError('the answer was not JSON', res.status, text.slice(0, 300));
    }
  }

  /** One call with the client library's retries (CALL_RETRY). */
  async function withCallRetries<T>(what: string, fn: () => Promise<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      try {
        return await fn();
      } catch (err) {
        const pauseMs = CALL_RETRY.pausesMs[attempt];
        if (pauseMs === undefined || !isRetryableCall(err)) throw err;
        logger.warn(LOG_PREFIX, `${what}: ${(err as Error)?.message}, trying again in ${pauseMs / 1000}s`);
        await pause(pauseMs);
      }
    }
  }

  /**
   * One model, with the product's extra waits on a rate limit (RATE_LIMIT_RETRY). The count of those waits is shared
   * over the whole model chain (`limits`), as in the product.
   */
  async function callModel(engine: ApiEngine, model: string, prompt: string, key: string, limits: { used: number }): Promise<{ text: string; cited: string[] }> {
    for (;;) {
      try {
        return await withCallRetries(`${API_PROVIDER[engine]} ${model}`, () => callOnce(engine, model, prompt, key));
      } catch (err) {
        const pauseMs = RATE_LIMIT_RETRY.pausesMs[limits.used];
        if (isRateLimitError(err) && pauseMs !== undefined) {
          limits.used += 1;
          logger.warn(LOG_PREFIX, `${API_PROVIDER[engine]} ${model}: rate limited, trying again in ${pauseMs / 1000}s`);
          await pause(pauseMs);
          continue;
        }
        throw err;
      }
    }
  }

  async function callOnce(engine: ApiEngine, model: string, prompt: string, key: string): Promise<{ text: string; cited: string[] }> {
    if (engine === 'claude') {
      const json = await postJson(
        ANTHROPIC_URL,
        { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        { model, max_tokens: 3000, messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }] },
      );
      const text = (Array.isArray(json?.content) ? json.content : [])
        .filter((b: any) => b?.type === 'text' && typeof b.text === 'string')
        .map((b: any) => b.text)
        .join('');
      return { text, cited: [] };
    }
    const json = await perplexitySlot(() =>
      postJson(
        PERPLEXITY_URL,
        { authorization: `Bearer ${key}` },
        { model, max_tokens: 800, temperature: 0.7, messages: [{ role: 'user', content: prompt }] },
      ),
    );
    const text = typeof json?.choices?.[0]?.message?.content === 'string' ? json.choices[0].message.content : '';
    const cited = Array.isArray(json?.citations) ? json.citations.filter((c: unknown): c is string => typeof c === 'string') : [];
    return { text, cited };
  }

  async function read(text: string, brandName: string, competitors: string[], key: string): Promise<ReaderResult | null> {
    const body = {
      model: READER_MODEL,
      temperature: 0,
      messages: [
        { role: 'system', content: READER_SYSTEM },
        { role: 'user', content: readerPrompt(text, brandName, competitors) },
      ],
      tool_choice: { type: 'function', function: { name: 'json' } },
      tools: [{ type: 'function', function: { name: 'json', description: 'Respond with a JSON object.', parameters: RANKING_SCHEMA } }],
    };
    // Call errors are tried again as the client library does; a result that does not fit the schema is not (the same).
    try {
      const json = await withCallRetries('the reader model', () => postJson(OPENAI_URL, { authorization: `Bearer ${key}` }, body));
      const args = json?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      const parsed = parseReader(typeof args === 'string' ? JSON.parse(args) : null);
      if (parsed) return parsed;
      logger.warn(LOG_PREFIX, 'the reader gave no valid result; this answer gets no position and counts as neutral');
    } catch (err) {
      logger.warn(LOG_PREFIX, 'the reader model failed; this answer gets no position and counts as neutral', (err as Error)?.message);
    }
    return null;
  }

  async function askApi(engine: ApiEngine, prompt: string, ctx: ScreenContext): Promise<AIResponse> {
    const key = keyOf(engine);
    if (!key) throw new Error(`${API_KEY_ENV[engine]} is missing: ${engine === 'claude' ? 'Claude' : 'Perplexity'} is asked with your own key. Set it, or pass it to createApiEngine().`);
    const brandName = ctx.brandNames[0] ?? '';
    const brand = { name: brandName, aliases: ctx.brandNames.slice(1), url: ctx.siteUrl };

    // The product's model fallback chain: the next model only when this one is retired.
    const chain = API_MODELS[engine];
    let answer: { text: string; cited: string[] } | null = null;
    const limits = { used: 0 };
    for (let i = 0; i < chain.length; i++) {
      try {
        answer = await callModel(engine, chain[i], prompt, key, limits);
        break;
      } catch (err) {
        if (isRetiredModelError(err) && chain[i + 1]) {
          logger.warn(LOG_PREFIX, `${API_PROVIDER[engine]} ${chain[i]} is retired; trying ${chain[i + 1]}`);
          continue;
        }
        throw err;
      }
    }
    const text = answer?.text ?? '';
    if (!text) throw new Error(`${API_PROVIDER[engine]} returned an empty answer`);

    // The pages the engine itself cites (Perplexity), or else the links written in the answer.
    const seen = new Set<string>();
    const cited = (answer?.cited ?? [])
      .filter((u) => /^https?:\/\//.test(u) && !seen.has(u) && (seen.add(u), true))
      .flatMap((url) => {
        const domain = ownDomainOf(url);
        return domain ? [{ url, domain }] : [];
      });
    const sources = cited.length > 0 ? cited : linksInText(text);

    // Who is named: the text decides, by the one rule (names, aliases, links to the own site).
    const brandMentioned = ownBrandNamedIn(text, brand, sources);
    const competitors = ctx.competitors.filter(
      (c) => !sameName(c, brandName) && !ctx.brandNames.some((b) => sameName(b, c)) && detectBrandMention(text, c, getBrandDetectionOptions(c)).mentioned,
    );

    const readerKey = keyOf('reader');
    const reader = readerKey ? await read(text, brandName, ctx.competitors, readerKey) : null;
    // As in the product: a position is kept only when the brand's own name stands in the answer.
    const fullNameInText = brandName ? detectBrandMention(text, brandName, getBrandDetectionOptions(brandName)).mentioned : false;

    const base = {
      provider: API_PROVIDER[engine],
      prompt,
      response: text,
      competitors,
      brandMentioned,
      timestamp: new Date(),
      answerSource: 'api' as const,
      sources: sources.length > 0 ? sources : undefined,
    };
    if (!reader) {
      const detection = brandName ? detectBrandMention(text, brandName, getBrandDetectionOptions(brandName)) : { confidence: 0 };
      return { ...base, rankings: [], brandPosition: undefined, sentiment: 'neutral', confidence: detection.confidence * 0.5 };
    }
    const rankings: CompanyRanking[] = reader.rankings.map((r) => ({ position: r.position, company: r.company, sentiment: r.sentiment ?? undefined }));
    return {
      ...base,
      rankings,
      brandPosition: fullNameInText ? (reader.analysis.brandPosition ?? undefined) : undefined,
      sentiment: reader.analysis.overallSentiment,
      confidence: reader.analysis.confidence,
    };
  }

  async function apiAnswers(questions: string[], ctx: ScreenContext, opts: { engines?: ApiEngine[] } = {}): Promise<ApiRun> {
    const wanted = opts.engines ?? API_ENGINES;
    const engines = wanted.filter((e) => keyOf(e));
    const skipped = wanted.filter((e) => !keyOf(e));
    const failed: ApiRun['failed'] = {};
    const results: (AIResponse | null)[] = [];
    // As in the product: a few questions at a time, each asked of every engine at once.
    for (let start = 0; start < questions.length; start += QUESTION_BATCH) {
      const batch = questions.slice(start, start + QUESTION_BATCH);
      results.push(
        ...(await Promise.all(
          batch.flatMap((q) =>
            engines.map(async (engine) => {
              try {
                return await askApi(engine, q, ctx);
              } catch (err) {
                failed[engine] = (failed[engine] ?? 0) + 1;
                logger.error(LOG_PREFIX, `${API_PROVIDER[engine]} failed for a question`, (err as Error)?.message);
                return null;
              }
            }),
          ),
        )),
      );
    }
    return { responses: results.filter((r): r is AIResponse => r !== null), failed, skipped, readerUsed: !!keyOf('reader') };
  }

  return { askApi, apiAnswers, hasKey: (e) => !!keyOf(e) };
}

const defaultApiEngine = createApiEngine();

/** Ask Claude or Perplexity one question, with the keys from the environment. */
export function askApi(engine: ApiEngine, prompt: string, ctx: ScreenContext): Promise<AIResponse> {
  return defaultApiEngine.askApi(engine, prompt, ctx);
}

/** Ask Claude and Perplexity every question, with the keys from the environment. An engine without a key is skipped. */
export function apiAnswers(questions: string[], ctx: ScreenContext, opts?: { engines?: ApiEngine[] }): Promise<ApiRun> {
  return defaultApiEngine.apiAnswers(questions, ctx, opts);
}
