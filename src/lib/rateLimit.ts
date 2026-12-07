export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, BucketEntry>();

/** Extract caller IP address from standard proxy/Vercel headers. */
export function extractClientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'local';
}

function pruneExpired(now: number): void {
  for (const [k, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(k);
    }
  }
}

/**
 * Fixed-window per-IP rate limiter to protect server-side CoinGecko quota on public routes.
 */
export function checkRateLimit(
  bucket: string,
  key: string,
  limit: number,
  windowMs = 60_000,
): RateLimitDecision {
  const now = Date.now();
  if (rateLimitStore.size > 500) {
    pruneExpired(now);
  }

  const storeKey = `${bucket}:${key}`;
  const current = rateLimitStore.get(storeKey);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(storeKey, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: Math.ceil(windowMs / 1000),
    };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - current.count),
    retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
  };
}

/** Clear all rate limit counters (used by unit tests). */
export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
