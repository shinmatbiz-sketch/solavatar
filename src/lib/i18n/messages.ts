import type { StageName } from '../types';
import type { Locale } from './types';

export interface StatCopy {
  code: string;
  label: string;
  note: string;
}

export interface Messages {
  meta: {
    siteTitle: string;
    siteDescription: string;
    playgroundTitle: string;
    playgroundDescription: string;
    avatarTitle: string;
    avatarDescription: string;
    walletTitle: (name: string, addr: string) => string;
    walletDescription: (
      addr: string,
      level: number,
      stageLabel: string,
      txCount: number,
      total: number,
    ) => string;
    walletSimpleTitle: (shortAddr: string) => string;
    walletSimpleDescription: (shortAddr: string) => string;
    battleTitle: (p1: string, p2: string) => string;
    battleDescription: (p1: string, p2: string) => string;
    globalErrorTitle: string;
  };
  nav: {
    statusSheet: string;
    playground: string;
    companion: string;
    mobileStatus: string;
    mobilePlayground: string;
    mobileCompanion: string;
    mobileAriaLabel: string;
    copyAddress: string;
    copied: string;
    viewMyAvatar: string;
    disconnect: string;
    connecting: string;
    connect: string;
    getPhantom: string;
    langSwitchAria: string;
  };
  home: {
    kicker: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    demoHeading: string;
    demos: {
      addr: string;
      badge: string;
      badgeClass: string;
      title: string;
      desc: string;
    }[];
  };
  addressForm: {
    label: string;
    placeholder: string;
    invalid: string;
    submit: string;
  };
  error: {
    title: string;
    retry: string;
    backHome: string;
    defaultWalletError: string;
    globalFatalLine1: string;
    globalFatalLine2: string;
    globalRetry: string;
  };
  notFound: {
    title: string;
    description: string;
    backHome: string;
  };
  wallet: {
    badgeDemo: string;
    badgeDevnet: string;
    demoTagPrefix: string;
    zeroTxBanner: string;
    arenaCta: string;
    chroniclePrefix: string;
    starsTitle: (stars: number) => string;
    specialSkillHeader: string;
    bioHeader: string;
    classPrefix: string;
    seedPrefix: string;
    activityTitle: string;
    totalTxBottomLabel: string;
    activeDaysLabel: (days: number) => string;
    walletAgeLabel: (days: number) => string;
    programsLabel: (count: number) => string;
    noActivity: string;
    totalTxLabel: (n: number) => string;
    monthlyChartAria: string;
    monthlyTooltip: (month: string, count: number) => string;
    txTypeTitle: string;
    txCountSuffix: string;
    radarTitle: string;
    radarAriaLabel: string;
    statBars: {
      key: 'vitality' | 'strength' | 'charm' | 'wisdom' | 'curiosity';
      code: string;
      label: string;
    }[];
  };
  avatarDisplay: {
    dragHint: string;
    mcNote: string;
    makerFooter: string;
  };
  mint: {
    mainnetWarning: string;
    connectNotice: string;
    needConnectShort: string;
    anotherWallet: string;
    devnetBadge: string;
    checking: string;
    alreadyMinted: string;
    evolvedPrompt: (fromStage: string, toStage: string) => string;
    mintCta: string;
    updateCta: string;
    working: string;
    mintWorking: string;
    updateWorking: string;
    txSent: string;
    mintDone: string;
    updateDone: (newName: string) => string;
    viewOnExplorer: string;
    errNoBalance: (cluster: string) => string;
    errTimeout: string;
    errRejected: string;
    errFeePayer: string;
    errNetwork: string;
    errGeneric: string;
    failPrefix: string;
    cardHeader: string;
  };
  tokens: {
    title: string;
    totalLabel: string;
    deltaNote: string;
    ratePrefix: string;
    empty: string;
    colToken: string;
    colQty: string;
    colValue: string;
    colDelta: string;
    unknownToken: string;
    checkBtn: string;
  };
  share: {
    copied: string;
    copyLink: string;
    shareOnX: string;
    tweetText: (
      shortAddr: string,
      level: number,
      stageLabel: string,
      total: number,
    ) => string;
  };
  arena: {
    badge: string;
    selectTitle: string;
    selectSubtitle: string;
    recommendedHeading: string;
    recommendedMatches: {
      title: string;
      desc: string;
      p1: string;
      p2: string;
    }[];
    demoChars: {
      id: 'demo:newbie' | 'demo:degen' | 'demo:og' | 'demo:ancient';
      name: string;
      label: string;
    }[];
    p1Header: string;
    p2Header: string;
    myWallet: string;
    addressLabel: string;
    p1Placeholder: string;
    p2Placeholder: string;
    invalidAddress: string;
    classPrefix: string;
    elementPrefix: string;
    scorePrefix: string;
    scoreUnit: string;
    emptyPreview: string;
    swapBtn: string;
    swapTitle: string;
    randomBtn: string;
    randomTitle: string;
    fightCta: string;
    deterministicNote: string;
    loadingFighters: string;
    decodeError: string;
    fetchErrorFallback: string;
    missingPayload: string;
    boundaryFallback: string;
    battleLoadErrorTitle: string;
    retryBtn: string;
    backArenaBtn: string;
    tryDemoBtn: string;
    cameraLabel: string;
    camVs: string;
    camDynamic: string;
    camOrbit: string;
    mode2dBtn: string;
    mode2dTitle: string;
    mode3dBtn: string;
    orbitHint: string;
    specialSkillBanner: string;
    specialSkillFallback: string;
    specialReady: string;
    spGauge: string;
    roundStart: string;
    playBtn: string;
    pauseBtn: string;
    replayBtn: string;
    speedBtnTitle: string;
    soundBtnTitle: string;
    skipBtn: string;
    rewatchShortBtn: string;
    koFinish: string;
    judgeDecision: string;
    winnerPrefix: string;
    decidingTurnLabel: string;
    turnUnit: string;
    remainingHpLabel: string;
    shareXBtn: string;
    tweetResult: (
      winnerName: string,
      loserName: string,
      turns: number,
      victoryTitle: string,
    ) => string;
    copyBattleUrl: string;
    copiedBattleUrl: string;
    rewatchBtn: string;
    nextOpponentBtn: string;
    statsCompareTitle: string;
    limitBreakHint: string;
    p1Compat: string;
    p2Compat: string;
    compatAdvantage: (mult: string) => string;
    compatDisadvantage: (mult: string) => string;
    compatNeutral: string;
    maxDamageTitle: string;
    skillCritTitle: string;
    skillFiredLabel: string;
    critLabel: string;
    evadeLabel: string;
    timesLabel: (p1Count: number, p2Count: number) => string;
    evadeSummary: (p1Count: number, p2Count: number) => string;
    mvpStatTitle: string;
    mvpStatDesc: string;
    turnLogTitle: (count: number) => string;
    collapseBtn: string;
    expandAllBtn: string;
    viewStatusSheet: string;
    statAxisShort: Record<
      'vitality' | 'strength' | 'wisdom' | 'curiosity' | 'charm',
      { code: string; name: string }
    >;
  };
  apiErrors: {
    invalidAddress: string;
    missingHelius: string;
    fetchFailed: (detail: string) => string;
  };
  stageName: (stage: StageName) => string;
}

