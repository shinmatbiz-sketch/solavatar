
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

export type WalletNetwork = 'mainnet-beta' | 'devnet' | 'demo';

export interface WalletReport {
  address: string;
  /** Set when the address is a demo profile */
  demoLabel: string | null;
  network: WalletNetwork;
  metrics: WalletMetrics;
  stats: WalletStats;

  /** true when txCount hit the signature-pagination cap (value is a lower bound) */
  txCountIsLowerBound: boolean;
}

export async function getWalletReport(address: string): Promise<WalletReport> {
  const now = new Date();
  let metrics: WalletMetrics;
  let demoLabel: string | null = null;
  let network: WalletNetwork = 'mainnet-beta';
  let txCountIsLowerBound = false;

  if (address in DEMO_METRIC_PROFILES) {
    metrics = DEMO_METRIC_PROFILES[address].metrics;
    demoLabel = DEMO_METRIC_PROFILES[address].label;
    network = 'demo';
  } else if (isDemoAddress(address)) {
    metrics = aggregateMetrics(makeDemoHistory(address), now);
    demoLabel = DEMO_PROFILES[address].label;
    network = 'demo';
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
      let [history, count] = await Promise.all([
        fetchTxHistory(address, apiKey, 5, 'mainnet-beta'),
        fetchTxCount(address, apiKey, undefined, 'mainnet-beta'),
      ]);

      // Mainnet に履歴が無い場合、Devnet で活動しているウォレットかを自動確認する
      if (count.txCount === 0 && history.length === 0) {
        try {
          const [devnetHistory, devnetCount] = await Promise.all([
            fetchTxHistory(address, apiKey, 5, 'devnet'),
            fetchTxCount(address, apiKey, undefined, 'devnet'),
          ]);
          if (devnetCount.txCount > 0 || devnetHistory.length > 0) {
            history = devnetHistory;
            count = devnetCount;
            network = 'devnet';
          }
        } catch {
          // Devnet 側の取得失敗時は Mainnet の 0 件結果のまま続行する
        }
      }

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
    network,
    metrics,
    stats,

    txCountIsLowerBound,
  };
}
