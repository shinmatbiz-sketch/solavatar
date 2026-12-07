import type { MarketMood } from '../coingecko';
import type { Locale } from './types';
import type { SafetySignal } from '../tokenSafety';

export interface CompanionMessages {
  title: string;
  subtitle: string;
  tabCheck: string;
  tabQuiz: string;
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
    holderConcentration: {
      title: string;
      descSafe: string;
      descWarn: string;
      descDanger: string;
    };
    recentDump: { title: string; descSafe: string; descWarn: string; descDanger: string };
  };
  gtScoreLabel: string;
  quizFromTokenBtn: string;
  copyChallengeBtn: string;
  copiedChallengeBtn: string;
  copyBlinkBtn: string;
  copiedBlinkBtn: string;
  copyCheckBlinkBtn: string;
  copiedCheckBlinkBtn: string;
  chartTitle: string;
  chartNoData: string;
  calculatorTitle: string;
  calculatorDesc: string;
  calculatorInputLabel: string;
  calculatorOutputLabel: string;
  calculatorImpactPrefix: string;
  impactLabels: { low: string; medium: string; high: string };
  attributionPrefix: string;
  scoreDisclaimer: string;
  recentHeading: string;
  clearRecentBtn: string;
  nextStepHeading: string;
  swapJupiterSafeBtn: string;
  swapJupiterCautionBtn: string;
  dangerAvoidNote: string;
  shareWarningBtn: string;
  copiedWarningBtn: string;
  openGeckoTerminalBtn: string;
  lookalikeTitle: (query: string, count: number) => string;
  lookalikeDesc: string;
  wrappedAssetNote: string;
  stablecoinNote: string;
  tokenizedStockNote: string;
  rwaCardTitle: string;
  rwaDexPriceLabel: string;
  rwaRefPriceLabel: string;
  rwaSpreadLabel: string;
  rwaSpreadLabels: { tight: string; moderate: string; wide: string };
  rwaSpreadHint: string;
  evidenceToggleShow: string;
  evidenceToggleHide: string;
  evidenceHeading: string;
  evidenceEndpointsLabel: string;
}

