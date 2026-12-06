import type { DataSourceMode } from '../coingecko';
import type { Locale } from '../i18n/types';
import type { CaseFile, HolderConcentration, VerdictType } from './types';

export interface VerdictCopy {
  label: string;
  shortTag: string;
  description: string;
}

export interface DetectiveDictionary {
  quizTitle: string;
  quizSubtitle: string;
  howToPlayText: string;
  dailyModeBadge: string;
  customModeBadge: string;
  statsSolvedLabel: string;
  statsBestLabel: string;
  statsStreakLabel: string;
  caseWord: string;
  ofWord: string;
  secondsLeft: string;
  timeExpired: string;
  caseResolved: string;
  pauseTimer: string;
  resumeTimer: string;
  loadingDaily: string;
  loadingCustom: string;
  loadErrorTitle: string;
  retryBtn: string;
  redactedTitle: string;
  redactedHint: string;
  declassifiedStamp: string;
  dexLabel: string;
  poolAgeLabel: string;
  tvlLabel: string;
  volume24hLabel: string;
  peakDrawdownLabel: string;
  unknownValue: string;
  hoursUnit: string;
  daysUnit: string;
  tabChart: string;
  tabTrades: string;
  tabSuspect: string;
  clueChartTip: string;
  clueTradesTip: string;
  clueSuspectTip: string;
  chartTitleMasked: string;
  chartTitleRevealed: string;
  chartPeakLabel: string;
  chartLatestLabel: string;
  chartStartLabel: string;
  chartDrawdownBadge: string;
  chartNoData: string;
  chartHoverHint: string;
  chartAnonymizedNote: string;
  chartOpenLabel: string;
  chartHighLabel: string;
  chartLowLabel: string;
  chartCloseLabel: string;
  chartVolLabel: string;
  tradesTitle: string;
  tradesSampledPrefix: string;
  tradesSampledSuffix: string;
  buyVolumeLabel: string;
  sellVolumeLabel: string;
  buysCountLabel: string;
  sellsCountLabel: string;
  largestSellLabel: string;
  anomalousSwapsLabel: string;
  notableSwapsHeading: string;
  colTrader: string;
  colSide: string;
  colUsd: string;
  colTime: string;
  suspectPrefix: string;
  sideBuy: string;
  sideSell: string;
  tradesNoData: string;
  rpcAuditTitle: string;
  mintAuthorityLabel: string;
  mintAuthorityHelp: string;
  freezeAuthorityLabel: string;
  freezeAuthorityHelp: string;
  authorityActive: string;
  authorityRevoked: string;
  rpcOfflineBadge: string;
  stablecoinBadge: string;
  holderConcTitle: string;
  top1NonPoolLabel: string;
  top5NonPoolLabel: string;
  top10DistLabel: string;
  devHoldingLabel: string;
  holdersCountLabel: string;
  gtScoreLabel: string;
  sourceLabel: string;
  holdersSourceLabels: Record<HolderConcentration['source'], string>;
  indictmentHeading: string;
  indictmentSubheading: string;
  verdicts: Record<VerdictType, VerdictCopy>;
  verdictCorrect: string;
  verdictWrong: string;
  verdictTimeout: string;
  trueVerdictLabel: string;
  yourPickLabel: string;
  noPickLabel: string;
  pointsEarnedLabel: string;
  rankLabel: string;
  primaryReasonHeading: string;
  secondarySignalsHeading: string;
  fieldLessonHeading: string;
  openGeckoTerminal: string;
  openSolscan: string;
  openInTokenCheck: string;
  nextCaseBtn: string;
  viewReportBtn: string;
  backToDailyBtn: string;
  dailyReportTitle: string;
  dailyReportSubtitle: string;
  totalScoreLabel: string;
  accuracyLabel: string;
  copyShareBtn: string;
  copiedShareBtn: string;
  copyChallengeBtn: string;
  copiedChallengeBtn: string;
  copyBlinkBtn: string;
  copiedBlinkBtn: string;
  replayBtn: string;
  customSectionTitle: string;
  customSectionSubtitle: string;
  customInputPlaceholder: string;
  customSubmitBtn: string;
  samplePoolBtn: string;
  keyboardHint: string;
  attributionPrefix: string;
  attributionAnd: string;
  attributionRpc: string;
  verdictDisclaimer: string;
  dataSourceLabels: Record<DataSourceMode, string>;
  difficultyLabels: {
    ROOKIE: string;
    DETECTIVE: string;
    VETERAN: string;
  };
  rankLabels: {
    'Senior Detective': string;
    'Field Investigator': string;
    Rookie: string;
  };
}

