import { describe, expect, test } from 'vitest';
import {
  formatFriendlyApiError,
  resolveSolanaMintInput,
  WRAPPED_SOL_MINT,
  type MarketPulse,
} from './coingecko';
import { deriveMarketCondition, getMarketConditionCopy } from './marketBuff';

function makePulse(mood: MarketPulse['mood'], change: number): MarketPulse {
  return {
    dataSource: 'pro',
    solPriceUsd: 145.5,
    solChange24hPct: change,
    mood,
    rates: { USD: 1, JPY: 150, EUR: 0.92 },
    trendingTokens: [
      {
        mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
        symbol: 'JUP',
        name: 'Jupiter',
        priceUsd: 0.95,
        change24hPct: 12.4,
        tvlUsd: 5_000_000,
        volume24hUsd: 20_000_000,
        dex: 'Raydium',
      },
    ],
    updatedAt: '2026-12-06T00:00:00.000Z',
  };
}

describe('marketBuff', () => {
  test('sunny market boosts ATK and CRIT', () => {
    const cond = deriveMarketCondition(makePulse('sunny', 5.2));
    expect(cond.mood).toBe('sunny');
    expect(cond.atkMultiplier).toBeGreaterThan(1);
    expect(cond.critBonus).toBeGreaterThan(0);
    expect(cond.trendingTopSymbol).toBe('JUP');
    expect(getMarketConditionCopy(cond, 'ja').title).toContain('快晴');
  });

  test('stormy market boosts DEF and EVADE', () => {
    const cond = deriveMarketCondition(makePulse('stormy', -6.1));
    expect(cond.mood).toBe('stormy');
    expect(cond.defMultiplier).toBeGreaterThan(1);
    expect(cond.evadeBonus).toBeGreaterThan(0);
    expect(getMarketConditionCopy(cond, 'en').title).toContain('STORM');
  });

  test('null pulse falls back safely to neutral calm arena', () => {
    const cond = deriveMarketCondition(null);
    expect(cond.mood).toBe('calm');
    expect(cond.dataSource).toBe('fallback');
    expect(cond.atkMultiplier).toBe(1);
    expect(cond.defMultiplier).toBe(1);
  });
});

describe('formatFriendlyApiError', () => {
  test('converts raw CoinGecko 429 JSON into user-friendly message', () => {
    const raw =
      'CoinGecko API HTTP 429: {"status":{"error_code":429,"error_message":"You\'ve exceeded the Rate Limit"}}';
    const ja = formatFriendlyApiError(raw, 'ja');
    const en = formatFriendlyApiError(raw, 'en');
    expect(ja).not.toContain('{"status"');
    expect(ja).toContain('混み合って');
    expect(en).toContain('rate limit');
  });
});

describe('resolveSolanaMintInput', () => {
  test('resolves preset symbols and GeckoTerminal token URLs without network', async () => {
    expect(await resolveSolanaMintInput('sol')).toBe(WRAPPED_SOL_MINT);
    expect(await resolveSolanaMintInput('btc')).toBe(
      'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
    );
    expect(await resolveSolanaMintInput('cbBTC')).toBe(
      'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
    );
    expect(await resolveSolanaMintInput('WBTC')).toBe(
      '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh',
    );
    expect(await resolveSolanaMintInput('eth')).toBe(
      '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
    );
    expect(await resolveSolanaMintInput('WETH')).toBe(
      '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
    );
    expect(await resolveSolanaMintInput('JUP')).toBe(
      'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    );
    expect(
      await resolveSolanaMintInput(
        'https://www.geckoterminal.com/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
      ),
    ).toBe('DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263');
  });
});
