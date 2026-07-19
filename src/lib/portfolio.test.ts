import { afterEach, describe, expect, test, vi } from 'vitest';
import { DEMO_USD_JPY } from './fixtures';
import { getTokenPortfolio } from './portfolio';

describe('getTokenPortfolio (characterization)', () => {
  afterEach(() => vi.unstubAllEnvs());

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

  test('real address without HELIUS_API_KEY returns error string', async () => {
    vi.stubEnv('HELIUS_API_KEY', '');
    const p = await getTokenPortfolio(
      'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
    );
    expect(p.holdings).toEqual([]);
    expect(p.error).toContain('HELIUS_API_KEY');
  });
});