const STAGE_JA: Record<StageName, string> = {
  novice: '初心者',
  expert: '専門家',
  master: '師範',
  hyper: '超越者',
  legend: '伝説',
  mythic: '神話',
  ancient: '古代神話',
};

const STAGE_EN: Record<StageName, string> = {
  novice: 'Novice',
  expert: 'Expert',
  master: 'Master',
  hyper: 'Hyper',
  legend: 'Legend',
  mythic: 'Mythic',
  ancient: 'Ancient',
};

const JA_MESSAGES: Messages = {
  meta: {
    siteTitle: 'Solavatar — ウォレットで育つピクセルアバター',
    siteDescription:
      'Solanaアドレスを入れると、オンチェーン活動からピクセルアバターが生まれて育ちます。あなたのウォレットは今どんな姿？',
    playgroundTitle: 'Solavatar プレイグラウンド — 3D VS アリーナ',
    playgroundDescription:
      'Solanaウォレットのアバター同士を戦わせる決定論的3Dオートバトルアリーナ',
    avatarTitle: 'Solavatar Maker — ブロックチェーン・スキン生成スタジオ',
    avatarDescription:
      'Solanaウォレットアドレスを入力するだけで、あなた専用のピクセルキャラクター・Minecraftスキン・3Dアバターが自動生成されます。',
    walletTitle: (name, addr) => `${name} (${addr}) — Solavatar`,
    walletDescription: (addr, level, stageLabel, txCount, total) =>
      `Solanaウォレット ${addr} のアバターは Lv.${level}「${stageLabel}」。トランザクション ${txCount}回・総合 ${total}点。`,
    walletSimpleTitle: (shortAddr) => `Solavatar — ${shortAddr} のアバター`,
    walletSimpleDescription: (shortAddr) =>
      `${shortAddr} のオンチェーン活動から生まれたピクセルアバター`,
    battleTitle: (p1, p2) => `Solavatar VS — ${p1} vs ${p2}`,
    battleDescription: (p1, p2) =>
      `${p1} と ${p2} の3Dアリーナ決定論的オートバトル`,
    globalErrorTitle: 'Solavatar — エラーが発生しました',
  },
  nav: {
    statusSheet: 'ステータスシート',
    playground: 'プレイグラウンド',
    companion: 'トークン診断',
    mobileStatus: 'ステータス',
    mobilePlayground: 'プレイグラウンド',
    mobileCompanion: '診断',
    mobileAriaLabel: 'モバイルナビゲーション',
    copyAddress: 'アドレスをコピー',
    copied: 'コピーしました！',
    viewMyAvatar: 'マイアバターを見る',
    disconnect: '⏏ EJECT（切断）',
    connecting: '接続中…',
    connect: '🎮 CONNECT',
    getPhantom: '👻 Phantom入手',
    langSwitchAria: '言語を切り替え',
  },
  home: {
    kicker: 'COINGECKO DATA × SOLANA CONSUMER APP',
    titleLine1: 'ウォレットの履歴が、',
    titleLine2: 'きみのピクセルアバターになる',
    description:
      '買う前の6項目トークン安全チェック＆60秒あやしいコイン見分けクイズ。さらにウォレット履歴から3Dピクセルアバターと保有資産の安全度も一目でわかるよ。',
    demoHeading: 'デモウォレットで試す',
    demos: [
      {
        addr: 'demo:newbie',
        badge: 'ステージ 0',
        badgeClass: 'text-muted',
        title: '🐣 はじめたばかり',
        desc: '生まれたての初心者・12回',
      },
      {
        addr: 'demo:degen',
        badge: 'ステージ 2',
        badgeClass: 'text-accent',
        title: '🔥 DeFi デゲン',
        desc: 'スワップ三昧・650回',
      },
      {
        addr: 'demo:og',
        badge: 'ステージ 4',
        badgeClass: 'text-amber',
        title: '👑 古参ホルダー',
        desc: '2021年からの古参・3,500回',
      },
      {
        addr: 'demo:ancient',
        badge: 'ステージ 6',
        badgeClass: 'text-gold',
        title: '🪽 古代神話のエンジェル',
        desc: '25,000回突破の超クジラ',
      },
    ],
  },
  addressForm: {
    label: 'Solana アドレスを入力',
    placeholder: 'アドレス（44文字）または demo:newbie',
    invalid: 'Solanaアドレスの形がちがうみたい（例: demo:degen）',
    submit: '▶ つくる',
  },
  error: {
    title: 'ERROR',
    retry: '▶ もういちど読み込む',
    backHome: '◀ もどる',
    defaultWalletError: 'モンスターの読み込みに失敗しました',
    globalFatalLine1: '予期しないエラーが発生しました。',
    globalFatalLine2: 'ページを再読み込みしてください。',
    globalRetry: '▶ リトライ',
  },
  notFound: {
    title: 'NOT FOUND',
    description: 'そのアドレスは見つからなかったよ。ウォレットアドレスをたしかめてね。',
    backHome: '◀ トップにもどる',
  },
  wallet: {
    badgeDemo: 'DEMO — サンプルデータ表示中',
    badgeDevnet: 'DEVNET データ表示中（Mainnet 履歴なし）',
    demoTagPrefix: 'デモ:',
    zeroTxBanner:
      'Mainnet / Devnet ともにオンチェーン履歴が 0 件のため Lv.0 になっています。',
    arenaCta: '⚔️ このアバターで対戦する',
    chroniclePrefix: 'CHRONICLE CARD - LV.',
    starsTitle: (stars) => `${stars}★ (100ポイント毎)`,
    specialSkillHeader: 'SPECIAL SKILL',
    bioHeader: 'BIOGRAPHY & DESTINY',
    classPrefix: 'CLASS:',
    seedPrefix: 'SEED HASH:',
    activityTitle: 'かつどうきろく（12ヶ月）',
    totalTxBottomLabel: 'そうトランザクション',
    activeDaysLabel: (days) => `かつどう日数 ${days}日`,
    walletAgeLabel: (days) => `ウォレットねんれい ${days}日`,
    programsLabel: (count) => `プログラム ${count}種`,
    noActivity: 'まだかつどうがありません',
    totalTxLabel: (n) => `${n.toLocaleString('ja-JP')}件 (直近)`,
    monthlyChartAria: '月別トランザクション数',
    monthlyTooltip: (month, count) => `${month}: ${count}件`,
    txTypeTitle: 'かつどうのなかみ',
    txCountSuffix: '件',
    radarTitle: 'パラメータチャート',
    radarAriaLabel: 'ステータスレーダーチャート',
    statBars: [
      { key: 'vitality', code: 'HP', label: 'たいりょく (vitality)' },
      { key: 'strength', code: 'ATK', label: 'きんりょく (strength)' },
      { key: 'charm', code: 'CHA', label: 'みりょく (charm)' },
      { key: 'wisdom', code: 'DEF', label: 'かしこさ (wisdom)' },
      { key: 'curiosity', code: 'SPD', label: 'こうきしん (curiosity)' },
    ],
  },
  avatarDisplay: {
    dragHint: 'ドラッグで回転・クリックでジャンプ',
    mcNote: '※ SkinはMinecraftにそのままインポートして遊べます！',
    makerFooter:
      '※ スキンはMinecraftにそのまま適用可能です。同じウォレットからは常に同一のキャラクターが生成されます。',
  },
  mint: {
    mainnetWarning:
      '⚠ メインネットです。ミントには実費（約0.004 SOL + 手数料）がかかります。',
    connectNotice: '🔑 右上の「CONNECT」からウォレットを挿すと、ミント状態を確認できます',
    needConnectShort: 'ミントするにはウォレットを接続してください',
    anotherWallet:
      'このアバターの持ち主のウォレットを接続するとミントできます（自分のアバターのみミント可能）。',
    devnetBadge: 'DEVNET',
    checking: 'ミント状況を確認中…',
    alreadyMinted: '🎖 このアバターはミント済み',
    evolvedPrompt: (fromStage, toStage) =>
      `あなたのウォレットが「${fromStage}」から「${toStage}」に進化しました！`,
    mintCta: '⚡ このアバターをNFTにミント',
    updateCta: '🔄 NFTを最新ステータスに更新',
    working: '処理中…',
    mintWorking: '⏳ ミント中…（Phantomで承認してください）',
    updateWorking: '⏳ 更新中…（Phantomで承認してください）',
    txSent: 'トランザクション送信中（Solana Devnet の確認まで数秒かかります）…',
    mintDone: '✅ ミント完了！',
    updateDone: (newName) => `✅ 更新完了！（${newName}）`,
    viewOnExplorer: 'Explorerで見る',
    errNoBalance: (cluster) =>
      `SOL残高がありません（クラスタ: ${cluster}）。ウォレットに入金してください。`,
    errTimeout: '時間切れです。もう一度お試しください。',
    errRejected: 'Phantomで承認がキャンセルされました。',
    errFeePayer: '手数料（Devnet SOL）が足りません。FaucetでDevnet SOLを入手してください。',
    errNetwork: 'ネットワークまたはRPCに接続できませんでした。もう一度お試しください。',
    errGeneric: 'NFTの処理に失敗しました',
    failPrefix: '✖ 失敗:',
    cardHeader: 'MINT AS NFT — Metaplex Core',
  },
  tokens: {
    title: 'もちもの（トークン）',
    totalLabel: 'ごうけい',
    deltaNote: '変動は4時間前比',
    ratePrefix: ' ／ 1 USD = ¥',
    empty: 'トークンを保有していません',
    colToken: 'トークン',
    colQty: 'かず',
    colValue: 'ねだん',
    colDelta: 'へんどう',
    unknownToken: 'なぞのトークン',
    checkBtn: '診断',
  },
  share: {
    copied: '✅ コピーした！',
    copyLink: '🔗 リンクをコピー',
    shareOnX: 'Xでシェア',
    tweetText: (shortAddr, level, stageLabel, total) =>
      `ウォレット ${shortAddr} のSolavatarは Lv.${level}「${stageLabel}」(総合 ${total}点)！ #Solavatar #Solana`,
  },
  arena: {
    badge: 'SOLAVATAR 3D ARENA',
    selectTitle: 'ARENA SELECT',
    selectSubtitle:
      '対戦させたい2つのウォレットアドレスを入力するか、デモアバターを選んでバトルを開始しよう！',
    recommendedHeading: 'RECOMMENDED MATCHES — 1クリック即対戦',
    recommendedMatches: [
      {
        title: '🔥 好カード対決',
        desc: 'DeFi・NFTを駆け巡るデゲン vs 2021年からの古参ホルダー',
        p1: 'demo:degen',
        p2: 'demo:og',
      },
      {
        title: '⚡ 下剋上挑戦',
        desc: 'はじめたてのビギナーが歴戦のデゲンに挑む！',
        p1: 'demo:newbie',
        p2: 'demo:degen',
      },
      {
        title: '👑 超クジラ討伐戦',
        desc: '古参ホルダー vs オンチェーン全知全能の超クジラ',
        p1: 'demo:og',
        p2: 'demo:ancient',
      },
    ],
    demoChars: [
      { id: 'demo:newbie', name: 'Newbie', label: 'はじめたばかり' },
      { id: 'demo:degen', name: 'Degen', label: 'DeFiデゲン' },
      { id: 'demo:og', name: 'OG', label: '古参ホルダー' },
      { id: 'demo:ancient', name: 'Ancient', label: '超クジラ' },
    ],
    p1Header: '1P (LEFT)',
    p2Header: '2P (RIGHT)',
    myWallet: '🎮 自分のウォレット',
    addressLabel: 'Solana Address または demo:*',
    p1Placeholder: 'Base58 または demo:degen',
    p2Placeholder: 'Base58 または demo:og',
    invalidAddress: '有効なSolanaアドレスを入力してください',
    classPrefix: 'クラス:',
    elementPrefix: '属性:',
    scorePrefix: '総合スコア:',
    scoreUnit: 'pt',
    emptyPreview: '未入力または無効なアドレス',
    swapBtn: '入れ替え',
    swapTitle: '左右ファイターを入れ替えます',
    randomBtn: 'ランダム',
    randomTitle: 'ランダム対戦を選びます',
    fightCta: '⚔️ INSERT COIN — FIGHT!',
    deterministicNote: '決定論的バトルシミュレータにより100%同一の結果がURLで再現されます',
    loadingFighters: 'LOADING FIGHTERS...',
    decodeError: 'アドレスのデコードに失敗しました。正しいURLを指定してください。',
    fetchErrorFallback: '対戦データの取得に失敗しました',
    missingPayload: '対戦データがありません',
    boundaryFallback: 'バトルの読み込みに失敗しました',
    battleLoadErrorTitle: 'BATTLE LOAD ERROR',
    retryBtn: '▶ もう一度読み込む',
    backArenaBtn: '◀ アリーナ選択へ戻る',
    tryDemoBtn: '⚔️ デモ対戦を試す (degen vs og)',
    cameraLabel: 'CAMERA:',
    camVs: 'VS固定',
    camDynamic: 'ダイナミック',
    camOrbit: '360°',
    mode2dBtn: '2Dモード',
    mode2dTitle: '2Dピクセルアリーナに切り替えます',
    mode3dBtn: '🎮 3Dアリーナへ切替',
    orbitHint: 'ドラッグで視点を360°回転できます',
    specialSkillBanner: '⚡ SPECIAL SKILL',
    specialSkillFallback: '必殺技',
    specialReady: '🔥 SPECIAL READY!',
    spGauge: 'SP GAUGE',
    roundStart: '⚔️ ROUND 1 — FIGHT! バトル開始！',
    playBtn: '▶ PLAY',
    pauseBtn: '⏸ PAUSE',
    replayBtn: '🔄 REPLAY',
    speedBtnTitle: '再生速度を切り替えます',
    soundBtnTitle: '8-bit 効果音を切り替えます (既定: OFF)',
    skipBtn: '⏩ SKIP (即結果へ)',
    rewatchShortBtn: 'もう一度再生',
    koFinish: '⚡ K.O. FINISH',
    judgeDecision: '⚖️ JUDGE DECISION',
    winnerPrefix: 'WINNER:',
    decidingTurnLabel: '決着ターン:',
    turnUnit: 'ターン',
    remainingHpLabel: '残HP:',
    shareXBtn: 'Xで結果をシェア',
    tweetResult: (winnerName, loserName, turns, victoryTitle) =>
      `ぼくの ${winnerName} が ${loserName} に ${turns}ターンで [${victoryTitle}] 勝利！ #Solavatar`,
    copyBattleUrl: '📋 対戦URLをコピー',
    copiedBattleUrl: '✅ 対戦URLをコピーした！',
    rewatchBtn: '🔄 バトルを再視聴',
    nextOpponentBtn: '⚔️ 勝者で別の相手と戦う',
    statsCompareTitle: '5ステータス直接対決',
    limitBreakHint: '★ = 100pt毎のリミットブレイク',
    p1Compat: 'P1 属性相性:',
    p2Compat: 'P2 属性相性:',
    compatAdvantage: (mult) => `有利 ×${mult}`,
    compatDisadvantage: (mult) => `不利 ×${mult}`,
    compatNeutral: '等倍 ×1.0',
    maxDamageTitle: 'MAX DAMAGE',
    skillCritTitle: 'SKILL & CRIT COUNTS',
    skillFiredLabel: '必殺発動',
    critLabel: 'CRITICAL',
    evadeLabel: '回避',
    timesLabel: (p1Count, p2Count) => `P1: ${p1Count}回 / P2: ${p2Count}回`,
    evadeSummary: (p1Count, p2Count) => `回避: P1 ${p1Count}回 / P2 ${p2Count}回`,
    mvpStatTitle: 'MVP STAT',
    mvpStatDesc: '勝負の決定打となったステータス',
    turnLogTitle: (count) => `全ターンログ (${count}アクション)`,
    collapseBtn: '▲ 折りたたむ',
    expandAllBtn: '▼ すべて見る',
    viewStatusSheet: 'ステータスシートを見る',
    statAxisShort: {
      vitality: { code: 'HP', name: 'たいりょく' },
      strength: { code: 'ATK', name: 'ちから' },
      wisdom: { code: 'DEF', name: 'かしこさ' },
      curiosity: { code: 'SPD', name: 'すばやさ' },
      charm: { code: 'CHA', name: 'みりょく' },
    },
  },
  apiErrors: {
    invalidAddress: 'Solanaアドレスの形式が正しくありません',
    missingHelius:
      'HELIUS_API_KEY が未設定です。デモモード（demo:degen など）をお試しください。',
    fetchFailed: (detail) => `オンチェーンデータの取得に失敗しました: ${detail}`,
  },
  stageName: (stage) => STAGE_JA[stage],
};

