import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getWalletReport } from '../report';
import { buildNftMetadata } from './metadata';

describe('buildNftMetadata', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-19T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  test('builds standard metadata for a demo wallet', async () => {
    const report = await getWalletReport('demo:og');
    const meta = buildNftMetadata(report, 'https://example.com');
    expect(meta.name.length).toBeGreaterThan(0);
    expect(meta.symbol).toBe('SOLAV');
    expect(meta.image).toBe('https://example.com/api/nft/demo%3Aog/image');
    expect(meta.external_url).toBe('https://example.com/w/demo%3Aog');
    const traits = meta.attributes.map((a) => a.trait_type);
    for (const t of ['Level', 'Stage', 'Rarity', 'STR', 'CHA', 'VIT', 'WIS', 'CUR']) {
      expect(traits).toContain(t);
    }
    expect(meta).toMatchSnapshot();
  });

  test('is deterministic', async () => {
    const report = await getWalletReport('demo:og');
    expect(buildNftMetadata(report, 'https://example.com')).toEqual(
      buildNftMetadata(report, 'https://example.com'),
    );
  });
});
