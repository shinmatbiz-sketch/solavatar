import { Keypair, Transaction } from '@solana/web3.js';
import { describe, expect, test } from 'vitest';
import {
  buildBlinkMetadata,
  buildVerdictMemoTransaction,
  parseVerdictParam,
  SPL_MEMO_PROGRAM_ID,
} from './solanaActions';
import type { CaseFile } from './types';

function makeSampleCase(): CaseFile {
  return {
    caseId: '2026-12-06-case-1',
    caseNumber: 1,
    codename: 'OPERATION BLACKOUT',
    difficulty: 'DETECTIVE',
    evidence: {
      dexLabel: 'Orca',
      tvlUsd: 4_800_000,
      volume24hUsd: 18_500_000,
      poolAgeHours: 8000,
      priceChange24hPct: -6.4,
      peakDrawdown4hPct: 4.2,
      candles5m: [],
      trades: {
        totalSampled: 100,
        buyCount: 54,
        sellCount: 46,
        sellCountPct: 46,
        buyVolumeUsd: 120_000,
        sellVolumeUsd: 98_000,
        sellVolumePct: 45,
        largestSellUsd: 9_500,
        anomalousCount: 0,
        notableTrades: [],
      },
      gtScore: 92,
      holdersCount: 150_000,
      top10DistributionPct: 14.5,
      topNonPoolHolderPct: 4.1,
      top5NonPoolPct: 11.2,
      developerHoldingPct: 0,
      holdersSource: 'coingecko_top_holders',
      mintAuthorityActive: false,
      freezeAuthorityActive: false,
      isKnownStablecoin: false,
      rpcVerified: true,
      clueHighlights: {
        chart: { clueId: 'chart', severity: 'safe', headline: 'ok', bullets: [] },
        trades: { clueId: 'trades', severity: 'safe', headline: 'ok', bullets: [] },
        suspect: { clueId: 'suspect', severity: 'safe', headline: 'ok', bullets: [] },
      },
    },
    reveal: {
      verdict: 'INNOCENT_DIP',
      tokenName: 'Wrapped SecretAlpha',
      tokenSymbol: 'SECALPHA',
      tokenMint: 'So11111111111111111111111111111111111111112',
      tokenImageUrl: null,
      poolAddress: 'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',
      poolName: 'SECALPHA / USDC',
      dex: 'Orca',
      priceUsd: 59.12,
      primaryReason: 'Safe established pool.',
      secondarySignals: ['Safety score 92/100'],
      lesson: 'Deep pool cash and switches OFF signal a safe coin.',
      geckoTerminalUrl:
        'https://www.geckoterminal.com/solana/pools/Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',
      solscanTokenUrl:
        'https://solscan.io/token/So11111111111111111111111111111111111111112',
    },
  };
}

describe('detective solanaActions', () => {
  test('validates verdict params and hides identity in Blink metadata', () => {
    expect(parseVerdictParam('whale_dump')).toBe('WHALE_DUMP');
    expect(parseVerdictParam('INVALID')).toBeNull();
    expect(parseVerdictParam(null)).toBeNull();

    const sample = makeSampleCase();
    const meta = buildBlinkMetadata(sample, 'https://solavatar.example');
    expect(meta.type).toBe('action');
    expect(meta.links.actions).toHaveLength(4);
    expect(meta.description).toContain('CoinGecko API');
    expect(meta.description).toContain('GeckoTerminal');
    expect(meta.description).toContain('verdicts by Solavatar');
    const raw = JSON.stringify(meta);
    expect(raw).not.toContain(sample.reveal.tokenName);
    expect(raw).not.toContain(sample.reveal.tokenSymbol);
    expect(raw).not.toContain(sample.reveal.poolName);
  });

  test('serializes a decodable Devnet SPL Memo v2 transaction', () => {
    const sample = makeSampleCase();
    const signer = Keypair.generate().publicKey;
    const dummyBlockhash = Keypair.generate().publicKey.toBase58();

    const res = buildVerdictMemoTransaction({
      account: signer.toBase58(),
      caseFile: sample,
      pickedVerdict: 'INNOCENT_DIP',
      recentBlockhash: dummyBlockhash,
    });

    const decoded = Transaction.from(Buffer.from(res.transaction, 'base64'));
    expect(decoded.feePayer?.toBase58()).toBe(signer.toBase58());
    expect(decoded.recentBlockhash).toBe(dummyBlockhash);
    expect(decoded.instructions).toHaveLength(1);
    expect(decoded.instructions[0].programId.toBase58()).toBe(
      SPL_MEMO_PROGRAM_ID.toBase58(),
    );
    expect(decoded.instructions[0].data.toString('utf8')).toBe(res.memo);
  });
});
