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
      expect(r.characterSvg.startsWith('<svg')).toBe(true);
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
});
