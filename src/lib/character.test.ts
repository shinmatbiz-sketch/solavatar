import { describe, expect, test } from 'vitest';
import { generateCharacterSvg } from './character';

const ADDR_A = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';
const ADDR_B = '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1';

describe('generateCharacterSvg', () => {
  test('returns an SVG string', () => {
    const svg = generateCharacterSvg(ADDR_A, 2);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('</svg>');
  });

  test('is deterministic for the same address and stage', () => {
    expect(generateCharacterSvg(ADDR_A, 2)).toBe(generateCharacterSvg(ADDR_A, 2));
  });

  test('differs between addresses', () => {
    expect(generateCharacterSvg(ADDR_A, 2)).not.toBe(generateCharacterSvg(ADDR_B, 2));
  });

  test('differs between evolution stages for the same address', () => {
    expect(generateCharacterSvg(ADDR_A, 0)).not.toBe(generateCharacterSvg(ADDR_A, 3));
  });

  test('all 7 stages are deterministic and mutually distinct', () => {
    const svgs = Array.from({ length: 7 }, (_, s) =>
      generateCharacterSvg(ADDR_A, s),
    );
    for (let s = 0; s < 7; s++) {
      expect(svgs[s]).toBe(generateCharacterSvg(ADDR_A, s));
      for (let t = s + 1; t < 7; t++) {
        expect(svgs[s]).not.toBe(svgs[t]);
      }
    }
  });

  test('legend and above use a 16x16 grid', () => {
    for (const stage of [4, 5, 6]) {
      expect(generateCharacterSvg(ADDR_A, stage)).toContain('viewBox="0 0 16 16"');
    }
    expect(generateCharacterSvg(ADDR_A, 3)).toContain('viewBox="0 0 12 12"');
  });

  test('ancient stage carries fixed gold pixels', () => {
    expect(generateCharacterSvg(ADDR_A, 6)).toContain('#f2c14e');
    expect(generateCharacterSvg(ADDR_A, 3)).not.toContain('#f2c14e');
  });
});
