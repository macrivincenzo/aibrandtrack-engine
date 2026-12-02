// Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.

/** Where the engine reports a read that failed or was retried. Silent unless you pass one (for example `console`). */
export interface Logger {
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

export const silentLogger: Logger = { warn: () => {}, error: () => {} };

export const LOG_PREFIX = '[aibrandtrack-engine]';
