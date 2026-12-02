// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * The README quickstart. Makes real DataForSEO calls: set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD first.
 * Run: npx tsx examples/quickstart.ts
 */
import { screenAnswers, analyzeCompetitors, calculateAIBrandStrength } from '../src/index.js';

const brand = { name: 'Northwind CRM' };
const competitors = ['Contoso', 'Fabrikam CRM'];
const questions = ['What is the best CRM for a small sales team?', 'Which CRM is easiest to set up?'];

// Reads ChatGPT, Gemini and Google AI Overviews for each question (United States, English by default).
const run = await screenAnswers(questions, { brandNames: [brand.name], competitors });
console.log(`${run.responses.length} answers, failed reads:`, run.failed);

const rows = analyzeCompetitors(brand, run.responses, competitors);
const own = rows.find((r) => r.isOwn)!;
console.log(`Visibility ${own.visibilityScore}%, share of voice ${own.shareOfVoice}%`);
console.log('AI Brand Strength:', calculateAIBrandStrength(own).score);
