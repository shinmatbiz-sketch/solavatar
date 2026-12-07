import type { SafetySignal } from './tokenSafety';

export const RECENT_CHECKS_STORAGE_KEY = 'solavatar_recent_checks_v1';

export interface RecentCheckEntry {
  mint: string;
  symbol: string;
  name: string;
  signal: SafetySignal;
  priceUsd: number;
  checkedAt: string;
}

export function addRecentCheckEntry(
  current: RecentCheckEntry[],
  entry: RecentCheckEntry,
  maxItems = 5,
): RecentCheckEntry[] {
  const filtered = current.filter((item) => item.mint !== entry.mint);
  return [entry, ...filtered].slice(0, Math.max(1, maxItems));
}

export function parseRecentChecksJson(raw: string | null): RecentCheckEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: RecentCheckEntry[] = [];
    for (const row of parsed) {
      if (
        row &&
        typeof row.mint === 'string' &&
        typeof row.symbol === 'string' &&
        (row.signal === 'safe' ||
          row.signal === 'caution' ||
          row.signal === 'danger')
      ) {
        out.push({
          mint: row.mint,
          symbol: row.symbol,
          name: typeof row.name === 'string' ? row.name : row.symbol,
          signal: row.signal,
          priceUsd:
            typeof row.priceUsd === 'number' && Number.isFinite(row.priceUsd)
              ? row.priceUsd
              : 0,
          checkedAt:
            typeof row.checkedAt === 'string'
              ? row.checkedAt
              : new Date().toISOString(),
        });
      }
    }
    return out.slice(0, 5);
  } catch {
    return [];
  }
}

export function loadRecentChecks(): RecentCheckEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseRecentChecksJson(
      window.localStorage.getItem(RECENT_CHECKS_STORAGE_KEY),
    );
  } catch {
    return [];
  }
}

export function recordRecentCheck(
  entry: RecentCheckEntry,
  maxItems = 5,
): RecentCheckEntry[] {
  const next = addRecentCheckEntry(loadRecentChecks(), entry, maxItems);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        RECENT_CHECKS_STORAGE_KEY,
        JSON.stringify(next),
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function clearRecentChecks(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_CHECKS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
