import { describe, expect, test } from 'vitest';
import { DEMO_PROFILES, isDemoAddress, makeDemoHistory } from './fixtures';

describe('demo fixtures', () => {
  test('recognizes demo addresses', () => {
    expect(isDemoAddress('demo:degen')).toBe(true);
    expect(isDemoAddress('DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK')).toBe(false);
  });

  test('provides three profiles with distinct activity levels', () => {
    expect(Object.keys(DEMO_PROFILES)).toEqual(
      expect.arrayContaining(['demo:newbie', 'demo:degen', 'demo:og']),
    );
    const newbie = makeDemoHistory('demo:newbie');
    const degen = makeDemoHistory('demo:degen');
    expect(degen.length).toBeGreaterThan(newbie.length);
  });

  test('is deterministic', () => {
    expect(makeDemoHistory('demo:degen')).toEqual(makeDemoHistory('demo:degen'));
  });

  test('degen profile contains swaps and NFT trades', () => {
    const degen = makeDemoHistory('demo:degen');
    expect(degen.some((t) => t.type === 'SWAP')).toBe(true);
    expect(degen.some((t) => t.type.startsWith('NFT_'))).toBe(true);
  });
});