const EN: DetectiveDictionary = {
  quizTitle: '60-SEC RUG DETECTIVE',
  quizSubtitle: 'Spot crypto traps in 60 seconds using 3 live clues — no jargon!',
  howToPlayText:
    'How to play: 1) Check the 3 clue tabs on the left  →  2) Spot any warning signs  →  3) Pick your answer on the right before 60s runs out!',
  dailyModeBadge: 'DAILY 3 CASES',
  customModeBadge: 'CUSTOM CHECK',
  statsSolvedLabel: 'Solved',
  statsBestLabel: 'Best Daily',
  statsStreakLabel: 'Streak',
  caseWord: 'CASE',
  ofWord: '/',
  secondsLeft: 'TIME LEFT',
  timeExpired: 'TIME UP',
  caseResolved: 'REVEALED',
  pauseTimer: 'Pause',
  resumeTimer: 'Resume',
  loadingDaily: "Loading today's 3 real Solana coins and live safety clues...",
  loadingCustom: 'Checking live data and safety switches for this coin...',
  loadErrorTitle: 'Could Not Load Coin Data',
  retryBtn: 'Try Again',
  redactedTitle: 'Mystery Coin (Name Hidden)',
  redactedHint: 'Name and real price stay hidden until you lock in your guess!',
  declassifiedStamp: 'IDENTITY REVEALED!',
  dexLabel: 'Exchange',
  poolAgeLabel: 'Coin Age',
  tvlLabel: 'Pool Cash',
  volume24hLabel: '24h Trading',
  peakDrawdownLabel: 'Biggest 4h Drop',
  unknownValue: 'Unknown',
  hoursUnit: 'h',
  daysUnit: 'd',
  tabChart: 'Clue 1 · Price Moves',
  tabTrades: 'Clue 2 · Buying vs. Selling',
  tabSuspect: 'Clue 3 · Safety & Owners',
  clueChartTip:
    'What to look for: Did the price suddenly crash more than 45%, or is it moving normally?',
  clueTradesTip:
    'What to look for: Are almost everyone selling at once (big red bar) instead of buying?',
  clueSuspectTip:
    'What to look for: Are safety switches OFF, and does 1 wallet own way too many coins?',
  chartTitleMasked: 'Last 4 Hours Price Move (Start = 100.0)',
  chartTitleRevealed: 'Last 4 Hours Real Price ($ USD)',
  chartPeakLabel: 'Highest',
  chartLatestLabel: 'Now',
  chartStartLabel: 'Start',
  chartDrawdownBadge: 'Drop from High',
  chartNoData: 'Not enough recent 5-minute price bars were returned for this coin.',
  chartHoverHint: 'Move mouse over bars to see exact time and price move.',
  chartAnonymizedNote: 'Real dollar prices are hidden so you cannot guess by memory.',
  chartOpenLabel: 'Start',
  chartHighLabel: 'High',
  chartLowLabel: 'Low',
  chartCloseLabel: 'End',
  chartVolLabel: 'Volume',
  tradesTitle: 'Who Is Buying vs. Selling Right Now?',
  tradesSampledPrefix: 'Recent',
  tradesSampledSuffix: 'trades',
  buyVolumeLabel: 'Money Buying',
  sellVolumeLabel: 'Money Selling',
  buysCountLabel: 'Buy Trades',
  sellsCountLabel: 'Sell Trades',
  largestSellLabel: 'Biggest Single Cash-Out',
  anomalousSwapsLabel: 'Extra-Large Trades',
  notableSwapsHeading: 'Top 5 Recent Trades',
  colTrader: 'Trader',
  colSide: 'Action',
  colUsd: 'Amount ($)',
  colTime: 'Time',
  suspectPrefix: 'Trader',
  sideBuy: 'BUY',
  sideSell: 'SELL',
  tradesNoData: 'No recent trades were found in this window.',
  rpcAuditTitle: 'Creator Control Switches',
  mintAuthorityLabel: 'Print More Coins Switch',
  mintAuthorityHelp: 'If ON, the creator can print unlimited new coins and crash the price.',
  freezeAuthorityLabel: 'Freeze Wallets Switch',
  freezeAuthorityHelp: 'If ON, the creator can block buyers from selling their coins.',
  authorityActive: 'ON (DANGER)',
  authorityRevoked: 'OFF (SAFE)',
  rpcOfflineBadge: 'LIVE CHECK OFFLINE',
  stablecoinBadge: 'TRUSTED DOLLAR COIN',
  holderConcTitle: 'Who Owns the Coins? & Safety Score',
  top1NonPoolLabel: 'Biggest Single Wallet',
  top5NonPoolLabel: 'Top 5 Wallets Combined',
  top10DistLabel: 'Top 10 Wallets Share',
  devHoldingLabel: "Creator's Own Share",
  holdersCountLabel: 'Total Owners',
  gtScoreLabel: 'Safety Score',
  sourceLabel: 'Checked via',
  holdersSourceLabels: {
    coingecko_top_holders: 'CoinGecko Top Owners Data',
    solana_rpc: 'Solana Public Ledger',
    token_info_only: 'Coin Summary Stats',
  },
  indictmentHeading: 'What Do You Think?',
  indictmentSubheading: 'Pick the answer that best matches the 3 clues before time runs out!',
  verdicts: {
    FRESH_POOL_RUG: {
      label: 'Brand-New Trap',
      shortTag: 'NEW / CRASHED',
      description: 'Under 3 days old with a huge price drop or tiny pool cash.',
    },
    WHALE_DUMP: {
      label: 'Big Holder Dump',
      shortTag: 'HOARDED / HEAVY SELLS',
      description: 'One person owns a huge chunk, or sellers are rushing to cash out.',
    },
    AUTHORITY_TRAP: {
      label: 'Secret Switch Trap',
      shortTag: 'SWITCHES STILL ON',
      description: "Creator kept switches ON to print coins or freeze buyers' wallets.",
    },
    INNOCENT_DIP: {
      label: 'Safe Normal Coin',
      shortTag: 'SAFE / NORMAL DIP',
      description: 'Old coin with deep cash, switches turned OFF, normal price dip.',
    },
  },
  verdictCorrect: 'NAILED IT!',
  verdictWrong: 'NOT QUITE!',
  verdictTimeout: "TIME'S UP!",
  trueVerdictLabel: 'Real Answer',
  yourPickLabel: 'Your Guess',
  noPickLabel: 'Ran out of time',
  pointsEarnedLabel: 'Points',
  rankLabel: 'Detective Rank',
  primaryReasonHeading: 'Why Is This the Answer?',
  secondarySignalsHeading: 'Other Warning Clues',
  fieldLessonHeading: 'Pro Tip to Stay Safe',
  openGeckoTerminal: 'Full Chart (GeckoTerminal)',
  openSolscan: 'Coin Info (Solscan)',
  openInTokenCheck: 'Open 6-Check Report',
  nextCaseBtn: 'Next Case',
  viewReportBtn: "See Today's Final Score",
  backToDailyBtn: "Back to Today's 3 Cases",
  dailyReportTitle: "TODAY'S 3 CASES COMPLETE!",
  dailyReportSubtitle: 'Here is how your real-market detective skills scored today.',
  totalScoreLabel: 'Total Score',
  accuracyLabel: 'Correct',
  copyShareBtn: 'Copy Score Card (Wordle)',
  copiedShareBtn: 'Copied!',
  copyChallengeBtn: 'Send to a Friend',
  copiedChallengeBtn: 'Link Copied!',
  copyBlinkBtn: 'Copy Solana Blink',
  copiedBlinkBtn: 'Blink Copied!',
  replayBtn: "Play Today's Cases Again",
  customSectionTitle: 'Check Any Coin Pool Yourself',
  customSectionSubtitle: 'Paste a Solana pool ID to play the same 60-second safety quiz.',
  customInputPlaceholder: 'Paste Solana pool ID (e.g. Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE)',
  customSubmitBtn: 'Check Coin',
  samplePoolBtn: 'Try Popular Coin (SOL)',
  keyboardHint: 'Quick keys: [1] Price  [2] Trades  [3] Safety  [Space] Pause',
  attributionPrefix: 'Real-time coin data powered by',
  attributionAnd: '&',
  attributionRpc: 'checked live on Solana',
  verdictDisclaimer:
    'Verdict labels, risk meters, and scores are computed by Solavatar for educational gameplay — not official CoinGecko fields or financial advice.',
  dataSourceLabels: {
    pro: 'COINGECKO LIVE DATA',
    demo: 'COINGECKO DEMO DATA',
    public: 'GECKOTERMINAL LIVE',
  },
  difficultyLabels: {
    ROOKIE: 'EASY',
    DETECTIVE: 'MEDIUM',
    VETERAN: 'HARD',
  },
  rankLabels: {
    'Senior Detective': 'Master Detective',
    'Field Investigator': 'Sharp Sleuth',
    Rookie: 'Rookie Detective',
  },
};

