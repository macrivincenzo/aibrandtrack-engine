// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The read for the cited pages' real addresses (ADDRESS_READ): when a run asks for it, an AI Overview with pages behind
 * Google's redirect link is read once more with resolve_goto_urls. Its whole answer is used only when it is back in
 * time and every cited page in it has a real address; in every other case the run is exactly the run without it.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { ADDRESS_READ, citedPagesOf, DFS_RETRY, isGoogleRedirect, type ScreenEngine, type ScreenRun } from '../src/index.js';
import { AIO_FAST, AIO_WITH_ADDRESSES, CTX, LONG_ANSWER, NO_AIO, ok, QUESTION, sleep, testEngine, type Sent } from './fixtures.js';

const saved = { pauses: DFS_RETRY.pausesMs, address: { ...ADDRESS_READ } };
before(() => {
  DFS_RETRY.pausesMs = [1, 1];
  DFS_RETRY.engineErrorPausesMs = [1, 1, 1, 1];
  // The tests run in milliseconds; "enough time left to start such a read" is tested on its own below.
  ADDRESS_READ.minMs = 0;
});
after(() => {
  DFS_RETRY.pausesMs = saved.pauses;
  DFS_RETRY.engineErrorPausesMs = [1_000, 2_000, 4_000, 7_000];
  Object.assign(ADDRESS_READ, saved.address);
});

interface Scenario {
  /** ChatGPT's read: how long it takes (it is what keeps the run going). */
  chatgptMs?: number;
  /** Google's fast read. */
  fast?: (sent: Sent) => unknown;
  /** The read for real addresses: what it answers, and after how long. */
  address?: (sent: Sent, n: number) => unknown | Promise<unknown>;
  addressMs?: number;
}

/** DataForSEO for one run: which requests were sent, and how many reads for real addresses were cut off. */
function mockScenario(s: Scenario) {
  const log = { sent: [] as Sent[], addressRequests: 0, addressCutOff: 0 };
  const fetchImpl = (async (url: string | URL, init?: RequestInit) => {
    // ChatGPT is read as a task: the task is set at once, and its answer takes chatgptMs to be ready.
    if (String(url).includes('/task_get/')) {
      await sleep(s.chatgptMs ?? 60);
      return ok({ status_code: 20000, result: [{ markdown: LONG_ANSWER, items: [], sources: [] }] });
    }
    const body = (JSON.parse(String(init?.body ?? '[{}]')) as Array<Record<string, unknown>>)[0];
    const sent: Sent = { url: String(url), body, signal: init?.signal };
    log.sent.push(sent);
    if (!sent.url.includes('serp/google/organic')) return ok({ id: `task-${log.sent.length}`, status_code: 20100, status_message: 'Task Created.' });
    if (body.resolve_goto_urls !== true) {
      const task = s.fast ? s.fast(sent) : AIO_FAST;
      return task instanceof Response ? task : ok(task);
    }
    const n = ++log.addressRequests;
    // A slow read that can be cut off, like a real request.
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, s.addressMs ?? 10);
      init?.signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        log.addressCutOff += 1;
        reject(Object.assign(new Error('This operation was aborted'), { name: 'AbortError' }));
      });
    });
    const task = s.address ? await s.address(sent, n) : AIO_WITH_ADDRESSES();
    return task instanceof Response ? task : ok(task);
  }) as unknown as typeof fetch;
  return { log, engine: testEngine(fetchImpl) };
}

const ENGINES: ScreenEngine[] = ['chatgpt', 'google_ai'];
const run = (m: ReturnType<typeof mockScenario>, opts: { addresses?: { graceMs: number } } = {}, questions = [QUESTION]) =>
  m.engine.screenAnswers(questions, CTX, { engines: ENGINES, ...opts });
