// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Screen reads:
 *  - Gemini's task 40102 "No Search Results" is read once more after a pause; ChatGPT's is not.
 *  - a connect timeout (the request never reached DataForSEO) is retried like ENOTFOUND; a read timeout is never sent again.
 *  - a cut-off answer or the engine's own error message is read again, up to 3 times.
 * Offline: fetch is mocked and the credentials are dummies.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DFS_RETRY, GEMINI_NO_RESULTS_RETRY, STUB_RETRY, isDataUnavailable, type DataUnavailableError } from '../src/index.js';
import { CTX, failure, LONG_ANSWER, mockDfs, QUESTION, scraped, testEngine } from './fixtures.js';

const saved = { pauses: DFS_RETRY.pausesMs, gemini: GEMINI_NO_RESULTS_RETRY.pauseMs, stub: STUB_RETRY.pausesMs };
before(() => {
  DFS_RETRY.pausesMs = [1, 1];
  DFS_RETRY.engineErrorPausesMs = [1, 1, 1, 1];
  GEMINI_NO_RESULTS_RETRY.pauseMs = 1;
  STUB_RETRY.pausesMs = [1, 1];
});
after(() => {
  DFS_RETRY.pausesMs = saved.pauses;
  DFS_RETRY.engineErrorPausesMs = [1_000, 2_000, 4_000, 7_000];
  GEMINI_NO_RESULTS_RETRY.pauseMs = saved.gemini;
  STUB_RETRY.pausesMs = saved.stub;
});

const noResults = () => ({ status_code: 40102, status_message: 'No Search Results.' });

// ---- Gemini 40102 ----

test('Gemini 40102 then an answer: read once more, answer returned, 2 calls', async () => {
  const mock = mockDfs((_s, n) => (n === 1 ? noResults() : scraped()));
  const answer = await testEngine(mock.fetch).askScreen('gemini', QUESTION, CTX);
  assert.ok(answer, 'expected an answer');
  assert.equal(answer.provider, 'Google');
  assert.equal(answer.brandMentioned, true);
  assert.equal(mock.sent.length, 2);
  assert.ok(mock.sent.every((s) => s.url.includes('ai_optimization/gemini/')));
});

test('Gemini 40102 twice: throws (a failed read), only 2 calls', async () => {
  const mock = mockDfs(() => noResults());
  const e = await failure(testEngine(mock.fetch).askScreen('gemini', QUESTION, CTX));
  assert.ok(e instanceof Error);
  assert.match(e.message, /^DataForSEO 40102/);
  assert.ok(!isDataUnavailable(e), 'a 40102 is a failed read, not an outage');
  assert.equal(mock.sent.length, 2);
});

test('ChatGPT 40102: no retry, throws after 1 call', async () => {
  const mock = mockDfs(() => noResults());
  const e = await failure(testEngine(mock.fetch).askScreen('chatgpt', QUESTION, CTX));
  assert.ok(e instanceof Error);
  assert.match(e.message, /^DataForSEO 40102/);
  assert.equal(mock.sent.length, 1);
});

test('dfsPost keeps 40102 as a real answer (no retry for keyword / SERP calls)', async () => {
  const mock = mockDfs(() => noResults());
  const e = await failure(testEngine(mock.fetch).dfsPost('serp/google/organic/live/advanced', {}));
  assert.match((e as Error).message, /^DataForSEO 40102/);
  assert.equal(mock.sent.length, 1);
});

// ---- cut-off answers ----

test('a cut-off answer or the engine\'s own error message is read again; a real answer on the next read is used', async () => {
  const mock = mockDfs((_s, n) => (n === 1 ? scraped('I encountered an error, could you try again?') : n === 2 ? scraped('Short.') : scraped()));
  const answer = await testEngine(mock.fetch).askScreen('gemini', QUESTION, CTX);
  assert.equal(answer?.response, LONG_ANSWER);
  assert.equal(mock.sent.length, 3);
});

test('a cut-off answer three times is a failed read, never "not named"', async () => {
  const mock = mockDfs(() => scraped('Something went wrong.'));
  await assert.rejects(() => testEngine(mock.fetch).askScreen('chatgpt', QUESTION, CTX), /OpenAI gave no real answer after 3 reads/);
  assert.equal(mock.sent.length, 3);
});

// ---- connect timeout vs read timeout ----

function connectTimeoutOnCause() {
  return Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_CONNECT_TIMEOUT', message: 'Connect Timeout Error' } });
}

function connectTimeoutItself() {
  // undici's ConnectTimeoutError when it reaches the caller unwrapped.
  return Object.assign(new Error('Connect Timeout Error (attempted address: api.dataforseo.com:443, timeout: 10000ms)'), {
    name: 'ConnectTimeoutError',
    code: 'UND_ERR_CONNECT_TIMEOUT',
  });
}

test('connect timeout on the cause (fetch failed): retried, then the answer', async () => {
  const mock = mockDfs((_s, n) => {
    if (n === 1) throw connectTimeoutOnCause();
    return scraped();
  });
  const task = await testEngine(mock.fetch).dfsPost('ai_optimization/gemini/llm_scraper/live/advanced', {});
  assert.equal(task.status_code, 20000);
  assert.equal(mock.sent.length, 2);
});

test('connect timeout as the error itself ("Connect Timeout Error"): retried, then the answer', async () => {
  const mock = mockDfs((_s, n) => {
    if (n === 1) throw connectTimeoutItself();
    return scraped();
  });
  const task = await testEngine(mock.fetch).dfsPost('ai_optimization/gemini/llm_scraper/live/advanced', {});
  assert.equal(task.status_code, 20000);
  assert.equal(mock.sent.length, 2);
});

test('connect timeout every time: retried, then "down"', async () => {
  const mock = mockDfs(() => {
    throw connectTimeoutItself();
  });
  const e = await failure(testEngine(mock.fetch).dfsPost('serp/google/organic/live/advanced', {}));
  assert.ok(isDataUnavailable(e));
  assert.equal((e as DataUnavailableError).reason, 'outage');
  assert.equal(mock.sent.length, 3);
});

test('read timeout (TimeoutError): never sent again, an outage at once', async () => {
  const mock = mockDfs(() => {
    throw Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' });
  });
  const e = await failure(testEngine(mock.fetch).dfsPost('ai_optimization/chat_gpt/llm_scraper/live/advanced', {}));
  assert.ok(isDataUnavailable(e));
  assert.equal((e as DataUnavailableError).reason, 'outage');
  assert.match((e as Error).message, /no answer within 90 s/);
  assert.equal(mock.sent.length, 1);
});
