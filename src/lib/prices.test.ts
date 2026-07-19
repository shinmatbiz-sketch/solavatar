import { describe, expect, test } from 'vitest';
import {
  change4hFromOhlcv,
  parseBirdeyeChanges,
  selectTopPool,
} from './prices';

describe('parseBirdeyeChanges', () => {
  test('maps priceChangePercent per mint', () => {
    const json = {
      success: true,
      data: {
        mintA: { price: 75.4, priceChangePercent: 5.2 },
        mintB: { price: 0.8, priceChangePercent: -1.75 },
        mintC: { price: 1.0, priceChangePercent: null },
      },
    };
    const map = parseBirdeyeChanges(json);
    expect(map.get('mintA')).toBeCloseTo(5.2);
    expect(map.get('mintB')).toBeCloseTo(-1.75);
    expect(map.get('mintC')).toBeNull();
  });

  test('returns empty map for failed or malformed responses', () => {
    expect(parseBirdeyeChanges({ success: false }).size).toBe(0);
    expect(parseBirdeyeChanges({}).size).toBe(0);
    expect(parseBirdeyeChanges(null).size).toBe(0);
  });
});

// GeckoTerminal ohlcv_list rows: [timestamp, open, high, low, close, volume]
function row(ts: number, close: number): number[] {
  return [ts, close, close, close, close, 1000];
}

const MINT = 'So11111111111111111111111111111111111111112';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const NOW = new Date('2026-07-19T00:00:00Z');

function pool(
  address: string,
  base: string,
  quote: string,
  opts: { volumeH24?: number; createdDaysAgo?: number } = {},
) {
  const created = new Date(
    NOW.getTime() - (opts.createdDaysAgo ?? 365) * 86_400_000,
  );
  return {
    attributes: {
      address,
      reserve_in_usd: '1000000',
      volume_usd: { h24: String(opts.volumeH24 ?? 0) },
      pool_created_at: created.toISOString(),
    },
    relationships: {
      base_token: { data: { id: `solana_${base}` } },
      quote_token: { data: { id: `solana_${quote}` } },
    },
  };
}

describe('selectTopPool', () => {
  test('prefers an established trusted-counterpart pool over a fresh scam pool', () => {
    const pools = [
      // Brand-new pool with the mint as quote and a random counterpart
      pool('scamPool', 'CXMTmint', MINT, { volumeH24: 9e9, createdDaysAgo: 1 }),
      pool('realPool', MINT, USDC, { volumeH24: 50_000_000 }),
    ];
    expect(selectTopPool(pools, MINT, NOW)).toEqual({
      pool: 'realPool',
      side: 'base',
    });
  });

  test('prefers trusted counterpart over higher-volume untrusted pool', () => {
    const pools = [
      pool('untrusted', MINT, 'RANDOMmint', { volumeH24: 90_000_000 }),
      pool('trusted', MINT, USDC, { volumeH24: 10_000_000 }),
    ];
    expect(selectTopPool(pools, MINT, NOW)?.pool).toBe('trusted');
  });

  test('uses quote side when the chosen pool has the mint as quote', () => {
    const pools = [pool('p1', USDC, MINT, { volumeH24: 1000 })];
    expect(selectTopPool(pools, MINT, NOW)).toEqual({
      pool: 'p1',
      side: 'quote',
    });
  });

  test('falls back to young pools when nothing older exists', () => {
    const pools = [
      pool('youngSmall', MINT, 'X', { volumeH24: 10, createdDaysAgo: 1 }),
      pool('youngBig', MINT, 'Y', { volumeH24: 5000, createdDaysAgo: 1 }),
    ];
    expect(selectTopPool(pools, MINT, NOW)?.pool).toBe('youngBig');
  });

  test('ignores pools that do not involve the mint and handles empty input', () => {
    expect(selectTopPool([pool('px', 'A', 'B')], MINT, NOW)).toBeNull();
    expect(selectTopPool([], MINT, NOW)).toBeNull();
  });
});

describe('change4hFromOhlcv', () => {
  test('computes percent change vs the close 4 hours earlier', () => {
    const list = [
      row(5000, 110), // newest
      row(4000, 108),
      row(3000, 104),
      row(2000, 101),
      row(1000, 100), // 4h earlier
    ];
    expect(change4hFromOhlcv(list)).toBeCloseTo(10);
  });

  test('handles ascending input order too', () => {
    const list = [
      row(1000, 100),
      row(2000, 101),
      row(3000, 104),
      row(4000, 108),
      row(5000, 110),
    ];
    expect(change4hFromOhlcv(list)).toBeCloseTo(10);
  });

  test('returns null when history is too short or base price invalid', () => {
    expect(change4hFromOhlcv([row(1, 100)])).toBeNull();
    expect(change4hFromOhlcv([])).toBeNull();
    expect(
      change4hFromOhlcv([row(5, 1), row(4, 1), row(3, 1), row(2, 1), row(1, 0)]),
    ).toBeNull();
  });
});
