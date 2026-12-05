import type { MarketMood } from '../coingecko';
import type { SafetySignal } from '../tokenSafety';
import type { Locale } from './types';

export interface CompanionMessages {
  title: string;
  subtitle: string;
  sourceLabel: string;
  moodLabels: Record<MarketMood, { badge: string; bubble: string }>;
  searchLabel: string;
  searchPlaceholder: string;
  searchBtn: string;
  presetsHeading: string;
  trendingHeading: string;
  loadingPulse: string;
  loadingCheck: string;
  signalHeadlines: Record<
    SafetySignal,
    { label: string; badge: string; advice: string }
  >;
  cards: {
    liquidity: { title: string; descSafe: string; descWarn: string; descDanger: string };
    poolAge: { title: string; descSafe: string; descWarn: string; descDanger: string };
    tradeBalance: { title: string; descSafe: string; descWarn: string; descDanger: string };
    authorities: { title: string; descSafe: string; descWarn: string; descDanger: string };
  };
  chartTitle: string;
  chartNoData: string;
  calculatorTitle: string;
  calculatorDesc: string;
  calculatorInputLabel: string;
  calculatorOutputLabel: string;
  calculatorImpactPrefix: string;
  impactLabels: { low: string; medium: string; high: string };
  attributionPrefix: string;
}

const EN: CompanionMessages = {
  title: 'SOLAVATAR TOKEN CHECK',
  subtitle:
    'Check any Solana token in plain English before you swap — no jargon, no guesswork.',
  sourceLabel: 'Data Source:',
  moodLabels: {
    sunny: {
      badge: 'SUNNY MARKET',
      bubble:
        'SOL is climbing today! Great energy, but always double-check new tokens before jumping in.',
    },
    calm: {
      badge: 'CALM MARKET',
      bubble:
        'Solana is moving steadily today. Tap any token below for an instant safety check.',
    },
    stormy: {
      badge: 'STORMY MARKET',
      bubble:
        'Prices are swinging hard today. Stick to liquid pools and check slippage carefully!',
    },
  },
  searchLabel: '1. Pick or paste any Solana token address',
  searchPlaceholder: 'Paste Solana token mint address (e.g. JUPyiwrY...)',
  searchBtn: 'Check Token',
  presetsHeading: 'Popular Solana Tokens',
  trendingHeading: 'Trending on Solana Now',
  loadingPulse: 'Reading Solana market pulse...',
  loadingCheck: 'Checking on-chain liquidity & mint safety...',
  signalHeadlines: {
    safe: {
      label: 'Looks Healthy',
      badge: 'GREEN SIGNAL',
      advice:
        'Deep liquidity, an established pool, and safe token permissions. Beginners can trade this with low friction.',
    },
    caution: {
      label: 'Proceed with Caution',
      badge: 'YELLOW SIGNAL',
      advice:
        'Tradeable, but keep an eye on pool depth or recent trading balance. Avoid oversized swaps at once.',
    },
    danger: {
      label: 'High Risk — Think Twice',
      badge: 'RED SIGNAL',
      advice:
        'Warning signs detected (thin liquidity, very new pool, or active token controls). Research carefully first.',
    },
  },
  cards: {
    liquidity: {
      title: 'Easy to Sell? (Liquidity)',
      descSafe: 'Deep pool ($1M+). Small everyday swaps should go through smoothly.',
      descWarn: 'Moderate pool ($100k–$1M). Large orders may move the price.',
      descDanger: 'Shallow pool (<$100k). High risk of steep price impact when selling.',
    },
    poolAge: {
      title: 'Track Record (Pool Age)',
      descSafe: 'Established pool running for 30+ days.',
      descWarn: 'Relatively young pool (3–29 days) or unverified age.',
      descDanger: 'Brand-new pool (<3 days). Newly launched pools carry higher rug risk.',
    },
    tradeBalance: {
      title: '24h Buy vs Sell Balance',
      descSafe: 'Balanced two-way trading activity over the last 24 hours.',
      descWarn: 'Somewhat one-sided flow — watch price momentum.',
      descDanger: 'Heavily skewed flow (<30% or >88% buys). High volatility warning.',
    },
    authorities: {
      title: 'Creator Permissions (RPC)',
      descSafe: 'Supply cannot be minted arbitrarily and accounts cannot be frozen (or regulated stablecoin).',
      descWarn: 'Could not verify on-chain permissions via Solana RPC right now.',
      descDanger: 'Creator still holds Mint or Freeze authority on Solana Mainnet.',
    },
  },
  chartTitle: '24-Hour Price Trend',
  chartNoData: '24h hourly candles unavailable for this pool.',
  calculatorTitle: 'How much do I get?',
  calculatorDesc:
    'Enter an amount in your local currency to see roughly how many tokens you would receive right now.',
  calculatorInputLabel: 'Spend amount',
  calculatorOutputLabel: 'Estimated tokens received',
  calculatorImpactPrefix: 'Pool size impact:',
  impactLabels: {
    low: 'Tiny (<0.5% of pool) — smooth swap',
    medium: 'Noticeable (0.5%–2% of pool) — some slippage',
    high: 'Heavy (>2% of pool) — split your order',
  },
  attributionPrefix: 'On-chain data powered by',
};

