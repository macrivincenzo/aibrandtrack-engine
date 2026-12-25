// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The screen: read ChatGPT, Gemini and Google's AI Overviews the way a person sees them (DataForSEO LLM Scraper and
 * Google SERP), instead of asking the provider's API. Measured live 2026-11-05: a ChatGPT read takes about 37 s, a
 * Gemini read about 27 s, an AI Overview read about 6 s per question.
 *
 * A question that fails is simply missing for that engine in that run. The engine never falls back to the API for the
 * same engine: that would mix two ways of measuring in one count.
 *
 * Credentials: DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD from the environment, or `login` and `password` passed to
 * createEngine(). They are read when a call is made, never stored elsewhere and never logged.
 */
import type { AIResponse, AiOverviewRead } from '../types.js';
import { detectBrandMention } from '../detection/brand-detection-utils.js';
import { linksToOwnSite, ownNameText, readableText } from '../detection/own-site.js';
import { sameName } from '../words.js';
export { readableText } from '../detection/own-site.js';
import { getBrandDetectionOptions } from '../detection/brand-detection-config.js';
import { DataUnavailableError, DFS_FUNDS_CODES, DFS_OUTAGE_CODES, isDataUnavailable, type DataUnavailableReason } from './data-unavailable.js';
import { AI_OVERVIEW_PROVIDER } from '../engines/engines.js';
import { cleanAiOverviewText, hostNameOf, isGoogleOwnLink, isGoogleRedirect } from '../engines/ai-overview.js';
import { DEFAULT_MARKET, type Market } from '../market.js';
import { LOG_PREFIX, silentLogger, type Logger } from '../logger.js';

export type ScreenEngine = 'chatgpt' | 'gemini' | 'google_ai';

/**
 * The provider label saved with each answer. Gemini ("Google") and Google's AI Overview are two engines with two
 * labels: they are never counted as one.
 */
export const SCREEN_PROVIDER: Record<ScreenEngine, string> = {
  chatgpt: 'OpenAI',
  gemini: 'Google',
  google_ai: AI_OVERVIEW_PROVIDER,
};

export const SCREEN_ENGINES: ScreenEngine[] = ['chatgpt', 'gemini', 'google_ai'];

export interface ScreenContext {
  /** Your brand's name, and any other names it goes by. */
  brandNames: string[];
  /** The competitors to look for in each answer. */
  competitors: string[];
  /** Your site ("https://example.com"). An answer that links to it, or cites a page on it, names you. Optional. */
  siteUrl?: string;
  /** Where the question is read. Default: United States, English. */
  market?: Market;
}

/** How many DataForSEO calls answered with a task. */
export interface CallCounter {
  calls: number;
}

export interface EngineOptions {
  /** DataForSEO API login. Default: process.env.DATAFORSEO_LOGIN. */
  login?: string;
  /** DataForSEO API password. Default: process.env.DATAFORSEO_PASSWORD. */
  password?: string;
  /** A fetch implementation. Default: the global fetch. */
  fetch?: typeof fetch;
  /** Where failed and retried reads are reported. Default: silent. */
  logger?: Logger;
}

const API = 'https://api.dataforseo.com/v3/';
const CALL_TIMEOUT_MS = 90_000;
/** ChatGPT and Gemini answers to these questions run to thousands of characters; anything shorter is a cut-off read. */
const MIN_ANSWER_CHARS = 300;
/** Reads per question before it counts as failed. */
const ATTEMPTS = 3;
/**
 * The calm pauses between reads of a ChatGPT or Gemini answer that came back cut off or as the engine's own error
 * message. An object so tests can shorten them.
 */
export const STUB_RETRY = { pausesMs: [4_000, 12_000] };

const MISSING_CREDENTIALS =
  'DataForSEO credentials are missing: set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD, or pass { login, password } to createEngine().';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PATHS: Record<ScreenEngine, string> = {
  chatgpt: 'ai_optimization/chat_gpt/llm_scraper',
  gemini: 'ai_optimization/gemini/llm_scraper',
  google_ai: 'serp/google/organic/live/advanced',
};

/**
 * ChatGPT and Gemini are read as tasks, not live (2026-12-15). DataForSEO's live call must be done in 120 s on their
 * side; when their scraper is slow it fails with 50401 or 40101 and a whole engine goes missing from a run. DataForSEO
 * recommends the task flow: task_post sets the task (billed then, nothing else is), task_get/advanced/$id gives the
 * answer when it is ready (median ~21 s, most 10-60 s). The engine asks for it itself (polling): no server is needed
 * to receive a postback.
 *
 * The cap: one question on one engine waits at most `capMs`, all its tries together. A task that failed on the
 * engine's side (40101, 50xxx) is set again while at least `minRetryMs` of the cap is left, at most `attempts` times.
 * Past the cap the read is a failed read ("DataForSEO down"). The cap stops new work: a read under way can overrun it
 * by one task_get call (callTimeoutMs) and the setting of a task. An object so tests can shorten the times.
 */
export const TASK_READ = {
  /** The first look at a task, after it was set: few answers are ready sooner. */
  firstPollMs: 10_000,
  /** Then every this often. task_get costs nothing. */
  pollMs: 5_000,
  /** The most one question on one engine waits, every try together. */
  capMs: 180_000,
  /** A failed task is set again only with this much of the cap left. */
  minRetryMs: 30_000,
  /** Tasks set per question at most (the first and the ones set again after the engine's side failed). */
  attempts: 3,
  /** One task_post or task_get call; they answer in about a second. */
  callTimeoutMs: 30_000,
};

/** Still being worked on at DataForSEO: Task Handed, Task In Queue. */
const TASK_PENDING = new Set([40601, 40602]);

/** Screen reads at once in one run (screenAnswers). */
export const SCREEN_CONCURRENCY = 15;

