import type { LocalDetectiveStats } from './types';

export const DETECTIVE_STATS_STORAGE_KEY = 'solavatar_detective_stats_v1';

export const EMPTY_DETECTIVE_STATS: LocalDetectiveStats = {
  totalSolved: 0,
  totalPlayed: 0,
  bestDailyScore: 0,
  currentStreak: 0,
  lastClearedDate: null,
};

export function parseDetectiveStats(raw: string | null): LocalDetectiveStats {
  if (!raw) return { ...EMPTY_DETECTIVE_STATS };
  try {
    const parsed = JSON.parse(raw) as Partial<LocalDetectiveStats>;
    return {
      totalSolved:
        typeof parsed.totalSolved === 'number' && parsed.totalSolved >= 0
          ? Math.floor(parsed.totalSolved)
          : 0,
      totalPlayed:
        typeof parsed.totalPlayed === 'number' && parsed.totalPlayed >= 0
          ? Math.floor(parsed.totalPlayed)
          : 0,
      bestDailyScore:
        typeof parsed.bestDailyScore === 'number' && parsed.bestDailyScore >= 0
          ? Math.floor(parsed.bestDailyScore)
          : 0,
      currentStreak:
        typeof parsed.currentStreak === 'number' && parsed.currentStreak >= 0
          ? Math.floor(parsed.currentStreak)
          : 0,
      lastClearedDate:
        typeof parsed.lastClearedDate === 'string' && parsed.lastClearedDate
          ? parsed.lastClearedDate
          : null,
    };
  } catch {
    return { ...EMPTY_DETECTIVE_STATS };
  }
}

export function loadDetectiveStats(): LocalDetectiveStats {
  if (typeof window === 'undefined') return { ...EMPTY_DETECTIVE_STATS };
  try {
    return parseDetectiveStats(window.localStorage.getItem(DETECTIVE_STATS_STORAGE_KEY));
  } catch {
    return { ...EMPTY_DETECTIVE_STATS };
  }
}

export function saveDetectiveStats(stats: LocalDetectiveStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DETECTIVE_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private-mode failures cleanly
  }
}

export function applyCaseResult(
  prev: LocalDetectiveStats,
  isCorrect: boolean,
): LocalDetectiveStats {
  return {
    ...prev,
    totalPlayed: prev.totalPlayed + 1,
    totalSolved: prev.totalSolved + (isCorrect ? 1 : 0),
  };
}

function isPreviousUtcDay(prevDateKey: string | null, currentDateKey: string): boolean {
  if (!prevDateKey) return false;
  const prevMs = Date.parse(`${prevDateKey}T00:00:00Z`);
  const currMs = Date.parse(`${currentDateKey}T00:00:00Z`);
  if (Number.isNaN(prevMs) || Number.isNaN(currMs)) return false;
  return currMs - prevMs === 86_400_000;
}

export function applyDailyClear(
  prev: LocalDetectiveStats,
  dateKey: string,
  totalScore: number,
): LocalDetectiveStats {
  const bestDailyScore = Math.max(prev.bestDailyScore, Math.max(0, Math.round(totalScore)));
  let currentStreak = prev.currentStreak;

  if (prev.lastClearedDate === dateKey) {
    currentStreak = Math.max(1, prev.currentStreak);
  } else if (isPreviousUtcDay(prev.lastClearedDate, dateKey)) {
    currentStreak = prev.currentStreak + 1;
  } else {
    currentStreak = 1;
  }

  return {
    ...prev,
    bestDailyScore,
    currentStreak,
    lastClearedDate: dateKey,
  };
}
