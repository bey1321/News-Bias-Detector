/**
 * Rate Limiter — in-memory rate limiting for API routes
 *
 * Uses a sliding window algorithm keyed by IP address.
 * Production deployments should use Redis-backed rate limiting.
 *
 * skills optimize --dir utils
 */

interface WindowEntry {
  count: number;
  windowStart: number;
}

const store = new Map<string, WindowEntry>();

const WINDOW_MS = 60_000; // 1 minute
const DEFAULT_MAX = parseInt(process.env.RATE_LIMIT_RPM ?? "10", 10);

/**
 * Check and record a rate-limit attempt for a given key.
 * Returns `{ allowed: boolean; remaining: number; resetAt: number }`.
 */
export function checkRateLimit(
  key: string,
  maxRequests = DEFAULT_MAX
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    // New window
    store.set(key, { count: 1, windowStart: now });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + WINDOW_MS };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.windowStart + WINDOW_MS,
    };
  }

  entry.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetAt: entry.windowStart + WINDOW_MS,
  };
}

/**
 * Extract the client IP from Next.js request headers.
 */
export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}
