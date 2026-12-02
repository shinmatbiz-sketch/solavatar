'use client';

import { useEffect } from 'react';
import { ArenaErrorScreen } from '@/components/arena/ArenaErrorScreen';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

interface ErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

/**
 * Error boundary for the Playground VS battle route.
 * Uses Next.js 16's unstable_retry for re-fetching.
 */
export default function BattleError({ error, unstable_retry }: ErrorProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;

  useEffect(() => {
    console.error('[Solavatar] Playground battle error:', error);
  }, [error]);

  return (
    <ArenaErrorScreen
      message={error.message || t.boundaryFallback}
      digest={error.digest}
      onRetry={unstable_retry}
    />
  );
}