const EN: CompanionMessages = {
  title: 'SOLAVATAR TOKEN CHECK',
  subtitle:
    'Check any Solana coin in plain English before you buy — or play the 60s scam detective quiz!',
  tabCheck: 'Safety Check (6 Checks)',
  tabQuiz: '60s Scam Quiz',
  sourceLabel: 'Data:',
  moodLabels: {
    sunny: {
      badge: 'SUNNY MARKET',
      bubble:
        'SOL is climbing today! Great energy — still double-check any new coin before jumping in.',
    },
    calm: {
      badge: 'CALM MARKET',
      bubble:
        'Solana prices are steady today. Pick any coin below for an instant 6-step safety check!',
    },
    stormy: {
      badge: 'STORMY MARKET',
      bubble:
        'Prices are swinging hard today. Stick to coins with deep pool cash and careful orders!',
    },
  },
  searchLabel: '1. Pick a popular coin or paste its Solana ID',
  searchPlaceholder: 'Paste Solana coin ID (e.g. JUPyiwrY...)',
  searchBtn: 'Check Coin',
  presetsHeading: 'Popular Coins',
  trendingHeading: 'Hot on Solana Now',
  loadingPulse: 'Checking today’s Solana mood...',
  loadingCheck: 'Running 6 live safety checks on this coin...',
  signalHeadlines: {
    safe: {
      label: 'Looks Safe & Healthy',
      badge: 'GREEN SIGNAL',
      advice:
        'Deep pool cash, older coin history, switches turned OFF, and no obvious dump trap.',
    },
    caution: {
      label: 'Be Careful (Check Clues)',
      badge: 'YELLOW SIGNAL',
      advice:
        'Tradeable, but watch out for pool size, heavy selling, or big holders. Start small if you swap.',
    },
    danger: {
      label: 'High Risk — Watch Out!',
      badge: 'RED SIGNAL',
      advice:
        'Big warning signs found (tiny cash, brand-new coin, creator switches ON, or hoarding/crash). Check clues closely!',
    },
  },
  cards: {
    liquidity: {
      title: '1. Pool Cash (Easy to Sell?)',
      descSafe: 'Lots of cash in the pool ($1M+). Normal swaps should stay steady.',
      descWarn: 'Medium pool cash ($100K–$1M). Big orders can move the price.',
      descDanger: 'Very little pool cash (<$100K). You may lose a lot when selling.',
    },
    poolAge: {
      title: '2. Coin Age',
      descSafe: 'Running for 30+ days with an established track record.',
      descWarn: 'Still fairly young (3–29 days) or age unknown.',
      descDanger: 'Brand-new (<3 days)! Newly made coins carry high rug-pull risk.',
    },
    tradeBalance: {
      title: '3. 24h Buying vs. Selling',
      descSafe: 'Healthy mix of buyers and sellers over the last 24 hours.',
      descWarn: 'Slightly one-sided trading — keep an eye on the chart.',
      descDanger: 'Very skewed (<30% or >88% buys). Sudden swings are likely.',
    },
    authorities: {
      title: '4. Creator Safety Switches',
      descSafe: 'Both Print Coins & Freeze Wallets switches are OFF (or trusted dollar coin).',
      descWarn: 'Could not reach Solana public ledger right now to verify switches.',
      descDanger: 'Creator kept a Print or Freeze switch ON — risky!',
    },
    holderConcentration: {
      title: '5. Biggest Single Owner',
      descSafe: 'No single owner holds a scary chunk that could crash the coin.',
      descWarn: 'Top wallet holds 25%–39% (or top 10 hold 65%+), or details limited.',
      descDanger: 'One single non-pool wallet holds 40%+ and could dump anytime!',
    },
    recentDump: {
      title: '6. Recent 4h Drop & Big Sells',
      descSafe: 'Steady recent 4-hour price action with normal trade sizes.',
      descWarn: 'Noticeable pullback (-20%+) or heavy recent sell money.',
      descDanger: 'Sharp 4h crash (-45%+) or multiple extra-large sell orders detected!',
    },
  },
  gtScoreLabel: 'Safety Score',
  quizFromTokenBtn: 'Play 60s Quiz on This Coin',
  copyChallengeBtn: 'Send Quiz to Friend',
  copiedChallengeBtn: 'Link Copied!',
  copyBlinkBtn: 'Copy Quiz Blink',
  copiedBlinkBtn: 'Blink Copied!',
  copyCheckBlinkBtn: '⚡ Copy Token Check Blink',
  copiedCheckBlinkBtn: 'Safety Blink Copied!',
  chartTitle: 'Last 24 Hours Price Trend',
  chartNoData: 'No 24-hour chart bars available for this coin.',
  calculatorTitle: 'How Many Coins Would I Get?',
  calculatorDesc:
    'Pick USD, JPY, EUR, GBP, CAD, AUD, MYR, NGN, or PHP to estimate how many coins you get and how much it moves the pool.',
  calculatorInputLabel: 'Spend amount',
  calculatorOutputLabel: 'Estimated coins received',
  calculatorImpactPrefix: 'Pool price push:',
  impactLabels: {
    low: 'Tiny (<0.5% of pool) — smooth swap',
    medium: 'Medium (0.5%–2% of pool) — price may wiggle',
    high: 'Too Big (>2% of pool) — split into smaller trades',
  },
  attributionPrefix: 'Live coin data powered by',
  scoreDisclaimer:
    'Safety signals, scores, and market moods are computed by Solavatar for educational purposes — they are not official CoinGecko fields or financial advice.',
  recentHeading: 'Recent Checks (Compare)',
  clearRecentBtn: 'Clear',
  nextStepHeading: 'Recommended Next Step',
  swapJupiterSafeBtn: 'Swap Safely on Jupiter ↗',
  swapJupiterCautionBtn: 'Swap Small on Jupiter (Caution) ↗',
  dangerAvoidNote:
    'High risk detected — direct swap is disabled here to help protect newcomers.',
  shareWarningBtn: 'Share Warning Link',
  copiedWarningBtn: 'Warning Copied!',
  openGeckoTerminalBtn: 'Inspect on GeckoTerminal ↗',
  lookalikeTitle: (query, count) =>
    `Lookalike Alert: ${count} Solana tokens matched "${query}"`,
  lookalikeDesc:
    'Auto-selected the candidate with exact symbol match and highest pool liquidity. Watch out for low-liquidity impersonators and switch below if you meant another contract:',
  wrappedAssetNote:
    'Verified canonical wrapped asset (cbBTC / WBTC / WETH). Mint & freeze authorities stay active by custody/bridge design.',
  stablecoinNote:
    'Verified regulated dollar coin (USDC / USDT / PYUSD / USDS). Mint & freeze authorities are standard issuer controls.',
  tokenizedStockNote:
    'Verified Token-2022 tokenized stock (Backed xStocks). Issuer controls mint/freeze permissions for regulatory compliance.',
  rwaCardTitle: 'Tokenized Stock (RWA) vs. Spot Reference',
  rwaDexPriceLabel: 'Solana DEX Price',
  rwaRefPriceLabel: 'CoinGecko Spot Ref',
  rwaSpreadLabel: 'DEX vs. Ref Spread',
  rwaSpreadLabels: {
    tight: 'Tight (<1%) — close to reference',
    moderate: 'Moderate (1–3%) — check pool depth',
    wide: 'Wide (3%+) — watch off-market spread',
  },
  rwaSpreadHint:
    'Tokenized stocks trade 24/7 on Solana DEXs; spreads vs. reference prices can widen during weekends or off-market hours.',
  evidenceToggleShow: 'Show Raw Evidence & CoinGecko API Sources ▾',
  evidenceToggleHide: 'Hide Raw Evidence & API Sources ▴',
  evidenceHeading: 'On-Chain Evidence & CoinGecko API Provenance',
  evidenceEndpointsLabel: 'CoinGecko API & Solana RPC endpoints queried:',
};

