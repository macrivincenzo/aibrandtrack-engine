// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
// Portions derived from FireGEO, Copyright (c) 2025 Mendable AI, MIT. See NOTICE.

/**
 * Who is named in each answer, and the numbers built on it: mentions, visibility, share of voice, average position,
 * sentiment, and the overall score. Pure functions: no network, no model calls.
 */
import type { AIResponse, Company, CompetitorRanking, Sentiment } from '../types.js';
import { smartBrandMatch } from '../detection/brand-detection-utils.js';
import { sameName } from '../words.js';

/**
 * Find the matching tracked company name for a given company string.
 * Uses smart brand matching to handle variations like "Google Cloud Platform" -> "Google Cloud".
 * Optional aliasMap maps alternative names -> canonical name (e.g. "Acme Tools" -> "Acme").
 */
export function findMatchingTrackedCompany(
  companyName: string,
  trackedCompanies: Set<string>,
  aliasMap?: Map<string, string>
): string | null {
  const companyNameLower = companyName.toLowerCase().trim();

  // Check aliases first (e.g. "Acme Tools" -> "Acme")
  if (aliasMap) {
    for (const [alias, canonical] of aliasMap) {
      if (sameName(alias, companyName)) return canonical;
      const match = smartBrandMatch(companyName, alias);
      if (match.found && match.confidence >= 0.7) return canonical;
    }
  }

  // First try exact match
  for (const tracked of trackedCompanies) {
    if (sameName(tracked, companyName)) {
      return tracked;
    }
  }

  // Try smart matching - check if tracked company is found in the company name
  for (const tracked of trackedCompanies) {
    const match = smartBrandMatch(companyName, tracked);
    if (match.found && match.confidence >= 0.7) {
      return tracked;
    }
  }

  // Try reverse: check if company name is found as part of any tracked company
  for (const tracked of trackedCompanies) {
    const match = smartBrandMatch(tracked, companyName);
    if (match.found && match.confidence >= 0.7) {
      return tracked;
    }
  }

  // Try contains match (either direction)
  for (const tracked of trackedCompanies) {
    const trackedLower = tracked.toLowerCase();
    // "Google Cloud Platform" contains "Google Cloud"
    if (companyNameLower.includes(trackedLower)) {
      return tracked;
    }
    // "Google Cloud" is contained in "Google Cloud Platform"
    if (trackedLower.includes(companyNameLower) && companyNameLower.length >= 3) {
      return tracked;
    }
  }

  // Try word-based matching (all words of one are in the other)
  const companyWords = companyNameLower.split(/\s+/).filter(w => w.length > 2);
  for (const tracked of trackedCompanies) {
    const trackedWords = tracked.toLowerCase().split(/\s+/).filter(w => w.length > 2);

    // Check if all tracked words are in company name
    const allTrackedWordsFound = trackedWords.every(tw =>
      companyWords.some(cw => cw === tw || cw.includes(tw) || tw.includes(cw))
    );

    if (allTrackedWordsFound && trackedWords.length > 0) {
      return tracked;
    }
  }

  return null;
}

/**
 * Who is named in one answer. The one rule behind the overall numbers and the per-engine numbers: the answer text
 * decides.
 *
 * - The own brand is named when `brandMentioned` is true. That flag is set where the answer is read, from the text
 *   alone: the name stands there as a whole word (see askScreen).
 * - A competitor is named when it is in `competitors`, which is filled the same way.
 * - A ranked list a reader model makes of an answer gives position and tone to a name that is in the text. It never
 *   names anyone on its own: a reader model has listed a brand whose name is not in the answer (seen 2026-11-06),
 *   and that used to count as a mention in the score.
 *
 * Each company is in the result at most once per answer.
 */
