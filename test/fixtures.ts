// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Synthetic DataForSEO responses, written by hand in DataForSEO's response shape (status_code 20000,
 * tasks[0].result[0].items[...]). Every brand, site and answer here is made up. No real supplier response is stored.
 */
import { createEngine, TASK_READ, type EngineOptions } from '../src/index.js';

// No test waits for real polling of a task (ChatGPT and Gemini are read as tasks).
TASK_READ.firstPollMs = 1;
TASK_READ.pollMs = 1;

/** Our brand and its competitors in these fixtures. "Litware" is tracked but never named in any answer text. */
export const BRAND = 'Northwind CRM';
export const COMPETITORS = ['Contoso', 'Fabrikam CRM', 'Tailspin', 'Litware'];
export const CTX = { brandNames: [BRAND], competitors: COMPETITORS };
export const QUESTION = 'What is the best CRM for a small sales team?';

/** A ChatGPT or Gemini answer: long enough (300+ characters) to count as a real answer. */
export const LONG_ANSWER =
  'For a small sales team, people often point to Northwind CRM for its visual pipeline and to Contoso for its free tier. ' +
  'Northwind CRM keeps the deals on one board, Contoso ties sales to marketing, and the right pick depends on the size ' +
  'of the team, the tools already in use and how much set-up time there is to spare before the next quarter starts.';

export type Task = { status_code: number; status_message?: string; result?: unknown };

/** A ChatGPT or Gemini read through the LLM scraper. */
export const scraped = (markdown = LONG_ANSWER, sources: unknown[] = []): Task => ({
  status_code: 20000,
  status_message: 'Ok.',
  result: [{ markdown, items: [], sources }],
});

/** Google's results with an AI Overview in them. */
export const aiOverviewTask = (markdown: string | null, references: unknown[] | null = [], items: unknown[] | null = []): Task => ({
  status_code: 20000,
  status_message: 'Ok.',
  result: [
    {
      item_types: ['ai_overview', 'organic'],
      items: [
        { type: 'ai_overview', asynchronous_ai_overview: false, markdown, items, references },
        { type: 'organic', url: 'https://reviews.example.com/best-crm', title: 'The Best CRM Software' },
      ],
    },
  ],
});

const ref = (url: string, domain: string, title: string, source: string) => ({ type: 'ai_overview_reference', source, domain, url, title });

/**
 * The fast read: an AI Overview that names Northwind CRM, Contoso and Fabrikam CRM, wraps a passage in Google's
 * screen-reader labels, cites 3 pages with a real address and 2 behind Google's redirect link, and has a link to
 * litware.example in its text (an address, not a name).
 */
export const AIO_FAST_MARKDOWN =
  'The best CRM for a small sales team depends on your workflow, but ` [Highlight start] **Northwind CRM** (for visual pipelines) and **Contoso** (for marketing alignment) [Highlight end] ` are top choices.[[1]](https://reviews.example.com/best-crm)\n\n' +
  '- **Fabrikam CRM** is the lightweight option.[[2]](https://google.com/goto?url=CAESredirect1)\n' +
  '- Compare features before you buy: https://www.litware.example/features';
export const AIO_FAST = aiOverviewTask(
  AIO_FAST_MARKDOWN,
  [
    ref('https://reviews.example.com/best-crm', 'reviews.example.com', 'The Best CRM Software', 'Example Reviews'),
    ref('https://google.com/goto?url=CAESredirect1', 'google.com', 'Best CRM for Small Business', 'crmguide.example'),
    ref('https://google.com/goto?url=CAESredirect2', 'google.com', 'What is the best CRM?', 'Q&A Forum'),
    ref('https://www.chamber.example.org/crm-guide', 'www.chamber.example.org', 'A CRM guide for small firms', 'Example Chamber'),
  ],
  [
    {
      type: 'ai_overview_element',
      markdown: 'Northwind CRM and Contoso are top choices.',
      references: [
        ref('https://reviews.example.com/best-crm', 'reviews.example.com', 'The Best CRM Software', 'Example Reviews'),
        ref('https://video.example.net/watch?v=crm', 'video.example.net', 'CRM in five minutes', 'Example Video'),
      ],
    },
  ],
);

/** The read for real addresses of the same question: every cited page has its address, and it also names Tailspin. */
export const AIO_WITH_ADDRESSES_MARKDOWN =
  'For most small sales teams, **Northwind CRM** is the best dedicated sales CRM. Contoso and **Tailspin** are good picks too.[[1]](https://crmguide.example/best-crm)';
export const AIO_WITH_ADDRESSES = () =>
  aiOverviewTask(AIO_WITH_ADDRESSES_MARKDOWN, [
    ref('https://crmguide.example/best-crm', 'crmguide.example', 'Best CRM for Small Business', 'crmguide.example'),
    ref('https://forum.example.com/q/best-crm', 'forum.example.com', 'What is the best CRM?', 'Q&A Forum'),
    ref('https://reviews.example.com/best-crm', 'reviews.example.com', 'The Best CRM Software', 'Example Reviews'),
  ]);

