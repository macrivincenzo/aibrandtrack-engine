// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/**
 * DataForSEO is the source of the ChatGPT, Gemini and Google AI answers. When it is down or the account is out of
 * funds, a run must end in a clear "try again later" state: never an empty run presented as a real result, never a
 * crash.
 */

export type DataUnavailableReason = 'outage' | 'out_of_funds';

export class DataUnavailableError extends Error {
  readonly reason: DataUnavailableReason;
  constructor(reason: DataUnavailableReason, detail: string) {
    super(`DataForSEO unavailable (${reason}): ${detail}`);
    this.name = 'DataUnavailableError';
    this.reason = reason;
  }
}

export function isDataUnavailable(e: unknown): e is DataUnavailableError {
  return e instanceof DataUnavailableError || (!!e && typeof e === 'object' && (e as { name?: unknown }).name === 'DataUnavailableError');
}

/**
 * DataForSEO task codes (docs.dataforseo.com/v3/appendix/errors, read 2026-11-20).
 * Funds: 40200 payment required, 40210 insufficient funds, 40203 spending limit exceeded; HTTP 402 at the request level.
 * Account paused: 40201. Service: 50000 internal error, 50001 balance check failed, 50301/50302 third-party service
 * unavailable, 50303 update in progress, 50304 temporarily unavailable, 50401 internal timeout; 40202/40209 rate limits.
 */
export const DFS_FUNDS_CODES = new Set([40200, 40201, 40203, 40210]);
export const DFS_OUTAGE_CODES = new Set([40202, 40209, 50000, 50001, 50301, 50302, 50303, 50304, 50401]);