const overviewOf = (r: ScreenRun) => r.responses.find((x) => x.provider === 'Google AI Overview');
/** A run without what differs between two runs of the same reads: the clock. */
const comparable = (r: ScreenRun) => {
  const { addressReads: _addressReads, ...rest } = r;
  return JSON.parse(JSON.stringify(rest, (key, value) => (key === 'timestamp' ? undefined : value)));
};
const NONE = { started: 0, used: 0, notUsable: 0, failed: 0, late: 0, skipped: 0, calls: 0 };

test('back in time: the whole answer of the read with real addresses is the answer returned', async () => {
  const m = mockScenario({ chatgptMs: 80, addressMs: 10 });
  const r = await run(m, { addresses: { graceMs: 0 } });
  const answer = overviewOf(r)!;

  assert.equal(answer.addressRead, true);
  assert.equal(answer.sourcesViaGoogle, undefined);
  assert.deepEqual([...new Set(answer.sources!.map((s) => s.domain))].sort(), ['crmguide.example', 'forum.example.com', 'reviews.example.com']);
  assert.ok(citedPagesOf(answer).every((p) => p.domain && !isGoogleRedirect(p.href)));
  assert.ok(!/google\.com\/goto/.test(answer.response), 'no redirect link is left in the text either');
  // One read, one answer: the text and the names are that read's too (it names Tailspin; the fast read did not).
  assert.match(answer.response, /^For most small sales teams, \*\*Northwind CRM\*\* is the best dedicated sales CRM/);
  assert.ok(answer.competitors.includes('Tailspin'));
  assert.deepEqual(r.aiOverviews, [{ prompt: QUESTION, status: 'shown', addresses: 'real' }]);

  // The request: the fast read's, plus resolve_goto_urls. Its calls are counted apart from the run's other reads.
  const address = m.log.sent.find((x) => x.body.resolve_goto_urls === true)!;
  const fast = m.log.sent.find((x) => x.url.includes('serp/google/organic') && x.body.resolve_goto_urls !== true)!;
  assert.deepEqual({ ...address.body, resolve_goto_urls: undefined }, { ...fast.body, resolve_goto_urls: undefined });
  assert.deepEqual(r.addressReads, { ...NONE, started: 1, used: 1, calls: 1 });
  assert.equal(r.calls, 2, 'the run total is the ordinary reads only; the extra read is in addressReads');
});

test('whatever goes wrong with that read, the run is exactly the run without it', async () => {
  const asToday = comparable(await run(mockScenario({})));
  assert.equal(asToday.responses.length, 2);
  const fastAnswer = asToday.responses.find((x: { provider: string }) => x.provider === 'Google AI Overview');
  assert.equal(fastAnswer.sourcesViaGoogle.length, 2, 'the fast read, with its two redirect links');

  const withRedirectLeft = AIO_WITH_ADDRESSES() as { result: Array<{ items: Array<{ references: unknown[] }> }> };
  withRedirectLeft.result[0].items[0].references.push({ type: 'ai_overview_reference', source: 'Q&A Forum', domain: 'google.com', url: 'https://google.com/goto?url=CAESstillhere', title: 'Still a redirect' });
  // An AI Overview that cites no page at all: there is not one real address in it, so it is no use either.
  const noCitedPage = AIO_WITH_ADDRESSES() as { result: Array<{ items: Array<{ references: unknown[]; items: unknown[] }> }> };
  noCitedPage.result[0].items[0].references = [];
  noCitedPage.result[0].items[0].items = [];
  const failures: Array<[string, Scenario['address'], Partial<NonNullable<ScreenRun['addressReads']>>]> = [
    ['Google hiccups on every try (40101)', () => ({ status_code: 40101, status_message: 'Internal SE Server Error.' }), { failed: 1 }],
    ['DataForSEO is down (HTTP 500)', () => new Response('down', { status: 500 }), { failed: 1 }],
    ['out of funds (HTTP 402)', () => new Response('pay', { status: 402 }), { failed: 1 }],
    ['a bad request (40501)', () => ({ status_code: 40501, status_message: 'Invalid Field.' }), { failed: 1 }],
    ['the connection breaks', () => { throw new TypeError('fetch failed'); }, { failed: 1 }],
    ['an AI Overview without its text', () => ({ status_code: 20000, result: [{ items: [{ type: 'ai_overview', markdown: null, items: null, references: null }] }] }), { failed: 1 }],
    ['no AI Overview in that read', () => NO_AIO, { notUsable: 1 }],
    ['redirect links still in it', () => withRedirectLeft, { notUsable: 1 }],
    ['no cited page in it', () => noCitedPage, { notUsable: 1 }],
  ];
  for (const [name, address, counted] of failures) {
    // ChatGPT's read is long enough for three tries of the other read to be over on a machine with coarse timers
    // (Windows: about 16 ms per timer).
    const r = await run(mockScenario({ chatgptMs: 400, addressMs: 5, address }), { addresses: { graceMs: 0 } });
    assert.deepEqual(comparable(r), asToday, name);
    assert.equal(r.addressReads!.used, 0, name);
    assert.deepEqual({ failed: r.addressReads!.failed, notUsable: r.addressReads!.notUsable }, { failed: 0, notUsable: 0, ...counted }, name);
    // Not a failed read of the run, not an outage of the run, and Google's status for the question is the fast read's.
    assert.deepEqual(r.failed, {}, name);
    assert.equal(r.unavailable, 0, name);
    assert.deepEqual(r.aiOverviews, [{ prompt: QUESTION, status: 'shown' }], name);
  }
});

