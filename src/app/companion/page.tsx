import type { Metadata } from 'next';
import { CompanionClient } from '@/components/companion/CompanionClient';

export const metadata: Metadata = {
  title: 'Solavatar Token Check & 60s Rug Detective',
  description:
    'Run a 6-step beginner-friendly Solana safety check or play the 60-second Rug Detective quiz powered by CoinGecko API & Solana RPC.',
};

export default async function CompanionPage({
  searchParams,
}: {
  searchParams: Promise<{ mint?: string; tab?: string; pool?: string }>;
}) {
  const sp = await searchParams;
  const initialMint = typeof sp.mint === 'string' ? sp.mint.trim() : undefined;
  const initialPool = typeof sp.pool === 'string' ? sp.pool.trim() : undefined;
  const initialTab =
    sp.tab === 'quiz' || Boolean(initialPool) ? ('quiz' as const) : ('check' as const);

  return (
    <main className="flex-1">
      <CompanionClient
        initialMint={initialMint}
        initialTab={initialTab}
        initialPool={initialPool}
      />
    </main>
  );
}
