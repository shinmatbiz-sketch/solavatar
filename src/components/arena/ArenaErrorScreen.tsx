'use client';

import Link from 'next/link';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

interface ArenaErrorScreenProps {
  message: string;
  digest?: string;
  onRetry?: () => void;
}

/**
 * Shared NEO-CRT arcade error screen for Playground & Arena routes.
 * Offers quick links back to Arena Select and a 1-click fallback to demo battles.
 */
export function ArenaErrorScreen({ message, digest, onRetry }: ArenaErrorScreenProps) {
  const { locale } = useLanguage();
  const t = getMessages(locale).arena;

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="pixel-frame p-8 max-w-lg text-center flex flex-col items-center gap-5 bg-surface">
        <div className="text-5xl">
          <span className="glitch-text inline-block text-danger">▲</span>
        </div>

        <div>
          <p className="text-danger text-lg tracking-wider font-arcade">
            {t.battleLoadErrorTitle}
          </p>
          <p className="text-sm text-muted mt-2 leading-6 font-pixel">{message}</p>
        </div>

        {digest && <p className="text-xs text-muted/50 font-mono">ID: {digest}</p>}

        <div className="flex flex-col sm:flex-row gap-3 mt-3 w-full justify-center">
          {onRetry && (
            <button
              type="button"
              onClick={() => onRetry()}
              className="pixel-btn px-4 py-2 text-xs font-pixel"
            >
              {t.retryBtn}
            </button>
          )}

          <Link href="/playground" className="pixel-btn pixel-btn--ghost px-4 py-2 text-xs font-pixel">
            {t.backArenaBtn}
          </Link>

          <Link
            href="/playground/demo:degen/demo:og"
            className="pixel-btn px-4 py-2 text-xs font-pixel text-accent border-accent/60"
          >
            {t.tryDemoBtn}
          </Link>
        </div>
      </div>
    </main>
  );
}