test('a person is waiting (no extra wait): a read that is not back is cut off, and the run is not a moment longer', async () => {
  const before = Date.now();
  const asToday = comparable(await run(mockScenario({ chatgptMs: 60 })));
  const plainMs = Date.now() - before;

  const m = mockScenario({ chatgptMs: 60, addressMs: 2_000 });
  const started = Date.now();
  const r = await run(m, { addresses: { graceMs: 0 } });
  const tookMs = Date.now() - started;

  assert.ok(tookMs < plainMs + 250, `the run took ${tookMs} ms against ${plainMs} ms without the extra read: it did not wait 2 s for it`);
  assert.deepEqual(comparable(r), asToday);
  assert.deepEqual(r.addressReads, { ...NONE, started: 1, late: 1 });
  await sleep(20);
  assert.equal(m.log.addressCutOff, 1, 'the request still under way was cut off');
});

test('nobody is waiting: the run waits for it, up to the wait it was given and never past the deadline', async () => {
  const waited = await run(mockScenario({ chatgptMs: 20, addressMs: 150 }), { addresses: { graceMs: 2_000 } });
  assert.equal(overviewOf(waited)!.addressRead, true);
  assert.equal(waited.addressReads!.used, 1);

  const tooShort = await run(mockScenario({ chatgptMs: 20, addressMs: 400 }), { addresses: { graceMs: 50 } });
  assert.equal(overviewOf(tooShort)!.addressRead, undefined);
  assert.equal(tooShort.addressReads!.late, 1);

  // The deadline bounds the wait too: 2 s of wait allowed, but the run's deadline is 120 ms away.
  const m = mockScenario({ chatgptMs: 20, addressMs: 600 });
  const started = Date.now();
  const bounded = await m.engine.screenAnswers([QUESTION], CTX, { engines: ENGINES, deadlineMs: 120, addresses: { graceMs: 2_000 } });
  assert.ok(Date.now() - started < 450, 'cut off at the deadline, not after the 600 ms the read would take');
  assert.equal(bounded.addressReads!.late, 1);
});

