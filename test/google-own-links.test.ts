// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Google's own links (product cards, "search for this", Maps, News, Images) are Google's pages, not a site the answer
 * cites: shown apart with a label, never counted as a cited site. Other Google hosts that publish pages of their own
 * (support.google.com, developers.google.com …) stay cited sites.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  citedPagesOf,
  countableSources,
  GOOGLE_OWN_LINK_LABEL,
  GOOGLE_PAGE_LABEL,
  googleOwnLinkLabel,
  googleOwnLinksOf,
  isCitedSite,
  isGoogleOwnLink,
  isGoogleRedirect,
  splitSources,
} from '../src/index.js';
import { mockDfs, PRODUCT_CARDS, REAL_PAGE, testEngine, TRACKER_TASK, VIA_GOOGLE } from './fixtures.js';

test("which links are Google's own search or shopping pages", () => {
  for (const url of [
    'https://www.google.com/search?q=Pulse+Band+2&prds=pvt:hg',
    'https://google.com/search?q=crm',
    'https://www.google.com/shopping/product/1234567890',
    'https://shopping.google.com/product/1?hl=en',
    'https://www.google.se/search?q=electrician',
    'https://www.google.co.uk/search?q=crm',
    'https://www.google.com.br/search?q=crm',
    'https://www.google.com/maps/place/Example',
    'https://www.google.com/',
  ]) {
    assert.equal(isGoogleOwnLink(url), true, url);
    assert.equal(isCitedSite(url), false, url);
  }
  // Google's redirect link is its own case (the cited page is behind it).
  assert.equal(isGoogleOwnLink('https://google.com/goto?url=CAESdAHEIkXX'), false);
  assert.equal(isGoogleRedirect('https://google.com/goto?url=CAESdAHEIkXX'), true);
  assert.equal(isCitedSite('https://google.com/goto?url=CAESdAHEIkXX'), false);
  // Other Google hosts publish pages of their own and stay cited sites; so does every other site.
  for (const url of [
    'https://support.google.com/websearch/answer/13687874',
    'https://developers.google.com/search/docs/appearance/ai-features',
    'https://cloud.google.com/blog/products/ai',
    'https://play.google.com/store/apps/details?id=x',
    'https://blog.google/products/search/',
    'https://notgoogle.com/search?q=x',
    'https://google.example.com/search',
    'https://www.reviews.example.com/picks/the-best-small-business-crm-software',
  ]) {
    assert.equal(isGoogleOwnLink(url), false, url);
    assert.equal(isCitedSite(url), true, url);
  }
  for (const bad of [undefined, '', 'not a url']) assert.equal(isGoogleOwnLink(bad), false);
  // No address at all is not a cited site.
  assert.equal(isCitedSite(undefined), false);
  assert.equal(isCitedSite(''), false);
});

test('Google Maps, News and Images are Google\'s own pages too, labelled "Google page"', () => {
  for (const url of [
    'https://maps.google.com/?cid=1234567890',
    'https://maps.google.se/maps?q=electrician',
    'https://maps.google.co.uk/maps/place/Example',
    'https://news.google.com/articles/CBMiExample?hl=en-US',
    'https://news.google.com/search?q=crm',
    'https://news.google.com.br/topics/abc',
    'https://images.google.com/imgres?imgurl=https://example.com/a.png',
    'https://images.google.de/search?q=crm',
    'https://IMAGES.GOOGLE.com/',
  ]) {
    assert.equal(isGoogleOwnLink(url), true, url);
    assert.equal(isCitedSite(url), false, url);
    assert.equal(isGoogleRedirect(url), false, url);
    // Never called a product card or a search, whatever the path says.
    assert.equal(googleOwnLinkLabel(url), GOOGLE_PAGE_LABEL, url);
  }
  assert.equal(GOOGLE_PAGE_LABEL, 'Google page');
  assert.equal(googleOwnLinkLabel('https://www.google.com/search?q=crm'), GOOGLE_OWN_LINK_LABEL);
  assert.equal(googleOwnLinkLabel('https://shopping.google.com/product/1'), GOOGLE_OWN_LINK_LABEL);
  for (const url of [
    'https://support.google.com/maps/answer/144349',
    'https://developers.google.com/maps/documentation',
    'https://cloud.google.com/blog/products/maps-platform',
    'https://mapsplatform.google.com/',
    'https://mymaps.google.com/x',
    'https://maps.google.example.com/x',
    'https://maps.notgoogle.com/x',
  ]) {
    assert.equal(isGoogleOwnLink(url), false, url);
    assert.equal(isCitedSite(url), true, url);
  }

  // Through the read: such a link is not a cited source, and is listed with the label "Google page".
  const split = splitSources([
    { url: 'https://www.reviews.example.com/picks/best-crm', title: 'Best CRM', domain: 'www.reviews.example.com' },
    { url: 'https://maps.google.com/?cid=42', title: 'Example Electric', domain: 'maps.google.com' },
    { url: 'https://news.google.com/search?q=crm', title: 'CRM news', domain: 'news.google.com' },
    { url: 'https://support.google.com/maps/answer/144349', title: 'Maps help', domain: 'support.google.com' },
  ]);
  assert.deepEqual(split.sources.map((s) => s.domain), ['reviews.example.com', 'support.google.com']);
  assert.deepEqual(split.googleLinks.map((g) => g.title), ['Example Electric', 'CRM news']);
  assert.deepEqual(googleOwnLinksOf({ googleLinks: split.googleLinks }).map((g) => g.label), [GOOGLE_PAGE_LABEL, GOOGLE_PAGE_LABEL]);
});

