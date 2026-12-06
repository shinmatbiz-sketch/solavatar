import { NextRequest, NextResponse } from 'next/server';
import {
  getFiatRates,
  getTokenOnchainSnapshot,
  inspectSolanaMintAuthorities,
  resolveSolanaMintInput,
} from '@/lib/coingecko';
import { fetchPoolForensicsExtra } from '@/lib/detective/caseLoader';
import { evaluateTokenSafety } from '@/lib/tokenSafety';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const rawInput = request.nextUrl.searchParams.get('mint')?.trim() ?? '';
  if (!rawInput) {
    return NextResponse.json(
      { error: 'Valid Solana token mint address or symbol is required (?mint=...)' },
      { status: 400 },
    );
  }

  const mint = await resolveSolanaMintInput(rawInput);
  if (!mint) {
    return NextResponse.json(
      {
        error:
          'Token not found on Solana. Enter a mint address, token symbol (e.g. SOL, JUP, BONK), or GeckoTerminal URL.',
      },
      { status: 404 },
    );
  }

  try {
    const [snapshot, authorities, rates] = await Promise.all([
      getTokenOnchainSnapshot(mint),
      inspectSolanaMintAuthorities(mint),
      getFiatRates(),
    ]);

    const forensicsExtra = snapshot.topPoolAddress
      ? await fetchPoolForensicsExtra(
          mint,
          snapshot.topPoolAddress,
          authorities.rawSupply,
        ).catch(() => undefined)
      : undefined;

    const report = evaluateTokenSafety(snapshot, authorities, forensicsExtra);

    return NextResponse.json({
      snapshot,
      authorities,
      report,
      forensicsExtra: forensicsExtra ?? null,
      rates,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
