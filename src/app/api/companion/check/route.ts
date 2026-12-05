import { NextRequest, NextResponse } from 'next/server';
import {
  getFiatRates,
  getTokenOnchainSnapshot,
  inspectSolanaMintAuthorities,
} from '@/lib/coingecko';
import { evaluateTokenSafety } from '@/lib/tokenSafety';

export const dynamic = 'force-dynamic';

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export async function GET(request: NextRequest) {
  const mint = request.nextUrl.searchParams.get('mint')?.trim() ?? '';
  if (!mint || !BASE58_RE.test(mint)) {
    return NextResponse.json(
      { error: 'Valid Solana token mint address is required (?mint=...)' },
      { status: 400 },
    );
  }

  try {
    const [snapshot, authorities, rates] = await Promise.all([
      getTokenOnchainSnapshot(mint),
      inspectSolanaMintAuthorities(mint),
      getFiatRates(),
    ]);
    const report = evaluateTokenSafety(snapshot, authorities);

    return NextResponse.json({
      snapshot,
      authorities,
      report,
      rates,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
