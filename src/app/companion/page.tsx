import type { Metadata } from 'next';
import { CompanionClient } from '@/components/companion/CompanionClient';

export const metadata: Metadata = {
  title: 'Solavatar Token Check — Plain-English Solana Safety Companion',
  description:
    'Check any Solana token for liquidity, pool age, trade balance, and Mint/Freeze authorities powered by CoinGecko Onchain API & Solana RPC.',
};

export default async function CompanionPage({
  searchParams,
}: {
  searchParams: Promise<{ mint?: string }>;
}) {
  const sp = await searchParams;
  const initialMint = typeof sp.mint === 'string' ? sp.mint.trim() : undefined;
  return (
    <main className="flex-1">
      <CompanionClient initialMint={initialMint} />
    </main>
  );
}