/**
 * Google's fast AI Overview reads are live calls. DataForSEO says 15 live calls at once are fine (support, 2026-12-15):
 * at most this many of these reads run at once in one process, the others wait their turn. Only these reads: the reads
 * for real addresses (ADDRESS_READ) are not counted here. ChatGPT and Gemini are tasks.
 */
export const LIVE_CALLS_AT_ONCE = 15;
let liveActive = 0;
const liveWaiting: Array<() => void> = [];
async function liveSlot<T>(call: () => Promise<T>): Promise<T> {
  if (liveActive >= LIVE_CALLS_AT_ONCE) await new Promise<void>((resolve) => liveWaiting.push(resolve));
  else liveActive += 1;
  try {
    return await call();
  } finally {
    const next = liveWaiting.shift();
    if (next) next(); // the slot passes straight on
    else liveActive -= 1;
  }
}

export interface DfsTask {
  /** The task's id (a task set with task_post). */
  id?: string;
  status_code?: number;
  status_message?: string;
  result?: Array<Record<string, unknown>> | null;
}

/**
 * dfsPost's calm retries: the pauses between tries, and the time after which no new try starts, so a caller's own time
 * limit never ends the run first. An object so tests can shorten the pauses.
 */
export const DFS_RETRY = {
  pausesMs: [4_000, 12_000],
  budgetMs: 30_000,
  /**
   * Google's AI Overview read only (askScreen passes `googleRetries`): when Google's side failed the task with 40101,
   * the pauses before each new try, 5 tries in all. Every other call and every other failure keeps the 3 tries above.
   * Google's AI Overview read failed with 40101 on about 1 call in 4 the week of 8 Dec, evenly spread, and the same
   * question sent again usually works (DataForSEO support, 2026-12-15). With 3 tries 1 question in 64 still failed;
   * with 5, about 1 in 1,000. Short: a Google read takes 2-15 s.
   */
  engineErrorPausesMs: [1_000, 2_000, 4_000, 7_000],
};
/** Connection errors where nothing reached DataForSEO, so sending again can't be served twice. */
const NOT_SENT = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|UND_ERR_CONNECT_TIMEOUT|ENETUNREACH|EHOSTUNREACH/;

/**
 * A read timeout: the request went out and no answer came within the limit. Checked only after NOT_SENT (dfsPost), since
 * undici's connect timeout ("Connect Timeout Error", UND_ERR_CONNECT_TIMEOUT) also reads as a timeout but never left.
 */
function isTimeout(e: unknown): boolean {
  return e instanceof Error && (e.name === 'TimeoutError' || /timed? ?out|aborted due to timeout/i.test(e.message));
}

function errorCodes(e: unknown): string {
  const parts: string[] = [];
  let cur: unknown = e;
  for (let i = 0; i < 3 && cur && typeof cur === 'object'; i++) {
    const o = cur as { code?: unknown; message?: unknown; cause?: unknown };
    if (typeof o.code === 'string') parts.push(o.code);
    if (typeof o.message === 'string') parts.push(o.message);
    cur = o.cause;
  }
  return parts.join(' ');
}

/**
 * Gemini through DataForSEO sometimes answers task 40102 "No Search Results", and the same question read again a
 * little later answers. askScreen reads it once more after `pauseMs`; a second 40102 is a failed read. dfsPost itself
 * keeps 40102 as a real answer (for keyword and SERP calls it is one).
 *
 * 5 s, close to the first of DFS_RETRY's calm pauses (4 s). A longer pause would buy little (the miss is on
 * DataForSEO's side, not a rate limit). An object so tests can shorten it.
 */
export const GEMINI_NO_RESULTS_RETRY = { pauseMs: 5_000 };

function isNoSearchResults(e: unknown): boolean {
  return e instanceof Error && !isDataUnavailable(e) && /^DataForSEO 40102\b/.test(e.message);
}

/** Gemini's own "something went wrong" lines, which the scraper returns as if they were the answer. */
const ENGINE_ERROR = /encounter(ed|ing) an error|something went wrong|could you try again|can i try something else|unable to (help|process) (with )?th(is|at) right now/i;

/** A real answer to these questions, or a stub / the engine's own error message? */
function looksComplete(markdown: string) {
  const t = markdown.trim();
  return t.length >= MIN_ANSWER_CHARS && !(t.length < 600 && ENGINE_ERROR.test(t));
}

interface RawSource {
  url?: string;
  title?: string;
  domain?: string;
  /** The source as Google shows it under an AI Overview: a site name ("Example News") or a host name ("example.com"). */
  source?: string;
}

/**
 * Many of an AI Overview's cited pages come as Google's own redirect link, https://google.com/goto?url=<opaque>, with
 * "google.com" as the domain (live 2026-11-28: 2 of 9 references on a US question, 6 of 7 on a Swedish one, and every
 * citation marker in the text). The page's address is not in the data, and Google is not the site that was cited.
 * Such a reference goes to `viaGoogle` with what Google shows of it (title, source name), never to `sources`:
 * everything that counts cited sites reads `sources`, by address.
 *
 * The same goes for links to Google's own search or shopping pages (product cards, "search for this": live 2026-11-28,
 * five of them in one AI Overview, each to www.google.com/search): Google's pages, not a cited site. They go to
 * `googleLinks`, shown as "Google product card or search" and never counted (isGoogleOwnLink).
 * For every engine read from the screen, not only Google's AI Overview.
 */
