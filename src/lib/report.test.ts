import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getWalletReport } from './report';

describe('getWalletReport (characterization)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-19T12:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  test('demo:ancient is deterministic (stage 6 whale)', async () => {
    const r = await getWalletReport('demo:ancient');
    expect(r.stats.stage).toBe(6);
    expect(r.stats).toMatchSnapshot();
  });

  test.each(['demo:newbie', 'demo:degen', 'demo:og'])(
    'demo profile %s freezes stats under pinned clock',
    async (addr) => {
      const r = await getWalletReport(addr);
      expect(r.address).toBe(addr);
      expect(r.demoLabel).toBeTruthy();
      expect(r.txCountIsLowerBound).toBe(false);

      expect(r.stats).toMatchSnapshot();
    },
  );

  test('invalid address throws ReportError(400)', async () => {
    await expect(getWalletReport('not-a-valid-address!')).rejects.toMatchObject({
      status: 400,
    });
  });

  test('real address without HELIUS_API_KEY throws 503', async () => {
    vi.stubEnv('HELIUS_API_KEY', '');
    await expect(
      getWalletReport('DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK'),
    ).rejects.toMatchObject({ status: 503 });
  });

  test('falls back to devnet when mainnet has zero transactions', async () => {
    vi.stubEnv('HELIUS_API_KEY', 'test-key');
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes('api.helius.xyz')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('mainnet.helius-rpc.com')) {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: 'solavatar', result: [] }), {
          status: 200,
        });
      }
      if (url.includes('api-devnet.helius-rpc.com')) {
        return new Response(
          JSON.stringify([
            {
              signature: 'devsig1',
              timestamp: Math.floor(Date.parse('2026-07-01T00:00:00Z') / 1000),
              type: 'SWAP',
              source: 'JUPITER',
              fee: 5000,
              instructions: [{ programId: 'Prog1' }, { programId: 'Prog2' }],
            },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('devnet.helius-rpc.com')) {
        return new Response(
          JSON.stringify({
            jsonrpc: '2.0',
            id: 'solavatar',
            result: [{ signature: 'devsig1', blockTime: Math.floor(Date.parse('2026-07-01T00:00:00Z') / 1000) }],
          }),
          { status: 200 },
        );
      }
      throw new Error(`Unexpected URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    const r = await getWalletReport('DKAQydzVUXykX5ybMypotdb7CCKFnn2YA7KavPFpHLcP');
    expect(r.network).toBe('devnet');
    expect(r.metrics.txCount).toBe(1);
    expect(r.stats.level).toBe(1);
    expect(r.stats.strength).toBeGreaterThan(0);
    expect(r.stats.curiosity).toBeGreaterThan(0);
  });

  test('returns mainnet zeroed report when devnet fallback throws', async () => {
    vi.stubEnv('HELIUS_API_KEY', 'test-key');
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (url.includes('api.helius.xyz')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (url.includes('mainnet.helius-rpc.com')) {
        return new Response(JSON.stringify({ jsonrpc: '2.0', id: 'solavatar', result: [] }), {
          status: 200,
        });
      }
      return new Response('devnet error', { status: 500 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const r = await getWalletReport('DKAQydzVUXykX5ybMypotdb7CCKFnn2YA7KavPFpHLcP');
    expect(r.network).toBe('mainnet-beta');
    expect(r.metrics.txCount).toBe(0);
    expect(r.stats.level).toBe(0);
  });
});
