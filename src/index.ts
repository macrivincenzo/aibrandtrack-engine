// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

// Reading answers from the screen (ChatGPT, Gemini, Google AI Overviews through DataForSEO)
export {
  createEngine,
  askScreen,
  screenAnswers,
  dfsPost,
  splitSources,
  readableText,
  allReadsUnavailable,
  SCREEN_ENGINES,
  SCREEN_PROVIDER,
  DFS_RETRY,
  STUB_RETRY,
  GEMINI_NO_RESULTS_RETRY,
  ADDRESS_READ,
  TASK_READ,
  SCREEN_CONCURRENCY,
  LIVE_CALLS_AT_ONCE,
} from './screen/screen.js';
export type {
  Engine,
  EngineOptions,
  ScreenEngine,
  ScreenContext,
  ScreenRun,
  ScreenAnswersOptions,
  AddressReads,
  CallCounter,
  DfsTask,
} from './screen/screen.js';

// Asking Claude and Perplexity through their own APIs (your own keys)
export {
  createApiEngine,
  askApi,
  apiAnswers,
  API_ENGINES,
  API_PROVIDER,
  API_MODELS,
  API_KEY_ENV,
  READER_MODEL,
  RATE_LIMIT_RETRY,
  CALL_RETRY,
  QUESTION_BATCH,
  readerPrompt,
} from './api/api.js';
export type { ApiEngine, ApiEngineOptions, ApiEngineClient, ApiRun } from './api/api.js';

// The one counting rule for the own brand, also for answers saved earlier (no key needed)
export { linksToOwnSite, ownSiteHost, ownBrandNamedIn, recountOwnBrand, brandNamesFor, withoutSourceChips, ownNameText } from './detection/own-site.js';
export type { OwnBrand } from './detection/own-site.js';
export { DataUnavailableError, isDataUnavailable, DFS_FUNDS_CODES, DFS_OUTAGE_CODES } from './screen/data-unavailable.js';
export type { DataUnavailableReason } from './screen/data-unavailable.js';

// Detecting a brand in an answer
export {
  detectBrandMention,
  detectMultipleBrands,
  smartBrandMatch,
  stripMarkdown,
  normalizeBrandName,
  generateBrandVariations,
} from './detection/brand-detection-utils.js';
export type { BrandDetectionOptions, BrandDetectionResult } from './detection/brand-detection-utils.js';
export {
  getBrandDetectionOptions,
  getBrandDetectionConfig,
  updateBrandDetectionConfig,
  addBrandAliases,
  resetBrandDetectionConfig,
} from './detection/brand-detection-config.js';
export { WORD_START, WORD_END, escapeRegex, wholeWord, hasWholePhrase, foldApostrophes, nameSource, nameKey, sameName, NAME_SYMBOLS, spellEdgeSymbols } from './words.js';

// Engines and citations
export {
  ENGINES,
  AI_OVERVIEW_PROVIDER,
  engineOrNull,
  engineOf,
  isAiOverview,
  isCitation,
  engineAnswered,
  comparisonCell,
  rankingsWithAnswers,
} from './engines/engines.js';
export type { EngineName } from './engines/engines.js';
export {
  citedPagesOf,
  citedSourcesOf,
  countableSources,
  isCitedSite,
  isGoogleRedirect,
  isGoogleOwnLink,
  googleOwnLinkLabel,
  googleOwnLinksOf,
  hostNameOf,
  cleanAiOverviewText,
  aiOverviewReads,
  aiOverviewStatusFor,
  aiOverviewSummary,
  GOOGLE_OWN_LINK_LABEL,
  GOOGLE_PAGE_LABEL,
} from './engines/ai-overview.js';
export type { CitedPage, AiOverviewSummary } from './engines/ai-overview.js';

// Scores
export { calculateAIBrandStrength, calculateAIBrandStrengthForAll } from './scoring/ai-brand-strength.js';
export type { AIBrandStrength } from './scoring/ai-brand-strength.js';
export {
  analyzeCompetitors,
  calculateBrandScores,
  namedInResponse,
  findMatchingTrackedCompany,
  calculateSentimentScore,
  determineSentiment,
} from './scoring/scoring.js';

// Ask twice
export { findFlips, confirmFlips, reaskOrder, weeklyTotals, normalizePrompt, MAX_REASKS, MAX_CLAUDE_REASKS } from './reask/reask.js';
export type { Flip, Reask, PreviousResponse, WeeklyTotal, WeeklyTotals } from './reask/reask.js';

// Markets, logging, types
export { COUNTRIES, DEFAULT_MARKET } from './market.js';
export type { Market, MarketLanguage } from './market.js';
export { silentLogger } from './logger.js';
export type { Logger } from './logger.js';
export type {
  AIResponse,
  AiOverviewRead,
  AiOverviewStatus,
  AnswerProvider,
  Company,
  CompanyRanking,
  CompetitorRanking,
  Sentiment,
} from './types.js';
