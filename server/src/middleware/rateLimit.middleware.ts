import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** How many requests one address may make in a window, and how long the window is. */
export interface RateLimitOptions {
  /** Requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
  /** The error message sent with a 429. */
  message: string;
  /** Returns the current time in milliseconds; tests pass their own. */
  now?: () => number;
}

/** One address's count in the current window. */
interface Bucket {
  /** Requests so far in this window. */
  count: number;
  /** When this window ends, in milliseconds. */
  resetAt: number;
}

/**
 * Limits how often one address can call a route, counted in memory on this server. Enough to stop
 * one script filling the database through a public route; it resets when the server restarts.
 * Behind a proxy, `app.set('trust proxy', ...)` must be set so `req.ip` is the visitor's address.
 *
 * @param options The limit, window and message.
 * @returns Middleware that answers 429 with the standard error envelope once the limit is passed.
 */
export function rateLimit({
  limit,
  windowMs,
  message,
  now = Date.now,
}: RateLimitOptions): RequestHandler {
  const buckets = new Map<string, Bucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const time = now();
    // Drop finished windows now and then, so the map doesn't grow without end.
    if (buckets.size > 10_000) {
      for (const [key, bucket] of buckets) {
        if (bucket.resetAt <= time) {
          buckets.delete(key);
        }
      }
    }

    const key = req.ip ?? 'unknown';
    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= time) {
      bucket = { count: 0, resetAt: time + windowMs };
      buckets.set(key, bucket);
    }
    bucket.count += 1;

    if (bucket.count > limit) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - time) / 1000)));
      res.status(429).json({ success: false, error: message });
      return;
    }
    next();
  };
}
