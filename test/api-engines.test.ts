// Claude and Perplexity through their APIs, without a real call: fetch is mocked. Every brand, site and answer is made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiEngine, RATE_LIMIT_RETRY, CALL_RETRY, recountOwnBrand, analyzeCompetitors, type ApiEngineOptions } from '../src/index.js';

RATE_LIMIT_RETRY.pausesMs = [1, 1];
CALL_RETRY.pausesMs = [1, 1];

const CTX = { brandNames: ['Northwind CRM', 'Northwind'], competitors: ['Contoso', 'Fabrikam CRM', 'Litware'], siteUrl: 'https://northwindcrm.com' };
const Q = 'What is the best CRM for a small sales team?';
const KEYS = { anthropicApiKey: 'sk-ant-test', perplexityApiKey: 'pplx-test', openaiApiKey: 'sk-openai-test' };

type Call = { url: string; headers: Record<string, string>; body: any };
type Reply = { status?: number; json?: unknown; text?: string };

function mockFetch(route: (url: string, body: any, n: number) => Reply) {
  const calls: Call[] = [];
  const fetchImpl = (async (input: any, init: any) => {
    const url = String(input);
    const body = JSON.parse(init.body);
    calls.push({ url, headers: init.headers, body });
    const r = route(url, body, calls.filter((c) => c.url === url).length);
    return new Response(r.text ?? JSON.stringify(r.json ?? {}), { status: r.status ?? 200 });
  }) as typeof fetch;
  return { calls, fetchImpl };
}

const claudeReply = (text: string) => ({ json: { content: [{ type: 'text', text }] } });
const pplxReply = (text: string, citations: string[] = []) => ({ json: { choices: [{ message: { role: 'assistant', content: text } }], citations } });
const readerReply = (args: unknown) => ({ json: { choices: [{ message: { tool_calls: [{ function: { name: 'json', arguments: JSON.stringify(args) } }] } }] } });

const READ = {
  rankings: [
    { position: 1, company: 'Contoso', sentiment: 'positive' },
    { position: 2, company: 'Northwind CRM', sentiment: 'positive' },
    { position: 3, company: 'Tailspin', sentiment: 'neutral' },
  ],
  analysis: { brandMentioned: true, brandPosition: 2, competitors: ['Contoso'], overallSentiment: 'positive', confidence: 0.9 },
};

function engine(route: (url: string, body: any, n: number) => Reply, opts: ApiEngineOptions = KEYS) {
  const m = mockFetch(route);
  return { ...m, api: createApiEngine({ ...opts, fetch: m.fetchImpl }) };
}

const ANSWER = '1. **Contoso**: free tier.\n2. **Northwind CRM**: visual pipeline.\n3. Tailspin.';

test('Claude: the request is the product\'s, byte for byte (model, max 3000 tokens, no temperature, no system prompt)', async () => {
  const { api, calls } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply(READ)));
  await api.askApi('claude', Q, CTX);
  const c = calls[0];
  assert.equal(c.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(
    JSON.stringify(c.body),
    `{"model":"claude-sonnet-5-5","max_tokens":3000,"messages":[{"role":"user","content":[{"type":"text","text":${JSON.stringify(Q)}}]}]}`,
  );
  assert.equal(c.headers['x-api-key'], 'sk-ant-test');
  assert.equal(c.headers['anthropic-version'], '2023-06-01');
});

test('Perplexity: the request is the product\'s (sonar, temperature 0.7, max 800 tokens, the question alone)', async () => {
  const { api, calls } = engine((url) => (url.includes('perplexity') ? pplxReply(ANSWER) : readerReply(READ)));
  await api.askApi('perplexity', Q, CTX);
  assert.equal(calls[0].url, 'https://api.perplexity.ai/chat/completions');
  assert.equal(JSON.stringify(calls[0].body), `{"model":"sonar","max_tokens":800,"temperature":0.7,"messages":[{"role":"user","content":${JSON.stringify(Q)}}]}`);
  assert.equal(calls[0].headers.authorization, 'Bearer pplx-test');
});

test('the reader: gpt-4o-mini, temperature 0, the product\'s system line and one tool named "json"', async () => {
  const { api, calls } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply(READ)));
  await api.askApi('claude', Q, CTX);
  const r = calls[1];
  assert.equal(r.url, 'https://api.openai.com/v1/chat/completions');
  assert.equal(r.body.model, 'gpt-4o-mini');
  assert.equal(r.body.temperature, 0);
  assert.equal(r.body.messages[0].content, 'You are an expert at analyzing text and extracting structured information about companies and brand rankings.');
  assert.match(r.body.messages[1].content, /^Analyze this AI response about Northwind CRM and its competitors:/);
  assert.ok(r.body.messages[1].content.includes(`Response: "${ANSWER}"`));
  assert.deepEqual(r.body.tool_choice, { type: 'function', function: { name: 'json' } });
  assert.equal(r.body.tools[0].function.name, 'json');
});