test('the choice never looks at who is named', async () => {
  // The fast read names the brand; the read with real addresses does not. It is used all the same.
  const namesNobody = AIO_WITH_ADDRESSES() as { result: Array<{ items: Array<{ markdown: string; items: unknown[] }> }> };
  namesNobody.result[0].items[0].markdown = 'Contoso and Tailspin are common picks for a small team.[[1]](https://crmguide.example/best-crm)';
  namesNobody.result[0].items[0].items = [];
  const lost = overviewOf(await run(mockScenario({ chatgptMs: 60, address: () => namesNobody }), { addresses: { graceMs: 0 } }))!;
  assert.equal(lost.addressRead, true);
  assert.equal(lost.brandMentioned, false);

  // And the other way round: the fast read does not name the brand, the read with real addresses does.
  const fastNamesNobody = JSON.parse(JSON.stringify(AIO_FAST));
  fastNamesNobody.result[0].items[0].markdown = 'Contoso and Tailspin are common picks for a small team.';
  fastNamesNobody.result[0].items[0].items = [];
  const won = overviewOf(await run(mockScenario({ chatgptMs: 60, fast: () => fastNamesNobody }), { addresses: { graceMs: 0 } }))!;
  assert.equal(won.addressRead, true);
  assert.equal(won.brandMentioned, true);
});

test('no AI Overview in the fast read, or a failed fast read: no second read is made, and the status is as without it', async () => {
  let m = mockScenario({ fast: () => NO_AIO });
  const none = await run(m, { addresses: { graceMs: 500 } });
  assert.equal(m.log.addressRequests, 0, 'nothing to read again');
  assert.deepEqual(none.aiOverviews, [{ prompt: QUESTION, status: 'not_shown' }]);
  assert.deepEqual(none.addressReads, NONE);

  m = mockScenario({ fast: () => ({ status_code: 40501, status_message: 'Invalid Field.' }) });
  const failed = await run(m, { addresses: { graceMs: 500 } });
  assert.equal(m.log.addressRequests, 0);
  assert.deepEqual(failed.aiOverviews, [{ prompt: QUESTION, status: 'failed' }]);
  assert.equal(failed.failed.google_ai, 1);
});

test('not started when there is too little time left for such a read to finish', async () => {
  // The fastest such read measured took 56 s. This run's other reads are over in milliseconds and no wait is allowed.
  ADDRESS_READ.minMs = saved.address.minMs;
  try {
    let m = mockScenario({ chatgptMs: 30 });
    const r = await m.engine.screenAnswers([QUESTION], CTX, { engines: ['google_ai'], addresses: { graceMs: 0 } });
    assert.equal(m.log.addressRequests, 0);
    assert.deepEqual(r.addressReads, { ...NONE, skipped: 1 });
    assert.equal(overviewOf(r)!.addressRead, undefined);

    // With a two-minute wait there is time, so it is started.
    m = mockScenario({ chatgptMs: 30, addressMs: 5 });
    const w = await m.engine.screenAnswers([QUESTION], CTX, { engines: ['google_ai'], addresses: { graceMs: 120_000 } });
    assert.equal(m.log.addressRequests, 1);
    assert.equal(w.addressReads!.used, 1);

    // 15 questions on three engines leave more than a minute of other reads, so the first ones start.
    m = mockScenario({ chatgptMs: 1, addressMs: 1 });
    const many = await m.engine.screenAnswers(Array.from({ length: 15 }, (_, i) => `${QUESTION} (${i + 1})`), CTX, { addresses: { graceMs: 0 }, concurrency: 8 });
    assert.ok(m.log.addressRequests > 0, 'the early questions have time');
    assert.ok(many.addressReads!.skipped > 0, 'the last questions do not, so no request is sent for them');
    assert.equal(many.addressReads!.started + many.addressReads!.skipped, 15);
  } finally {
    ADDRESS_READ.minMs = 0;
  }
});

