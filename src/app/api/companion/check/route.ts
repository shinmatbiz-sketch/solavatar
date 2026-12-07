import { NextRequest, NextResponse } from 'next/server';
import { runTokenSafetyCheck } from '@/lib/tokenCheckService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const rawInput = request.nextUrl.searchParams.get('mint')?.trim() ?? '';

  try {
    const outcome = await runTokenSafetyCheck(rawInput);
    if (!outcome.ok) {
      return NextResponse.json(
        { error: outcome.error },
        { status: outcome.status },
      );
    }

    return NextResponse.json(outcome.data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
