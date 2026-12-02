// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The market a question is read in: DataForSEO's location code and language code.
 *
 * Location and language codes are from DataForSEO's own free lists, read 2026-11-12:
 * `ai_optimization/chat_gpt/llm_scraper/locations` and `dataforseo_labs/locations_and_languages`.
 */

export type MarketLanguage = 'en' | 'sv' | 'es' | 'pt';

export interface Market {
  locationCode: number;
  languageCode: string;
}

/** Countries that can be measured, with the languages DataForSEO Labs accepts there (lists read 2026-11-12). */
export const COUNTRIES: Record<string, { code: number; name: string; languages: MarketLanguage[] }> = {
  US: { code: 2840, name: 'United States', languages: ['en', 'es'] },
  GB: { code: 2826, name: 'United Kingdom', languages: ['en'] },
  IE: { code: 2372, name: 'Ireland', languages: ['en'] },
  CA: { code: 2124, name: 'Canada', languages: ['en'] },
  AU: { code: 2036, name: 'Australia', languages: ['en'] },
  SE: { code: 2752, name: 'Sweden', languages: ['sv'] },
  ES: { code: 2724, name: 'Spain', languages: ['es'] },
  MX: { code: 2484, name: 'Mexico', languages: ['es'] },
  AR: { code: 2032, name: 'Argentina', languages: ['es'] },
  PT: { code: 2620, name: 'Portugal', languages: ['pt'] },
  BR: { code: 2076, name: 'Brazil', languages: ['pt'] },
};

/** United States, English: the market used when none is given. */
export const DEFAULT_MARKET: Market = { locationCode: 2840, languageCode: 'en' };
