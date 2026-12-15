// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * When DataForSEO itself is the problem (down, out of funds), a call ends in a DataUnavailableError, never in a
 * result with less data presented as the real one.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { allReadsUnavailable, DataUnavailableError, DFS_RETRY, isDataUnavailable } from '../src/index.js';
import { failure, mockDfs, testEngine } from './fixtures.js';

const saved = { pauses: DFS_RETRY.pausesMs };
before(() => {
  DFS_RETRY.pausesMs = [1, 1];
  DFS_RETRY.engineErrorPausesMs = [1, 1, 1, 1];
});
after(() => {
  DFS_RETRY.pausesMs = saved.pauses;
  DFS_RETRY.engineErrorPausesMs = [1_000, 2_000, 4_000, 7_000];
});

const ok = (task: Record<string, unknown> = {}) => ({ status_code: 20000, result: [{ items: [] }], ...task });
const post = (fetchImpl: typeof fetch, path: string) => testEngine(fetchImpl).dfsPost(path, {});

test('the error: its reason, its name, and recognised also when it crossed a boundary as a plain object', () => {
  const e = new DataUnavailableError('out_of_funds', 'serp: HTTP 402');
  assert.equal(e.message, 'DataForSEO unavailable (out_of_funds): serp: HTTP 402');
  assert.equal(e.reason, 'out_of_funds');
  assert.ok(isDataUnavailable(e));
  assert.ok(isDataUnavailable({ name: 'DataUnavailableError' }));
  assert.ok(!isDataUnavailable(new Error('x')));
  assert.ok(!isDataUnavailable(null));
});

test('dfsPost: HTTP 500 three times is "down", after calm retries', async () => {
  const mock = mockDfs(() => new Response('oops', { status: 500 }));
  const e = await failure(post(mock.fetch, 'dataforseo_labs/google/keyword_suggestions/live'));
  assert.ok(isDataUnavailable(e));
  assert.equal((e as DataUnavailableError).reason, 'outage');
  assert.equal(mock.sent.length, 3);
});

test('dfsPost: one HTTP 500 and then an answer is fine', async () => {
  const mock = mockDfs((_s, n) => (n === 1 ? new Response('oops', { status: 502 }) : ok()));
  const task = await post(mock.fetch, 'serp/google/organic/live/advanced');
  assert.equal(task.status_code, 20000);
  assert.equal(mock.sent.length, 2);
});

test('dfsPost: out of funds stops at once, never retried (HTTP 402, task 40210, request 40200)', async () => {
  for (const answer of [
    () => new Response('{}', { status: 402 }),
    () => ({ status_code: 40210, status_message: 'Insufficient Funds.' }),
    () => new Response(JSON.stringify({ status_code: 40200, status_message: 'Payment Required.' }), { status: 200 }),
  ]) {
    const mock = mockDfs(answer);
    const e = await failure(post(mock.fetch, 'ai_optimization/chat_gpt/llm_scraper/live/advanced'));
    assert.ok(isDataUnavailable(e));
    assert.equal((e as DataUnavailableError).reason, 'out_of_funds');
    assert.equal(mock.sent.length, 1);
  }
});

test('dfsPost: a rate limit or service code on the request is retried, then "down"', async () => {
  const mock = mockDfs(() => new Response(JSON.stringify({ status_code: 50301, status_message: 'Service Unavailable.' }), { status: 200 }));
  const e = await failure(post(mock.fetch, 'serp/google/organic/live/advanced'));
  assert.ok(isDataUnavailable(e));
  assert.equal((e as DataUnavailableError).reason, 'outage');
  assert.equal(mock.sent.length, 3);
});

test('dfsPost: a timeout is not sent again (it may have been served); a refused connection is', async () => {
  let mock = mockDfs(() => {
    const err = new Error('The operation was aborted due to timeout');
    err.name = 'TimeoutError';
    throw err;
  });
  let e = await failure(post(mock.fetch, 'ai_optimization/gemini/llm_scraper/live/advanced'));
  assert.ok(isDataUnavailable(e));
  assert.equal(mock.sent.length, 1);

  mock = mockDfs(() => {
    throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND', message: 'getaddrinfo ENOTFOUND api.dataforseo.com' } });
  });
  e = await failure(post(mock.fetch, 'dataforseo_labs/google/keyword_suggestions/live'));
  assert.ok(isDataUnavailable(e));
  assert.equal(mock.sent.length, 3);
});

test('dfsPost: a slow read the search engine failed (40101) is still retried; a slow HTTP 500 past the budget is not', async () => {
  const budget = DFS_RETRY.budgetMs;
  DFS_RETRY.budgetMs = 20; // stands for 30 s against reads of ~37 s
  try {
    const slow = <T>(r: () => T) => () => new Promise<T>((res) => setTimeout(() => res(r()), 40));
    let mock = mockDfs((_s, n) => (n === 1 ? slow(() => ({ status_code: 40101, status_message: 'Internal SE Server Error.' }))() : ok()));
    const task = await post(mock.fetch, 'ai_optimization/chat_gpt/llm_scraper/live/advanced');
    assert.equal(task.status_code, 20000);
    assert.equal(mock.sent.length, 2, 'a failed task is retried however long the read took');

    mock = mockDfs(slow(() => new Response('oops', { status: 500 })));
    const e = await failure(post(mock.fetch, 'dataforseo_labs/google/keyword_suggestions/live'));
    assert.ok(isDataUnavailable(e));
    assert.equal(mock.sent.length, 1, 'no new try after the budget for fast failures');
  } finally {
    DFS_RETRY.budgetMs = budget;
  }
});

test('dfsPost: a bad request is not an outage (a plain error)', async () => {
  let mock = mockDfs(() => ({ status_code: 40400, status_message: 'Not Found.' }));
  let e = await failure(post(mock.fetch, 'serp/google/locations/se'));
  assert.ok(e instanceof Error && !isDataUnavailable(e));
  mock = mockDfs(() => new Response('bad', { status: 400 }));
  e = await failure(post(mock.fetch, 'serp/google/organic/live/advanced'));
  assert.ok(e instanceof Error && !isDataUnavailable(e));
  assert.match((e as Error).message, /^DataForSEO 400/);
});

test('a run when DataForSEO is out of funds: no screen read answers, and the run says so instead of showing a result', async () => {
  const mock = mockDfs(() => new Response('{}', { status: 402 }));
  const run = await testEngine(mock.fetch).screenAnswers(['Which electrician in the city can you recommend?', 'Who replaces a fuse box in the city?'], { brandNames: ['Example Electric'], competitors: [] }, { concurrency: 2 });
  assert.equal(run.responses.length, 0);
  assert.equal(run.unavailable, 6);
  assert.equal(run.unavailableReason, 'out_of_funds');
  assert.equal(allReadsUnavailable(run), true);
  // One engine answering is a real (partial) result, not held.
  assert.equal(allReadsUnavailable({ responses: [{} as never], unavailable: 4 }), false);
  assert.equal(allReadsUnavailable({ responses: [], unavailable: 0 }), false);
  assert.equal(allReadsUnavailable(null), false);
});
