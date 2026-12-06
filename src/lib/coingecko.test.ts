import { describe, expect, test } from 'vitest';
import {
  buildOnchainUrl,
  isFamilySafeTokenLabel,
  normalizeTrendingTokens,
  resolveCoinGeckoConfig,
} from './coingecko';

describe('coingecko client helpers', () => {
  test('switches cleanly between pro, demo, and public modes', () => {
    const pro = resolveCoinGeckoConfig({
      COINGECKO_API_KEY: 'cg_secret',
      COINGECKO_API_TIER: 'pro',
    });
    expect(pro.mode).toBe('pro');
    expect(pro.headers['x-cg-pro-api-key']).toBe('cg_secret');
    expect(buildOnchainUrl(pro, '/onchain/networks/solana/trending_pools')).toBe(
      'https://pro-api.coingecko.com/api/v3/onchain/networks/solana/trending_pools',
    );

    const demo = resolveCoinGeckoConfig({
      COINGECKO_API_KEY: 'cg_demo',
      COINGECKO_API_TIER: 'demo',
    });
    expect(demo.mode).toBe('demo');
    expect(demo.headers['x-cg-demo-api-key']).toBe('cg_demo');

    const pub = resolveCoinGeckoConfig({});
    expect(pub.mode).toBe('public');
    expect(buildOnchainUrl(pub, '/onchain/networks/solana/trending_pools')).toBe(
      'https://api.geckoterminal.com/api/v2/networks/solana/trending_pools',
    );
  });

  test('normalizes trending pools into deduplicated trending tokens', () => {
    const payload = {
      data: [
        {
          id: 'solana_pool1',
          attributes: {
            name: 'JUP / USDC',
            base_token_price_usd: '1.25',
            reserve_in_usd: '4500000',
            volume_usd: { h24: '2200000' },
            price_change_percentage: { h24: '8.5' },
          },
          relationships: {
            base_token: { data: { id: 'solana_JUPyiwrY' } },
            dex: { data: { id: 'orca' } },
          },
        },
        {
          id: 'solana_pool2',
          attributes: {
            name: 'JUP / SOL',
            base_token_price_usd: '1.24',
            reserve_in_usd: '2000000',
            volume_usd: { h24: '900000' },
            price_change_percentage: { h24: '8.2' },
          },
          relationships: {
            base_token: { data: { id: 'solana_JUPyiwrY' } },
            dex: { data: { id: 'raydium' } },
          },
        },
      ],
      included: [
        {
          id: 'solana_JUPyiwrY',
          type: 'token',
          attributes: { symbol: 'JUP', name: 'Jupiter', address: 'JUPyiwrY' },
        },
        {
          id: 'orca',
          type: 'dex',
          attributes: { name: 'Orca' },
        },
      ],
    };

    const tokens = normalizeTrendingTokens(payload);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].symbol).toBe('JUP');
    expect(tokens[0].dex).toBe('Orca');
    expect(tokens[0].change24hPct).toBeCloseTo(8.5);
  });

  test('filters explicit NSFW/profane labels while keeping normal tokens', () => {
    expect(isFamilySafeTokenLabel('P=NIS', 'P=NIS Token')).toBe(false);
    expect(isFamilySafeTokenLabel('F*CK', 'Bad Coin')).toBe(false);
    expect(isFamilySafeTokenLabel('CUM', 'CumCoin')).toBe(false);
    expect(isFamilySafeTokenLabel('PEPE', 'Pepe')).toBe(true);
    expect(isFamilySafeTokenLabel('BONK', 'Bonk')).toBe(true);
    expect(isFamilySafeTokenLabel('SOL', 'Wrapped SOL')).toBe(true);
    expect(isFamilySafeTokenLabel('COMP', 'Compass')).toBe(true);

    const payload = {
      data: [
        {
          id: 'solana_bad',
          attributes: {
            name: 'P=NIS / SOL',
            base_token_price_usd: '0.01',
            reserve_in_usd: '50000',
            volume_usd: { h24: '100000' },
            price_change_percentage: { h24: '-73.9' },
          },
          relationships: {
            base_token: { data: { id: 'solana_badmint' } },
            dex: { data: { id: 'pumpswap' } },
          },
        },
        {
          id: 'solana_good',
          attributes: {
            name: 'BONK / SOL',
            base_token_price_usd: '0.00003',
            reserve_in_usd: '2500000',
            volume_usd: { h24: '5000000' },
            price_change_percentage: { h24: '14.2' },
          },
          relationships: {
            base_token: { data: { id: 'solana_DezXAZ8z' } },
            dex: { data: { id: 'raydium' } },
          },
        },
      ],
      included: [
        {
          id: 'solana_badmint',
          type: 'token',
          attributes: { symbol: 'P=NIS', name: 'P=NIS', address: 'BadMint1111111111111111111111111111111111' },
        },
        {
          id: 'solana_DezXAZ8z',
          type: 'token',
          attributes: { symbol: 'BONK', name: 'Bonk', address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
        },
      ],
    };

    const tokens = normalizeTrendingTokens(payload);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].symbol).toBe('BONK');
  });
});