test('Claude answer: named by the text, competitors by the text, position and tone from the reader', async () => {
  const { api } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply(READ)));
  const a = await api.askApi('claude', Q, CTX);
  assert.equal(a.provider, 'Anthropic');
  assert.equal(a.answerSource, 'api');
  assert.equal(a.brandMentioned, true);
  assert.deepEqual(a.competitors, ['Contoso']);
  assert.equal(a.brandPosition, 2);
  assert.equal(a.sentiment, 'positive');
  assert.equal(a.rankings?.length, 3);
  assert.equal(a.sources, undefined);
});

test('the reader never decides who is named: it says yes, the text says no', async () => {
  const { api } = engine((url) => (url.includes('anthropic') ? claudeReply('Contoso and Fabrikam CRM are the usual picks.') : readerReply(READ)));
  const a = await api.askApi('claude', Q, CTX);
  assert.equal(a.brandMentioned, false);
  assert.equal(a.brandPosition, undefined, 'no position for a brand whose name is not in the answer');
  assert.deepEqual(a.competitors, ['Contoso', 'Fabrikam CRM']);
});

test('Perplexity: its citations are the sources; a citation on the own site names the brand', async () => {
  const { api } = engine((url) =>
    url.includes('perplexity')
      ? pplxReply('Contoso is popular [1]. Another option has a visual pipeline [2].', ['https://reviews.example/crm', 'https://www.northwindcrm.com/pricing', 'https://reviews.example/crm'])
      : readerReply({ ...READ, analysis: { ...READ.analysis, brandMentioned: false, brandPosition: null } }),
  );
  const a = await api.askApi('perplexity', Q, CTX);
  assert.deepEqual(a.sources, [
    { url: 'https://reviews.example/crm', domain: 'reviews.example' },
    { url: 'https://www.northwindcrm.com/pricing', domain: 'northwindcrm.com' },
  ]);
  assert.equal(a.brandMentioned, true);
  assert.equal(a.brandPosition, undefined);
});

test('an alias (short name) counts, an ordinary lowercase word does not', async () => {
  for (const [text, want] of [
    ['Many teams pick Northwind for its pipeline.', true],
    ['A northwind blew through the sales floor.', false],
  ] as const) {
    const { api } = engine((url) => (url.includes('anthropic') ? claudeReply(text) : readerReply(READ)));
    assert.equal((await api.askApi('claude', Q, CTX)).brandMentioned, want, text);
  }
});

test('no OpenAI key: no reader call, no position, neutral; who is named is the same', async () => {
  const { api, calls } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply(READ)), { anthropicApiKey: 'k', openaiApiKey: '' });
  const prev = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    const a = await api.askApi('claude', Q, CTX);
    assert.equal(calls.length, 1);
    assert.equal(a.brandMentioned, true);
    assert.equal(a.brandPosition, undefined);
    assert.equal(a.sentiment, 'neutral');
    assert.deepEqual(a.rankings, []);
  } finally {
    if (prev !== undefined) process.env.OPENAI_API_KEY = prev;
  }
});

test('a reader that fails three times: the answer stays, neutral and without position', async () => {
  const { api, calls } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : { status: 500, text: 'oops' }));
  const a = await api.askApi('claude', Q, CTX);
  assert.equal(calls.filter((c) => c.url.includes('openai')).length, 3);
  assert.equal(a.brandMentioned, true);
  assert.equal(a.sentiment, 'neutral');
  assert.equal(a.brandPosition, undefined);
});

test('a retired model: the next one in the product\'s chain is asked; other errors are not', async () => {
  const { api, calls } = engine((url, body) =>
    url.includes('anthropic') ? (body.model === 'claude-sonnet-5-5' ? { status: 404, text: '{"type":"error","error":{"type":"not_found_error"}}' } : claudeReply(ANSWER)) : readerReply(READ),
  );
  const a = await api.askApi('claude', Q, CTX);
  assert.equal(a.brandMentioned, true);
  assert.deepEqual(calls.filter((c) => c.url.includes('anthropic')).map((c) => c.body.model), ['claude-sonnet-5-5', 'claude-sonnet-5']);

  const auth = engine(() => ({ status: 401, text: 'invalid x-api-key' }));
  await assert.rejects(auth.api.askApi('claude', Q, CTX), /HTTP 401/);
  assert.equal(auth.calls.length, 1);
});

test('a rate limit is waited out on the same model; an empty balance (quota) is not', async () => {
  const { api, calls } = engine((url, _b, n) => (url.includes('perplexity') ? (n === 1 ? { status: 429, text: 'rate limit' } : pplxReply(ANSWER)) : readerReply(READ)));
  await api.askApi('perplexity', Q, CTX);
  assert.deepEqual(calls.filter((c) => c.url.includes('perplexity')).map((c) => c.body.model), ['sonar', 'sonar']);

  // An empty balance: the client library's two retries (it retries every 429), but none of the product's extra waits.
  const broke = engine(() => ({ status: 429, text: '{"error":"insufficient_quota"}' }));
  await assert.rejects(broke.api.askApi('perplexity', Q, CTX), /HTTP 429/);
  assert.equal(broke.calls.length, 3);
});