export function splitSources(raw: unknown): {
  sources: NonNullable<AIResponse['sources']>;
  viaGoogle: NonNullable<AIResponse['sourcesViaGoogle']>;
  googleLinks: NonNullable<AIResponse['googleLinks']>;
} {
  const direct: RawSource[] = [];
  const viaGoogle: NonNullable<AIResponse['sourcesViaGoogle']> = [];
  const googleLinks: NonNullable<AIResponse['googleLinks']> = [];
  const seen = new Set<string>();
  for (const s of (Array.isArray(raw) ? raw : []) as RawSource[]) {
    if (!s?.url) continue;
    const redirect = isGoogleRedirect(s.url);
    if (!redirect && !isGoogleOwnLink(s.url)) {
      direct.push(s);
      continue;
    }
    if (seen.has(s.url)) continue;
    seen.add(s.url);
    const title = s.title?.trim() || undefined;
    if (!redirect) {
      googleLinks.push({ link: s.url, ...(title ? { title } : {}) });
      continue;
    }
    const name = s.source?.trim() || undefined;
    const domain = hostNameOf(name);
    viaGoogle.push({ link: s.url, title, ...(name ? { name } : {}), ...(domain ? { domain } : {}) });
  }
  return { sources: toSources(direct), viaGoogle, googleLinks };
}

function toSources(raw: unknown): NonNullable<AIResponse['sources']> {
  const seen = new Set<string>();
  const out: NonNullable<AIResponse['sources']> = [];
  for (const s of (Array.isArray(raw) ? raw : []) as RawSource[]) {
    if (!s?.url || seen.has(s.url)) continue;
    seen.add(s.url);
    let domain = (s.domain ?? '').toLowerCase().replace(/^www\./, '');
    if (!domain) {
      try {
        domain = new URL(s.url).hostname.replace(/^www\./, '');
      } catch {
        continue;
      }
    }
    out.push({ url: s.url, title: s.title?.trim() || undefined, domain });
  }
  return out;
}

function mentions(text: string, name: string) {
  return detectBrandMention(text, name, getBrandDetectionOptions(name)).mentioned;
}

function keywordFor(prompt: string, maxChars: number) {
  return prompt.trim().slice(0, maxChars).replace(/%/g, '%25').replace(/\+/g, '%2B');
}

/** An answer as it is read from the screen: its text, and the pages it cites already sorted (splitSources). */
interface ReadAnswer {
  markdown: string;
  sources: NonNullable<AIResponse['sources']>;
  sourcesViaGoogle: NonNullable<AIResponse['sourcesViaGoogle']>;
  googleLinks: NonNullable<AIResponse['googleLinks']>;
}

/**
 * The AI Overview in Google's results, or null when the results hold none. Throws when one is there but came back
 * without its text (a failed read, not "none shown").
 */
function aiOverviewIn(task: DfsTask): ReadAnswer | null {
  const items = ((task.result?.[0]?.items as Array<Record<string, unknown>> | undefined) ?? []);
  const aio = items.find((i) => i.type === 'ai_overview');
  if (!aio) return null;
  const parts = (aio.items as Array<Record<string, unknown>> | undefined) ?? [];
  // The text a person sees: without the screen-reader labels of the highlighted passage (cleanAiOverviewText).
  const markdown = cleanAiOverviewText((typeof aio.markdown === 'string' && aio.markdown) || parts.map((p) => (p.markdown as string) || (p.text as string) || '').filter(Boolean).join('\n\n'));
  // The pages it cites: the ones with a real address, and apart from them the ones behind Google's redirect link.
  const { sources, viaGoogle, googleLinks } = splitSources([...(Array.isArray(aio.references) ? aio.references : []), ...parts.flatMap((p) => (Array.isArray(p.references) ? p.references : []))]);
  if (!markdown.trim()) throw new Error(`${SCREEN_PROVIDER.google_ai} was shown but came back without text`);
  return { markdown, sources, sourcesViaGoogle: viaGoogle, googleLinks };
}

/** The answer as it is returned: who is named in the text a person reads, and the pages it cites. */
function toAnswer(engine: ScreenEngine, prompt: string, ctx: ScreenContext, read: ReadAnswer): AIResponse {
  const text = readableText(read.markdown);
  // The own name is looked for without source chips (counter 4); competitors in the words a person reads.
  const ownText = ownNameText(read.markdown);
  const brandMentioned = ctx.brandNames.some((n) => mentions(ownText, n)) || linksToOwnSite(read.markdown, ctx.siteUrl, read.sources);
  const competitors = ctx.competitors.filter((c) => !ctx.brandNames.some((b) => sameName(b, c)) && mentions(text, c));

  return {
    provider: SCREEN_PROVIDER[engine],
    prompt,
    response: read.markdown,
    rankings: [],
    competitors,
    brandMentioned,
    sentiment: 'neutral',
    confidence: 1,
    timestamp: new Date(),
    answerSource: 'screen',
    sources: read.sources.length > 0 ? read.sources : undefined,
    ...(read.sourcesViaGoogle.length > 0 ? { sourcesViaGoogle: read.sourcesViaGoogle } : {}),
    ...(read.googleLinks.length > 0 ? { googleLinks: read.googleLinks } : {}),
  };
}

/**
 * The cited pages' real addresses (2026-11-28). Many of an AI Overview's cited pages come as Google's redirect link
 * (splitSources). DataForSEO's `resolve_goto_urls` gives the real addresses instead, but such a read takes from 56 s to
 * a little over two minutes instead of 2 to 15 s (measured 2026-11-28: 17 reads, 12 succeeded, the rest failed on
 * Google's side with 40101), and DataForSEO says up to 260 s. A second read made later is no use: Google's answer cites
 * different pages from one read to the next (matching the first read's pages in a second read by title and source found
 * 3 of 14 after 4 to 8 minutes, 11 of 22 at the same moment).
 *
 * So, when a run asks for it (opts.addresses), each question whose fast read showed an AI Overview with at least one
 * page behind Google's redirect link is read once more, with resolve_goto_urls, beside the other reads and never in
 * their way (no such page: nothing to look up, no second read). If that read is back while the run's other
 * reads are still going (plus the wait the caller allows), with an AI Overview that cites at least one page and whose
 * cited pages all have their real address, its WHOLE answer takes the fast read's place: text, names and cited pages
 * from one and the same read, decided before anything is counted and without looking at who is named. In every other
 * case (late, failed, no AI Overview in it, no cited page in it, redirect links still in it) the fast read's answer
 * stays exactly as it is, and nothing about the run's other numbers changes. Its calls are counted apart
 * (ScreenRun.addressReads). An object so tests can shorten the times.
 */
