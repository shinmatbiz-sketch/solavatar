'use client';

import { useState } from 'react';
import { useLanguage } from './i18n/LanguageProvider';
import { getMessages } from '@/lib/i18n/messages';

export function ShareActions({ text }: { text: string }) {
  const { locale } = useLanguage();
  const t = getMessages(locale).share;
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  function shareOnX() {
    const url = new URL('https://x.com/intent/post');
    url.searchParams.set('text', text);
    url.searchParams.set('url', window.location.href);
    window.open(url, '_blank', 'noopener');
  }

  return (
    <div className="flex gap-3">
      <button type="button" onClick={copy} className="pixel-btn pixel-btn--ghost px-4 py-2 text-xs">
        {copied ? t.copied : t.copyLink}
      </button>
      <button type="button" onClick={shareOnX} className="pixel-btn px-4 py-2 text-xs">
        {t.shareOnX}
      </button>
    </div>
  );
}
