import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';
import {
  buildTokenCheckHomeBlink,
  buildTokenCheckNotFoundBlink,
  buildTokenCheckResultBlink,
  TOKEN_CHECK_ACTION_HEADERS,
  type TokenCheckPostChainedResponse,
} from '@/lib/tokenCheckBlink';
import { runTokenSafetyCheck } from '@/lib/tokenCheckService';

export const dynamic = 'force-dynamic';

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: TOKEN_CHECK_ACTION_HEADERS,
  });
}

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(
    'actions-check',
    extractClientIp(request.headers),
    50,
    60_000,
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { message: 'Too many requests. Please wait a few seconds and try again.' },
      {
        status: 429,
        headers: {
          ...TOKEN_CHECK_ACTION_HEADERS,
          'Retry-After': String(rl.retryAfterSec),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  const rawInput =
    request.nextUrl.searchParams.get('mint')?.trim() ||
    request.nextUrl.searchParams.get('token')?.trim() ||
    '';
  const origin = request.nextUrl.origin;

  if (!rawInput) {
    return NextResponse.json(buildTokenCheckHomeBlink(origin), {
      status: 200,
      headers: TOKEN_CHECK_ACTION_HEADERS,
    });
  }

  try {
    const outcome = await runTokenSafetyCheck(rawInput);
    if (!outcome.ok) {
      return NextResponse.json(
        { message: outcome.error },
        { status: outcome.status, headers: TOKEN_CHECK_ACTION_HEADERS },
      );
    }

    return NextResponse.json(buildTokenCheckResultBlink(outcome.data, origin), {
      status: 200,
      headers: TOKEN_CHECK_ACTION_HEADERS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json(
      { message },
      { status: 502, headers: TOKEN_CHECK_ACTION_HEADERS },
    );
  }
}

async function extractTokenQuery(request: NextRequest): Promise<string> {
  const queryToken =
    request.nextUrl.searchParams.get('token')?.trim() ||
    request.nextUrl.searchParams.get('mint')?.trim() ||
    '';
  if (queryToken) return queryToken;

  try {
    const body = (await request.json()) as {
      data?: { token?: unknown; mint?: unknown };
    };
    const fromData = body?.data?.token ?? body?.data?.mint;
    if (typeof fromData === 'string') return fromData.trim();
  } catch {
    // Empty or non-JSON body is allowed for preset POST buttons
  }
  return '';
}

export async function POST(request: NextRequest) {
  const rl = checkRateLimit(
    'actions-check',
    extractClientIp(request.headers),
    50,
    60_000,
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { message: 'Too many requests. Please wait a few seconds and try again.' },
      {
        status: 429,
        headers: {
          ...TOKEN_CHECK_ACTION_HEADERS,
          'Retry-After': String(rl.retryAfterSec),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  const origin = request.nextUrl.origin;
  const tokenQuery = await extractTokenQuery(request);

  if (!tokenQuery) {
    return NextResponse.json(
      {
        message:
          'Enter a Solana token symbol (e.g. SOL, BTC, ETH) or mint address.',
      },
      { status: 400, headers: TOKEN_CHECK_ACTION_HEADERS },
    );
  }

  try {
    const outcome = await runTokenSafetyCheck(tokenQuery);
    if (!outcome.ok) {
      const payload: TokenCheckPostChainedResponse = {
        type: 'post',
        message: outcome.error,
        links: {
          next: {
            type: 'inline',
            action: buildTokenCheckNotFoundBlink(tokenQuery, origin),
          },
        },
      };
      return NextResponse.json(payload, {
        status: 200,
        headers: TOKEN_CHECK_ACTION_HEADERS,
      });
    }

    const action = buildTokenCheckResultBlink(outcome.data, origin);
    const payload: TokenCheckPostChainedResponse = {
      type: 'post',
      message: action.title,
      links: {
        next: {
          type: 'inline',
          action,
        },
      },
    };
    return NextResponse.json(payload, {
      status: 200,
      headers: TOKEN_CHECK_ACTION_HEADERS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to check Solana token';
    return NextResponse.json(
      { message },
      { status: 502, headers: TOKEN_CHECK_ACTION_HEADERS },
    );
  }
}
