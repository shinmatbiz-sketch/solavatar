import { describe, expect, test } from 'vitest';
import { generateCharacterData } from './skinGenerator';

const ADDR_A = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';
const ADDR_B = '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1';

describe('skinGenerator', () => {
  test('generates valid character data structures', () => {
    const data = generateCharacterData(ADDR_A);
    expect(data.address).toBe(ADDR_A);
    expect(data.name).toBeDefined();
    expect(data.className).toBeDefined();
    expect(data.element).toBeDefined();
    expect(data.personality).toBeDefined();
    expect(data.stats.hp).toBeGreaterThanOrEqual(60);
    expect(data.stats.hp).toBeLessThanOrEqual(99);
    expect(data.skinPixels.length).toBe(64 * 64 * 4);
  });

  test('is deterministic for the same address', () => {
    const data1 = generateCharacterData(ADDR_A);
    const data2 = generateCharacterData(ADDR_A);
    expect(data1.name).toBe(data2.name);
    expect(data1.className).toBe(data2.className);
    expect(data1.element).toBe(data2.element);
    expect(data1.stats.hp).toBe(data2.stats.hp);
    expect(data1.skinPixels).toEqual(data2.skinPixels);
  });

  test('differs between different addresses', () => {
    const data1 = generateCharacterData(ADDR_A);
    const data2 = generateCharacterData(ADDR_B);
    // At least one of name, skinPixels, or stats should differ between two random addresses
    const isDifferent =
      data1.name !== data2.name ||
      JSON.stringify(data1.skinPixels) !== JSON.stringify(data2.skinPixels);
    expect(isDifferent).toBe(true);
  });
});
