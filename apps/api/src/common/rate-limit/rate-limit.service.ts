import { Injectable } from '@nestjs/common';

export interface RateLimitOptions {
  /** Maximum number of attempts allowed inside one window. */
  readonly limit: number;
  /** Window length in milliseconds. */
  readonly windowMs: number;
}

export interface RateLimitDecision {
  readonly allowed: boolean;
  /** Whole seconds until the window resets; 0 when the request is allowed. */
  readonly retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/** Above this size, expired buckets are purged before inserting new ones. */
const PRUNE_THRESHOLD = 10_000;

/**
 * In-memory fixed-window rate limiter. One instance per process, so it covers
 * the MVP's single API instance; a shared store is required once the API runs
 * on more than one instance.
 */
@Injectable()
export class RateLimitService {
  private readonly buckets = new Map<string, Bucket>();

  consume(key: string, options: RateLimitOptions): RateLimitDecision {
    const now = Date.now();

    if (this.buckets.size >= PRUNE_THRESHOLD) {
      this.prune(now);
    }

    const bucket = this.buckets.get(key);

    if (bucket === undefined || now >= bucket.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (bucket.count < options.limit) {
      bucket.count += 1;
      return { allowed: true, retryAfterSeconds: 0 };
    }

    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  private prune(now: number): void {
    for (const [key, bucket] of this.buckets) {
      if (now >= bucket.resetAt) {
        this.buckets.delete(key);
      }
    }
  }
}
