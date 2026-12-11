import { SetMetadata } from '@nestjs/common';
import type { RateLimitOptions } from './rate-limit.service.js';

export const RATE_LIMIT_OPTIONS = 'rate-limit-options';

/** Attaches a rate-limit rule to a route handler. Enforced by RateLimitGuard. */
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_OPTIONS, options);