export function namedInResponse(
  response: AIResponse,
  company: Company,
  trackedCompanies: Set<string>,
  aliasMap?: Map<string, string>
): Map<string, { positions: number[]; sentiments: Sentiment[] }> {
  const named = new Map<string, { positions: number[]; sentiments: Sentiment[]; ranked: boolean }>();
  const add = (name: string) => {
    if (trackedCompanies.has(name) && !named.has(name)) named.set(name, { positions: [], sentiments: [], ranked: false });
  };

  if (response.brandMentioned) add(company.name);
  (response.competitors ?? []).forEach((competitorName) => {
    const matched = findMatchingTrackedCompany(competitorName, trackedCompanies, aliasMap);
    // A competitor's name never makes the own brand named: only the text does (brandMentioned).
    if (matched && matched !== company.name) add(matched);
  });

  // Position and tone from the reader model's list, only for the names the text holds.
  (response.rankings ?? []).forEach((ranking) => {
    const matched = findMatchingTrackedCompany(ranking.company, trackedCompanies, aliasMap);
    const data = matched ? named.get(matched) : undefined;
    if (!data) return;
    data.ranked = true;
    data.positions.push(ranking.position);
    if (ranking.sentiment) data.sentiments.push(ranking.sentiment);
  });

  named.forEach((data, name) => {
    if (data.ranked) return;
    if (name === company.name) {
      if (response.brandPosition) data.positions.push(response.brandPosition);
      data.sentiments.push(response.sentiment);
    } else {
      data.positions.push(99); // named but not ranked
      data.sentiments.push('neutral');
    }
  });

  return named;
}

/**
 * The numbers for your brand and each competitor over a set of answers, sorted by visibility:
 * - mentions: answers that name the brand (at most one per answer);
 * - visibilityScore: mentions / answers × 100, one decimal;
 * - shareOfVoice: mentions / mentions of all tracked brands × 100, one decimal;
 * - averagePosition: mean of the recorded positions, one decimal; 99 when there are none;
 * - sentiment: the most common label; sentimentScore: the mean (positive 100, neutral 50, negative 0).
 */
export function analyzeCompetitors(
  company: Company,
  responses: AIResponse[],
  knownCompetitors: string[]
): CompetitorRanking[] {
  // Create a set of companies to track (company + its known competitors)
  const trackedCompanies = new Set([company.name, ...knownCompetitors]);

  // Build alias map for brand (e.g. "Acme Tools" -> "Acme")
  const aliasMap = new Map<string, string>();
  if (company.aliases?.length) {
    company.aliases.forEach(alias => aliasMap.set(alias.trim(), company.name));
  }

  // Initialize competitor data
  const competitorMap = new Map<string, {
    mentions: number;
    positions: number[];
    sentiments: Sentiment[];
  }>();

  // Initialize all tracked companies
  trackedCompanies.forEach(companyName => {
    competitorMap.set(companyName, {
      mentions: 0,
      positions: [],
      sentiments: [],
    });
  });

  // One rule for who is named in an answer (namedInResponse), shared with the per-engine numbers.
  responses.forEach((response) => {
    namedInResponse(response, company, trackedCompanies, aliasMap).forEach((named, name) => {
      const data = competitorMap.get(name);
      if (!data) return;
      data.mentions++;
      data.positions.push(...named.positions);
      data.sentiments.push(...named.sentiments);
    });
  });

  // Calculate scores for each competitor
  const totalResponses = responses.length;
  const competitors: CompetitorRanking[] = [];

  competitorMap.forEach((data, name) => {
    const avgPosition = data.positions.length > 0
      ? data.positions.reduce((a, b) => a + b, 0) / data.positions.length
      : 99; // High number for companies not ranked

    const sentimentScore = calculateSentimentScore(data.sentiments);

    // SAFETY: Prevent division by zero - if no responses, visibility is 0%
    const visibilityScore = totalResponses > 0
      ? (data.mentions / totalResponses) * 100
      : 0;

    // SAFETY: Ensure visibilityScore is a valid number (not NaN or Infinity)
    const safeVisibilityScore = isNaN(visibilityScore) || !isFinite(visibilityScore)
      ? 0
      : Math.round(visibilityScore * 10) / 10;

    competitors.push({
      name,
      mentions: data.mentions,
      averagePosition: Math.round(avgPosition * 10) / 10,
      sentiment: determineSentiment(data.sentiments),
      sentimentScore,
      shareOfVoice: 0, // Will calculate after all competitors are processed
      visibilityScore: safeVisibilityScore,
      isOwn: name === company.name,
    });
  });

  // Calculate share of voice
  const totalMentions = competitors.reduce((sum, c) => sum + c.mentions, 0);
  competitors.forEach(c => {
    c.shareOfVoice = totalMentions > 0
      ? Math.round((c.mentions / totalMentions) * 1000) / 10
      : 0;
  });

  // Sort by visibility score
  return competitors.sort((a, b) => b.visibilityScore - a.visibilityScore);
}

