// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The README quickstart: all five engines. Makes real calls, billed to your own accounts:
 *  - DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD for ChatGPT, Gemini and Google AI Overviews;
 *  - ANTHROPIC_API_KEY for Claude, PERPLEXITY_API_KEY for Perplexity, OPENAI_API_KEY for the reader model.
 * An engine whose key is missing is skipped and reported, never counted as "not named".
 * Run: npx tsx examples/quickstart.ts
 */
import { screenAnswers, apiAnswers, analyzeCompetitors, calculateAIBrandStrength } from '../src/index.js';

const brand = { name: 'Northwind CRM', aliases: ['Northwind'], site: 'https://northwindcrm.example' };
const competitors = ['Contoso', 'Fabrikam CRM'];
const questions = ['What is the best CRM for a small sales team?', 'Which CRM is easiest to set up?'];
const ctx = { brandNames: [brand.name, ...brand.aliases], competitors, siteUrl: brand.site };

// ChatGPT, Gemini and Google AI Overviews, read from the screen (United States, English by default) ...
const screen = await screenAnswers(questions, ctx);
// ... and Claude and Perplexity, asked through their APIs.
const api = await apiAnswers(questions, ctx);
console.log(`${screen.responses.length + api.responses.length} answers; failed:`, { ...screen.failed, ...api.failed }, 'skipped (no key):', api.skipped);

const rows = analyzeCompetitors({ name: brand.name, aliases: brand.aliases }, [...screen.responses, ...api.responses], competitors);
const own = rows.find((r) => r.isOwn)!;
console.log(`Visibility ${own.visibilityScore}%, share of voice ${own.shareOfVoice}%`);
console.log('AI Brand Strength:', calculateAIBrandStrength(own).score);
