import { describe, expect, test } from 'vitest';
import {
  addRecentCheckEntry,
  parseRecentChecksJson,
  type RecentCheckEntry,
} from './companionHistory';

function makeEntry(
  mint: string,
  symbol: string,
  signal: RecentCheckEntry['signal'] = 'safe',
): RecentCheckEntry {
  return {
    mint,
    symbol,
    name: symbol,
    signal,
    priceUsd: 1.23,
    checkedAt: '2026-12-07T00:00:00.000Z',
  };
}

describe('companionHistory', () => {
  test('deduplicates by mint, puts newest first, and caps at 5 entries', () => {
    let list: RecentCheckEntry[] = [];
    for (let i = 1; i <= 6; i++) {
      list = addRecentCheckEntry(list, makeEntry(`mint-${i}`, `TOK${i}`));
    }
    expect(list).toHaveLength(5);
    expect(list.map((x) => x.symbol)).toEqual([
      'TOK6',
      'TOK5',
      'TOK4',
      'TOK3',
      'TOK2',
    ]);

    list = addRecentCheckEntry(list, makeEntry('mint-4', 'TOK4', 'caution'));
    expect(list).toHaveLength(5);
    expect(list[0].symbol).toBe('TOK4');
    expect(list[0].signal).toBe('caution');
  });

  test('safely handles invalid or corrupted JSON payloads', () => {
    expect(parseRecentChecksJson(null)).toEqual([]);
    expect(parseRecentChecksJson('{bad json')).toEqual([]);
    expect(
      parseRecentChecksJson(
        JSON.stringify([{ invalid: true }, makeEntry('m1', 'SOL', 'safe')]),
      ),
    ).toHaveLength(1);
  });
});