const JA: CompanionMessages = {
  title: 'SOLAVATAR 安全チェック & 探偵クイズ',
  subtitle:
    '買う前に6項目でかんたん安全チェック！60秒あやしいコイン見分けクイズでも遊べるよ。',
  tabCheck: '安全チェック (6項目)',
  tabQuiz: '60秒見分けクイズ',
  sourceLabel: 'データ:',
  moodLabels: {
    sunny: {
      badge: '快晴マーケット',
      bubble:
        'きょうのSOLは好調！イケイケの日ほど、買う前に安全チェックを忘れずにね。',
    },
    calm: {
      badge: 'おだやか相場',
      bubble:
        'きょうのSolanaは落ち着いた動きだよ。下のボタンから1タップで安全チェック！',
    },
    stormy: {
      badge: '荒れ模様の相場',
      bubble:
        'きょうは値段のアップダウンが大きい日！あずけられたお金が多いコインを選ぼう。',
    },
  },
  searchLabel: '1. 気になるコインを選ぶか、IDを貼り付けよう',
  searchPlaceholder: 'Solana のコインIDを貼り付け (例: JUPyiwrY...)',
  searchBtn: 'しらべる',
  presetsHeading: '定番コイン',
  trendingHeading: 'いま人気のコイン',
  loadingPulse: 'きょうの市場ムードを読み込み中...',
  loadingCheck: '6つの安全ポイントをチェックしています...',
  signalHeadlines: {
    safe: {
      label: 'あんしんレベル（健全）',
      badge: 'GREEN SIGNAL',
      advice:
        'お金がたっぷりあり、歴史も長く、危険なスイッチはOFF！買い占めの心配も少なめです。',
    },
    caution: {
      label: 'ちょい注意（確認しよう）',
      badge: 'YELLOW SIGNAL',
      advice:
        '売買できるけど、お金の少なさ・売り多め・持ち主の偏りに少し注意。最初は少額が安全だよ。',
    },
    danger: {
      label: 'キケン信号！（立ち止まろう）',
      badge: 'RED SIGNAL',
      advice:
        'お金が少なすぎ・できたて3日以内・危険スイッチON・買い占めや急落など、危険サインが出ています！',
    },
  },
  cards: {
    liquidity: {
      title: '1. あずけられたお金（売りやすさ）',
      descSafe: 'お金がたっぷり（$1M以上）あるので、ふつうの売買で値段が崩れにくいよ。',
      descWarn: 'まあまあの量（$100K〜$1M）。大きな金額だと値段が動きやすいよ。',
      descDanger: 'お金が少なすぎ（$100K未満）！売るときに大きく損するおそれがあるよ。',
    },
    poolAge: {
      title: '2. コインが生まれてから',
      descSafe: '30日以上つづいている実績のあるコインだよ。',
      descWarn: '生まれて3〜29日とまだ新しめ、または年齢が確認できなかったよ。',
      descDanger: '生まれて3日未満！できたてのコインは運営の売り逃げワナに超注意。',
    },
    tradeBalance: {
      title: '3. 24時間の買う人 vs 売る人',
      descSafe: '買う人と売る人のバランスがとれているよ。',
      descWarn: '売買がどちらか片方に少し寄っているよ。値動きを見てね。',
      descDanger: '売買が極端に片寄っているよ（買い30%未満または88%超）。急変に注意！',
    },
    authorities: {
      title: '4. 作った人の「危険スイッチ」',
      descSafe: '増やす・止めるスイッチは両方OFF！（または公認のドル連動コイン）',
      descWarn: 'いまSolanaの公開台帳からスイッチ状態を確認できなかったよ。',
      descDanger: 'コインを勝手に増やす／取引を止めるスイッチがONのまま！キケンだよ。',
    },
    holderConcentration: {
      title: '5. 1人の買い占めチェック',
      descSafe: '1人が買い占めている危険は見られないよ。',
      descWarn: '上位1人が25〜39%保有（または上位10人で65%以上）、もしくはデータ少なめ。',
      descDanger: 'たった1人が全体の40%以上を独占中！その人が売ると大暴落の危険あり。',
    },
    recentDump: {
      title: '6. さいきん4時間の急落・大口売り',
      descSafe: '直近4時間で大きな急落や不審な大口売りは見られないよ。',
      descWarn: '4時間で20%以上の値下がり、または売り金額が多めになっているよ。',
      descDanger: '4時間で-45%以上の急落、または異常な大口売りが連発しているよ！',
    },
  },
  gtScoreLabel: '安心スコア',
  quizFromTokenBtn: 'このコインで60秒クイズを遊ぶ',
  copyChallengeBtn: '友だちに問題をおくる',
  copiedChallengeBtn: 'リンクをコピーしたよ！',
  copyBlinkBtn: 'クイズBlinkをコピー',
  copiedBlinkBtn: 'Blinkをコピーしたよ！',
  copyCheckBlinkBtn: '⚡ 安全チェックBlinkをコピー',
  copiedCheckBlinkBtn: '安全チェックBlinkをコピーしたよ！',
  chartTitle: 'さいきん24時間の値動き',
  chartNoData: 'このコインの24時間グラフデータは見つかりませんでした。',
  calculatorTitle: 'いくら分で何枚買える？',
  calculatorDesc:
    '日本円・米ドル・ユーロなど9通貨（USD/JPY/EUR/GBP/CAD/AUD/MYR/NGN/PHP）で買える目安枚数と値段への影響がわかるよ。',
  calculatorInputLabel: '使いたい金額',
  calculatorOutputLabel: '手に入る目安の枚数',
  calculatorImpactPrefix: '値段への影響:',
  impactLabels: {
    low: 'ごく小（0.5%未満）— スムーズに買えるよ',
    medium: 'ちょい大きめ（0.5%〜2%）— 少し値段が動くかも',
    high: '大きすぎ（2%超）— 何回かに分けて買うのが安全！',
  },
  attributionPrefix: '実際のコインデータ提供:',
  scoreDisclaimer:
    '安全判定・スコア・相場ムードは Solavatar 独自の算出結果であり、CoinGecko 公式の評価値や投資助言ではありません（教育・参考用）。',
  recentHeading: 'さいきん調べたコイン（見比べ）',
  clearRecentBtn: 'けす',
  nextStepHeading: 'つぎのアクション',
  swapJupiterSafeBtn: 'Jupiter で交換する ↗',
  swapJupiterCautionBtn: '気をつけて少額交換 (Jupiter) ↗',
  dangerAvoidNote:
    'きけん度が高いため、初心者保護のため直接スワップボタンを非表示にしています。',
  shareWarningBtn: '注意リンクを共有',
  copiedWarningBtn: 'リンクをコピーしたよ！',
  openGeckoTerminalBtn: 'GeckoTerminal で詳しく見る ↗',
  lookalikeTitle: (query, count) =>
    `同名のなりすまし注意：「${query}」に ${count} 件のトークンが見つかりました`,
  lookalikeDesc:
    'シンボル一致・流動性（TVL）が最も高い銘柄を自動選択しています。偽トークンに注意し、別のコントラクトを調べたい場合は以下から切り替えてください：',
  wrappedAssetNote:
    '公式ブリッジ／カストディ型ラップ資産（cbBTC / WBTC / WETH）のため、発行・凍結権限が ON なのは仕様どおりです。',
  stablecoinNote:
    '主要な公認ドル連動コイン（USDC / USDT / PYUSD / USDS）のため、発行・凍結権限の保持は想定仕様です。',
  tokenizedStockNote:
    '公認トークン化株式（Backed xStocks / Token-2022）のため、発行・凍結権限の保持は法令準拠上の仕様です。',
  rwaCardTitle: 'トークン化株式 (RWA) 参照価格との乖離チェック',
  rwaDexPriceLabel: 'Solana DEX 価格',
  rwaRefPriceLabel: 'CoinGecko 参照価格',
  rwaSpreadLabel: '参照価格との差 (スプレッド)',
  rwaSpreadLabels: {
    tight: '極小 (1%未満) — ほぼ一致',
    moderate: 'やや乖離 (1〜3%) — プール厚みを要確認',
    wide: '乖離大 (3%以上) — 時間外などの値差に注意',
  },
  rwaSpreadHint:
    'トークン化株式は Solana DEX 上で 24 時間取引されるため、株式市場の休場時などは参照価格と乖離する場合があります。',
  evidenceToggleShow: '判定根拠の生数値＆CoinGecko API出典を見る ▾',
  evidenceToggleHide: '判定根拠＆API出典を閉じる ▴',
  evidenceHeading: 'オンチェーン生データ ＆ CoinGecko API 出典',
  evidenceEndpointsLabel: 'この診断で照会したエンドポイント:',
};

export function getCompanionMessages(locale: Locale): CompanionMessages {
  return locale === 'en' ? EN : JA;
}