/** Google's results without an AI Overview. */
export const NO_AIO: Task = {
  status_code: 20000,
  status_message: 'Ok.',
  result: [{ item_types: ['organic'], items: [{ type: 'organic', url: 'https://news.example.com/today', title: 'News today' }] }],
};

/** An AI Overview with five Google product cards (links to google.com/search), one real page and one redirect link. */
export const PRODUCT_CARDS = [
  { title: 'Pulse Band 2', url: 'https://www.google.com/search?q=Pulse+Band+2&prds=pvt:hg' },
  { title: 'Stride Ring', url: 'https://www.google.com/search?q=Stride+Ring&prds=pvt:hg' },
  { title: 'Beat Watch S', url: 'https://www.google.com/search?q=Beat+Watch+S&prds=pvt:hg' },
  { title: 'Loop Strap', url: 'https://www.google.com/search?q=Loop+Strap&prds=pvt:hg' },
  { title: 'Core Tracker', url: 'https://www.google.com/search?q=Core+Tracker&prds=pvt:hg' },
];
export const REAL_PAGE = { url: 'https://www.news.example.org/fitness/best-trackers', title: 'The best fitness trackers' };
export const VIA_GOOGLE = { url: 'https://google.com/goto?url=CAESgadget', title: 'Fitness tracker reviews' };
export const TRACKER_TASK = aiOverviewTask(
  'Popular picks include the **Pulse Band** for sleep tracking and smart rings for a lighter feel.[[1]](https://www.news.example.org/fitness/best-trackers)',
  [
    ref(REAL_PAGE.url, 'www.news.example.org', REAL_PAGE.title, 'Example News'),
    ref(VIA_GOOGLE.url, 'google.com', VIA_GOOGLE.title, 'Gadget Review'),
    ...PRODUCT_CARDS.map((p) => ref(p.url, 'www.google.com', p.title, 'Google')),
  ],
);

// ---------- a mocked DataForSEO ----------

export type Sent = { url: string; body: Record<string, unknown>; signal?: AbortSignal | null; headers?: HeadersInit };

export const ok = (task: unknown) => new Response(JSON.stringify({ status_code: 20000, tasks: [task] }), { status: 200 });

/**
 * A fetch that answers each DataForSEO request with what `answer` returns for it: a task (wrapped in an ok response),
 * or a Response as it is. `answer` may also throw, like a broken connection.
 *
 * ChatGPT and Gemini are read as tasks (task_post, then task_get/advanced/$id). `answer` is asked once per task set,
 * with the task_post URL, and says how the task turns out: an answer that fails at once (HTTP error, an error for the
 * whole request, out of funds, a thrown connection error) is what task_post gets; any other task status (20000, 40101,
 * 40102, 50xxx) is the task's outcome, given back at task_get. `sent` holds every request except the task_get looks,
 * which are in `gets`.
 */
export function mockDfs(answer: (sent: Sent, n: number) => unknown | Promise<unknown>) {
  const sent: Sent[] = [];
  const gets: string[] = [];
  const outcomes = new Map<string, Response>();
  let ids = 0;
  const fetchImpl = (async (url: string | URL, init?: RequestInit) => {
    const u = String(url);
    const got = u.match(/\/task_get\/advanced\/(.+)$/);
    if (got) {
      gets.push(u);
      const res = outcomes.get(got[1]);
      return res ? res.clone() : ok({ status_code: 40401, status_message: 'Task Not Found.' });
    }
    const body = (JSON.parse(String(init?.body ?? '[{}]')) as Array<Record<string, unknown>>)[0];
    const call: Sent = { url: u, body, signal: init?.signal, headers: init?.headers };
    sent.push(call);
    const task = await answer(call, sent.length);
    const res = task instanceof Response ? task : ok(task);
    if (!u.endsWith('/task_post') || !res.ok) return res;
    const json = (await res.clone().json()) as { status_code?: number; tasks?: Array<{ status_code?: number; cost?: number }> };
    const t = json.tasks?.[0];
    if ((json.status_code ?? 20000) !== 20000 || !t || [40200, 40201, 40203, 40210].includes(t.status_code ?? 0)) return res;
    const id = `task-${++ids}`;
    outcomes.set(id, res);
    return ok({ id, status_code: 20100, status_message: 'Task Created.' });
  }) as unknown as typeof fetch;
  return { sent, gets, fetch: fetchImpl };
}

/** An engine with dummy credentials (never sent anywhere: fetch is mocked) and the given fetch. */
export function testEngine(fetchImpl: typeof fetch, extra: EngineOptions = {}) {
  return createEngine({ login: 'test-login-never-used', password: 'test-password-never-used', fetch: fetchImpl, ...extra });
}

export async function failure(p: Promise<unknown>): Promise<unknown> {
  try {
    await p;
  } catch (e) {
    return e;
  }
  throw new Error('expected the call to fail');
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
