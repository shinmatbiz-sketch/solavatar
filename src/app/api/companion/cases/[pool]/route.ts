import { NextRequest, NextResponse } from 'next/server';
import { assembleCaseFromPool } from '@/lib/detective/caseLoader';
import {
  fetchPoolDetail,
  isValidSolanaAddress,
} from '@/lib/detective/coingeckoForensics';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ pool: string }> },
) {
  const { pool: poolAddress } = await context.params;
  const clean = poolAddress?.trim() || '';

  if (!clean || !isValidSolanaAddress(clean)) {
    return NextResponse.json(
      { error: 'Valid Solana pool address is required' },
      { status: 400 },
    );
  }

  try {
    const { mode, pool } = await fetchPoolDetail(clean);
    const caseFile = await assembleCaseFromPool(pool, 1);
    return NextResponse.json({ dataSource: mode, caseFile });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load custom case';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
