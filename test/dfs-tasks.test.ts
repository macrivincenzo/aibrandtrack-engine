// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * 2026-12-15: answers from every engine every time.
 *  1. ChatGPT and Gemini are read as DataForSEO tasks (task_post + task_get), never the live call with its 120 s limit.
 *  2. A task the engine's side failed (40101 / 50401) is set again, and the answer is used.
 *  3. A clear cap: a task that never finishes ends as a failed read once the cap is reached, with a bounded number of tasks.
 *  4. Google's AI Overview: 40101 is tried again automatically, 5 tries with short pauses.
 * Offline: fetch is mocked and the DataForSEO login is a dummy.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DFS_RETRY, LIVE_CALLS_AT_ONCE, TASK_READ, DataUnavailableError, isDataUnavailable } from '../src/index.js';
import { testEngine } from './fixtures.js';

let current: typeof fetch = (async () => { throw new Error('no mock'); }) as unknown as typeof fetch;
const engine = testEngine(((url: string | URL, init?: RequestInit) => current(url, init)) as typeof fetch);
const askScreen = engine.askScreen;
const dfsPost = engine.dfsPost;

const saved = { task: { ...TASK_READ }, retry: { ...DFS_RETRY } };

before(() => {
  Object.assign(TASK_READ, { firstPollMs: 1, pollMs: 1, capMs: 2_000, minRetryMs: 10 });
  Object.assign(DFS_RETRY, { pausesMs: [1, 1], engineErrorPausesMs: [1, 1, 1, 1] });
});

after(() => {
  Object.assign(TASK_READ, saved.task);
  Object.assign(DFS_RETRY, saved.retry);
});

const ANSWER =
  'For a coffee subscription in the US, people often mention Counter Culture for its rotating single origins, ' +
  'and Stumptown for its Hair Bender blend. Counter Culture ships within a couple of business days and lets you ' +
  'pause or skip a delivery at any time. Stumptown offers several grind options and a choice of delivery frequency.';
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const created = (id: string) => json({ status_code: 20000, tasks: [{ id, status_code: 20100, status_message: 'Task Created.', cost: 0.0012 }] });
const pending = () => json({ status_code: 20000, tasks: [{ status_code: 40602, status_message: 'Task In Queue.', cost: 0 }] });
const done = () => json({ status_code: 20000, tasks: [{ status_code: 20000, cost: 0, result: [{ markdown: ANSWER, items: [], sources: [] }] }] });
const failedTask = (code: number) => json({ status_code: 20000, tasks: [{ status_code: code, status_message: code === 40101 ? 'Internal SE Server Error.' : 'Internal Error - Timeout.', cost: 0 }] });

/** DataForSEO as a list of steps: each request gets the next answer for its kind (post / get / live). */
function mock(answer: (kind: 'post' | 'get' | 'live', n: number, url: string) => Response) {
  const log = { urls: [] as string[], post: 0, get: 0, live: 0 };
  current = (async (url: string | URL) => {
    const u = String(url);
    log.urls.push(u);
    const kind = u.endsWith('/task_post') ? 'post' : u.includes('/task_get/') ? 'get' : 'live';
    return answer(kind, ++log[kind], u);
  }) as unknown as typeof fetch;
  return log;
}

const ctx = { brandNames: ['Counter Culture'], competitors: ['Stumptown'] };
const cost = () => ({ calls: 0 });
const Q = 'best coffee subscription';

test('1. ChatGPT and Gemini are set as tasks and fetched when ready, never through the live call', async () => {
  for (const engine of ['chatgpt', 'gemini'] as const) {
    const log = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : kind === 'get' ? (n < 3 ? pending() : done()) : assert.fail(`live call made: ${kind}`)));
    const spent = cost();
    const answer = await askScreen(engine, Q, ctx, spent);
    assert.ok(answer);
    assert.equal(answer.brandMentioned, true);
    assert.equal(log.post, 1, 'one task set');
    assert.equal(log.get, 3, 'looked twice while in the queue, then the answer');
    assert.equal(log.live, 0);
    const path = engine === 'chatgpt' ? 'ai_optimization/chat_gpt/llm_scraper' : 'ai_optimization/gemini/llm_scraper';
    assert.ok(log.urls[0].endsWith(`${path}/task_post`));
    assert.ok(log.urls[1].endsWith(`${path}/task_get/advanced/id-1`));
    assert.deepEqual(spent, { calls: 1 }, 'counted once, when the task was set');
  }
  // Nothing in the engine calls a live LLM scraper endpoint any more.
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(f)) files.push(p);
    }
  };
  walk('src');
  const live = files.filter((f) => /llm_scraper\/live/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(live, []);
});

test('2. a task that failed on the engine side (50401, 40101) is set again and its answer is used', async () => {
  for (const code of [50401, 40101]) {
    const log = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : n === 1 ? failedTask(code) : done()));
    const answer = await askScreen('gemini', Q, ctx, cost());
    assert.ok(answer, `answered after ${code}`);
    assert.equal(log.post, 2, 'set again once');
    assert.ok(log.urls.some((u) => u.endsWith('/task_get/advanced/id-2')), 'the new task is the one read');
  }
});

