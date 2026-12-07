import { describe, expect, test } from 'vitest';
import { DEFAULT_FIAT_RATES, WRAPPED_SOL_MINT } from './coingecko';
import {
  buildTokenCheckHomeBlink,
  buildTokenCheckResultBlink,
  resolveTokenCheckExternalLink,
} from './tokenCheckBlink';
import type { TokenCheckResult } from './tokenCheckService';

function makeResult(overall: 'safe' | 'caution' | 'danger'): TokenCheckResult {
  const mint =
    overall === 'danger'
      ? 'RiskyMint1111111111111111111111111111111111'
      : 'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij';

  return {
    snapshot: {
      dataSource: 'pro',
      mint,
      symbol: overall === 'danger' ? 'RUG' : 'cbBTC',
      name: overall === 'danger' ? 'Rug Coin' : 'Coinbase Wrapped BTC',
      imageUrl: 'https://coin-images.coingecko.com/coins/images/40143/large/cbbtc.webp',
      priceUsd: overall === 'danger' ? 0.0012 : 48500,
      fdvUsd: 100_000_000,
      change24hPct: overall === 'danger' ? -62.5 : 3.4,
      volume24hUsd: 25_000_000,
      topPoolAddress: 'Pool111111111111111111111111111111111111111',
      topPoolName: 'cbBTC / USDC',
      topDexName: 'Orca',
      poolTvlUsd: 4_000_000,
      poolAgeDays: 220,
      buys24h: 3500,
      sells24h: 2900,
      sparkline24h: [],
    },
    authorities: {
      mint,
      isKnownStablecoin: false,
      isKnownWrappedAsset: overall !== 'danger',
      rpcReachable: true,
      decimals: 8,
      supplyFormatted: '10K',
      mintAuthority: overall === 'danger' ? 'Attacker111' : 'CoinbaseMint111',
      freezeAuthority: null,
    },
    report: {
      overall,
      avatarMood:
        overall === 'safe' ? 'happy' : overall === 'caution' ? 'careful' : 'alert',
      buyRatioPct: 54,
      gtScore: overall === 'danger' ? 28 : 79.2,
      forensicsApplied: true,
      checks: [
        { id: 'liquidity', status: overall, metricValue: '$4.00M' },
        { id: 'poolAge', status: overall, metricValue: '220d' },
        { id: 'tradeBalance', status: overall, metricValue: '55% buys' },
        {
          id: 'authorities',
          status: overall === 'danger' ? 'danger' : 'safe',
          metricValue: overall === 'danger' ? 'Print ON' : 'Wrapped Asset',
        },
        { id: 'holderConcentration', status: overall, metricValue: 'Top1 19.2%' },
        { id: 'recentDump', status: overall, metricValue: '-1.8% (4h)' },
      ],
    },
    forensicsExtra: null,
    rates: DEFAULT_FIAT_RATES,
    checkedAt: '2026-12-07T09:00:00.000Z',
  };
}

describe('tokenCheckBlink', () => {
  test('builds home discovery Blink with presets, interactive token param, and attribution', () => {
    const action = buildTokenCheckHomeBlink('https://solavatar.vercel.app/');
    expect(action.type).toBe('action');
    expect(action.icon).toBe('https://solavatar.vercel.app/blink-icon.svg');
    expect(action.description).toContain('CoinGecko API');
    expect(action.description).toContain('GeckoTerminal');
    expect(action.description).toContain('not financial advice');

    const labels = action.links.actions.map((a) => a.label);
    expect(labels).toContain('Check SOL');
    expect(labels).toContain('Check BTC');
    expect(labels).toContain('Check ETH');
    expect(labels).toContain('Check JUP');

    const inputAction = action.links.actions.find(
      (a) => a.label === 'Check Any Token',
    );
    expect(inputAction?.type).toBe('post');
    expect(inputAction?.parameters?.[0]?.name).toBe('token');
    expect(inputAction?.href).toBe(
      'https://solavatar.vercel.app/api/actions/check?token={token}',
    );
  });

  test('includes Safe Jupiter external-link and report link for safe tokens', () => {
    const action = buildTokenCheckResultBlink(
      makeResult('safe'),
      'https://solavatar.vercel.app',
    );
    expect(action.title).toContain('🟢 SAFE');
    expect(action.title).toContain('cbBTC');
    expect(action.description).toContain('Wrapped Asset');
    expect(action.description).toContain('CoinGecko API');

    const jup = action.links.actions.find(
      (a) => a.label === 'Swap Safely on Jupiter',
    );
    expect(jup?.type).toBe('external-link');
    expect(jup?.href).toContain('?action=jupiter');

    const report = action.links.actions.find(
      (a) => a.label === 'Open Full 6-Check Report',
    );
    expect(report?.type).toBe('external-link');
    expect(report?.href).toContain('?action=report');

    const another = action.links.actions.find(
      (a) => a.label === 'Check Another Token',
    );
    expect(another?.type).toBe('post');
    expect(another?.parameters?.[0]?.name).toBe('token');
  });

  test('omits Jupiter swap action when token verdict is danger', () => {
    const action = buildTokenCheckResultBlink(
      makeResult('danger'),
      'https://solavatar.vercel.app',
    );
    expect(action.title).toContain('🔴 DANGER');
    expect(action.description).toContain('direct swap disabled');

    const jupLinks = action.links.actions.filter((a) =>
      a.href.includes('action=jupiter'),
    );
    expect(jupLinks).toHaveLength(0);

    expect(
      action.links.actions.some((a) => a.label === 'Open Full 6-Check Report'),
    ).toBe(true);
    expect(
      action.links.actions.some((a) => a.label === 'Check Another Token'),
    ).toBe(true);
  });

  test('resolves Jupiter swap and companion report external links cleanly', () => {
    expect(
      resolveTokenCheckExternalLink(
        WRAPPED_SOL_MINT,
        'jupiter',
        'https://solavatar.vercel.app',
      ),
    ).toBe('https://jup.ag/swap/USDC-So11111111111111111111111111111111111111112');

    expect(
      resolveTokenCheckExternalLink(
        'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
        'jupiter',
        'https://solavatar.vercel.app',
      ),
    ).toBe('https://jup.ag/swap/SOL-cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij');

    expect(
      resolveTokenCheckExternalLink(
        'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
        'report',
        'https://solavatar.vercel.app/',
      ),
    ).toBe(
      'https://solavatar.vercel.app/companion?mint=cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij',
    );
  });
});
