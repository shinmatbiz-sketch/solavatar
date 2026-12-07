import { afterEach, describe, expect, test, vi } from 'vitest';
import { DEMO_USD_JPY } from './fixtures';
import { classifyHoldingLiquidity, getTokenPortfolio } from './portfolio';

describe('getTokenPortfolio (characterization)', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  test.each(['demo:og', 'demo:ancient'])(
    'demo address %s returns fixture holdings without network',
    async (addr) => {
      const p = await getTokenPortfolio(addr);
      expect(p.error).toBeNull();
      expect(p.usdJpy).toBe(DEMO_USD_JPY);
      expect(p.holdings.length).toBeGreaterThan(0);
      expect(p.holdings).toMatchSnapshot();
    },
  );

  test('real address without COINGECKO_API_KEY and HELIUS_API_KEY returns error string', async () => {
    vi.stubEnv('COINGECKO_API_KEY', '');
    vi.stubEnv('HELIUS_API_KEY', '');
    const p = await getTokenPortfolio(
      'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
    );
    expect(p.holdings).toEqual([]);
    expect(p.error).toContain('HELIUS_API_KEY');
  });

  test('classifies holding liquidity signals and warns on null valueUsd', () => {
    expect(classifyHoldingLiquidity(null, 500_000)).toBe('danger');
    expect(classifyHoldingLiquidity(10, 200_000)).toBe('safe');
    expect(classifyHoldingLiquidity(10, 50_000)).toBe('caution');
    expect(classifyHoldingLiquidity(10, 10_000)).toBe('danger');
    expect(classifyHoldingLiquidity(10, null)).toBeUndefined();
  });

  test('uses CoinGecko Wallet API for real addresses even when HELIUS_API_KEY is unset', async () => {
    vi.stubEnv('COINGECKO_API_KEY', 'cg_test_pro_key');
    vi.stubEnv('COINGECKO_API_TIER', 'pro');
    vi.stubEnv('HELIUS_API_KEY', '');

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/balances')) {
        return new Response(
          JSON.stringify({
            data: {
              attributes: {
                total_value_usd: '120',
                balances: [
                  {
                    address: '11111111111111111111111111111111',
                    token_type: 'native',
                    symbol: 'SOL',
                    name: 'Solana',
                    balance: '2',
                    price_usd: '60',
                    value_usd: '120',
                    h24_price_change_percentage: '5.5',
                    total_reserve_in_usd: '5000000',
                  },
                ],
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/pnl')) {
        return new Response(
          JSON.stringify({
            data: {
              attributes: {
                total_realized_pnl_usd: 25,
                total_unrealized_pnl_usd: 15,
                total_tokens: 1,
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('frankfurter')) {
        return new Response(JSON.stringify({ rates: { JPY: 155 } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    });

    const p = await getTokenPortfolio(
      'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
    );
    expect(p.error).toBeNull();
    expect(p.portfolioSource).toBe('coingecko_wallet');
    expect(p.holdings[0].mint).toBe('native');
    expect(p.holdings[0].liquiditySignal).toBe('safe');
    expect(p.walletPnl?.totalRealizedPnlUsd).toBe(25);
    expect(p.walletPnl?.totalUnrealizedPnlUsd).toBe(15);
  });
});
