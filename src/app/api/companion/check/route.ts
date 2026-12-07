import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';
import { runTokenSafetyCheck } from '@/lib/tokenCheckService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(
    'companion-check',
    extractClientIp(request.headers),
    40,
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

  const rawInput = request.nextUrl.searchParams.get('mint')?.trim() ?? '';

  try {
    const outcome = await runTokenSafetyCheck(rawInput);
    if (!outcome.ok) {
      return NextResponse.json(
        { error: outcome.error },
        {
          status: outcome.status,
          headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
        },
      );
    }

    return NextResponse.json(outcome.data, {
      headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json(
      { error: message },
      {
        status: 502,
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      },
    );
  }
}
