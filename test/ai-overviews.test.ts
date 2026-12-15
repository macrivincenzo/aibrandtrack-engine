// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Google's AI Overviews read from the screen: the read, the cited pages, the three states per question (shown, not
 * shown, failed), and the list of cited pages. Offline: fetch is mocked with synthetic responses (test/fixtures.ts).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { citedPagesOf, cleanAiOverviewText, DFS_RETRY, hostNameOf, isGoogleRedirect, SCREEN_PROVIDER } from '../src/index.js';
import {
  aiOverviewTask,
  AIO_FAST,
  AIO_FAST_MARKDOWN,
  CTX,
  mockDfs,
  NO_AIO,
  QUESTION,
  scraped,
  testEngine,
} from './fixtures.js';

const saved = { pauses: DFS_RETRY.pausesMs };
before(() => {
  DFS_RETRY.pausesMs = [1, 1];
  DFS_RETRY.engineErrorPausesMs = [1, 1, 1, 1];
});
after(() => {
  DFS_RETRY.pausesMs = saved.pauses;
  DFS_RETRY.engineErrorPausesMs = [1_000, 2_000, 4_000, 7_000];
});

// ---------- the read ----------

test('an AI Overview is read: the brand, the competitors named in it, and the pages it cites', async () => {
  const mock = mockDfs(() => AIO_FAST);
  const counter = { calls: 0 };
  const answer = await testEngine(mock.fetch).askScreen('google_ai', QUESTION, CTX, counter);

  assert.ok(answer, 'an AI Overview was shown');
  assert.equal(answer.provider, 'Google AI Overview');
  assert.equal(answer.answerSource, 'screen');
  assert.equal(answer.brandMentioned, true, 'Northwind CRM is named in the text');
  assert.deepEqual(answer.competitors, ['Contoso', 'Fabrikam CRM']);
  assert.ok(!answer.competitors.includes('Litware'), 'a competitor that is only a link address in the text is not named');
  assert.equal(answer.sentiment, 'neutral');
  assert.deepEqual(answer.rankings, [], 'a screen read has no position');
  assert.equal(counter.calls, 1);

  // Google's ordinary results with the AI Overview loaded, in the default market.
  assert.equal(mock.sent.length, 1);
  assert.ok(mock.sent[0].url.endsWith('serp/google/organic/live/advanced'));
  assert.deepEqual(mock.sent[0].body, { location_code: 2840, language_code: 'en', keyword: QUESTION, depth: 10, load_async_ai_overview: true });
});

test('the cited pages: real addresses in `sources`, Google redirect links apart, and never "google.com"', async () => {
  const answer = (await testEngine(mockDfs(() => AIO_FAST).fetch).askScreen('google_ai', QUESTION, CTX))!;

  const domains = (answer.sources ?? []).map((s) => s.domain);
  assert.deepEqual([...domains].sort(), ['chamber.example.org', 'reviews.example.com', 'video.example.net']);
  assert.equal(answer.sources!.length, 3, 'each address once, from the overview and its parts');
  assert.ok(!domains.some((d) => d.includes('google')), 'google.com is not a cited site');
  assert.ok(answer.sources!.every((s) => !isGoogleRedirect(s.url)));

  // The other 2 came as https://google.com/goto?url=…: kept with what Google shows of them.
  assert.deepEqual(
    answer.sourcesViaGoogle!.map((s) => ({ name: s.name, domain: s.domain })),
    [
      { name: 'crmguide.example', domain: 'crmguide.example' },
      { name: 'Q&A Forum', domain: undefined },
    ],
  );
  assert.ok(answer.sourcesViaGoogle!.every((s) => isGoogleRedirect(s.link) && s.title));
});

test('another market: the read asks in that country and language', async () => {
  const mock = mockDfs(() => AIO_FAST);
  await testEngine(mock.fetch).askScreen('google_ai', QUESTION, { ...CTX, market: { locationCode: 2752, languageCode: 'sv' } });
  assert.equal(mock.sent[0].body.location_code, 2752);
  assert.equal(mock.sent[0].body.language_code, 'sv');
});

