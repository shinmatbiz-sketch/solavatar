import { NextRequest, NextResponse } from 'next/server';
import { assembleCaseFromPool } from '@/lib/detective/caseLoader';
import {
  fetchPoolDetail,
  isValidSolanaAddress,
} from '@/lib/detective/coingeckoForensics';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pool: string }> },
) {
  const rl = checkRateLimit(
    'companion-cases-pool',
    extractClientIp(request.headers),
    30,
    60_000,
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a few seconds and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(rl.retryAfterSec),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  const { pool: poolAddress } = await context.params;
  const clean = poolAddress?.trim() || '';

  if (!clean || !isValidSolanaAddress(clean)) {
    return NextResponse.json(
      { error: 'Valid Solana pool address is required' },
      {
        status: 400,
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      },
    );
  }

  try {
    const { mode, pool } = await fetchPoolDetail(clean);
    const caseFile = await assembleCaseFromPool(pool, 1);
    return NextResponse.json(
      { dataSource: mode, caseFile },
      { headers: { 'X-RateLimit-Remaining': String(rl.remaining) } },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load custom case';
    return NextResponse.json(
      { error: message },
      {
        status: 502,
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      },
    );
  }
}