const EN_MESSAGES: Messages = {
  meta: {
    siteTitle: 'Solavatar — On-Chain Pixel Avatar That Evolves With Your Wallet',
    siteDescription:
      'Enter any Solana address to spawn and evolve a unique voxel & Minecraft pixel avatar from real on-chain activity.',
    playgroundTitle: 'Solavatar Playground — 3D VS Arena',
    playgroundDescription:
      'Deterministic 3D auto-battle arena where Solana wallet avatars clash based on real on-chain stats.',
    avatarTitle: 'Solavatar Maker — Blockchain Pixel & 3D Skin Studio',
    avatarDescription:
      'Generate a deterministic pixel character, Minecraft 64x64 skin, and interactive 3D avatar from any Solana wallet.',
    walletTitle: (name, addr) => `${name} (${addr}) — Solavatar`,
    walletDescription: (addr, level, stageLabel, txCount, total) =>
      `Solana wallet ${addr} is Lv.${level} "${stageLabel}" — ${txCount} recent transactions, ${total} total score.`,
    walletSimpleTitle: (shortAddr) => `Solavatar — ${shortAddr}'s Avatar`,
    walletSimpleDescription: (shortAddr) =>
      `Pixel avatar born from ${shortAddr}'s Solana on-chain activity`,
    battleTitle: (p1, p2) => `Solavatar VS — ${p1} vs ${p2}`,
    battleDescription: (p1, p2) =>
      `Deterministic 3D arena battle between ${p1} and ${p2}.`,
    globalErrorTitle: 'Solavatar — Something Went Wrong',
  },
  nav: {
    statusSheet: 'STATUS SHEET',
    playground: 'PLAYGROUND',
    companion: 'TOKEN CHECK',
    mobileStatus: 'STATUS',
    mobilePlayground: 'ARENA',
    mobileCompanion: 'CHECK',
    mobileAriaLabel: 'Mobile navigation',
    copyAddress: 'Copy Address',
    copied: 'Copied!',
    viewMyAvatar: 'View My Avatar',
    disconnect: '⏏ EJECT (Disconnect)',
    connecting: 'Connecting…',
    connect: '🎮 CONNECT',
    getPhantom: '👻 Get Phantom',
    langSwitchAria: 'Switch language',
  },
  home: {
    kicker: 'COINGECKO DATA × SOLANA CONSUMER APP',
    titleLine1: 'Your Wallet History,',
    titleLine2: 'Reborn as a Pixel Avatar',
    description:
      'Check any Solana token in plain English before swapping, train with the 60s Rug Detective quiz, and inspect your wallet holdings with a live 3D pixel avatar.',
    demoHeading: 'Try a Demo Wallet',
    demos: [
      {
        addr: 'demo:newbie',
        badge: 'STAGE 0',
        badgeClass: 'text-muted',
        title: '🐣 Fresh Newbie',
        desc: 'Just hatched · 12 txs',
      },
      {
        addr: 'demo:degen',
        badge: 'STAGE 2',
        badgeClass: 'text-accent',
        title: '🔥 DeFi Degen',
        desc: 'Swap veteran · 650 txs',
      },
      {
        addr: 'demo:og',
        badge: 'STAGE 4',
        badgeClass: 'text-amber',
        title: '👑 Solana OG',
        desc: 'Active since 2021 · 3,500 txs',
      },
      {
        addr: 'demo:ancient',
        badge: 'STAGE 6',
        badgeClass: 'text-gold',
        title: '🪽 Ancient Angel',
        desc: 'Mythic whale · 25,000+ txs',
      },
    ],
  },
  addressForm: {
    label: 'Enter a Solana Address',
    placeholder: '44-char address or demo:newbie',
    invalid: 'Invalid Solana address format (try demo:degen)',
    submit: '▶ GENERATE',
  },
  error: {
    title: 'ERROR',
    retry: '▶ Retry',
    backHome: '◀ Back Home',
    defaultWalletError: 'Failed to load avatar data',
    globalFatalLine1: 'An unexpected error occurred.',
    globalFatalLine2: 'Please reload the page to continue.',
    globalRetry: '▶ RETRY',
  },
  notFound: {
    title: 'NOT FOUND',
    description:
      'We could not find that address. Double-check the Solana wallet address and try again.',
    backHome: '◀ Back Home',
  },
  wallet: {
    badgeDemo: 'DEMO — Sample On-Chain Profile',
    badgeDevnet: 'DEVNET DATA (No Mainnet history)',
    demoTagPrefix: 'DEMO:',
    zeroTxBanner:
      '0 transactions found on Mainnet or Devnet — currently Lv.0.',
    arenaCta: '⚔️ Battle with This Avatar',
    chroniclePrefix: 'CHRONICLE CARD - LV.',
    starsTitle: (stars) => `${stars}★ (per 100 pts)`,
    specialSkillHeader: 'SPECIAL SKILL',
    bioHeader: 'BIOGRAPHY & DESTINY',
    classPrefix: 'CLASS:',
    seedPrefix: 'SEED HASH:',
    activityTitle: 'ACTIVITY (12 MONTHS)',
    totalTxBottomLabel: 'Total Transactions',
    activeDaysLabel: (days) => `Active Days: ${days}d`,
    walletAgeLabel: (days) => `Wallet Age: ${days}d`,
    programsLabel: (count) => `Programs: ${count}`,
    noActivity: 'No activity recorded yet',
    totalTxLabel: (n) => `${n.toLocaleString('en-US')} txs (recent)`,
    monthlyChartAria: 'Monthly transaction count',
    monthlyTooltip: (month, count) => `${month}: ${count} txs`,
    txTypeTitle: 'ACTIVITY BREAKDOWN',
    txCountSuffix: '',
    radarTitle: 'Stat Radar',
    radarAriaLabel: 'Status Radar Chart',
    statBars: [
      { key: 'vitality', code: 'HP', label: 'Vitality' },
      { key: 'strength', code: 'ATK', label: 'Strength' },
      { key: 'charm', code: 'CHA', label: 'Charm' },
      { key: 'wisdom', code: 'DEF', label: 'Wisdom' },
      { key: 'curiosity', code: 'SPD', label: 'Curiosity' },
    ],
  },
  avatarDisplay: {
    dragHint: 'Drag to rotate · Click to jump',
    mcNote: '※ 64x64 Skin is 100% Minecraft compatible — import it right in-game!',
    makerFooter:
      '※ Fully compatible with Minecraft. The same wallet address always generates the same avatar.',
  },
  mint: {
    mainnetWarning:
      '⚠ Mainnet is active. Minting costs real fees (~0.004 SOL + gas).',
    connectNotice: '🔑 Connect your Phantom wallet via "CONNECT" above to check mint status',
    needConnectShort: 'Connect a wallet to mint this avatar',
    anotherWallet: 'Connect the owner wallet to mint (only your own avatar can be minted).',
    devnetBadge: 'DEVNET',
    checking: 'Checking mint status…',
    alreadyMinted: '🎖 Already minted',
    evolvedPrompt: (fromStage, toStage) =>
      `Your avatar evolved from "${fromStage}" to "${toStage}"!`,
    mintCta: '⚡ Mint This Avatar as NFT',
    updateCta: '🔄 Update NFT to Latest Stats',
    working: 'Working…',
    mintWorking: '⏳ Minting… (approve in Phantom)',
    updateWorking: '⏳ Updating… (approve in Phantom)',
    txSent: 'Confirming transaction on Solana Devnet (takes a few seconds)…',
    mintDone: '✅ Minted!',
    updateDone: (newName) => `✅ Updated! (${newName})`,
    viewOnExplorer: 'View on Explorer',
    errNoBalance: (cluster) =>
      `Insufficient SOL balance (cluster: ${cluster}). Fund your wallet first.`,
    errTimeout: 'Transaction timed out. Please try again.',
    errRejected: 'Approval cancelled in Phantom.',
    errFeePayer: 'Insufficient Devnet SOL for gas fees. Grab some from a Solana faucet.',
    errNetwork: 'Network or RPC error. Please try again.',
    errGeneric: 'NFT transaction failed',
    failPrefix: '✖ Failed:',
    cardHeader: 'MINT AS NFT — Metaplex Core',
  },
  tokens: {
    title: 'HOLDINGS (TOKENS)',
    totalLabel: 'Total',
    deltaNote: 'vs 4h ago',
    ratePrefix: ' / 1 USD = ¥',
    empty: 'No tokens held',
    colToken: 'Token',
    colQty: 'Amount',
    colValue: 'Value',
    colDelta: '4h %',
    unknownToken: 'Unknown Token',
    checkBtn: 'Check',
  },
  share: {
    copied: '✅ Copied!',
    copyLink: '🔗 Copy Link',
    shareOnX: 'Share on X',
    tweetText: (shortAddr, level, stageLabel, total) =>
      `My Solana wallet ${shortAddr} spawned a Lv.${level} "${stageLabel}" Solavatar (${total} pts)! #Solavatar #Solana`,
  },
  arena: {
    badge: 'SOLAVATAR 3D ARENA',
    selectTitle: 'ARENA SELECT',
    selectSubtitle:
      'Enter two Solana wallet addresses or pick demo fighters to launch a deterministic 3D battle!',
    recommendedHeading: 'RECOMMENDED MATCHES — 1-CLICK BATTLE',
    recommendedMatches: [
      {
        title: '🔥 Clash of Styles',
        desc: 'High-frequency DeFi Degen vs. seasoned 2021 Solana OG',
        p1: 'demo:degen',
        p2: 'demo:og',
      },
      {
        title: '⚡ Underdog Upset',
        desc: 'A freshly minted newbie challenges a battle-tested Degen!',
        p1: 'demo:newbie',
        p2: 'demo:degen',
      },
      {
        title: '👑 Whale Raid Boss',
        desc: 'Seasoned OG faces the omniscient Ancient Whale',
        p1: 'demo:og',
        p2: 'demo:ancient',
      },
    ],
    demoChars: [
      { id: 'demo:newbie', name: 'Newbie', label: 'Newbie' },
      { id: 'demo:degen', name: 'Degen', label: 'DeFi Degen' },
      { id: 'demo:og', name: 'OG', label: 'Solana OG' },
      { id: 'demo:ancient', name: 'Ancient', label: 'Whale Boss' },
    ],
    p1Header: '1P (LEFT)',
    p2Header: '2P (RIGHT)',
    myWallet: '🎮 My Wallet',
    addressLabel: 'Solana Address or demo:*',
    p1Placeholder: 'Base58 or demo:degen',
    p2Placeholder: 'Base58 or demo:og',
    invalidAddress: 'Please enter a valid Solana address',
    classPrefix: 'Class:',
    elementPrefix: 'Element:',
    scorePrefix: 'Power Score:',
    scoreUnit: 'pt',
    emptyPreview: 'Empty or invalid address',
    swapBtn: 'Swap',
    swapTitle: 'Swap P1 and P2',
    randomBtn: 'Random',
    randomTitle: 'Pick random fighters',
    fightCta: '⚔️ INSERT COIN — FIGHT!',
    deterministicNote:
      'Deterministic battle simulator — shareable URLs always replay the exact same fight',
    loadingFighters: 'LOADING FIGHTERS...',
    decodeError: 'Failed to decode wallet address from URL.',
    fetchErrorFallback: 'Failed to load battle payload',
    missingPayload: 'No battle data found',
    boundaryFallback: 'Failed to load the battle arena',
    battleLoadErrorTitle: 'BATTLE LOAD ERROR',
    retryBtn: '▶ Retry',
    backArenaBtn: '◀ Back to Arena Select',
    tryDemoBtn: '⚔️ Try Demo Match (degen vs og)',
    cameraLabel: 'CAMERA:',
    camVs: 'VS CAM',
    camDynamic: 'DYNAMIC',
    camOrbit: '360°',
    mode2dBtn: '2D MODE',
    mode2dTitle: 'Switch to 2D Retro Pixel Arena',
    mode3dBtn: '🎮 Switch to 3D Arena',
    orbitHint: 'Drag anywhere to orbit 360° around the arena',
    specialSkillBanner: '⚡ SPECIAL SKILL',
    specialSkillFallback: 'Special Attack',
    specialReady: '🔥 SPECIAL READY!',
    spGauge: 'SP GAUGE',
    roundStart: '⚔️ ROUND 1 — FIGHT!',
    playBtn: '▶ PLAY',
    pauseBtn: '⏸ PAUSE',
    replayBtn: '🔄 REPLAY',
    speedBtnTitle: 'Toggle playback speed',
    soundBtnTitle: 'Toggle 8-bit sound effects (Default: OFF)',
    skipBtn: '⏩ SKIP TO RESULT',
    rewatchShortBtn: 'Replay',
    koFinish: '⚡ K.O. FINISH',
    judgeDecision: '⚖️ JUDGE DECISION',
    winnerPrefix: 'WINNER:',
    decidingTurnLabel: 'Finished:',
    turnUnit: 'turns',
    remainingHpLabel: 'Remaining HP:',
    shareXBtn: 'Share Result on X',
    tweetResult: (winnerName, loserName, turns, victoryTitle) =>
      `My ${winnerName} defeated ${loserName} in ${turns} turns [${victoryTitle}]! #Solavatar`,
    copyBattleUrl: '📋 Copy Battle URL',
    copiedBattleUrl: '✅ Battle URL Copied!',
    rewatchBtn: '🔄 Replay Battle',
    nextOpponentBtn: '⚔️ Fight Next Opponent',
    statsCompareTitle: '5-STAT SHOWDOWN',
    limitBreakHint: '★ = Limit Break per 100 pts',
    p1Compat: 'P1 Element:',
    p2Compat: 'P2 Element:',
    compatAdvantage: (mult) => `Advantage ×${mult}`,
    compatDisadvantage: (mult) => `Disadvantage ×${mult}`,
    compatNeutral: 'Neutral ×1.0',
    maxDamageTitle: 'MAX DAMAGE',
    skillCritTitle: 'SKILL & CRIT COUNTS',
    skillFiredLabel: 'SKILLS',
    critLabel: 'CRITICAL',
    evadeLabel: 'Evaded',
    timesLabel: (p1Count, p2Count) => `P1: ${p1Count} / P2: ${p2Count}`,
    evadeSummary: (p1Count, p2Count) => `Evades: P1 ${p1Count} / P2 ${p2Count}`,
    mvpStatTitle: 'MVP STAT',
    mvpStatDesc: 'Key stat that decided the match',
    turnLogTitle: (count) => `FULL TURN LOG (${count} actions)`,
    collapseBtn: '▲ Collapse',
    expandAllBtn: '▼ Show All',
    viewStatusSheet: 'View Status Sheet',
    statAxisShort: {
      vitality: { code: 'HP', name: 'Vitality' },
      strength: { code: 'ATK', name: 'Strength' },
      wisdom: { code: 'DEF', name: 'Wisdom' },
      curiosity: { code: 'SPD', name: 'Curiosity' },
      charm: { code: 'CHA', name: 'Charm' },
    },
  },
  apiErrors: {
    invalidAddress: 'Invalid Solana address format',
    missingHelius:
      'HELIUS_API_KEY is not configured. Try demo mode (e.g. demo:degen).',
    fetchFailed: (detail) => `Failed to fetch on-chain data: ${detail}`,
  },
  stageName: (stage) => STAGE_EN[stage],
};

