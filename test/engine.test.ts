// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/** createEngine: credentials from the environment or passed in, an injected fetch, an optional logger. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { askScreen, createEngine, dfsPost, GEMINI_NO_RESULTS_RETRY, screenAnswers, type Logger } from '../src/index.js';
import { CTX, failure, mockDfs, QUESTION, scraped, testEngine } from './fixtures.js';

const saved = { login: process.env.DATAFORSEO_LOGIN, password: process.env.DATAFORSEO_PASSWORD, fetch: globalThis.fetch, gemini: GEMINI_NO_RESULTS_RETRY.pauseMs };
before(() => {
  delete process.env.DATAFORSEO_LOGIN;
  delete process.env.DATAFORSEO_PASSWORD;
  GEMINI_NO_RESULTS_RETRY.pauseMs = 1;
});
after(() => {
  if (saved.login === undefined) delete process.env.DATAFORSEO_LOGIN;
  else process.env.DATAFORSEO_LOGIN = saved.login;
  if (saved.password === undefined) delete process.env.DATAFORSEO_PASSWORD;
  else process.env.DATAFORSEO_PASSWORD = saved.password;
  globalThis.fetch = saved.fetch;
  GEMINI_NO_RESULTS_RETRY.pauseMs = saved.gemini;
});

test('no credentials anywhere: a clear error, and nothing is sent', async () => {
  const mock = mockDfs(() => scraped());
  const engine = createEngine({ fetch: mock.fetch });
  assert.equal(engine.configured(), false);
  for (const call of [engine.dfsPost('serp/google/organic/live/advanced', {}), engine.askScreen('chatgpt', QUESTION, CTX), engine.screenAnswers([QUESTION], CTX)]) {
    const e = await failure(call);
    assert.match((e as Error).message, /DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD/);
  }
  assert.equal(mock.sent.length, 0);
  // The top-level functions read the same environment.
  await assert.rejects(() => dfsPost('serp/google/organic/live/advanced', {}), /credentials are missing/);
  await assert.rejects(() => screenAnswers([QUESTION], CTX), /credentials are missing/);
});

test('credentials passed in: sent as HTTP Basic auth, to the DataForSEO endpoint, as a one-task array', async () => {
  const mock = mockDfs(() => scraped());
  const engine = createEngine({ login: 'user@example.com', password: 's3cret-test', fetch: mock.fetch });
  assert.equal(engine.configured(), true);
  const counter = { calls: 0 };
  const answer = await engine.askScreen('chatgpt', QUESTION, CTX, counter);
  assert.ok(answer);
  assert.equal(counter.calls, 1);
  // ChatGPT is read as a task: set with task_post (normal priority), its answer fetched with task_get.
  assert.equal(mock.sent[0].url, 'https://api.dataforseo.com/v3/ai_optimization/chat_gpt/llm_scraper/task_post');
  assert.equal(mock.gets[0], 'https://api.dataforseo.com/v3/ai_optimization/chat_gpt/llm_scraper/task_get/advanced/task-1');
  const headers = mock.sent[0].headers as Record<string, string>;
  assert.equal(headers.Authorization, `Basic ${Buffer.from('user@example.com:s3cret-test').toString('base64')}`);
  assert.deepEqual(mock.sent[0].body, { location_code: 2840, language_code: 'en', keyword: QUESTION, priority: 1 });
});

test('credentials from the environment, read when the call is made; the global fetch is used when none is passed', async () => {
  const mock = mockDfs(() => scraped());
  globalThis.fetch = mock.fetch;
  process.env.DATAFORSEO_LOGIN = 'env-login-test';
  process.env.DATAFORSEO_PASSWORD = 'env-password-test';
  try {
    const answer = await askScreen('gemini', QUESTION, CTX);
    assert.equal(answer?.provider, 'Google');
    const headers = mock.sent[0].headers as Record<string, string>;
    assert.equal(headers.Authorization, `Basic ${Buffer.from('env-login-test:env-password-test').toString('base64')}`);
  } finally {
    delete process.env.DATAFORSEO_LOGIN;
    delete process.env.DATAFORSEO_PASSWORD;
    globalThis.fetch = saved.fetch;
  }
});

test('the task handed back holds only its id, status and result: nothing else DataForSEO sends is kept', async () => {
  const mock = mockDfs(() => ({ ...scraped(), id: 'task-1', time: '1.2 sec.', extra_field: 1 }));
  const task = await testEngine(mock.fetch).dfsPost('serp/google/organic/live/advanced', {});
  assert.deepEqual(Object.keys(task).sort(), ['id', 'result', 'status_code', 'status_message']);
});

test('logging is silent by default and goes to the logger passed in', async () => {
  const noResults = () => ({ status_code: 40102, status_message: 'No Search Results.' });
  const lines: string[] = [];
  const logger: Logger = { warn: (...a) => lines.push(String(a[0])), error: (...a) => lines.push(String(a[0])) };
  const original = { warn: console.warn, error: console.error };
  let consoleLines = 0;
  console.warn = () => void (consoleLines += 1);
  console.error = () => void (consoleLines += 1);
  try {
    // Silent: a Gemini retry and a failed read in a run write nothing to the console.
    await testEngine(mockDfs((_s, n) => (n === 1 ? noResults() : scraped())).fetch).askScreen('gemini', QUESTION, CTX);
    await testEngine(mockDfs(() => new Response('bad', { status: 400 })).fetch).screenAnswers([QUESTION], CTX, { engines: ['chatgpt'] });
    assert.equal(consoleLines, 0);

    await testEngine(mockDfs((_s, n) => (n === 1 ? noResults() : scraped())).fetch, { logger }).askScreen('gemini', QUESTION, CTX);
    await testEngine(mockDfs(() => new Response('bad', { status: 400 })).fetch, { logger }).screenAnswers([QUESTION], CTX, { engines: ['chatgpt'] });
    assert.equal(lines.length, 2);
    assert.ok(lines.every((l) => l.startsWith('[aibrandtrack-engine] ')));
    assert.ok(lines.every((l) => !l.includes('test-password')), 'credentials are never logged');
  } finally {
    console.warn = original.warn;
    console.error = original.error;
  }
});

test('a response wrapper with no task is an error, not an answer', async () => {
  const mock = mockDfs(() => new Response(JSON.stringify({ status_code: 20000, tasks: [] }), { status: 200 }));
  await assert.rejects(() => testEngine(mock.fetch).dfsPost('serp/google/organic/live/advanced', {}), /returned no task/);
});