const JA: DetectiveDictionary = {
  quizTitle: '60秒 あやしいコイン見分けクイズ',
  quizSubtitle: '3つのヒントを見て60秒以内に安全かワナか見抜こう！',
  howToPlayText:
    'あそび方: ① 左の「ヒント1〜3」を見る  →  ② アヤシイ点を見つける  →  ③ 60秒以内に右の4つから予想をえらぶ！',
  dailyModeBadge: 'きょうの3問',
  customModeBadge: 'じぶんで調べる',
  statsSolvedLabel: '通算正解',
  statsBestLabel: '最高スコア',
  statsStreakLabel: '連続日数',
  caseWord: '第',
  ofWord: '問 / 全',
  secondsLeft: 'のこり時間',
  timeExpired: '時間ぎれ',
  caseResolved: '正体オープン',
  pauseTimer: 'とめる',
  resumeTimer: 'つづける',
  loadingDaily: 'いま実際に動いているコインのデータを集めています...',
  loadingCustom: 'このコインの安全スイッチや取引データを調べています...',
  loadErrorTitle: 'データを読み込めませんでした',
  retryBtn: 'やり直す',
  redactedTitle: '正体ヒミツのコイン',
  redactedHint: '予想をえらぶまで、名前と本当の値段はヒミツだよ！',
  declassifiedStamp: '正体オープン！',
  dexLabel: '使われているお店',
  poolAgeLabel: '生まれてから',
  tvlLabel: 'あずけられたお金',
  volume24hLabel: '1日の取引額',
  peakDrawdownLabel: '4時間の最大値下がり',
  unknownValue: '不明',
  hoursUnit: '時間',
  daysUnit: '日',
  tabChart: 'ヒント 1 · 値段の動き',
  tabTrades: 'ヒント 2 · 買う人 vs 売る人',
  tabSuspect: 'ヒント 3 · 安全スイッチ & 持ち主',
  clueChartTip: '見るポイント: 値段が急に45%以上ドカンと落ちていないかな？',
  clueTradesTip: '見るポイント: 買う人より「売る人（赤いバー）」ばかりになっていないかな？',
  clueSuspectTip:
    '見るポイント: 危険なスイッチが「安全」になっているか、1人が買い占めていないか見よう！',
  chartTitleMasked: 'さいきん4時間の値段の動き（スタート = 100.0）',
  chartTitleRevealed: 'さいきん4時間の本当の値段（ドル）',
  chartPeakLabel: 'いちばん高い',
  chartLatestLabel: 'いま',
  chartStartLabel: '最初',
  chartDrawdownBadge: '高値からの下落',
  chartNoData: 'このコインの値段グラフ用のデータが足りません。',
  chartHoverHint: 'グラフにマウスを合わせると、その時間の数字が見られます。',
  chartAnonymizedNote: '名前を当てられないように、答える前は「100.0」からの変化だけ見せています。',
  chartOpenLabel: '最初',
  chartHighLabel: '高値',
  chartLowLabel: '安値',
  chartCloseLabel: '終わり',
  chartVolLabel: '取引額',
  tradesTitle: 'いま買う人が多い？売る人が多い？',
  tradesSampledPrefix: 'さいきんの取引',
  tradesSampledSuffix: '件',
  buyVolumeLabel: '買われた金額',
  sellVolumeLabel: '売られた金額',
  buysCountLabel: '買った回数',
  sellsCountLabel: '売った回数',
  largestSellLabel: '1回で売られた最高額',
  anomalousSwapsLabel: 'ものすごく大きい取引',
  notableSwapsHeading: 'とくに目立つ取引トップ5',
  colTrader: '取引した人',
  colSide: '買/売',
  colUsd: '金額 (ドル)',
  colTime: '時刻',
  suspectPrefix: '人物',
  sideBuy: '買い',
  sideSell: '売り',
  tradesNoData: 'この時間内の取引データは見つかりませんでした。',
  rpcAuditTitle: '作った人の「危険スイッチ」チェック',
  mintAuthorityLabel: 'コインを勝手に増やすスイッチ',
  mintAuthorityHelp: 'ONだと、作った人がコインを無限に増やして価値をゼロにできます。',
  freezeAuthorityLabel: 'みんなの取引を止めるスイッチ',
  freezeAuthorityHelp: 'ONだと、買った人があとからコインを売れなく（凍結）できます。',
  authorityActive: 'ON（キケン！）',
  authorityRevoked: 'OFF（あんぜん）',
  rpcOfflineBadge: '生チェック接続不可',
  stablecoinBadge: '公認のドル連動コイン',
  holderConcTitle: 'だれがどれだけ持ってる？ & 安心度',
  top1NonPoolLabel: 'いちばん多く持つ1人の割合',
  top5NonPoolLabel: '上位5人の合計割合',
  top10DistLabel: '上位10人の合計割合',
  devHoldingLabel: '作った人自身の保有割合',
  holdersCountLabel: '持っている人の数',
  gtScoreLabel: '安心スコア',
  sourceLabel: '調べた場所',
  holdersSourceLabels: {
    coingecko_top_holders: 'CoinGecko 持ち主ランキング',
    solana_rpc: 'Solana 公開台帳',
    token_info_only: 'コイン基本データ',
  },
  indictmentHeading: 'このコインの正体はどれ？',
  indictmentSubheading: '3つのヒントを見て、60秒以内にあてはまるものを選んでね！',
  verdicts: {
    FRESH_POOL_RUG: {
      label: 'できたて売り逃げワナ',
      shortTag: '生まれたて / 急落',
      description: '生まれて3日未満なのに値段がガクッと落ちた、またはお金が少なすぎるコイン。',
    },
    WHALE_DUMP: {
      label: '大金持ちのドカン売り',
      shortTag: '買い占め / 売り殺到',
      description: '1人や少数がコインを独占していたり、売りばかりが殺到しているコイン。',
    },
    AUTHORITY_TRAP: {
      label: 'あぶないスイッチ付きワナ',
      shortTag: 'スイッチONのまま',
      description: '作った人が「増やす・止める」危険スイッチをOFFにしていないコイン。',
    },
    INNOCENT_DIP: {
      label: 'ふつうの安全なコイン',
      shortTag: 'あんしん / ただの値下がり',
      description: '生まれて長く、お金もたっぷりあり、危険スイッチもOFFの健全なコイン。',
    },
  },
  verdictCorrect: '大正解！ナイス推理！',
  verdictWrong: 'ざんねん！ハズレ…',
  verdictTimeout: '時間ぎれ！',
  trueVerdictLabel: 'ほんとうの答え',
  yourPickLabel: 'あなたの予想',
  noPickLabel: '時間ぎれ',
  pointsEarnedLabel: 'ポイント',
  rankLabel: '探偵ランク',
  primaryReasonHeading: 'なぜこの答えなの？',
  secondarySignalsHeading: 'ほかに気になったポイント',
  fieldLessonHeading: '覚えておこう！だまされないコツ',
  openGeckoTerminal: 'GeckoTerminal で見る',
  openSolscan: 'Solscan で見る',
  openInTokenCheck: '6項目診断を開く',
  nextCaseBtn: 'つぎの問題へ',
  viewReportBtn: 'きょうの結果を見る',
  backToDailyBtn: 'きょうの3問にもどる',
  dailyReportTitle: 'きょうの3問クリア！',
  dailyReportSubtitle: 'おつかれさま！きょうの推理スコアを発表します。',
  totalScoreLabel: '合計スコア',
  accuracyLabel: '正解数',
  copyShareBtn: '結果をコピーして送る',
  copiedShareBtn: 'コピーしたよ！',
  copyChallengeBtn: '友だちに問題をおくる',
  copiedChallengeBtn: 'リンクをコピーしたよ！',
  copyBlinkBtn: 'SNSで遊べるBlinkをコピー',
  copiedBlinkBtn: 'リンクをコピーしたよ！',
  replayBtn: 'もういちど遊ぶ',
  customSectionTitle: '気になるコインを自分で調べてみる',
  customSectionSubtitle: 'Solana のプールIDを入れると、同じ60秒クイズとして遊べます。',
  customInputPlaceholder: 'Solana のプールIDを貼り付け (例: Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE)',
  customSubmitBtn: 'しらべる',
  samplePoolBtn: '有名コイン(SOL)でためす',
  keyboardHint: '便利なキー: [1] 値段  [2] 売買  [3] 安全  [Space] 一時停止',
  attributionPrefix: '実際のコインデータ提供:',
  attributionAnd: '＆',
  attributionRpc: '・Solana 公開台帳で安全スイッチを確認',
  verdictDisclaimer:
    '見破り判定・危険度メーター・スコアは Solavatar 独自の教育用計算結果であり、CoinGecko 公式の評価値や投資助言ではありません。',
  dataSourceLabels: {
    pro: 'COINGECKO リアルタイム',
    demo: 'COINGECKO デモ版',
    public: 'GECKOTERMINAL リアルタイム',
  },
  difficultyLabels: {
    ROOKIE: 'かんたん',
    DETECTIVE: 'ふつう',
    VETERAN: 'むずかしい',
  },
  rankLabels: {
    'Senior Detective': '名探偵マスター',
    'Field Investigator': 'ベテラン捜査官',
    Rookie: 'みならい探偵',
  },
};