const JA: CompanionMessages = {
  title: 'SOLAVATAR トークン診断',
  subtitle:
    '専門用語なしで、買う前にそのSolanaトークンが安全かどうか1タップで確認できます。',
  sourceLabel: 'データ取得元:',
  moodLabels: {
    sunny: {
      badge: '快晴マーケット',
      bubble:
        '今日のSOLは好調！勢いがある日こそ、新しいトークンは買う前に安全診断しよう。',
    },
    calm: {
      badge: 'おだやか相場',
      bubble:
        '今日のSolanaは落ち着いた値動きです。気になるトークンを1タップでチェックできます。',
    },
    stormy: {
      badge: '荒れ模様の相場',
      bubble:
        '今日は値動きが激しい日です。流動性が厚いプールを選んで慎重に取引しよう！',
    },
  },
  searchLabel: '1. 調べたいSolanaトークンを選ぶかアドレスを入力',
  searchPlaceholder: 'Solana トークンMintアドレスを貼り付け...',
  searchBtn: '安全チェック',
  presetsHeading: '定番トークン',
  trendingHeading: 'いまSolanaで話題',
  loadingPulse: 'Solana市場のムードを取得中...',
  loadingCheck: '流動性とオンチェーン権限を診断中...',
  signalHeadlines: {
    safe: {
      label: '安心レベル（健全）',
      badge: 'GREEN SIGNAL',
      advice:
        '十分な流動性・実績のあるプール・安全な権限設定です。初心者でも比較的スムーズに売買できます。',
    },
    caution: {
      label: 'ちょい注意（確認推奨）',
      badge: 'YELLOW SIGNAL',
      advice:
        '売買は可能ですが、プールの深さや直近の売買偏りにやや注意が必要です。少額から試すのが安全です。',
    },
    danger: {
      label: '要注意（高リスク）',
      badge: 'RED SIGNAL',
      advice:
        '流動性が非常に薄い・できたてプール・または発行/凍結権限が残っています。購入前に十分な確認が必要です。',
    },
  },
  cards: {
    liquidity: {
      title: '売りやすさ（流動性）',
      descSafe: 'プールが厚く（$1M以上）、通常の売買で価格が崩れにくいです。',
      descWarn: '中程度の深さ（$100k〜$1M）。大きな金額だと価格が動きやすいです。',
      descDanger: 'プールが薄く（$100k未満）、売る時に大きく不利なレートになりやすいです。',
    },
    poolAge: {
      title: 'プールの運営期間',
      descSafe: '30日以上稼働している実績のあるプールです。',
      descWarn: '開設から3〜29日の新しいプール、または期間未確認です。',
      descDanger: '開設3日未満のできたてプールです。急落・ラグプルに強い警戒が必要です。',
    },
    tradeBalance: {
      title: '24時間の買い vs 売りバランス',
      descSafe: '過去24時間の買いと売りがバランス良く成立しています。',
      descWarn: '売買がやや片側に寄っています。値動きに注意してください。',
      descDanger: '買い比率が極端に偏っています（30%未満または88%超）。急変動に注意。',
    },
    authorities: {
      title: '運営による権限（Mainnet RPC）',
      descSafe: '勝手な追加発行や口座凍結ができない設定（または規制準拠ステーブルコイン）です。',
      descWarn: '現在 Solana RPC から権限情報を取得できませんでした。',
      descDanger: '運営側に Mint（追加発行）または Freeze（凍結）権限が残っています。',
    },
  },
  chartTitle: '直近24時間の値動き',
  chartNoData: 'このプールの24時間時間足データは取得できませんでした。',
  calculatorTitle: 'いくら分で何枚買える？',
  calculatorDesc:
    '日本円・ドル・ユーロで金額を入れると、今のレートで買えるおおよその枚数と市場への影響がわかります。',
  calculatorInputLabel: '購入したい金額',
  calculatorOutputLabel: '受け取れる目安の枚数',
  calculatorImpactPrefix: 'プールへの影響度:',
  impactLabels: {
    low: '極小（プールの0.5%未満）— スムーズに交換可能',
    medium: 'やや大きめ（0.5%〜2%）— 少し価格が動く可能性',
    high: '大きすぎ（2%超）— 分割購入を推奨',
  },
  attributionPrefix: 'オンチェーンデータ提供:',
};

export function getCompanionMessages(locale: Locale): CompanionMessages {
  return locale === 'en' ? EN : JA;
}
