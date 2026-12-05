import { NextResponse } from 'next/server';
import { getMarketPulse } from '@/lib/coingecko';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pulse = await getMarketPulse();
    return NextResponse.json(pulse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load market pulse';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
