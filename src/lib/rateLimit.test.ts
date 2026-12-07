import { afterEach, describe, expect, test } from 'vitest';
import {
  checkRateLimit,
  extractClientIp,
  resetRateLimitStore,
} from './rateLimit';

describe('rateLimit', () => {
  afterEach(() => {
    resetRateLimitStore();
  });

  test('allows requests up to limit and blocks on limit + 1', () => {
    const r1 = checkRateLimit('test-bucket', '1.2.3.4', 2, 10_000);
    const r2 = checkRateLimit('test-bucket', '1.2.3.4', 2, 10_000);
    const r3 = checkRateLimit('test-bucket', '1.2.3.4', 2, 10_000);

    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(1);
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(0);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
    expect(r3.retryAfterSec).toBeGreaterThan(0);

    // Different IP or bucket remains independent
    expect(checkRateLimit('test-bucket', '5.6.7.8', 2, 10_000).allowed).toBe(
      true,
    );
    expect(checkRateLimit('other-bucket', '1.2.3.4', 2, 10_000).allowed).toBe(
      true,
    );
  });

  test('extracts first forwarded client IP and resets store cleanly', () => {
    const h = new Headers({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' });
    expect(extractClientIp(h)).toBe('203.0.113.10');

    checkRateLimit('reset-test', '203.0.113.10', 1, 10_000);
    expect(checkRateLimit('reset-test', '203.0.113.10', 1, 10_000).allowed).toBe(
      false,
    );
    resetRateLimitStore();
    expect(checkRateLimit('reset-test', '203.0.113.10', 1, 10_000).allowed).toBe(
      true,
    );
  });
});
