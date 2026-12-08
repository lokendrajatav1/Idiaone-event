import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Lightweight in-memory rate limiter for auth endpoints.
 * shortcut: single-process memory map; swap to Redis store before horizontal multi-instance scaling.
 */
export function createAuthRateLimiter(maxAttempts = 60, windowMs = 15 * 60 * 1000) {
  const buckets = new Map<string, Bucket>();

  return (req: Request, _res: Response, next: NextFunction): void => {
    if (env.nodeEnv === 'test') {
      return next();
    }

    const key = req.ip || 'unknown';
    const now = Date.now();
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= maxAttempts) {
      return next(
        new AppError(
          429,
          'RATE_LIMIT_EXCEEDED',
          'Too many authentication attempts. Please try again later.'
        )
      );
    }

    existing.count += 1;
    next();
  };
}
