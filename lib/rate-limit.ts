/**
 * Fixed-window request limiter held in memory. Every server instance counts on
 * its own, so this blunts floods rather than enforcing an exact quota; the
 * Vercel firewall rule in front of `/api` is the shared limit.
 */

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

export type RateLimiter = (key: string, now?: number) => RateLimitResult;

type Window = { count: number; resetAt: number };

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  /** Upper bound on remembered keys, so a flood cannot exhaust memory. */
  maxKeys?: number;
}): RateLimiter {
  const windows = new Map<string, Window>();

  const makeRoom = (now: number): void => {
    for (const [key, window] of windows) {
      if (now >= window.resetAt) windows.delete(key);
    }
    // Still full of live windows: forget the oldest one.
    const oldest = windows.keys().next();
    if (windows.size >= maxKeys && !oldest.done) windows.delete(oldest.value);
  };

  return (key, now = Date.now()) => {
    let window = windows.get(key);
    if (!window || now >= window.resetAt) {
      windows.delete(key);
      if (windows.size >= maxKeys) makeRoom(now);
      window = { count: 0, resetAt: now + windowMs };
      windows.set(key, window);
    }

    if (window.count >= limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((window.resetAt - now) / 1000),
      };
    }

    window.count += 1;
    return { allowed: true };
  };
}
