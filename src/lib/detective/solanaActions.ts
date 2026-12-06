import {
  PublicKey,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js';
import type { CaseFile, VerdictType } from './types';

export const SOLANA_ACTION_VERSION = '2.1.3';
export const SOLANA_DEVNET_CAIP2 = 'solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1';
export const SPL_MEMO_PROGRAM_ID = new PublicKey(
  'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr',
);
export const DEFAULT_DEVNET_RPC = 'https://api.devnet.solana.com';

export const ACTION_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids',
  'X-Action-Version': SOLANA_ACTION_VERSION,
  'X-Blockchain-Ids': SOLANA_DEVNET_CAIP2,
};

const VALID_VERDICTS = new Set<VerdictType>([
  'FRESH_POOL_RUG',
  'WHALE_DUMP',
  'AUTHORITY_TRAP',
  'INNOCENT_DIP',
]);

const ACTION_BUTTON_LABELS: Record<VerdictType, string> = {
  FRESH_POOL_RUG: 'Brand-New Trap',
  WHALE_DUMP: 'Big Holder Dump',
  AUTHORITY_TRAP: 'Secret Switch Trap',
  INNOCENT_DIP: 'Safe Normal Coin',
};

function formatCompactUsd(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

export function parseVerdictParam(raw: string | null): VerdictType | null {
  if (!raw) return null;
  const normalized = raw.trim().toUpperCase() as VerdictType;
  return VALID_VERDICTS.has(normalized) ? normalized : null;
}

export async function fetchDevnetBlockhash(
  rpcUrl = (process.env.SOLANA_ACTIONS_RPC_URL || DEFAULT_DEVNET_RPC).trim(),
): Promise<string> {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getLatestBlockhash',
      params: [{ commitment: 'finalized' }],
    }),
    signal: AbortSignal.timeout(6_000),
  });

  if (!res.ok) {
    throw new Error(`Devnet RPC HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    result?: { value?: { blockhash?: string } };
    error?: { message?: string };
  };
  if (json.error) {
    throw new Error(json.error.message || 'Devnet RPC error');
  }
  const blockhash = json.result?.value?.blockhash;
  if (!blockhash) {
    throw new Error('Devnet RPC returned empty blockhash');
  }
  return blockhash;
}

export interface BlinkActionMetadata {
  type: 'action';
  icon: string;
  title: string;
  description: string;
  label: string;
  links: {
    actions: Array<{
      type: 'post';
      label: string;
      href: string;
    }>;
  };
}

export function buildBlinkMetadata(
  caseFile: CaseFile,
  origin: string,
): BlinkActionMetadata {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const ev = caseFile.evidence;

  const ageText =
    ev.poolAgeHours === null
      ? 'unknown age'
      : ev.poolAgeHours >= 48
        ? `${Math.floor(ev.poolAgeHours / 24)}d old`
        : `${ev.poolAgeHours.toFixed(1)}h old`;

  const mintStatus = ev.mintAuthorityActive ? 'Print Switch ON' : 'Print Switch OFF';
  const freezeStatus = ev.freezeAuthorityActive
    ? 'Freeze Switch ON'
    : 'Freeze Switch OFF';
  const top1Text =
    ev.topNonPoolHolderPct !== null
      ? `${ev.topNonPoolHolderPct.toFixed(1)}%`
      : 'N/A';

  const description =
    `[MYSTERY COIN] on ${ev.dexLabel} (${ageText}) | ` +
    `Pool Cash: ${formatCompactUsd(ev.tvlUsd)} | ` +
    `4h Drop: -${ev.peakDrawdown4hPct.toFixed(1)}% | ` +
    `Sell Money: ${ev.trades.sellVolumePct.toFixed(0)}% | ` +
    `${mintStatus}, ${freezeStatus} | ` +
    `Top Owner: ${top1Text}. ` +
    `Spot the trap and stamp your verdict on Solana Devnet! ` +
    `Data by CoinGecko API & GeckoTerminal (verdicts by Solavatar).`;

  const verdicts: VerdictType[] = [
    'FRESH_POOL_RUG',
    'WHALE_DUMP',
    'AUTHORITY_TRAP',
    'INNOCENT_DIP',
  ];

  return {
    type: 'action',
    icon: `${cleanOrigin}/blink-icon.svg`,
    title: `Solavatar Rug Detective: ${caseFile.codename}`,
    description,
    label: 'Lock In Verdict',
    links: {
      actions: verdicts.map((verdict) => ({
        type: 'post',
        label: ACTION_BUTTON_LABELS[verdict],
        href: `${cleanOrigin}/api/actions/case/${caseFile.reveal.poolAddress}?verdict=${verdict}`,
      })),
    },
  };
}

export interface VerdictMemoTxResult {
  type: 'transaction';
  transaction: string;
  message: string;
  memo: string;
  isCorrect: boolean;
  truth: VerdictType;
}

export function buildVerdictMemoTransaction(params: {
  account: string;
  caseFile: CaseFile;
  pickedVerdict: VerdictType;
  recentBlockhash: string;
}): VerdictMemoTxResult {
  const { account, caseFile, pickedVerdict, recentBlockhash } = params;
  const payer = new PublicKey(account);
  const truth = caseFile.reveal.verdict;
  const isCorrect = pickedVerdict === truth;

  const memo = `RUG_DETECTIVE|pool=${caseFile.reveal.poolAddress.slice(0, 8)}|pick=${pickedVerdict}|truth=${truth}|result=${isCorrect ? 'SOLVED' : 'MISSED'}`;

  const tx = new Transaction({
    feePayer: payer,
    recentBlockhash,
  });

  tx.add(
    new TransactionInstruction({
      keys: [{ pubkey: payer, isSigner: true, isWritable: false }],
      programId: SPL_MEMO_PROGRAM_ID,
      data: Buffer.from(memo, 'utf8'),
    }),
  );

  const transaction = tx
    .serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    })
    .toString('base64');

  const statusHeadline = isCorrect ? 'NAILED IT!' : 'NOT QUITE!';
  const message =
    `${statusHeadline} — ${caseFile.reveal.tokenName} (${caseFile.reveal.tokenSymbol}) | ` +
    `Real Answer: ${ACTION_BUTTON_LABELS[truth]}. ${caseFile.reveal.lesson}`;

  return {
    type: 'transaction',
    transaction,
    message,
    memo,
    isCorrect,
    truth,
  };
}
