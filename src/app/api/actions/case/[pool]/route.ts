import { NextRequest, NextResponse } from 'next/server';
import { assembleCaseFromPool } from '@/lib/detective/caseLoader';
import {
  fetchPoolDetail,
  isValidSolanaAddress,
} from '@/lib/detective/coingeckoForensics';
import {
  ACTION_CORS_HEADERS,
  buildBlinkMetadata,
  buildVerdictMemoTransaction,
  fetchDevnetBlockhash,
  parseVerdictParam,
} from '@/lib/detective/solanaActions';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: ACTION_CORS_HEADERS,
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pool: string }> },
) {
  const { pool: poolAddress } = await context.params;
  const clean = poolAddress?.trim() || '';

  if (!clean || !isValidSolanaAddress(clean)) {
    return NextResponse.json(
      { message: 'Valid Solana pool address is required' },
      { status: 400, headers: ACTION_CORS_HEADERS },
    );
  }

  try {
    const { pool } = await fetchPoolDetail(clean);
    const caseFile = await assembleCaseFromPool(pool, 1);
    const origin = request.nextUrl.origin;
    const payload = buildBlinkMetadata(caseFile, origin);
    return NextResponse.json(payload, { status: 200, headers: ACTION_CORS_HEADERS });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load Solana Action case';
    return NextResponse.json(
      { message },
      { status: 502, headers: ACTION_CORS_HEADERS },
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ pool: string }> },
) {
  const { pool: poolAddress } = await context.params;
  const clean = poolAddress?.trim() || '';

  if (!clean || !isValidSolanaAddress(clean)) {
    return NextResponse.json(
      { message: 'Valid Solana pool address is required' },
      { status: 400, headers: ACTION_CORS_HEADERS },
    );
  }

  const verdict = parseVerdictParam(request.nextUrl.searchParams.get('verdict'));
  if (!verdict) {
    return NextResponse.json(
      {
        message:
          'Valid verdict query param required (FRESH_POOL_RUG | WHALE_DUMP | AUTHORITY_TRAP | INNOCENT_DIP)',
      },
      { status: 400, headers: ACTION_CORS_HEADERS },
    );
  }

  let body: { account?: unknown };
  try {
    body = (await request.json()) as { account?: unknown };
  } catch {
    return NextResponse.json(
      { message: 'Invalid JSON body' },
      { status: 400, headers: ACTION_CORS_HEADERS },
    );
  }

  const account = typeof body.account === 'string' ? body.account.trim() : '';
  if (!account || !isValidSolanaAddress(account)) {
    return NextResponse.json(
      { message: 'Valid Solana account public key is required' },
      { status: 400, headers: ACTION_CORS_HEADERS },
    );
  }

  try {
    const [{ pool }, recentBlockhash] = await Promise.all([
      fetchPoolDetail(clean),
      fetchDevnetBlockhash(),
    ]);
    const caseFile = await assembleCaseFromPool(pool, 1);
    const result = buildVerdictMemoTransaction({
      account,
      caseFile,
      pickedVerdict: verdict,
      recentBlockhash,
    });

    return NextResponse.json(
      {
        type: result.type,
        transaction: result.transaction,
        message: result.message,
      },
      { status: 200, headers: ACTION_CORS_HEADERS },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to build Memo transaction';
    return NextResponse.json(
      { message },
      { status: 502, headers: ACTION_CORS_HEADERS },
    );
  }
}