test("the fast read has no page behind Google's redirect link: no second read is made, and the fast answer stays", async () => {
  const asToday = comparable(await run(mockScenario({ fast: () => AIO_WITH_ADDRESSES() })));
  assert.equal(asToday.responses.find((x: { provider: string }) => x.provider === 'Google AI Overview').sourcesViaGoogle, undefined);

  const m = mockScenario({ chatgptMs: 80, addressMs: 5, fast: () => AIO_WITH_ADDRESSES() });
  const r = await run(m, { addresses: { graceMs: 500 } });
  assert.equal(m.log.addressRequests, 0, 'nothing to look up: no extra read');
  assert.deepEqual(r.addressReads, NONE);
  assert.deepEqual(comparable(r), asToday);
  assert.equal(overviewOf(r)!.addressRead, undefined);

  // And a fast read that does have such pages is still read once more.
  const withRedirects = mockScenario({ chatgptMs: 80, addressMs: 5 });
  await run(withRedirects, { addresses: { graceMs: 500 } });
  assert.equal(withRedirects.log.addressRequests, 1);
});

test('during the wait, a read that could not be back in the wait that is left is not started', async () => {
  // One such read at a time, two questions. The second waits for the first, which is back 300 ms into a 500 ms wait:
  // 200 ms are left and a read needs at least 350, so no request is sent for it.
  const before = { concurrency: ADDRESS_READ.concurrency, minMs: ADDRESS_READ.minMs };
  ADDRESS_READ.concurrency = 1;
  ADDRESS_READ.minMs = 350;
  try {
    let m = mockScenario({ addressMs: 300 });
    const r = await m.engine.screenAnswers([`${QUESTION} (1)`, `${QUESTION} (2)`], CTX, { engines: ['google_ai'], addresses: { graceMs: 500 } });
    assert.equal(m.log.addressRequests, 1, 'the second read was never sent');
    assert.deepEqual(r.addressReads, { ...NONE, started: 1, used: 1, skipped: 1, calls: 1 });

    // With enough of the wait left, the second one is started and used.
    ADDRESS_READ.minMs = 100;
    m = mockScenario({ addressMs: 100 });
    const both = await m.engine.screenAnswers([`${QUESTION} (1)`, `${QUESTION} (2)`], CTX, { engines: ['google_ai'], addresses: { graceMs: 2_000 } });
    assert.equal(m.log.addressRequests, 2);
    assert.equal(both.addressReads!.used, 2);
  } finally {
    Object.assign(ADDRESS_READ, before);
  }
});

test('at most ADDRESS_READ.concurrency such reads at once', async () => {
  const before = ADDRESS_READ.concurrency;
  ADDRESS_READ.concurrency = 2;
  try {
    let now = 0;
    let peak = 0;
    const m = mockScenario({
      chatgptMs: 150,
      addressMs: 20,
      address: async () => {
        now += 1;
        peak = Math.max(peak, now);
        await sleep(15);
        now -= 1;
        return AIO_WITH_ADDRESSES();
      },
    });
    const r = await m.engine.screenAnswers(Array.from({ length: 6 }, (_, i) => `${QUESTION} (${i + 1})`), CTX, { engines: ['google_ai', 'chatgpt'], addresses: { graceMs: 1_000 } });
    assert.equal(r.addressReads!.started, 6);
    assert.equal(r.addressReads!.used, 6);
    assert.ok(peak <= 2, `at most 2 at once, saw ${peak}`);
  } finally {
    ADDRESS_READ.concurrency = before;
  }
});

test('a run that does not ask for it makes no such read, and askScreen on its own never does', async () => {
  const m = mockScenario({});
  const r = await run(m);
  assert.equal(m.log.addressRequests, 0);
  assert.equal(r.addressReads, undefined);
  assert.ok(m.log.sent.every((x) => !('resolve_goto_urls' in x.body)));

  const single = mockScenario({});
  const answer = await single.engine.askScreen('google_ai', QUESTION, CTX);
  assert.equal(answer!.sourcesViaGoogle!.length, 2);
  assert.equal(single.log.addressRequests, 0);
});