test('the highlight labels Google adds for screen readers are not part of the answer; the passage itself stays', async () => {
  const answer = (await testEngine(mockDfs(() => AIO_FAST).fetch).askScreen('google_ai', QUESTION, CTX))!;
  assert.ok(!/Highlight (start|end)/i.test(answer.response));
  assert.match(answer.response, /^The best CRM for a small sales team depends on your workflow, but \*\*Northwind CRM\*\* \(for visual pipelines\) and \*\*Contoso\*\* \(for marketing alignment\) are top choices\./);

  // The function on its own: every form seen live, and text without labels is returned as it is.
  assert.equal(cleanAiOverviewText('want an ` [Highlight start] all-in-one SEO suite [Highlight end] `.[[1]](https://x.example)'), 'want an all-in-one SEO suite.[[1]](https://x.example)');
  assert.equal(cleanAiOverviewText('[Highlight start] Access your account [Highlight end] here'), 'Access your account here');
  assert.equal(cleanAiOverviewText('- a list item\n  - nested [Start på markering] important [Slut på markering]\n'), '- a list item\n  - nested important\n');
  const plain = 'Nothing to clean here. `code` and [a link](https://example.com) stay.';
  assert.equal(cleanAiOverviewText(plain), plain);
  assert.equal(cleanAiOverviewText(cleanAiOverviewText(AIO_FAST_MARKDOWN)), answer.response, 'cleaning twice changes nothing');
});

test('a brand that is only a cited address is not "named": the text a person reads decides', async () => {
  const task = aiOverviewTask(
    'Many shops sell design furniture online, with fast delivery and free returns.[[1]](https://www.northwind.example/sale) Compare offers before you buy. https://www.northwind.example/',
    [{ url: 'https://www.northwind.example/sale', domain: 'www.northwind.example', title: 'Sale', source: 'Northwind' }],
  );
  const answer = (await testEngine(mockDfs(() => task).fetch).askScreen('google_ai', 'best design furniture shop', { brandNames: ['Northwind'], competitors: ['Contoso'] }))!;
  assert.equal(answer.brandMentioned, false);
  assert.deepEqual(answer.sources!.map((s) => s.domain), ['northwind.example'], 'the citation itself is kept');
});

test('no AI Overview shown: null (a fact, not a failure), asked once', async () => {
  const mock = mockDfs(() => NO_AIO);
  const counter = { calls: 0 };
  assert.equal(await testEngine(mock.fetch).askScreen('google_ai', 'news today', CTX, counter), null);
  assert.equal(mock.sent.length, 1, 'not asked again: Google answered');
  assert.equal(counter.calls, 1);
});

test('an AI Overview that is there but came back without its text is a failed read, not "none shown"', async () => {
  const mock = mockDfs(() => aiOverviewTask(null, null, null));
  await assert.rejects(() => testEngine(mock.fetch).askScreen('google_ai', 'best crm', CTX), /Google AI Overview was shown but came back without text/);
});

// ---------- a whole check ----------

const QUESTIONS = [QUESTION, 'news today', 'Which CRM is easiest to set up?', 'Which CRM has the best pipeline view?'];
/** Question 1 shows an AI Overview, question 2 shows none, question 3 fails on Google's side, question 4 shows one without the brand. */
function mockWholeCheck() {
  return mockDfs(({ url, body }) => {
    if (!url.includes('serp/google/organic')) return scraped();
    if (body.keyword === QUESTIONS[0]) return AIO_FAST;
    if (body.keyword === QUESTIONS[1]) return NO_AIO;
    if (body.keyword === QUESTIONS[2]) return { status_code: 40501, status_message: 'Invalid Field.' };
    return aiOverviewTask('Contoso and Tailspin both have a clear pipeline view. Contoso shows the deals stage by stage, and Tailspin lets a team build its own stages.');
  });
}

test('a check records Google per question (shown, not shown, failed) and the calls made', async () => {
  const run = await testEngine(mockWholeCheck().fetch).screenAnswers(QUESTIONS, CTX);

  assert.deepEqual(run.aiOverviews, [
    { prompt: QUESTIONS[0], status: 'shown' },
    { prompt: QUESTIONS[1], status: 'not_shown' },
    { prompt: QUESTIONS[2], status: 'failed' },
    { prompt: QUESTIONS[3], status: 'shown' },
  ]);
  assert.equal(run.noAiAnswer, 1);
  assert.deepEqual(run.failed, { google_ai: 1 });

  // No answer row for the question without an AI Overview, or for the failed read: nothing to count as "not named".
  const aio = run.responses.filter((r) => r.provider === SCREEN_PROVIDER.google_ai);
  assert.deepEqual(aio.map((r) => r.prompt).sort(), [QUESTIONS[0], QUESTIONS[3]].sort());
  assert.equal(run.responses.filter((r) => r.provider === 'Google').length, 4, 'Gemini answered all four, under its own label');
  assert.equal(run.responses.filter((r) => r.provider === 'OpenAI').length, 4);
  // 4 ChatGPT + 4 Gemini + 4 Google reads answered with a task (the failed one too).
  assert.equal(run.calls, 12);
  assert.equal(run.addressReads, undefined);
});

