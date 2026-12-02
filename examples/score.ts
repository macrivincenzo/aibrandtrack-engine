// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * Offline example: scores a handful of hard-coded answers. No network, no credentials.
 * Run: npx tsx examples/score.ts
 */
import { analyzeCompetitors, calculateAIBrandStrength, calculateBrandScores, type AIResponse } from '../src/index.js';

const brand = { name: 'Northwind CRM' };
const competitors = ['Contoso', 'Fabrikam CRM'];

/** An answer as askScreen returns it: who the text names, no position, neutral. */
function screenRead(brandMentioned: boolean, named: string[]): AIResponse {
  return {
    provider: 'OpenAI',
    prompt: 'Which CRM is best for a small sales team?',
    response: '(answer text)',
    rankings: [],
    competitors: named,
    brandMentioned,
    sentiment: 'neutral',
    confidence: 1,
    timestamp: new Date('2026-12-01T08:00:00Z'),
    answerSource: 'screen',
  };
}

// 10 answers: Northwind CRM is named in 4, Contoso in 6, Fabrikam CRM in 2.
const answers: AIResponse[] = [
  screenRead(true, []),
  screenRead(true, []),
  screenRead(true, []),
  screenRead(true, []),
  screenRead(false, ['Contoso']),
  screenRead(false, ['Contoso']),
  screenRead(false, ['Contoso']),
  screenRead(false, ['Contoso']),
  screenRead(false, ['Contoso', 'Fabrikam CRM']),
  screenRead(false, ['Contoso', 'Fabrikam CRM']),
];

const rows = analyzeCompetitors(brand, answers, competitors);
const own = rows.find((r) => r.isOwn)!;
const strength = calculateAIBrandStrength(own);
const overall = calculateBrandScores(answers, brand.name, rows);

for (const r of rows) {
  console.log(`${r.name.padEnd(14)} named in ${r.mentions} of ${answers.length}  visibility ${r.visibilityScore}%  share of voice ${r.shareOfVoice}%`);
}
console.log(`AI Brand Strength for ${brand.name}: ${strength.score}/100`, strength.breakdown);
console.log(`Overall score (exports): ${overall.overallScore}`);
