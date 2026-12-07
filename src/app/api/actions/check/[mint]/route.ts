import { NextRequest, NextResponse } from 'next/server';
import { resolveSolanaMintInput } from '@/lib/coingecko';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';
import {
  buildTokenCheckNotFoundBlink,
  buildTokenCheckResultBlink,
  resolveTokenCheckExternalLink,
  TOKEN_CHECK_ACTION_HEADERS,
  type TokenCheckExternalLinkResponse,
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

function decodeMintParam(raw: string): string {
  try {
    return decodeURIComponent(raw || '').trim();
  } catch {
    return (raw || '').trim();
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ mint: string }> },
) {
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

  const { mint: rawMint } = await context.params;
  const decoded = decodeMintParam(rawMint);
  const origin = request.nextUrl.origin;

  try {
    const outcome = await runTokenSafetyCheck(decoded);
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

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ mint: string }> },
) {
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

  const { mint: rawMint } = await context.params;
  const decoded = decodeMintParam(rawMint);
  const origin = request.nextUrl.origin;
  const actionParam = request.nextUrl.searchParams.get('action');

  try {
    const resolvedMint = await resolveSolanaMintInput(decoded);
    if (!resolvedMint) {
      return NextResponse.json(
        { message: 'Token not found on Solana.' },
        { status: 404, headers: TOKEN_CHECK_ACTION_HEADERS },
      );
    }

    if (actionParam === 'jupiter' || actionParam === 'report') {
      const payload: TokenCheckExternalLinkResponse = {
        type: 'external-link',
        externalLink: resolveTokenCheckExternalLink(
          resolvedMint,
          actionParam,
          origin,
        ),
      };
      return NextResponse.json(payload, {
        status: 200,
        headers: TOKEN_CHECK_ACTION_HEADERS,
      });
    }

    const outcome = await runTokenSafetyCheck(resolvedMint);
    if (!outcome.ok) {
      const retryPayload: TokenCheckPostChainedResponse = {
        type: 'post',
        message: outcome.error,
        links: {
          next: {
            type: 'inline',
            action: buildTokenCheckNotFoundBlink(decoded, origin),
          },
        },
      };
      return NextResponse.json(retryPayload, {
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
      err instanceof Error ? err.message : 'Failed to handle token check Blink';
    return NextResponse.json(
      { message },
      { status: 502, headers: TOKEN_CHECK_ACTION_HEADERS },
    );
  }
}