test('a server error (Anthropic 529 "overloaded") is tried twice more, as the product\'s client library does', async () => {
  const { api, calls } = engine((url, _b, n) => (url.includes('anthropic') ? (n < 3 ? { status: 529, text: 'overloaded' } : claudeReply(ANSWER)) : readerReply(READ)));
  assert.equal((await api.askApi('claude', Q, CTX)).brandMentioned, true);
  assert.equal(calls.filter((c) => c.url.includes('anthropic')).length, 3);
});

test('a reader answer that does not fit the schema is not asked again', async () => {
  const { api, calls } = engine((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply({ nonsense: true })));
  const a = await api.askApi('claude', Q, CTX);
  assert.equal(calls.filter((c) => c.url.includes('openai')).length, 1);
  assert.equal(a.sentiment, 'neutral');
});

test('questions are asked three at a time, as in the product', async () => {
  let inFlight = 0;
  let most = 0;
  const m = mockFetch((url) => (url.includes('anthropic') ? claudeReply(ANSWER) : readerReply(READ)));
  const slow = (async (input: any, init: any) => {
    if (String(input).includes('anthropic')) { inFlight++; most = Math.max(most, inFlight); await new Promise((r) => setTimeout(r, 5)); inFlight--; }
    return m.fetchImpl(input, init);
  }) as typeof fetch;
  const api = createApiEngine({ anthropicApiKey: 'k', openaiApiKey: 'o', fetch: slow });
  const run = await api.apiAnswers(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'], CTX, { engines: ['claude'] });
  assert.equal(run.responses.length, 7);
  assert.equal(most, 3);
});

test('a missing key: askApi says which variable; apiAnswers skips that engine and asks nothing for it', async () => {
  const saved = { a: process.env.ANTHROPIC_API_KEY, p: process.env.PERPLEXITY_API_KEY };
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.PERPLEXITY_API_KEY;
  try {
    const { api, calls } = engine((url) => (url.includes('perplexity') ? pplxReply(ANSWER) : readerReply(READ)), { perplexityApiKey: 'p', openaiApiKey: 'o' });
    await assert.rejects(api.askApi('claude', Q, CTX), /ANTHROPIC_API_KEY is missing/);
    const run = await api.apiAnswers([Q, 'Which CRM is easiest to set up?'], CTX);
    assert.deepEqual(run.skipped, ['claude']);
    assert.equal(run.responses.length, 2);
    assert.ok(run.responses.every((r) => r.provider === 'Perplexity'));
    assert.equal(calls.some((c) => c.url.includes('anthropic')), false);
  } finally {
    if (saved.a !== undefined) process.env.ANTHROPIC_API_KEY = saved.a;
    if (saved.p !== undefined) process.env.PERPLEXITY_API_KEY = saved.p;
  }
});

test('a failed question is missing for that engine and counted in `failed`, never as "not named"', async () => {
  const { api } = engine((url, body) => {
    if (url.includes('anthropic')) return body.messages[0].content[0].text === Q ? { status: 500, text: 'overloaded' } : claudeReply(ANSWER);
    return url.includes('perplexity') ? pplxReply(ANSWER) : readerReply(READ);
  });
  const run = await api.apiAnswers([Q, 'Which CRM is easiest to set up?'], CTX);
  assert.deepEqual(run.failed, { claude: 1 });
  assert.equal(run.responses.length, 3);
});

test('no key ends up in an error message or a log line', async () => {
  const lines: string[] = [];
  const logger = { warn: (...a: unknown[]) => lines.push(a.join(' ')), error: (...a: unknown[]) => lines.push(a.join(' ')) };
  const m = mockFetch(() => ({ status: 403, text: 'forbidden' }));
  const api = createApiEngine({ ...KEYS, fetch: m.fetchImpl, logger });
  const run = await api.apiAnswers([Q], CTX);
  const all = lines.join('\n') + JSON.stringify(run);
  for (const k of Object.values(KEYS)) assert.equal(all.includes(k), false);
});

test('counted live and counted again from the saved answer give the same result, with no key', async () => {
  const texts = [ANSWER, 'Contoso only.', 'See northwindcrm.com for plans.', 'A northwind of change.'];
  const live = [];
  for (const t of texts) {
    const { api } = engine((url) => (url.includes('anthropic') ? claudeReply(t) : readerReply(READ)));
    live.push(await api.askApi('claude', Q, CTX));
  }
  // Saved as JSON and read back, the way a run is stored; then counted with no engine at all.
  const saved = JSON.parse(JSON.stringify(live)).map((r: any) => ({ ...r, brandMentioned: !r.brandMentioned }));
  const again = recountOwnBrand(saved, { name: CTX.brandNames[0], aliases: CTX.brandNames.slice(1), url: CTX.siteUrl });
  assert.deepEqual(again.map((r: any) => r.brandMentioned), live.map((r) => r.brandMentioned));
  assert.deepEqual(live.map((r) => r.brandMentioned), [true, false, true, false]);
  // And scoring takes these answers like any other.
  const own = analyzeCompetitors({ name: 'Northwind CRM' }, live, CTX.competitors).find((r) => r.isOwn)!;
  assert.equal(own.visibilityScore, 50);
});
