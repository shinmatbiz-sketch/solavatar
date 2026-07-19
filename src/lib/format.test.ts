import { describe, expect, test } from 'vitest';
import { formatAmount, formatValue } from './format';

describe('formatValue', () => {
  test('formats JPY without decimals above ¥1000', () => {
    expect(formatValue(12.3, 155)).toBe('¥1,907');
  });

  test('formats small JPY with two decimals', () => {
    expect(formatValue(3.5, 155)).toBe('¥542.5');
  });

  test('keeps significant digits for micro prices (meme coins)', () => {
    expect(formatValue(0.0000221, 155.2)).toBe('¥0.00343');
  });

  test('falls back to USD without a rate and shows dash without a value', () => {
    expect(formatValue(1000, null)).toBe('$1,000.00');
    expect(formatValue(0.0000221, null)).toBe('$0.0000221');
    expect(formatValue(null, 155)).toBe('—');
  });
});

describe('formatAmount', () => {
  test('compacts millions, trims decimals by magnitude', () => {
    expect(formatAmount(12_400_000)).toBe('12.4M');
    expect(formatAmount(2405)).toBe('2,405');
    expect(formatAmount(12.35)).toBe('12.35');
    expect(formatAmount(0.4242)).toBe('0.4242');
  });
});