test("the read keeps Google's product cards out of the cited sources, and what the answer says is untouched", async () => {
  const answer = (await testEngine(mockDfs(() => TRACKER_TASK).fetch).askScreen('google_ai', "What's the best fitness tracker?", { brandNames: ['Example Tracker Co'], competitors: ['Pulse Band', 'Stride Ring'] }))!;

  assert.deepEqual(answer.sources!.map((s) => s.domain), ['news.example.org'], 'the one page some site published');
  assert.ok(!answer.sources!.some((s) => s.domain.includes('google')));
  assert.equal(answer.sourcesViaGoogle!.length, 1, "the page behind Google's redirect link");
  assert.deepEqual(answer.googleLinks!.map((g) => g.title), PRODUCT_CARDS.map((p) => p.title));
  assert.ok(answer.googleLinks!.every((g) => isGoogleOwnLink(g.link)));
  // Reading the names in the text is not affected.
  assert.equal(answer.brandMentioned, false);
  assert.deepEqual(answer.competitors, ['Pulse Band']);
});

test('the same for ChatGPT and Gemini read from the screen', () => {
  const split = splitSources([
    { url: 'https://www.reviews.example.com/picks/best-crm', title: 'Best CRM', domain: 'www.reviews.example.com' },
    { url: 'https://www.google.com/search?q=best+crm', title: 'best crm - Google Search', domain: 'www.google.com' },
    { url: 'https://www.google.com/shopping/product/99', title: 'A CRM handbook', domain: 'www.google.com' },
    { url: 'https://google.com/goto?url=CAESabc', title: 'Top CRMs', domain: 'google.com', source: 'crmguide.example' },
    { url: 'https://support.google.com/websearch/answer/13687874', title: 'About AI Overviews', domain: 'support.google.com' },
  ]);
  assert.deepEqual(split.sources.map((s) => s.domain), ['reviews.example.com', 'support.google.com']);
  assert.deepEqual(split.googleLinks.map((g) => g.title), ['best crm - Google Search', 'A CRM handbook']);
  assert.deepEqual(split.viaGoogle.map((v) => v.domain), ['crmguide.example']);
});

test("the list under an answer: cited pages are counted, Google's own links are shown apart with their label", async () => {
  const answer = (await testEngine(mockDfs(() => TRACKER_TASK).fetch).askScreen('google_ai', "What's the best fitness tracker?", { brandNames: ['Example Tracker Co'], competitors: [] }))!;

  const pages = citedPagesOf(answer);
  assert.equal(pages.length, 2, 'the real page and the one behind the redirect link; the five product cards are not cited pages');
  assert.deepEqual(pages.map((p) => p.site), ['news.example.org', 'Gadget Review']);
  assert.ok(pages.every((p) => p.site !== 'google.com' && p.domain !== 'google.com'));

  const own = googleOwnLinksOf(answer);
  assert.equal(own.length, 5);
  assert.deepEqual(own.map((g) => g.title), PRODUCT_CARDS.map((p) => p.title));
  assert.equal(GOOGLE_OWN_LINK_LABEL, 'Google product card or search');
  assert.ok(own.every((g) => g.label === GOOGLE_OWN_LINK_LABEL));
});

test('the label says "product card or search" only for search and shopping links; any other Google page is a "Google page"', () => {
  for (const url of ['https://www.google.com/search?q=x', 'https://google.se/search?q=x', 'https://www.google.com/shopping/product/1', 'https://shopping.google.com/product/1']) {
    assert.equal(googleOwnLinkLabel(url), 'Google product card or search', url);
  }
  for (const url of ['https://www.google.com/maps/place/Example', 'https://www.google.com/', 'https://www.google.com/travel/flights']) {
    assert.equal(googleOwnLinkLabel(url), 'Google page', url);
    assert.equal(isCitedSite(url), false, `${url} is still not a cited site`);
  }
  const links = googleOwnLinksOf({ googleLinks: [{ link: 'https://www.google.com/maps/place/Example', title: 'Example Co' }, { link: 'https://www.google.com/search?q=example', title: 'example' }] });
  assert.deepEqual(links.map((l) => l.label), ['Google page', 'Google product card or search']);
});

test('an answer saved before this (product cards and redirect links inside `sources`) is listed and counted the same way', () => {
  const older = {
    sources: [
      { url: REAL_PAGE.url, title: REAL_PAGE.title, domain: 'news.example.org' },
      ...PRODUCT_CARDS.map((p) => ({ url: p.url, title: p.title, domain: 'google.com' })),
      { url: VIA_GOOGLE.url, title: VIA_GOOGLE.title, domain: 'google.com' },
    ],
  };
  assert.deepEqual(citedPagesOf(older).map((p) => p.title), [REAL_PAGE.title, VIA_GOOGLE.title]);
  assert.ok(citedPagesOf(older).every((p) => p.site !== 'google.com'));
  assert.equal(googleOwnLinksOf(older).length, 5);
  assert.deepEqual(countableSources(older.sources).map((s) => s.domain), ['news.example.org']);
  assert.deepEqual(countableSources(undefined), []);
  assert.deepEqual(countableSources(null), []);
});
