'use client';

import { useEffect } from 'react';
import { ErrorScreen } from '@/components/ErrorScreen';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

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
  const { locale } = useLanguage();
  const t = getMessages(locale).error;

  useEffect(() => {
    console.error('[Solavatar] Wallet page error:', error);
  }, [error]);

  return (
    <ErrorScreen
      message={error.message || t.defaultWalletError}
      digest={error.digest}
      onRetry={unstable_retry}
    />
  );
}
