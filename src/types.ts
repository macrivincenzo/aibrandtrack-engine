// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
// Portions derived from FireGEO, Copyright (c) 2025 Mendable AI, MIT. See NOTICE.

/**
 * The shapes the engine reads and returns. An `AIResponse` can come from the screen reads in this package or from
 * any other source (an adapter of your own for Claude, Perplexity or another engine): scoring accepts both.
 */

export type Sentiment = 'positive' | 'neutral' | 'negative';

/** One entry of a ranked list a reader model made of an answer: the brand's place in the list and its tone. */
export interface CompanyRanking {
  position: number;
  company: string;
  reason?: string;
  sentiment?: Sentiment;
}

/** The brand being measured. Only `name` and `aliases` are used by scoring. */
export interface Company {
  id?: string;
  name: string;
  url?: string;
  /** Alternative names for brand matching (e.g. "Acme Tools" for "Acme"). */
  aliases?: string[];
}

export interface AIResponse {
  /** The provider label: "OpenAI", "Google", "Google AI Overview", "Anthropic", "Perplexity", or your own. */
  provider: string;
  prompt: string;
  /** The answer text (markdown as the engine showed it). */
  response: string;
  /** A ranked list a reader model made of the answer. Empty for screen reads. */
  rankings?: CompanyRanking[];
  /** The tracked competitors whose names stand in the answer text. */
  competitors: string[];
  /** True when the brand's name stands in the answer text. */
  brandMentioned: boolean;
  brandPosition?: number;
  sentiment: Sentiment;
  confidence: number;
  timestamp: Date;
  /** How the answer was gathered: the provider's API, or read from the screen the way a person sees it. */
  answerSource?: 'api' | 'screen';
  /** This AI Overview answer is the read made for the cited pages' real addresses: its whole text and its sources are from that one read. */
  addressRead?: boolean;
  /** The question was asked a second time because the answer changed since the previous run, and gave the same result. */
  confirmed?: boolean;
  /** The second ask disagreed with the first: the answer varies, so it is not reported as a change. */
  unstable?: boolean;
  /** Pages the answer cites, with their real address. */
  sources?: Array<{
    url: string;
    title?: string;
    domain: string;
    domainName?: string;
    citedText?: string;
  }>;
  /**
   * Pages the answer cites that Google hands over only as its own redirect link (google.com/goto?url=…): the page's
   * address is not in the data (see splitSources). Kept apart from `sources`, so "google.com" is never counted or
   * shown as a cited site. `name` is the source as Google shows it ("Example News"); `domain` is set only when that
   * name is itself a host name ("example.com").
   */
  sourcesViaGoogle?: Array<{
    link: string;
    title?: string;
    name?: string;
    domain?: string;
  }>;
  /**
   * Links in the answer to Google's own search or shopping pages (product cards, "search for this"): Google's pages,
   * not a site the answer cites. Kept apart from `sources`, shown as "Google product card or search", never counted.
   */
  googleLinks?: Array<{
    link: string;
    title?: string;
  }>;
}

/**
 * What Google showed for one question when its AI Overview was read:
 *  - 'shown': an AI Overview was there and its answer is in `responses`;
 *  - 'not_shown': Google answered and showed no AI Overview. A fact about the question, never a "0 %": there is no
 *    answer row for it, so it is in no count;
 *  - 'failed': the read failed or was never started (deadline), so we don't know. Not counted either.
 */
export type AiOverviewStatus = 'shown' | 'not_shown' | 'failed';

export interface AiOverviewRead {
  prompt: string;
  status: AiOverviewStatus;
  /**
   * 'real' when the saved answer is the read made for the cited pages' real addresses (ADDRESS_READ): none of its
   * cited pages is behind Google's redirect link. Absent otherwise.
   */
  addresses?: 'real';
}

/** The numbers for one tracked brand (yours or a competitor) over a set of answers. */
export interface CompetitorRanking {
  name: string;
  mentions: number;
  /** Mean of the positions recorded for the brand; 99 when it has none. */
  averagePosition: number;
  sentiment: Sentiment;
  sentimentScore: number;
  shareOfVoice: number;
  visibilityScore: number;
  isOwn?: boolean;
}

/** Anything that can answer a question as an `AIResponse`: plug in your own adapter for engines this package does not read. */
export type AnswerProvider = (prompt: string) => Promise<AIResponse | null>;
