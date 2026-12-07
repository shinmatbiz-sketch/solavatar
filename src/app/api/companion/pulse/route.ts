import { NextRequest, NextResponse } from 'next/server';
import { getMarketPulse } from '@/lib/coingecko';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(
    'companion-pulse',
    extractClientIp(request.headers),
    60,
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

  try {
    const pulse = await getMarketPulse();
    return NextResponse.json(pulse, {
      headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load market pulse';
    return NextResponse.json(
      { error: message },
      {
        status: 502,
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      },
    );
  }
}