test('3. the cap; a task that never finishes is a failed read ("down") once the cap is reached', async () => {
  const cap = TASK_READ.capMs;
  TASK_READ.capMs = 150;
  TASK_READ.pollMs = 10;
  try {
    const log = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : pending()));
    const t0 = Date.now();
    const e = await askScreen('chatgpt', Q, ctx, cost()).then(() => assert.fail('expected a failed read'), (err) => err);
    const took = Date.now() - t0;
    assert.ok(isDataUnavailable(e));
    assert.equal((e as DataUnavailableError).reason, 'outage');
    assert.match((e as Error).message, /no answer within/);
    assert.ok(took >= 150 && took < 1_000, `stopped at the cap (${took} ms)`);
    assert.equal(log.post, 1, 'a task still in the queue is not set again');

    // Failed every time on the engine's side: at most TASK_READ.attempts tasks, then "down".
    const failing = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : failedTask(50401)));
    TASK_READ.capMs = 2_000;
    const e2 = await askScreen('gemini', Q, ctx, cost()).then(() => assert.fail('expected a failed read'), (err) => err);
    assert.ok(isDataUnavailable(e2));
    assert.equal(failing.post, TASK_READ.attempts);
  } finally {
    TASK_READ.capMs = cap;
    TASK_READ.pollMs = 1;
  }
});

test('4. Google AI 40101 is tried again automatically: 4 hiccups then the answer works, 5 is the limit', async () => {
  const hiccup = () => failedTask(40101);
  const overview = () =>
    json({ status_code: 20000, tasks: [{ status_code: 20000, cost: 0.002, result: [{ items: [{ type: 'ai_overview', markdown: ANSWER, items: [], references: [] }] }] }] });
  let log = mock((_k, n) => (n <= 4 ? hiccup() : overview()));
  const answer = await askScreen('google_ai', Q, ctx, cost());
  assert.ok(answer, 'answered on the 5th try');
  assert.equal(log.live, 5);

  log = mock(() => hiccup());
  const e = await askScreen('google_ai', Q, ctx, cost()).then(() => assert.fail('expected a failure'), (err) => err);
  assert.ok(isDataUnavailable(e));
  assert.equal(log.live, 5, '5 tries in all, then down');

  // Only Google's AI Overview read: every other call keeps its 3 tries after a 40101, and other failures (HTTP 500,
  // a rate limit) keep their 3 tries too, also on the Google read.
  log = mock(() => hiccup());
  await dfsPost('serp/google/organic/live/advanced', {}, cost()).catch(() => undefined);
  assert.equal(log.live, 3, 'keyword and other SERP calls: 3 tries, as before');
  log = mock(() => new Response('oops', { status: 500 }));
  await askScreen('google_ai', Q, ctx, cost()).catch(() => undefined);
  assert.equal(log.live, 3);
  log = mock(() => failedTask(40202));
  await askScreen('google_ai', Q, ctx, cost()).catch(() => undefined);
  assert.equal(log.live, 3, 'a rate limit is not tried more often');
});

test('Google live reads: at most LIVE_CALLS_AT_ONCE at once, the rest wait their turn and are all answered', async () => {
  let active = 0;
  let most = 0;
  current = (async () => {
    active += 1;
    most = Math.max(most, active);
    await new Promise((r) => setTimeout(r, 5));
    active -= 1;
    return json({ status_code: 20000, tasks: [{ status_code: 20000, cost: 0.002, result: [{ items: [{ type: 'ai_overview', markdown: ANSWER, items: [], references: [] }] }] }] });
  }) as unknown as typeof fetch;
  const answers = await Promise.all(Array.from({ length: 40 }, (_, i) => askScreen('google_ai', `${Q} ${i}`, ctx, cost())));
  assert.equal(answers.filter(Boolean).length, 40);
  assert.equal(most, LIVE_CALLS_AT_ONCE);
});

test('review 1: Gemini 40102 near the cap: no new task is set (nothing billed for an answer never read), a plain failed read', async () => {
  const cap = TASK_READ.capMs;
  const min = TASK_READ.minRetryMs;
  TASK_READ.capMs = 300;
  TASK_READ.minRetryMs = 200;
  try {
    // The 40102 arrives when less than minRetryMs of the cap is left.
    const log = mock((kind, n) => {
      if (kind === 'post') return created(`id-${n}`);
      return n < 20 ? pending() : json({ status_code: 20000, tasks: [{ status_code: 40102, status_message: 'No Search Results.', cost: 0 }] });
    });
    TASK_READ.pollMs = 10;
    const e = await askScreen('gemini', Q, ctx, cost()).then(() => assert.fail('expected a failed read'), (err) => err);
    assert.equal(log.post, 1, 'no second task');
    assert.ok(!isDataUnavailable(e), 'a 40102 stays a failed read, not "DataForSEO down"');
    assert.match((e as Error).message, /^DataForSEO 40102/);
  } finally {
    TASK_READ.capMs = cap;
    TASK_READ.minRetryMs = min;
    TASK_READ.pollMs = 1;
  }
});

test('review 5: out of funds or a bad request at task_get stops at once', async () => {
  let log = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : new Response('{}', { status: 402 })));
  let e = await askScreen('chatgpt', Q, ctx, cost()).then(() => assert.fail('expected a failure'), (err) => err);
  assert.equal((e as DataUnavailableError).reason, 'out_of_funds');
  assert.equal(log.get, 1);

  log = mock((kind, n) => (kind === 'post' ? created(`id-${n}`) : new Response('bad', { status: 404 })));
  e = await askScreen('chatgpt', Q, ctx, cost()).then(() => assert.fail('expected a failure'), (err) => err);
  assert.match((e as Error).message, /^DataForSEO 404/);
  assert.equal(log.get, 1, 'not looked at again for the whole cap');
});
