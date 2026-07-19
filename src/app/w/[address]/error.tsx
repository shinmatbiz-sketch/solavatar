'use client';

import { useEffect } from 'react';
import { ErrorScreen } from '@/components/ErrorScreen';

/**
 * Error boundary for the wallet page segment.
 * Uses Next.js 16's unstable_retry for re-fetching.
 */
export default function WalletError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error('[Solavatar] Wallet page error:', error);
  }, [error]);

  return (
    <ErrorScreen
      message={error.message || 'モンスターの読み込みに失敗しました'}
      digest={error.digest}
      onRetry={unstable_retry}
    />
  );
}