/** The mean sentiment: positive 100, neutral 50, negative 0, rounded. 50 when there is none. */
export function calculateSentimentScore(sentiments: Sentiment[]): number {
  if (sentiments.length === 0) return 50;

  const sentimentValues = { positive: 100, neutral: 50, negative: 0 };
  const sum = sentiments.reduce((acc, s) => acc + sentimentValues[s], 0);
  return Math.round(sum / sentiments.length);
}

/** The most common label; neutral on a tie or when there is none. */
export function determineSentiment(sentiments: Sentiment[]): Sentiment {
  if (sentiments.length === 0) return 'neutral';

  const counts = { positive: 0, neutral: 0, negative: 0 };
  sentiments.forEach(s => counts[s]++);

  if (counts.positive > counts.negative && counts.positive > counts.neutral) return 'positive';
  if (counts.negative > counts.positive && counts.negative > counts.neutral) return 'negative';
  return 'neutral';
}

/**
 * The overall score (the one used in exports): 0.30 × visibility + 0.20 × sentiment score + 0.30 × share of voice +
 * 0.20 × position score, one decimal. Position score: (11 − average position) × 10 up to position 10; above that,
 * 100 − 2 × average position, never below 0. Reads the own brand's row (isOwn) of `competitors`.
 */
export function calculateBrandScores(responses: AIResponse[], brandName: string, competitors: CompetitorRanking[]) {
  const totalResponses = responses.length;
  if (totalResponses === 0) {
    return {
      visibilityScore: 0,
      sentimentScore: 0,
      shareOfVoice: 0,
      overallScore: 0,
      averagePosition: 0,
    };
  }

  // Find the brand's competitor ranking
  const brandRanking = competitors.find(c => c.isOwn);

  if (!brandRanking) {
    return {
      visibilityScore: 0,
      sentimentScore: 0,
      shareOfVoice: 0,
      overallScore: 0,
      averagePosition: 0,
    };
  }

  const visibilityScore = brandRanking.visibilityScore;
  const sentimentScore = brandRanking.sentimentScore;
  const shareOfVoice = brandRanking.shareOfVoice;
  const averagePosition = brandRanking.averagePosition;

  // Calculate position score (lower is better, scale to 0-100)
  const positionScore = averagePosition <= 10
    ? (11 - averagePosition) * 10
    : Math.max(0, 100 - (averagePosition * 2));

  // Overall Score (weighted average)
  const overallScore = (
    visibilityScore * 0.3 +
    sentimentScore * 0.2 +
    shareOfVoice * 0.3 +
    positionScore * 0.2
  );

  return {
    visibilityScore: Math.round(visibilityScore * 10) / 10,
    sentimentScore: Math.round(sentimentScore * 10) / 10,
    shareOfVoice: Math.round(shareOfVoice * 10) / 10,
    overallScore: Math.round(overallScore * 10) / 10,
    averagePosition: Math.round(averagePosition * 10) / 10,
  };
}
