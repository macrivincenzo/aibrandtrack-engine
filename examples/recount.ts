// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Count saved answers again, and score them, with no key and no network call. Every brand and answer here is made up.
 * Run: npx tsx examples/recount.ts            (or pass a JSON file of saved AIResponse[]: npx tsx examples/recount.ts run.json)
 */
import { readFileSync } from 'node:fs';
import { recountOwnBrand, analyzeCompetitors, calculateAIBrandStrength, type AIResponse } from '../src/index.js';

const brand = { name: 'Northwind CRM', aliases: ['Northwind'], url: 'https://northwindcrm.example' };
const competitors = ['Contoso', 'Fabrikam CRM'];

const file = process.argv[2];
const saved: AIResponse[] = file
  ? JSON.parse(readFileSync(file, 'utf8'))
  : [
      { provider: 'Anthropic', prompt: 'q1', response: '1. Contoso\n2. Northwind\n3. Fabrikam CRM', competitors: [], brandMentioned: false, brandPosition: 2, sentiment: 'positive', confidence: 0.9, timestamp: new Date() },
      { provider: 'Perplexity', prompt: 'q1', response: 'Contoso is popular [1].', competitors: [], brandMentioned: false, sentiment: 'neutral', confidence: 0.9, timestamp: new Date(), sources: [{ url: 'https://northwindcrm.example/pricing', domain: 'northwindcrm.example' }] },
      { provider: 'OpenAI', prompt: 'q1', response: 'A northwind of change: Contoso and Fabrikam CRM.', competitors: [], brandMentioned: true, sentiment: 'neutral', confidence: 1, timestamp: new Date(), answerSource: 'screen' },
    ];

const recounted = recountOwnBrand(saved, brand);
recounted.forEach((r, i) => console.log(`${r.provider.padEnd(10)} named: ${saved[i].brandMentioned} -> ${r.brandMentioned}`));
const own = analyzeCompetitors({ name: brand.name, aliases: brand.aliases }, recounted, competitors).find((r) => r.isOwn)!;
console.log(`Visibility ${own.visibilityScore}%, AI Brand Strength ${calculateAIBrandStrength(own).score}`);