export function getDetectiveDictionary(locale: Locale): DetectiveDictionary {
  return locale === 'en' ? EN : JA;
}

export interface CaseOutcome {
  caseFile: CaseFile;
  pickedVerdict: VerdictType | null;
  isCorrect: boolean;
  secondsRemaining: number;
  points: number;
  rank: 'Senior Detective' | 'Field Investigator' | 'Rookie';
}

function fmtUsdSimple(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '$0';
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}Mドル`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}Kドル`;
  return `${Math.round(value)}ドル`;
}

function fmtAgeJa(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) return '不明';
  if (hours >= 48) return `${Math.floor(hours / 24)}日`;
  return `${hours.toFixed(1)}時間`;
}

export function getLocalizedRevealCopy(
  caseFile: CaseFile,
  locale: Locale,
): {
  primaryReason: string;
  secondarySignals: string[];
  lesson: string;
} {
  if (locale === 'en') {
    return {
      primaryReason: caseFile.reveal.primaryReason,
      secondarySignals: caseFile.reveal.secondarySignals,
      lesson: caseFile.reveal.lesson,
    };
  }

  const ev = caseFile.evidence;
  const verdict = caseFile.reveal.verdict;
  const ageText = fmtAgeJa(ev.poolAgeHours);
  const cashText = fmtUsdSimple(ev.tvlUsd);
  const dropText = `${ev.peakDrawdown4hPct.toFixed(1)}%`;
  const top1Text =
    ev.topNonPoolHolderPct !== null ? `${ev.topNonPoolHolderPct.toFixed(1)}%` : '多い割合';
  const sellPct = `${ev.trades.sellVolumePct.toFixed(0)}%`;

  let primaryReason: string;
  let lesson: string;

  switch (verdict) {
    case 'AUTHORITY_TRAP': {
      const switches: string[] = [];
      if (ev.mintAuthorityActive) switches.push('コインを勝手に増やすスイッチ');
      if (ev.freezeAuthorityActive) switches.push('みんなの取引を止めるスイッチ');
      primaryReason =
        switches.length > 0
          ? `作った人が「${switches.join('」と「')}」をまだONにしたままにしています。`
          : `安心スコアが低く（${ev.gtScore?.toFixed(0) ?? '不明'}/100）、いつでも危険が起きうる怪しい設定が見つかりました。`;
      lesson =
        'コインを買う前に、まず「増やすスイッチ」と「止めるスイッチ」がOFF（安全）になっているか必ず確かめよう！';
      break;
    }
    case 'FRESH_POOL_RUG': {
      primaryReason =
        ev.peakDrawdown4hPct >= 45
          ? `生まれてまだ ${ageText} しかたっていないのに、4時間で値段が -${dropText} も急落しました。`
          : `生まれてまだ ${ageText} しかたっておらず、あずけられたお金も ${cashText} しかない「できたてで不安定」な状態です。`;
      lesson =
        '生まれて3日（72時間）以内のコインは、急に値段が暴落したり運営が逃げたりしやすいので要注意だよ！';
      break;
    }
    case 'WHALE_DUMP': {
      primaryReason =
        ev.topNonPoolHolderPct !== null && ev.topNonPoolHolderPct >= 25
          ? `たった1人の持ち主がコイン全体の ${top1Text} を持っており、その人が売ると一気に値崩れする危険な状態です（直近の売り比率: ${sellPct}）。`
          : `さいきんの取引で売る金額が ${sellPct} を占めており、大金持ちが一斉に売り逃げようとしています。`;
      lesson =
        '「1人が持ちすぎていないか（25%以上は要注意）」と「売る人が多すぎないか」をセットでチェックしよう！';
      break;
    }
    case 'INNOCENT_DIP': {
      primaryReason = `生まれて ${ageText} がたち、あずけられたお金も ${cashText} とたっぷりあります。危険なスイッチもすべてOFFで安全なコインです。`;
      lesson =
        'ちょっと値段が下がったからといって、ぜんぶが詐欺（ラグプル）とは限らない！歴史の長さ・お金の多さ・安全スイッチを見れば見分けられるよ。';
      break;
    }
  }

  const secondarySignals: string[] = [];
  if (ev.mintAuthorityActive) {
    secondarySignals.push('コインを勝手に増やすスイッチがまだONのままです。');
  }
  if (ev.freezeAuthorityActive) {
    secondarySignals.push('みんなの取引を止めるスイッチがまだONのままです。');
  }
  if (ev.poolAgeHours !== null && ev.poolAgeHours <= 72) {
    secondarySignals.push(`まだ生まれて ${ev.poolAgeHours.toFixed(1)}時間 しかたっていません。`);
  }
  if (ev.tvlUsd < 50_000) {
    secondarySignals.push(`あずけられたお金が ${cashText} しかなく少なめです。`);
  }
  if (ev.peakDrawdown4hPct >= 45) {
    secondarySignals.push(`4時間のうちに -${dropText} もの大きな値下がりが起きました。`);
  }
  if (ev.topNonPoolHolderPct !== null && ev.topNonPoolHolderPct >= 25) {
    secondarySignals.push(`いちばん多く持つ1人が全体の ${top1Text} を独占しています。`);
  } else if (ev.top10DistributionPct !== null && ev.top10DistributionPct >= 50) {
    secondarySignals.push(
      `上位10人だけで全体の ${ev.top10DistributionPct.toFixed(1)}% を持っています。`,
    );
  }
  if (
    ev.trades.totalSampled >= 10 &&
    (ev.trades.sellCountPct >= 62 || ev.trades.sellVolumePct >= 68)
  ) {
    secondarySignals.push(
      `さいきんは売り注文が多く、全体の ${sellPct} が「売り」のお金です。`,
    );
  }
  if (ev.gtScore !== null && ev.gtScore < 45) {
    secondarySignals.push(`外部チェックの安心スコアが低め（${ev.gtScore.toFixed(0)} / 100点）です。`);
  }
  if (secondarySignals.length === 0) {
    secondarySignals.push('お金の量・歴史の長さ・安全スイッチの3つとも問題なしでした。');
  }

  return { primaryReason, secondarySignals, lesson };
}

export function buildWordleShareText(dateKey: string, outcomes: CaseOutcome[]): string {
  const totalPoints = outcomes.reduce((sum, item) => sum + item.points, 0);
  const solvedCount = outcomes.filter((item) => item.isCorrect).length;
  const maxPoints = outcomes.length * 220;
  const rows = outcomes
    .map((item) => {
      const icon = item.isCorrect ? '🟩' : item.pickedVerdict === null ? '⬛' : '🟥';
      const elapsed = Math.max(0, 60 - item.secondsRemaining);
      return `${icon} Case #${item.caseFile.caseNumber} (${elapsed}s) — ${item.caseFile.reveal.verdict}`;
    })
    .join('\n');

  return `🔍 SOLAVATAR RUG DETECTIVE — ${dateKey}\nScore: ${totalPoints}/${maxPoints} (${solvedCount}/${outcomes.length} Solved)\n${rows}\n#Solana #Solavatar #CoinGeckoAPI`;
}