test('a question never reached before the deadline is "failed" (unknown), not "none shown"', async () => {
  const run = await testEngine(mockWholeCheck().fetch).screenAnswers(QUESTIONS, CTX, { engines: ['google_ai'], deadlineMs: -1 });
  assert.deepEqual(run.aiOverviews.map((r) => r.status), ['failed', 'failed', 'failed', 'failed']);
  assert.equal(run.noAiAnswer, 0);
  assert.equal(run.responses.length, 0);
});

test('without Google among the engines read, nothing is recorded about AI Overviews', async () => {
  const run = await testEngine(mockWholeCheck().fetch).screenAnswers(QUESTIONS.slice(0, 1), CTX, { engines: ['chatgpt'] });
  assert.deepEqual(run.aiOverviews, []);
});

test('progress: each read reports started, then completed or failed', async () => {
  const events: string[] = [];
  await testEngine(mockWholeCheck().fetch).screenAnswers(QUESTIONS.slice(1, 3), CTX, {
    engines: ['google_ai'],
    concurrency: 1,
    onJob: (job, state) => events.push(`${job.promptIndex}:${state}`),
  });
  assert.deepEqual(events, ['0:started', '0:completed', '1:started', '1:failed']);
});

// ---------- the list of cited pages ----------

test('the list of cited pages: real addresses first, redirect links by title and name, google.com never shown as the site', () => {
  assert.equal(isGoogleRedirect('https://google.com/goto?url=CAESdAHEIkXX'), true);
  assert.equal(isGoogleRedirect('https://www.google.com/goto?url=CAESdAHEIkXX'), true);
  assert.equal(isGoogleRedirect('https://www.google.com/search?q=crm'), false);
  assert.equal(isGoogleRedirect('https://support.google.com/websearch/answer/13687874'), false);
  assert.equal(isGoogleRedirect('https://notgoogle.com/goto?url=x'), false);
  assert.equal(isGoogleRedirect('not a url'), false);
  assert.equal(hostNameOf('www.example.net'), 'example.net');
  assert.equal(hostNameOf('crmguide.example'), 'crmguide.example');
  for (const name of ['Example News', 'U.S. Chamber of Commerce', 'Facebook', 'CraftsTips', '', undefined]) assert.equal(hostNameOf(name), null, String(name));

  const pages = citedPagesOf({
    sources: [{ url: 'https://www.reviews.example.com/picks/crm', title: 'The Best CRM', domain: 'reviews.example.com' }],
    sourcesViaGoogle: [
      { link: 'https://google.com/goto?url=AAA', title: 'Best CRM for Small Business', name: 'crmguide.example', domain: 'crmguide.example' },
      { link: 'https://google.com/goto?url=BBB', title: 'What is the best CRM?', name: 'Q&A Forum' },
    ],
  });
  assert.deepEqual(pages, [
    { href: 'https://www.reviews.example.com/picks/crm', title: 'The Best CRM', site: 'reviews.example.com', domain: 'reviews.example.com' },
    { href: 'https://google.com/goto?url=AAA', title: 'Best CRM for Small Business', site: 'crmguide.example', domain: 'crmguide.example' },
    { href: 'https://google.com/goto?url=BBB', title: 'What is the best CRM?', site: 'Q&A Forum', domain: null },
  ]);

  // An answer saved before the two were kept apart can have the redirect links in `sources` with "google.com" as the domain.
  const older = citedPagesOf({ sources: [{ url: 'https://google.com/goto?url=CCC', title: 'Example Electric | City', domain: 'google.com' }, { url: 'https://local.example.com/city', title: 'Tradespeople', domain: 'local.example.com' }] });
  assert.deepEqual(older.map((p) => p.site), ['local.example.com', null]);
  assert.ok(older.every((p) => p.domain !== 'google.com' && p.site !== 'google.com'));
});
