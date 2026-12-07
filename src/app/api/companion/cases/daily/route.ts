import { NextRequest, NextResponse } from 'next/server';
import { resolveCoinGeckoConfig } from '@/lib/coingecko';
import { checkRateLimit, extractClientIp } from '@/lib/rateLimit';
import { assembleCaseFromPool } from '@/lib/detective/caseLoader';
import { fetchMegafilterPools } from '@/lib/detective/coingeckoForensics';
import { selectBalancedDailyCases } from '@/lib/detective/forensicsEngine';
import type { CaseFile, DailyCasesResponse, PoolSnapshot } from '@/lib/detective/types';

export const dynamic = 'force-dynamic';

const dailyResponseCache = new Map<
  string,
  { expiresAt: number; payload: DailyCasesResponse }
>();
const inFlightDaily = new Map<string, Promise<DailyCasesResponse>>();

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function uniqueByMint(
  pools: PoolSnapshot[],
  limit: number,
  healthyOnly = false,
): PoolSnapshot[] {
  const seen = new Set<string>();
  const out: PoolSnapshot[] = [];
  for (const p of pools) {
    if (!p.baseMint || seen.has(p.baseMint)) continue;
    if (healthyOnly && (p.buys24h < 50 || p.sells24h < 50 || p.tvlUsd > 1_000_000_000)) {
      continue;
    }
    seen.add(p.baseMint);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

async function assembleInSmallBatches(
  pools: PoolSnapshot[],
  batchSize = 2,
  pauseMs = 300,
): Promise<CaseFile[]> {
  const results: CaseFile[] = [];
  for (let i = 0; i < pools.length; i += batchSize) {
    if (i > 0 && pauseMs > 0) {
      await delayMs(pauseMs);
    }
    const slice = pools.slice(i, i + batchSize);
    const batch = await Promise.all(
      slice.map((p, idx) => assembleCaseFromPool(p, i + idx + 1)),
    );
    results.push(...batch);
  }
  return results;
}

async function generateDailyCases(dateKey: string): Promise<DailyCasesResponse> {
  const config = resolveCoinGeckoConfig();

  if (config.mode === 'public') {
    const res = await fetchMegafilterPools({});
    const candidates = uniqueByMint(res.pools, 4, false);
    const assembled = await assembleInSmallBatches(candidates, 2, 300);

    const suspectCases = assembled.filter(
      (c) => c.evidence.poolAgeHours !== null && c.evidence.poolAgeHours <= 72,
    );
    const healthyCases = assembled.filter(
      (c) => c.evidence.poolAgeHours === null || c.evidence.poolAgeHours > 72,
    );
    const cases = selectBalancedDailyCases(
      suspectCases.length > 0 ? suspectCases : assembled,
      healthyCases,
      dateKey,
    );

    if (cases.length === 0) {
      throw new Error('No eligible Solana pools returned from GeckoTerminal.');
    }

    return {
      dateKey,
      dataSource: res.mode,
      cases,
      generatedAt: new Date().toISOString(),
    };
  }

  const [suspectRes, healthyRes] = await Promise.all([
    fetchMegafilterPools({
      poolCreatedHourMax: 72,
      reserveInUsdMin: 3000,
      sort: 'h24_volume_usd_desc',
    }),
    fetchMegafilterPools({
      poolCreatedHourMin: 720,
      reserveInUsdMin: 1_000_000,
      sort: 'h24_volume_usd_desc',
    }),
  ]);

  const suspectPoolCandidates = uniqueByMint(suspectRes.pools, 4, false);
  const healthyPoolCandidates = uniqueByMint(healthyRes.pools, 2, true);

  const suspectCases = await assembleInSmallBatches(suspectPoolCandidates, 2, 300);
  const healthyCases = await assembleInSmallBatches(healthyPoolCandidates, 2, 300);

  const cases = selectBalancedDailyCases(suspectCases, healthyCases, dateKey);

  if (cases.length === 0) {
    throw new Error('No eligible Solana pools returned from CoinGecko.');
  }

  return {
    dateKey,
    dataSource: suspectRes.mode,
    cases,
    generatedAt: new Date().toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const rl = checkRateLimit(
    'companion-cases-daily',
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

  const dateKey = new Date().toISOString().slice(0, 10);
  const cached = dailyResponseCache.get(dateKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload, {
      headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
    });
  }

  let pending = inFlightDaily.get(dateKey);
  if (!pending) {
    pending = generateDailyCases(dateKey)
      .then((payload) => {
        dailyResponseCache.set(dateKey, {
          expiresAt: Date.now() + 1_800_000,
          payload,
        });
        return payload;
      })
      .finally(() => {
        inFlightDaily.delete(dateKey);
      });
    inFlightDaily.set(dateKey, pending);
  }

  try {
    const payload = await pending;
    return NextResponse.json(payload, {
      headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
    });
  } catch (err) {
    if (cached) {
      return NextResponse.json(cached.payload, {
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      });
    }
    const message =
      err instanceof Error ? err.message : 'Failed to generate daily cases';
    return NextResponse.json(
      { error: message },
      {
        status: 502,
        headers: { 'X-RateLimit-Remaining': String(rl.remaining) },
      },
    );
  }
}
