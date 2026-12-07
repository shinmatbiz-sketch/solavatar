'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/lib/i18n/types';
import { BitButton, BitInput } from './ui/8bit';

/**
 * Direct token check search bar rendered inside the Home Consumer Hub
 * so newcomers can check any Solana token in one step from `/`.
 */
export function HomeTokenCheckBar({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) {
      router.push('/companion');
      return;
    }
    router.push(`/companion?mint=${encodeURIComponent(clean)}`);
  };

  const placeholder =
    locale === 'en'
      ? 'Paste Solana mint, symbol (BTC, ETH, JUP), or URL...'
      : 'コイン名 (BTC, ETH, JUP)・Mintアドレス・URLを貼る...';
  const btnLabel = locale === 'en' ? 'Check Now' : '今すぐ診断';

  return (
    <form
      id="home-token-check"
      onSubmit={handleSubmit}
      className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
    >
      <BitInput
        id="home-token-check-input"
        name="homeTokenCheck"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        wrapperClassName="flex-1"
      />
      <BitButton type="submit" variant="success" size="md">
        🛡️ {btnLabel}
      </BitButton>
    </form>
  );
}
