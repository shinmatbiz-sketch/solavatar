'use client';

import { useEffect } from 'react';
import Link from 'next/link';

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
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="pixel-frame p-8 max-w-md text-center flex flex-col items-center gap-4">
        {/* Error icon */}
        <div className="text-5xl">
          <span className="glitch-text inline-block text-danger">▲</span>
        </div>

        <div>
          <p className="text-danger text-lg tracking-wider">ERROR</p>
          <p className="text-sm text-muted mt-2 leading-6">
            {error.message || 'モンスターの読み込みに失敗しました'}
          </p>
        </div>

        {error.digest && (
          <p className="text-xs text-muted/50 font-mono">
            ID: {error.digest}
          </p>
        )}

        <div className="flex gap-3 mt-2">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="pixel-btn px-5 py-2 text-xs"
          >
            ▶ もういちど読み込む
          </button>
          <Link
            href="/"
            className="pixel-btn pixel-btn--ghost px-5 py-2 text-xs"
          >
            ◀ もどる
          </Link>
        </div>
      </div>
    </main>
  );
}