export const ADDRESS_READ = {
  /** One such read may take this long; every other call keeps its 90 s. */
  timeoutMs: 280_000,
  /** At most this many such reads at once. */
  concurrency: 8,
  /** The fastest one measured took 56 s. With less time than this left it is not started: it could not be back in time. */
  minMs: 55_000,
};

/** A read on each engine takes about this long (measured 2026-11-05, top of this file), until this run has measured its own. */
const TYPICAL_READ_MS: Record<ScreenEngine, number> = { chatgpt: 37_000, gemini: 40_000, google_ai: 6_000 };

/** What the reads for real addresses did in one run: apart from the run's other reads. */
export interface AddressReads {
  started: number;
  /** Its whole answer took the fast read's place: every cited page has its real address. */
  used: number;
  /** Back in time, but with no AI Overview in it, no cited page in it, or redirect links still in it: the fast read's answer stays. */
  notUsable: number;
  failed: number;
  /** Not back when the run was done, so cut off. */
  late: number;
  /** Not started: too little time left for such a read to finish. */
  skipped: number;
  calls: number;
}

export interface ScreenRun {
  responses: AIResponse[];
  /** DataForSEO calls that answered with a task, for the run's ordinary reads. */
  calls: number;
  /** Questions per engine that could not be read in this run. */
  failed: Partial<Record<ScreenEngine, number>>;
  /** Questions where Google showed no AI answer. */
  noAiAnswer: number;
  /**
   * Google's AI Overview, question by question, in the order asked: shown, not shown, or the read failed. Keep it with
   * the result so a report can say "no AI Overview shown" for a question instead of leaving a gap or a 0 %.
   * Empty when Google's AI Overview was not one of the engines read.
   */
  aiOverviews: AiOverviewRead[];
  /** The reads for the cited pages' real addresses (opts.addresses). Absent when the run did not ask for them. */
  addressReads?: AddressReads;
  /** Reads that failed because DataForSEO itself was down or out of funds, and the reason of the last one. */
  unavailable?: number;
  unavailableReason?: DataUnavailableReason;
}

export interface ScreenAnswersOptions {
  engines?: ScreenEngine[];
  concurrency?: number;
  deadlineMs?: number;
  /** Called as each read starts and ends, so a waiting user can see progress. */
  onJob?: (job: { engine: ScreenEngine; prompt: string; promptIndex: number }, state: 'started' | 'completed' | 'failed') => void;
  /**
   * Also read Google's AI Overviews for the cited pages' real addresses (ADDRESS_READ). `graceMs`: how long the run
   * may wait for such reads still under way once its other reads are done, never past the deadline. Use 0 where a
   * person is waiting (the run is never longer than without this); a scheduled run, which nobody waits for, can allow more.
   */
  addresses?: { graceMs: number };
}

/** True when not one screen read answered and DataForSEO itself (down, out of funds) is why: no real result to show. */
export function allReadsUnavailable(run: Pick<ScreenRun, 'responses' | 'unavailable'> | null): boolean {
  return !!run && run.responses.length === 0 && (run.unavailable ?? 0) > 0;
}

export interface Engine {
  /** True when DataForSEO credentials are available (passed in, or in the environment). */
  configured(): boolean;
  dfsPost(path: string, body: Record<string, unknown>, counter?: CallCounter, signal?: AbortSignal, opts?: { timeoutMs?: number; okCode?: number }): Promise<DfsTask>;
  askScreen(engine: ScreenEngine, prompt: string, ctx: ScreenContext, counter?: CallCounter): Promise<AIResponse | null>;
  screenAnswers(prompts: string[], ctx: ScreenContext, opts?: ScreenAnswersOptions): Promise<ScreenRun>;
}

/**
 * An engine bound to one set of DataForSEO credentials, one fetch and one logger. Credentials, fetch and logger are
 * resolved when a call is made, so the environment can be set after the engine is created.
 */
