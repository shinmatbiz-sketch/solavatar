'use client';

import { useEffect } from 'react';
import { ArenaErrorScreen } from '@/components/arena/ArenaErrorScreen';

interface ErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

/**
 * Error boundary for the Playground VS battle route.
 * Uses Next.js 16's unstable_retry for re-fetching.
 */
export default function BattleError({ error, unstable_retry }: ErrorProps) {
  useEffect(() => {
    console.error('[Solavatar] Playground battle error:', error);
  }, [error]);

  return (
    <ArenaErrorScreen
      message={error.message || 'バトルの読み込みに失敗しました'}
      digest={error.digest}
      onRetry={unstable_retry}
    />
  );
}
