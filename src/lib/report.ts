import { generateCharacterSvg } from './character';
import {
  DEMO_METRIC_PROFILES,
  DEMO_PROFILES,
  isDemoAddress,
  makeDemoHistory,
} from './fixtures';
import { fetchTxCount, fetchTxHistory } from './helius';
import { aggregateMetrics, scaleMetrics } from './metrics';
import { computeStats } from './scoring';
import type { WalletMetrics, WalletStats } from './types';
import { BASE58_ADDRESS } from './address';
export { BASE58_ADDRESS };

export class ReportError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export interface WalletReport {
  address: string;
  /** Set when the address is a demo profile */
  demoLabel: string | null;
  metrics: WalletMetrics;
  stats: WalletStats;
  characterSvg: string;
  /** true when txCount hit the signature-pagination cap (value is a lower bound) */
  txCountIsLowerBound: boolean;
}

export async function getWalletReport(address: string): Promise<WalletReport> {
  const now = new Date();
  let metrics: WalletMetrics;
  let demoLabel: string | null = null;
  let txCountIsLowerBound = false;

  if (address in DEMO_METRIC_PROFILES) {
    metrics = DEMO_METRIC_PROFILES[address].metrics;
    demoLabel = DEMO_METRIC_PROFILES[address].label;
  } else if (isDemoAddress(address)) {
    metrics = aggregateMetrics(makeDemoHistory(address), now);
    demoLabel = DEMO_PROFILES[address].label;
  } else if (!BASE58_ADDRESS.test(address)) {
    throw new ReportError('Solanaアドレスの形式が正しくありません', 400);
  } else {
    const apiKey = process.env.HELIUS_API_KEY;
    if (!apiKey) {
      throw new ReportError(
        'HELIUS_API_KEY が未設定です。デモモード（demo:degen など）をお試しください。',
        503,
      );
    }
    try {
      const [history, count] = await Promise.all([
        fetchTxHistory(address, apiKey),
        fetchTxCount(address, apiKey),
      ]);
      metrics = scaleMetrics(
        aggregateMetrics(history, now),
        count.txCount,
        count.oldestBlockTime,
        now,
      );
      txCountIsLowerBound = count.capped;
    } catch (e) {
      throw new ReportError(
        `オンチェーンデータの取得に失敗しました: ${String(e)}`,
        502,
      );
    }
  }

  const stats = computeStats(metrics);
  return {
    address,
    demoLabel,
    metrics,
    stats,
    characterSvg: generateCharacterSvg(address, stats.stage),
    txCountIsLowerBound,
  };
}