export function getMessages(locale: Locale): Messages {
  return locale === 'en' ? EN_MESSAGES : JA_MESSAGES;
}

const DEMO_LABELS_EN: Record<string, string> = {
  'demo:newbie': 'Fresh Newbie',
  'demo:degen': 'DeFi Degen',
  'demo:og': 'Solana OG',
  'demo:ancient': 'Ancient Angel',
  'demo:whale': 'Whale',
};

export function getLocalizedDemoLabel(
  address: string,
  fallback: string | null,
  locale: Locale,
): string | null {
  if (!fallback) return null;
  if (locale !== 'en') return fallback;
  return DEMO_LABELS_EN[address] ?? fallback;
}

export function localizeReportError(rawMessage: string, locale: Locale): string {
  if (locale !== 'en') return rawMessage;
  if (rawMessage.includes('Solanaアドレスの形式が正しくありません')) {
    return EN_MESSAGES.apiErrors.invalidAddress;
  }
  if (rawMessage.includes('HELIUS_API_KEY が未設定です')) {
    return EN_MESSAGES.apiErrors.missingHelius;
  }
  const prefix = 'オンチェーンデータの取得に失敗しました: ';
  if (rawMessage.startsWith(prefix)) {
    return EN_MESSAGES.apiErrors.fetchFailed(rawMessage.slice(prefix.length));
  }
  return rawMessage;
}