export function createEngine(options: EngineOptions = {}): Engine {
  const logger = () => options.logger ?? silentLogger;
  const doFetch = () => options.fetch ?? globalThis.fetch;
  const login = () => options.login ?? process.env.DATAFORSEO_LOGIN;
  const password = () => options.password ?? process.env.DATAFORSEO_PASSWORD;
  const configured = () => Boolean(login() && password());

  /**
   * One DataForSEO live call; counts it in `counter` when DataForSEO answered with a task.
   * `signal` (optional): the caller gave up; the call in flight is cut off and no further try is started.
   *
   * When DataForSEO itself is the problem, the error is a `DataUnavailableError` so the run can stop in a
   * "try again later" state instead of presenting less data as the result:
   *   - out of funds (HTTP 402; task 40200, 40201, 40203, 40210): at once, never retried;
   *   - down: HTTP 5xx, a connection that never reached it, or task 40101/50xxx/rate limit, still failing after calm
   *     retries (at most 3 tries; after an HTTP 5xx or a refused connection a new try starts only within 30 s of the first,
   *     and such a request was not served, so a retry can't be served twice; a failed task is retried as before);
   *   - no answer within 90 s: not sent again (it may have been served), counted as down.
   * Any other answer (a bad request, "no results") is a plain Error.
   */
  async function dfsPost(path: string, body: Record<string, unknown>, counter: CallCounter = { calls: 0 }, signal?: AbortSignal, opts: { timeoutMs?: number; okCode?: number; googleRetries?: boolean } = {}): Promise<DfsTask> {
    const user = login();
    const pass = password();
    if (!user || !pass) throw new Error(MISSING_CREDENTIALS);
    const auth = Buffer.from(`${user}:${pass}`).toString('base64');
    // 90 s for every call. Only the read for the cited pages' real addresses (ADDRESS_READ) asks for longer.
    const timeoutMs = opts.timeoutMs ?? CALL_TIMEOUT_MS;
    const startedAt = Date.now();
    let problem = 'failed on every attempt';
    // Only the fast failures (HTTP 5xx, a connection that never got through) count against the 30 s; a task the search
    // engine side failed (40101/50xxx) is tried again however long the read took (a ChatGPT read is ~37 s).
    let budgeted = false;
    // Google's AI Overview read (opts.googleRetries) gets more tries after a 40101 (DFS_RETRY.engineErrorPausesMs);
    // every other failure, and every other call, keeps its 3 tries in all.
    let engineError = false;
    let otherRetries = 0;
    let engineRetries = 0;
    for (let attempt = 0; ; attempt++) {
      if (attempt > 0) {
        let pause: number;
        if (engineError) {
          if (engineRetries >= DFS_RETRY.engineErrorPausesMs.length) break;
          pause = DFS_RETRY.engineErrorPausesMs[engineRetries++];
        } else {
          if (otherRetries >= ATTEMPTS - 1) break;
          pause = DFS_RETRY.pausesMs[Math.min(otherRetries++, DFS_RETRY.pausesMs.length - 1)];
        }
        if (budgeted && Date.now() - startedAt + pause > DFS_RETRY.budgetMs) break;
        await sleep(pause);
      }
      engineError = false;
      signal?.throwIfAborted();
      let res: Response;
      try {
        res = await doFetch()(API + path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
          body: JSON.stringify([body]),
          signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs),
        });
      } catch (e) {
        if (signal?.aborted) throw e; // the caller gave up: not DataForSEO's fault
        // Never reached DataForSEO (also a connect timeout, on the error or its cause): safe to send again.
        const codes = errorCodes(e);
        if (NOT_SENT.test(codes)) {
          problem = `${path}: ${codes.slice(0, 120)}`;
          budgeted = true;
          continue;
        }
        if (isTimeout(e)) throw new DataUnavailableError('outage', `${path}: no answer within ${timeoutMs / 1000} s`);
        throw new DataUnavailableError('outage', `${path}: ${codes.slice(0, 120) || 'the connection failed'}`);
      }
      if (res.status === 402) throw new DataUnavailableError('out_of_funds', `${path}: HTTP 402`);
      if (res.status >= 500) {
        problem = `${path}: HTTP ${res.status}`;
        budgeted = true;
        continue;
      }
      if (!res.ok) throw new Error(`DataForSEO ${res.status}`);
      const json = (await res.json()) as { status_code?: number; status_message?: string; tasks?: DfsTask[] };
      const top = json.status_code ?? 20000;
      if (DFS_FUNDS_CODES.has(top)) throw new DataUnavailableError('out_of_funds', `${path}: ${top} ${json.status_message ?? ''}`.trim());
      if (DFS_OUTAGE_CODES.has(top)) {
        problem = `${path}: ${top} ${json.status_message ?? ''}`.trim();
        budgeted = true;
        continue;
      }
      const raw = json.tasks?.[0];
      if (!raw) throw new Error('DataForSEO returned no task');
      // Only the fields the engine reads are kept.
      const task: DfsTask = { id: raw.id, status_code: raw.status_code, status_message: raw.status_message, result: raw.result };
      counter.calls += 1;
      const code = task.status_code ?? 0;
      if (code === (opts.okCode ?? 20000)) return task;
      if (DFS_FUNDS_CODES.has(code)) throw new DataUnavailableError('out_of_funds', `${path}: ${code} ${task.status_message ?? ''}`.trim());
      // 40101/50000: the search engine side hiccuped (seen on 1 in 6 Google reads, 2026-11-05). Worth
      // another calm try. Any other status will not get better.
      if (code === 40101 || code >= 50000 || DFS_OUTAGE_CODES.has(code)) {
        problem = `${path}: ${code} ${task.status_message ?? ''}`.trim();
        budgeted = false;
        engineError = code === 40101 && opts.googleRetries === true;
        continue;
      }
      throw new Error(`DataForSEO ${code}: ${task.status_message ?? 'failed'}`);
    }
    throw new DataUnavailableError('outage', problem);
  }

  /** One task_get: the task as DataForSEO has it now, or null when the call itself did not get through (look again later). */
  async function taskGet(path: string): Promise<DfsTask | null> {
    const auth = Buffer.from(`${login()}:${password()}`).toString('base64');
    let res: Response;
    try {
      res = await doFetch()(API + path, { method: 'GET', headers: { Authorization: `Basic ${auth}` }, signal: AbortSignal.timeout(TASK_READ.callTimeoutMs) });
    } catch {
      return null; // a GET only reads: asking again can't be served twice
    }
    if (res.status === 402) throw new DataUnavailableError('out_of_funds', `${path}: HTTP 402`);
    if (res.status >= 500) return null; // DataForSEO hiccuped: look again, inside the cap
    if (!res.ok) throw new Error(`DataForSEO ${res.status}`); // a wrong request will not get better
    const json = (await res.json().catch(() => null)) as { status_code?: number; status_message?: string; tasks?: DfsTask[] } | null;
    if (!json) return null;
    const top = json.status_code ?? 20000;
    if (DFS_FUNDS_CODES.has(top)) throw new DataUnavailableError('out_of_funds', `${path}: ${top}`);
    if (DFS_OUTAGE_CODES.has(top)) return null;
    if (top !== 20000) throw new Error(`DataForSEO ${top}: ${json.status_message ?? 'failed'}`);
    const raw = json.tasks?.[0];
    return raw ? { id: raw.id, status_code: raw.status_code, status_message: raw.status_message, result: raw.result } : null;
  }

  /**
   * One ChatGPT or Gemini read as a task (TASK_READ): set it, look until it is done, and set it again when the engine's
   * side failed it. Returns the finished task (status 20000), like dfsPost. `deadlineAt`: past this, no more looking and
   * no new task; the read is a failed read counted as DataForSEO down. Any other status (40102 "No Search Results"
   * among them) throws "DataForSEO <code>", as dfsPost does.
   */
  async function dfsTaskRead(engine: 'chatgpt' | 'gemini', body: Record<string, unknown>, counter: CallCounter, deadlineAt: number): Promise<DfsTask> {
    const base = PATHS[engine];
    let problem = `${base}: no answer within ${Math.round(TASK_READ.capMs / 1000)} s`;
    for (let attempt = 0; attempt < TASK_READ.attempts; attempt++) {
      // A task is set only if it could still be back inside the cap (also the first one, when this is a re-read).
      if (deadlineAt - Date.now() < TASK_READ.minRetryMs) break;
      const posted = await dfsPost(`${base}/task_post`, { ...body, priority: 1 }, counter, undefined, { okCode: 20100, timeoutMs: TASK_READ.callTimeoutMs });
      if (!posted.id) throw new Error(`${base}: task_post gave no task id`);
      let wait = TASK_READ.firstPollMs;
      let failedOnEngine = false;
      while (!failedOnEngine) {
        const left = deadlineAt - Date.now();
        if (left <= 0) throw new DataUnavailableError('outage', problem);
        await sleep(Math.min(wait, left));
        wait = TASK_READ.pollMs;
        const task = await taskGet(`${base}/task_get/advanced/${posted.id}`);
        const code = task?.status_code ?? 0;
        if (!task || TASK_PENDING.has(code)) continue; // not done yet, or the look did not get through
        if (code === 20000) return task;
        if (DFS_FUNDS_CODES.has(code)) throw new DataUnavailableError('out_of_funds', `${base}: ${code} ${task.status_message ?? ''}`.trim());
        if (code === 40101 || code >= 50000 || DFS_OUTAGE_CODES.has(code)) {
          problem = `${base}: ${code} ${task.status_message ?? ''}`.trim();
          failedOnEngine = true;
          logger().warn(`${LOG_PREFIX} ${SCREEN_PROVIDER[engine]} task failed (${problem}); setting it again`);
          continue;
        }
        throw new Error(`DataForSEO ${code}: ${task.status_message ?? 'failed'}`);
      }
    }
    throw new DataUnavailableError('outage', problem);
  }

  /**
   * Ask one engine one question and read the answer from the screen.
   * Returns null when Google shows no AI answer for the question (that is a fact, not a failure): only when DataForSEO
   * answered and the results hold no AI Overview. Such a question gets no answer row, so it is in no count (never a 0 %).
   * Throws when the read fails, also when an AI Overview is there but came back without its text: then we don't know
   * what it said, which is a failed read and not "none shown".
   */
  async function askScreen(engine: ScreenEngine, prompt: string, ctx: ScreenContext, counter: CallCounter = { calls: 0 }): Promise<AIResponse | null> {
    const market = ctx.market ?? DEFAULT_MARKET;
    const base = { location_code: market.locationCode, language_code: market.languageCode };
    let markdown = '';
    let sources: NonNullable<AIResponse['sources']> = [];
    let sourcesViaGoogle: NonNullable<AIResponse['sourcesViaGoogle']> = [];
    let googleLinks: NonNullable<AIResponse['googleLinks']> = [];

    if (engine === 'google_ai') {
      const task = await liveSlot(() => dfsPost(PATHS.google_ai, { ...base, keyword: keywordFor(prompt, 700), depth: 10, load_async_ai_overview: true }, counter, undefined, { googleRetries: true }));
      const overview = aiOverviewIn(task);
      if (!overview) return null;
      return toAnswer(engine, prompt, ctx, overview);
    } else {
      // A read can come back as a stub: Gemini answers "I encountered an error, could you try again?"
      // on roughly one read in three (measured 2026-11-05). A stub would be counted as "doesn't name
      // you", so it is read again, up to three times with a pause, and otherwise treated as a failed read.
      // Gemini's "No Search Results" (40102) is read once more, once per question (GEMINI_NO_RESULTS_RETRY).
      // Read as a task (TASK_READ). Every read of this question on this engine, the ones below included, shares one cap.
      const deadlineAt = Date.now() + TASK_READ.capMs;
      let noResultsRetried = false;
      const read = async () => {
        const body = { ...base, keyword: keywordFor(prompt, 2000) };
        try {
          return await dfsTaskRead(engine, body, counter, deadlineAt);
        } catch (e) {
          if (engine !== 'gemini' || noResultsRetried || !isNoSearchResults(e)) throw e;
          // Only if a new task could still be back inside the cap; else the 40102 is the failed read, as before.
          if (deadlineAt - Date.now() < TASK_READ.minRetryMs + GEMINI_NO_RESULTS_RETRY.pauseMs) throw e;
          noResultsRetried = true;
          logger().warn(`${LOG_PREFIX} Gemini 40102 "No Search Results" for "${prompt.slice(0, 60)}"; reading once more`);
          await sleep(GEMINI_NO_RESULTS_RETRY.pauseMs);
          return dfsTaskRead(engine, body, counter, deadlineAt);
        }
      };
      for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
        if (attempt > 0) {
          // A stub read again only if a new task could still be back inside the cap; else the stub is the failed read below.
          if (deadlineAt - Date.now() < TASK_READ.minRetryMs) break;
          await sleep(STUB_RETRY.pausesMs[Math.min(attempt - 1, STUB_RETRY.pausesMs.length - 1)]);
        }
        const task = await read();
        const result = task.result?.[0] ?? {};
        const parts = (result.items as Array<Record<string, unknown>> | undefined) ?? [];
        const whole = typeof result.markdown === 'string' ? result.markdown : '';
        const joined = parts.map((p) => (p.markdown as string) || (p.original_text as string) || '').filter(Boolean).join('\n\n');
        markdown = joined.length > whole.length ? joined : whole;
        // Only what the answer cites. `search_results` are pages the engine looked at but did not cite.
        ({ sources, viaGoogle: sourcesViaGoogle, googleLinks } = splitSources(result.sources));
        if (looksComplete(markdown)) break;
      }
      if (!looksComplete(markdown)) throw new Error(`${SCREEN_PROVIDER[engine]} gave no real answer after ${ATTEMPTS} reads ("${markdown.trim().slice(0, 60)}")`);
    }

    return toAnswer(engine, prompt, ctx, { markdown, sources, sourcesViaGoogle, googleLinks });
  }

  async function readAiOverviewWithAddresses(prompt: string, ctx: ScreenContext, counter: CallCounter, signal: AbortSignal): Promise<AIResponse | null> {
    const market = ctx.market ?? DEFAULT_MARKET;
    // The same request as the fast read (askScreen), plus resolve_goto_urls, with its own longer time limit.
    const body = { location_code: market.locationCode, language_code: market.languageCode, keyword: keywordFor(prompt, 700), depth: 10, load_async_ai_overview: true, resolve_goto_urls: true };
    const overview = aiOverviewIn(await dfsPost(PATHS.google_ai, body, counter, signal, { timeoutMs: ADDRESS_READ.timeoutMs }));
    return overview ? toAnswer('google_ai', prompt, ctx, overview) : null;
  }

  /**
   * Every question on every screen engine, a few at a time. Stops starting new reads after
   * `deadlineMs`, so the run always finishes; what was not read is just missing.
   */
  async function screenAnswers(prompts: string[], ctx: ScreenContext, opts: ScreenAnswersOptions = {}): Promise<ScreenRun> {
    const engines = opts.engines ?? SCREEN_ENGINES;
    const run: ScreenRun = { responses: [], calls: 0, failed: {}, noAiAnswer: 0, aiOverviews: [], unavailable: 0 };
    if (!configured()) throw new Error(MISSING_CREDENTIALS);

    const jobs = prompts.flatMap((prompt, promptIndex) => engines.map((engine) => ({ engine, prompt, promptIndex })));
    // One status per question for Google's AI Overview, kept in the order asked. A question that is never reached
    // (deadline) or whose read fails stays 'failed': unknown, which is not the same as "none shown".
    const aiOverviewOf = new Map<number, AiOverviewRead>();
    if (engines.includes('google_ai')) prompts.forEach((prompt, i) => aiOverviewOf.set(i, { prompt, status: 'failed' }));
    const counter: CallCounter = { calls: 0 };
    const startedAt = Date.now();
    const deadline = opts.deadlineMs ?? 330_000;
    // 15 at once (was 8): a ChatGPT or Gemini task takes 30-90 s in DataForSEO's queue (measured 2026-12-15); waiting
    // for a task holds no connection, and Google's live reads are limited by liveSlot.
    const workers = Math.min(opts.concurrency ?? SCREEN_CONCURRENCY, jobs.length);
    let next = 0;

    // ---- the reads for real addresses (ADDRESS_READ): beside the other reads, with their own counter, limit and counts.
    // Nothing in here touches run.responses, run.failed, run.unavailable or the AI Overview statuses until the swap at
    // the end, and an error in here is never the run's error.
    const wantAddresses = !!opts.addresses && engines.includes('google_ai');
    const graceMs = Math.max(0, opts.addresses?.graceMs ?? 0);
    const address = {
      reads: { started: 0, used: 0, notUsable: 0, failed: 0, late: 0, skipped: 0, calls: 0 } as AddressReads,
      counter: { calls: 0 } as CallCounter,
      abort: new AbortController(),
      queue: [] as Array<{ promptIndex: number; prompt: string }>,
      active: 0,
      closed: false,
      /** The answers that came back in time, by question; null when that read showed no AI Overview. */
      answers: new Map<number, AIResponse | null>(),
      onIdle: null as (() => void) | null,
    };
    /** The fast read's answer per question, to find it again at the swap. */
    const fastAnswerOf = new Map<number, AIResponse>();
    const measured: Partial<Record<ScreenEngine, { n: number; ms: number }>> = {};
    const typicalMs = (engine: ScreenEngine) => (measured[engine]?.n ? measured[engine]!.ms / measured[engine]!.n : TYPICAL_READ_MS[engine]);
    /** How long the run's other reads will still take: the ones not started yet shared between the workers, plus one under way. */
    const otherReadsLeftMs = () => {
      let ms = 0;
      for (let i = next; i < jobs.length; i++) ms += typicalMs(jobs[i].engine);
      return ms / Math.max(1, workers) + Math.max(...engines.map(typicalMs));
    };
    /** When the wait for such reads ends, once the run's other reads are done and the wait has begun; null until then. */
    let waitEndsAt: number | null = null;
    /**
     * Is there time for a read for real addresses to come back and be used? While the other reads are going: what they
     * still take plus the wait allowed, never past the deadline. Once the wait has begun: only what is left of it, not
     * the whole wait again. A read that could not be back by then is not started.
     */
    const timeForAddressRead = () => {
      const now = Date.now();
      const leftMs = waitEndsAt !== null ? waitEndsAt - now : Math.min(otherReadsLeftMs() + graceMs, deadline - (now - startedAt));
      return leftMs >= ADDRESS_READ.minMs;
    };
    const pumpAddressReads = () => {
      while (!address.closed && address.active < ADDRESS_READ.concurrency && address.queue.length > 0) {
        const item = address.queue.shift()!;
        if (!timeForAddressRead()) {
          address.reads.skipped += 1;
          continue;
        }
        address.active += 1;
        address.reads.started += 1;
        void readAiOverviewWithAddresses(item.prompt, ctx, address.counter, address.abort.signal)
          .then(
            (answer) => {
              if (!address.closed) address.answers.set(item.promptIndex, answer);
            },
            (e) => {
              if (address.closed) return; // cut off at the end of the run: counted as late
              address.reads.failed += 1;
              logger().warn(`${LOG_PREFIX} read for real addresses failed for "${item.prompt.slice(0, 60)}" (the fast read's answer is kept):`, e instanceof Error ? e.message : e);
            },
          )
          .finally(() => {
            address.active -= 1;
            pumpAddressReads();
            if (address.active === 0 && address.queue.length === 0) address.onIdle?.();
          });
      }
    };

    const worker = async () => {
      while (next < jobs.length) {
        const job = jobs[next++];
        if (Date.now() - startedAt > deadline) {
          run.failed[job.engine] = (run.failed[job.engine] ?? 0) + 1;
          continue;
        }
        const readStartedAt = Date.now();
        try {
          opts.onJob?.(job, 'started');
          const answer = await askScreen(job.engine, job.prompt, ctx, counter);
          if (answer) run.responses.push(answer);
          else run.noAiAnswer += 1;
          if (job.engine === 'google_ai') aiOverviewOf.get(job.promptIndex)!.status = answer ? 'shown' : 'not_shown';
          opts.onJob?.(job, 'completed');
          // Google showed an AI Overview with pages behind its redirect link: read it once more for those pages' real
          // addresses, beside the other reads. With no such page there is nothing to look up: no second read, and the
          // fast read's answer stays.
          if (wantAddresses && job.engine === 'google_ai' && answer && (answer.sourcesViaGoogle?.length ?? 0) > 0) {
            fastAnswerOf.set(job.promptIndex, answer);
            address.queue.push({ promptIndex: job.promptIndex, prompt: job.prompt });
            pumpAddressReads();
          }
        } catch (e) {
          opts.onJob?.(job, 'failed');
          run.failed[job.engine] = (run.failed[job.engine] ?? 0) + 1;
          if (isDataUnavailable(e)) {
            run.unavailable = (run.unavailable ?? 0) + 1;
            run.unavailableReason = e.reason;
          }
          logger().error(`${LOG_PREFIX} ${job.engine} read failed for "${job.prompt.slice(0, 60)}":`, e instanceof Error ? e.message : e);
        } finally {
          const m = (measured[job.engine] ??= { n: 0, ms: 0 });
          m.n += 1;
          m.ms += Date.now() - readStartedAt;
        }
      }
    };
    await Promise.all(Array.from({ length: workers }, worker));

    if (wantAddresses) {
      // The other reads are done. Reads for real addresses still under way get the wait the caller allows (none where a
      // person is waiting), never past the deadline; then they are cut off and the fast reads' answers stay.
      if (address.active > 0 || address.queue.length > 0) {
        const waitMs = Math.max(0, Math.min(graceMs, deadline - (Date.now() - startedAt)));
        // From here on a read still in the queue is started only if it could be back before the wait ends (timeForAddressRead).
        waitEndsAt = Date.now() + waitMs;
        // The wait ends when the reads are back or the time is up, and its timer is cleared: nothing is left running.
        let timer: ReturnType<typeof setTimeout> | undefined;
        await Promise.race([
          new Promise<void>((resolve) => (address.onIdle = resolve)),
          new Promise<void>((resolve) => {
            timer = setTimeout(resolve, waitMs);
          }),
        ]);
        clearTimeout(timer);
      }
      address.closed = true;
      address.reads.late = address.active;
      address.reads.skipped += address.queue.length;
      address.abort.abort();
      // The swap, before anything is counted: the whole answer of a read that came back with an AI Overview that cites
      // at least one page with a real address and none behind a redirect link. An answer that cites no page at all has
      // no real address to give, so it is no use either. Not a word about who is named in either answer enters this choice.
      for (const [promptIndex, answer] of address.answers) {
        const fast = fastAnswerOf.get(promptIndex);
        const at = fast ? run.responses.indexOf(fast) : -1;
        const realAddresses = !!answer && (answer.sources?.length ?? 0) > 0 && (answer.sourcesViaGoogle?.length ?? 0) === 0;
        if (!answer || !realAddresses || at === -1) {
          address.reads.notUsable += 1;
          continue;
        }
        run.responses[at] = { ...answer, addressRead: true };
        aiOverviewOf.get(promptIndex)!.addresses = 'real';
        address.reads.used += 1;
      }
      address.reads.calls = address.counter.calls;
      run.addressReads = address.reads;
    }
    run.aiOverviews = [...aiOverviewOf.values()];
    run.calls = counter.calls;
    return run;
  }

  return { configured, dfsPost, askScreen, screenAnswers };
}

/** The engine used by the top-level functions: credentials from DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD, the global fetch, silent. */
const defaultEngine = createEngine();

/** One DataForSEO live call with the default engine (see Engine.dfsPost). */
export function dfsPost(path: string, body: Record<string, unknown>, counter?: CallCounter, signal?: AbortSignal, opts?: { timeoutMs?: number; okCode?: number }): Promise<DfsTask> {
  return defaultEngine.dfsPost(path, body, counter, signal, opts);
}

/** Ask one engine one question with the default engine (see Engine.askScreen). */
export function askScreen(engine: ScreenEngine, prompt: string, ctx: ScreenContext, counter?: CallCounter): Promise<AIResponse | null> {
  return defaultEngine.askScreen(engine, prompt, ctx, counter);
}

/** Every question on every screen engine with the default engine (see Engine.screenAnswers). */
export function screenAnswers(prompts: string[], ctx: ScreenContext, opts?: ScreenAnswersOptions): Promise<ScreenRun> {
  return defaultEngine.screenAnswers(prompts, ctx, opts);
}
