import { describe, expect, test } from 'vitest';
import { parseRetroTheme } from './retroTheme';

describe('retroTheme helpers', () => {
  test('parses valid retro theme keys and defaults safely to famicom', () => {
    expect(parseRetroTheme('gameboy')).toBe('gameboy');
    expect(parseRetroTheme('famicom')).toBe('famicom');
    expect(parseRetroTheme(null)).toBe('famicom');
    expect(parseRetroTheme(undefined)).toBe('famicom');
    expect(parseRetroTheme('other')).toBe('famicom');
  });
});
