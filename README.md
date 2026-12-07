# Solavatar 🐣 — Solana On-Chain Pixel Avatar, Token Safety Companion & 8-bit Detective Quiz

[日本語 (Japanese)](#日本語) | [English](#english)

> **Version**: `v1.1.2` · **Track**: [Long Tail: Consumer Apps with CoinGecko Data](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data)  
> **Live Demo**: [https://solavatar.vercel.app/](https://solavatar.vercel.app/) · **Pre-Swap Safety Blink (`dial.to`)**: [Open in dial.to](https://dial.to/?action=solana-action:https%3A%2F%2Fsolavatar.vercel.app%2Fapi%2Factions%2Fcheck)  
> **UI**: `8bitcn-ui × NES.css` Hybrid 8-bit Retro UI (`FC` Famicom Dark / `GB` Game Boy Green LCD) · **3D-Default Voxel Avatars** (with 2D Pixel Toggle)

---

## 日本語

Solavatar は、Solana ウォレットのオンチェーン活動から決定論的にピクセル／3D ボクセルアバターを生成・育成・対戦できるだけでなく、初心者でも安全にトークンを見極められる **6項目トークン安全診断＋60秒あやしいコイン見分けクイズ（`/companion`）** を統合した 8-bit レトロゲーム風 Web アプリケーションです。

### 主な機能（Ver1.1.2）

- **公開デモ & SNS でそのまま使える Pre-Swap 安全チェック Blink**:
  - Live Web App: [https://solavatar.vercel.app/](https://solavatar.vercel.app/)
  - Solana Mainnet Pre-Swap Token Safety Blink（署名不要・インライン操作対応）: [dial.to で開く](https://dial.to/?action=solana-action:https%3A%2F%2Fsolavatar.vercel.app%2Fapi%2Factions%2Fcheck)（`/api/actions/check` & `/api/actions/check/[mint]`）
- **8bit レトロゲーム統一 UI（`8bitcn-ui × NES.css` ハイブリッド ＆ `FC | GB` テーマ切替）**:
  - ピクセル角欠けカード・20セグメント体力ゲージ・RPG 風ダイアログ・ドット調テーブルを組み合わせ、ヘッダーの `FC | GB` ボタンでファミコン風ダーク（`#111318`）とゲームボーイ風グリーン液晶（`#0f380f`）を 1 クリックで切り替え可能（`JPN | ENG` 完全バイリンガル対応）。
- **全画面デフォルト 3D ボクセルアバター（手動 2D 切替＆自動フォールバック対応）**:
  - `/`、`/w/[address]`、`/avatar`、`/companion`、`/playground`、`/playground/[p1]/[p2]` すべてで Three.js による 3D ボクセルアバターを初期表示し、1 クリックで 2D ドット絵モードへ手動切替可能（WebGL 非対応環境では自動で 2D 表示へフォールバック）。
- **トークン安全チェック ＆ 60秒あやしいコイン見分けクイズ (`/companion`)**:
  - **タブ 1 — 安全チェック（6項目）**:
    - コイン名・シンボル（例: `SOL`, `BTC` (`cbBTC` / `WBTC`), `ETH` (`WETH`), `JUP`, `BONK`）、Mint アドレス、GeckoTerminal / Solscan URL のどれを貼っても自動解決し、中学生でもわかるやさしい言葉と信号機（🟢 / 🟡 / 🔴）で 6 項目（あずけられたお金 TVL・生まれてからの日数・売買バランス・Mint/Freeze 権限［既知のステーブルコイン／公式ラップ資産 `Wrapped Asset` を誤検知しない判定含む］・安心スコア＆持ち主集中度・直近4時間の急落＆大口売り）を診断。
    - 今日の相場ムードバナー、24時間スパークライン、USD / JPY / EUR かんたん計算機（値段への影響警告付き）、`⚡ 安全チェックBlinkをコピー`・Jupiter スワップ導線（危険時は非表示）を搭載。
  - **タブ 2 — 60秒見分けクイズ（Rug Detective 統合）**:
    - CoinGecko `megafilter` から出題される日替わり 3 問＋任意プール調査モード。
    - 全幅 8-bit ステータステーブル（お店・経過時間・あずけられたお金・1日の取引額・4時間最大値下がり）＋ 3 つの証拠タブ（5分足チャート・売買の流れ・安全＆持ち主メーター）を見て 60 秒以内に 4 択で判定。黒塗り解除ネタバレ、友だち対戦 URL、**Solana Actions / Blinks**（`/api/actions/case/[pool]`）に対応。
- **ステータスシート (`/w/[address]`)**:
  - ウォレットのオンチェーン履歴から Lv・5 ステータス・7 進化段階・★レア度を算出し、**CoinGecko / GeckoTerminal のリアルタイム相場バフバナー**と保有トークン一覧（`LIVE 24H` 価格＆騰落率、`GT ↗` チャートリンク、`診断` 直結ボタン）、Devnet Metaplex Core NFT ミント／更新を提供。
- **プレイグラウンド：3D VS アリーナ (`/playground`, `/playground/[p1]/[p2]`)**:
  - 決定論的ターン制 3D オートバトルに、リアルタイム CoinGecko / GeckoTerminal 相場から決まる **市場天候フィールド効果**（☀️ 強気相場: こうげき+10%/クリティカル+6%、⛈️ 嵐相場: ぼうぎょ+12%/かいひ+5%、🌤️ 凪相場: バランス）を適用。6 属性 3D 必殺演出・8-bit SE・動的 OGP カード共有に対応。

### ステータス対応表

| オンチェーン指標 | ステータス |
|---|---|
| トランザクション数 | Lv（√スケール） |
| スワップ・DeFi操作 | ちから（STR） |
| NFT売買・ミント | みりょく（CHA） |
| ステーキング | たいりょく（VIT） |
| ウォレット年齢 | ちえ（WIS） |
| 触れたプログラムの多様性 | こうきしん（CUR） |

### 3ステップで起動（Run it in 3 steps）

```bash
# 1. 依存関係をインストール
npm install

# 2. 環境変数ファイルを作成（デモデータおよび公開フォールバックはキーなしでも動作します）
cp .env.example .env.local

# 3. 開発サーバーを起動
npm run dev
```

起動後、ブラウザで以下にアクセスしてください：
- トップページ（デモ 3D アバター一覧）: `http://localhost:3000/`
- 安全チェック＆60秒探偵クイズ: `http://localhost:3000/companion`
- ステータスシート（デモ）: `http://localhost:3000/w/demo:degen`（`demo:newbie`, `demo:og`, `demo:ancient` も利用可）
- プレイグラウンド（3D VS アリーナ）: `http://localhost:3000/playground`
- アバターメーカー: `http://localhost:3000/avatar`

### 環境変数

| 変数名 | 必須/任意 | 説明 |
|---|---|---|
| `COINGECKO_API_KEY` | 推奨（Analyst/Pro・Demo） | サーバー側専用の CoinGecko API キー（未設定時は GeckoTerminal 公開 API へフォールバック） |
| `COINGECKO_API_TIER` | 任意 | `pro` / `demo` / `public`（既定: キー設定時は `pro`） |
| `SOLANA_MAINNET_RPC_URL` | 任意 | トークンの Mint / Freeze 権限確認に使う Mainnet RPC（既定: `https://api.mainnet-beta.solana.com`） |
| `SOLANA_ACTIONS_RPC_URL` | 任意 | Solana Actions / Blinks の SPL Memo 判定記録用 Devnet RPC（既定: `https://api.devnet.solana.com`） |
| `HELIUS_API_KEY` | 必須（実アドレスのステータス診断時） | Helius API キー（https://dev.helius.xyz/ で無料取得） |
| `BIRDEYE_API_KEY` | 任意 | 4h 変動取得の補助用（CoinGecko 一括価格が優先されます） |
| `NEXT_PUBLIC_APP_URL` | 任意 | 公開オリジン URL（NFT メタデータ / OGP 用） |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | 任意 | クライアント側 NFT ミント用 RPC（既定: Devnet 公共 RPC） |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | 任意 | Explorer リンク用クラスター名（既定: `devnet`） |

### 開発・検証・デプロイ

```bash
npm run skins:ingest
npm run lint
npx tsc --noEmit
npm test
npm run build
```

---

## English

Solavatar is a retro 8-bit Web application built on Solana that turns any wallet's on-chain history into deterministic pixel & **3D-default voxel avatars**, paired with a beginner-friendly **6-Check Token Safety Companion, 60-Second Rug Detective Quiz (`/companion`), and live market-weather 3D Arena battles (`/playground`)**.

### Key Highlights (Ver1.1.2)

- **Live Deployment & Zero-Signature Pre-Swap Token Safety Blink**:
  - Live Web App: [https://solavatar.vercel.app/](https://solavatar.vercel.app/)
  - Live Solana Mainnet Blink (`dial.to`): [Launch Pre-Swap Token Check Blink](https://dial.to/?action=solana-action:https%3A%2F%2Fsolavatar.vercel.app%2Fapi%2Factions%2Fcheck) (`/api/actions/check` & `/api/actions/check/[mint]`) — check `SOL`, `BTC`, `ETH`, `JUP`, or any token inline without signing a transaction, then jump straight to Jupiter Swap (hidden on 🔴 `DANGER`) or the full 6-check report.
- **Hybrid `8bitcn-ui × NES.css` Retro UI & Dual `FC | GB` Themes**: Sharp pixel-notched frames, 20-segment health/progress gauges, RPG dialogue boxes, bordered 8-bit status tables, and instant switching between **Famicom Dark (`FC`)** and **Game Boy Green LCD (`GB`)** plus full **ENG / JPN** localization.
- **3D-Default Voxel Avatars Everywhere (with Manual 2D Toggle)**: `/`, `/w/[address]`, `/avatar`, `/companion`, `/playground`, and `/playground/[p1]/[p2]` launch in interactive Three.js 3D voxel mode by default, with one-click manual 2D pixel switching and automatic WebGL fallback.
- **Consumer Token Check & 60s Rug Detective (`/companion`)**:
  - Accepts mint addresses, symbols/names (`SOL`, `BTC` / `cbBTC` / `WBTC`, `ETH` / `WETH`, `JUP`, `BONK`, etc.), or GeckoTerminal/Solscan URLs.
  - Translates live on-chain DEX & Solana RPC metrics into a 6-step traffic-light report (with trusted `Dollar Coin` & `Wrapped Asset` handling for canonical bridged assets), 24h sparkline, USD/JPY/EUR impact calculator, 1-click Safety Blink copy, and a timed 60-second fraud-spotting game with 8-bit telemetry tables, Solana Actions / Blinks, and redacted reveals.
- **Realtime Market-Linked Status Sheet & 3D VS Arena**:
  - `/w/[address]` enriches wallet holdings with live 24h CoinGecko/GeckoTerminal prices (`LIVE 24H` + `GT ↗` links) and displays the live Solana market buff.
  - `/playground` applies live market weather (`Sunny`, `Calm`, `Stormy`) directly to deterministic battle stats and arena HUDs.

### Run it in 3 Steps

```bash
# 1. Install dependencies
npm install

# 2. Create environment file (demo profiles & public fallback work out of the box)
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open `http://localhost:3000/`, `http://localhost:3000/companion`, `http://localhost:3000/w/demo:degen`, `http://localhost:3000/playground`, or `http://localhost:3000/avatar`.

### Environment Variables

| Variable | Required/Optional | Description |
|---|---|---|
| `COINGECKO_API_KEY` | Recommended (Analyst/Pro or Demo) | Server-side CoinGecko Analyst/Pro or Demo API key (falls back to GeckoTerminal public API if omitted) |
| `COINGECKO_API_TIER` | Optional | `pro`, `demo`, or `public` (default: `pro` when key is set) |
| `SOLANA_MAINNET_RPC_URL` | Optional | Solana Mainnet RPC URL used for Mint/Freeze authority checks (default: `https://api.mainnet-beta.solana.com`) |
| `SOLANA_ACTIONS_RPC_URL` | Optional | Solana Devnet RPC URL for Actions / Blinks SPL Memo verdict proofs (default: `https://api.devnet.solana.com`) |
| `HELIUS_API_KEY` | Required (live wallet profiling) | Free key from https://dev.helius.xyz/ |
| `BIRDEYE_API_KEY` | Optional | Secondary 4h change fallback when CoinGecko batch prices are unavailable |
| `NEXT_PUBLIC_APP_URL` | Optional | Public origin URL for NFT metadata/image URIs |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Optional | Client-side RPC URL (default: devnet public RPC) |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | Optional | Cluster name for explorer links (default: `devnet`) |

### Development, Checks & Deploy

```bash
npm run skins:ingest
npm run lint
npx tsc --noEmit
npm test
npm run build

# Deploy to production on Vercel
npx vercel --prod
```

---

## What Was Built from 1 Dec Onwards (CoinGecko Long Tail Hackathon — Consumer Apps)

> **Verifiable Git Scope**: Pre-hackathon baseline commit is `e9d4dbe` (`2026-11-29`). Judges can audit all work built on or after **Dec 1, 2026** via `git log e9d4dbe..HEAD --oneline` and `git diff --stat e9d4dbe..HEAD`.

While Solavatar's core deterministic avatar generator, skin synthesizer (`data/skins/v1/`), and base wallet reporting existed prior to Dec 1 (`e9d4dbe`), the following **clearly separate consumer-facing features and integrations** were built from **Dec 1 onwards**:

1. **Home Live Consumer Hub (`/` — `src/app/page.tsx`, `src/components/HomeTokenCheckBar.tsx`, `HomeDemoAvatars.tsx`, `Navbar.tsx`, `BottomNav.tsx`)**:
   - Surfaces CoinGecko's live SOL price, market mood banner, and a **direct Token Check input bar** right on `/` alongside **Token Check-first navigation** (`Token Check → Status Sheet → Playground`) so newcomers can check any coin in one step without navigating menus.
   - Includes one-click CTAs into **Token Safety Check** (`/companion`) and **60-Second Rug Detective** (`/companion?tab=quiz`) plus 5 quick presets (`SOL`, `BTC`, `ETH`, `JUP`, `BONK`) and 1-tap trending token pills.
   - **Lazy 3D Home Hydration (`HomeDemoAvatars.tsx`)**: Renders lightweight 2D pixel SVGs immediately on first paint and lazy-loads `AvatarViewer3D` via `next/dynamic` + `IntersectionObserver` to keep `/` fast on mobile.
2. **Solavatar Token Check, Pre-Swap Safety Blink, RWA xStocks Spread, Lookalike Guard & Raw Evidence Drawer (`/companion` — Tab 1, `/api/actions/check`, `/api/actions/check/[mint]`)**:
   - **Lookalike & Impersonation Guard (`resolveSolanaMintWithCandidates` / `rankSearchPoolCandidates`)**: Ranks pool search hits by exact symbol match + deepest TVL and shows a warning switcher whenever multiple tokens share a searched ticker.
   - Flexible input resolver (`resolveSolanaMintInput`) supporting mint addresses, token symbols/names (`BTC`/`cbBTC`/`WBTC`, `ETH`/`WETH`, `SOL`, `JUP`, `NVDAx`, `TSLAx`, `AAPLx`, etc.), and GeckoTerminal/Solscan URLs.
   - **Tokenized Stocks / RWA Reference Check (`KNOWN_TOKENIZED_STOCK_MINTS`, `computeRwaSpread`)**: Supports verified Solana Token-2022 Backed xStocks (`NVDAx`, `TSLAx`, `AAPLx`), displays Solana DEX vs. CoinGecko spot reference price spread (`Tight` / `Moderate` / `Wide`), and avoids false authority flags via transparent compliance disclosures.
   - Plain-language **6-step safety report** (`src/lib/tokenCheckService.ts`, `src/lib/tokenSafety.ts`) covering Pool TVL, Pool Age, 24h Buy/Sell flow, Solana Mainnet Mint/Freeze authority audit (with transparent `Dollar Coin` & `Wrapped Asset` issuer disclosures so bridged BTC/ETH custody authorities are explained cleanly), Safety Score & Top Holder concentration (`top_holders`), and recent 4h drawdown / anomalous sell checks (`trades`).
   - **Collapsible Raw Evidence & CoinGecko API Provenance Drawer**: Lets anyone inspect raw pool TVL, age, authorities, GT Score, holder %, drawdown %, and queried CoinGecko/Solana RPC endpoints behind each verdict.
   - **Pre-Swap Token Safety Solana Blink (`v2.2.1`, Mainnet, zero-signature)**: Inline `post` action chaining (`src/lib/tokenCheckBlink.ts`) for checking `SOL` / `BTC` / `ETH` / `JUP` or any typed token/mint directly from a Blink card, returning traffic-light safety telemetry plus `external-link` actions to Jupiter Swap (disabled when 🔴 `DANGER`) or the full `/companion` report.
   - Today's Solana Market Mood companion dialogue (with live 3D/2D voxel avatar), 24h hourly sparkline, **9 global fiat currencies** (`USD`, `JPY`, `EUR`, `GBP`, `CAD`, `AUD`, `MYR`, `NGN`, `PHP`) with browser-locale auto-detection in the pool-impact calculator, `localStorage` **Recent Checks** comparison bar (`src/lib/companionHistory.ts`), and **Verdict-Linked Next Steps** (Jupiter swap links on safe coins, swap-disabled warning + warning share link on high-risk tokens, and 1-click Safety Blink copy).
   - **Public API Quota Protection (`src/lib/rateLimit.ts`)**: Per-IP rate limiting + extended TTL caching + automatic CoinGecko → GeckoTerminal public API fallback when quota limits occur.
3. **60-Second Rug Detective Quiz & Solana Blinks (`/companion` — Tab 2, `/api/companion/cases/*`, `/api/actions/case/[pool]`)**:
   - Daily 3-case challenge curated via CoinGecko `megafilter` + custom pool investigation mode.
   - 60-second countdown timer (`BitHealthBar`), full-width 8-bit telemetry status table (`nes-table`), 3 interactive clue tabs (5m OHLCV chart, trade flow table, safety & top-holder concentration meters), 4 verdict options, redacted reveal card, friend challenge links, and Solana Actions / Blinks (`public/actions.json`).
4. **CoinGecko Wallet Balances & PnL, Weekly Wallet Digest & Market-Weather 3D Arena (`/w/[address]`, `/playground`, `/playground/[p1]/[p2]`)**:
   - **Weekly Wallet Digest (`src/lib/walletDigest.ts`, `WeeklyWalletDigestCard.tsx`)**: Translates portfolio value, top holding share, biggest price movers, Realized/Unrealized PnL, and liquidity safety counts into a plain-language summary card with 1-click digest copy.
   - Integrates CoinGecko `/onchain/wallets/{address}/balances?networks=solana` and `/onchain/wallets/{address}/pnl?networks=solana` into the Status Sheet with per-token liquidity safety tags, portfolio safety counts, Realized/Unrealized PnL, `LIVE 24H` badges, and `GT ↗` / `Check` links.
   - Live CoinGecko / GeckoTerminal **Arena Market Weather** (`deriveMarketCondition`) modifying battle ATK/DEF/CRIT/EVADE modifiers and rendered in Arena Select & Battle HUDs.
5. **`8bitcn-ui × NES.css` Hybrid UI, `FC | GB` Theme Switcher & 3D-Default Avatars**:
   - Custom pixel-notched 8-bit primitives (`src/components/ui/8bit/`), `FC` Famicom Dark / `GB` Game Boy LCD switcher (`src/components/theme/`), complete `ENG / JPN` localization, mobile-polished `Navbar`, and WebGL leak-free 3D-default avatars with manual 2D switching across all pages.

---

## How Coingecko API is used

All CoinGecko API requests execute **strictly server-side** inside Next.js Route Handlers (`src/app/api/companion/*`, `src/app/api/actions/*`, `src/lib/coingecko.ts`, `src/lib/detective/coingeckoForensics.ts`) with in-memory TTL caching (`60s–300s`) and zero client-side key exposure:

| Endpoint | Plan | Usage in Solavatar |
|---|---|---|
| `GET /simple/price` | All | Live `SOL` USD + 9-currency FX rates (`USD/JPY/EUR/GBP/CAD/AUD/MYR/NGN/PHP`) for Market Mood, Status Sheet & Calculator |
| `GET /onchain/networks/solana/trending_pools` | All | Live trending Solana tokens for 1-tap safety checks & Status Sheet highlights |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | All | Single-request batch live USD price, 24h change & 24h volume for wallet Token Holdings |
| `GET /onchain/networks/solana/tokens/{mint}` | All | Token metadata, price, FDV, and 24h volume in Token Check |
| `GET /onchain/networks/solana/tokens/{mint}/info` | All | Token logo, GT Score, Mint/Freeze authority metadata & metadata signals |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | All | Top DEX pool discovery, pool age (`pool_created_at`), TVL (`reserve_in_usd`), and 24h tx counts |
| `GET /onchain/networks/solana/pools/{pool}` | All | Pool lookup & base-token mint extraction for quiz cases and URL input |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` | All | 1h candles (24h Token Check sparkline) & 5m candles (60s Detective Quiz evidence chart & 4h drawdown) |
| `GET /onchain/search/pools` | All | Symbol / token name resolution into Solana mint addresses (`query=...&network=solana`) |
| `GET /onchain/pools/megafilter` | Analyst+ | Automated daily 3-tier puzzle pool curation (`ROOKIE` / `DETECTIVE` / `VETERAN`) for the 60s quiz |
| `GET /onchain/networks/solana/tokens/{mint}/top_holders` | Analyst+ | Top holder concentration (`topNonPoolHolderPct`, `top5NonPoolPct`) for Token Check & Clue 3 |
| `GET /onchain/wallets/{address}/balances?networks=solana` | Analyst+ | Live Solana wallet holdings, USD valuation & underlying pool TVL on `/w/[address]` |
| `GET /onchain/wallets/{address}/pnl?networks=solana` | Analyst+ | Realized & Unrealized USD PnL summary on `/w/[address]` Status Sheet |
| `GET /onchain/networks/solana/pools/{pool}/trades` | Paid | Recent pool trade size, buy/sell imbalance & anomalous swap detection for Token Check & Clue 2 |

---

## How Solana is used

- **Solana Mainnet JSON-RPC Authority Audit (`src/lib/coingecko.ts`, `src/lib/detective/coingeckoForensics.ts`)**: Queries `getAccountInfo` (`encoding: "jsonParsed"`) and `getTokenLargestAccounts` directly on Solana Mainnet to verify whether `mintAuthority` / `freezeAuthority` remain active (with known stablecoin awareness) and cross-check holder concentration.
- **Solana Wallet Profiling & Token Holdings (`src/lib/report.ts`, `src/lib/portfolio.ts`, `src/lib/helius.ts`)**: Analyzes Solana Mainnet / Devnet transaction history and token holdings via Helius DAS + CoinGecko batch pricing to deterministically evolve each user's 3D/2D avatar and battle stats.
- **Phantom Wallet, Metaplex Core NFTs & Dual Solana Actions / Blinks (`src/components/wallet/`, `src/lib/nft/`, `src/app/api/actions/check/`, `src/app/api/actions/case/[pool]/`)**:
  - One-click Phantom wallet connection and Devnet Metaplex Core NFT minting/updating without server-held keys.
  - **Mainnet Pre-Swap Token Check Blink** (`/api/actions/check`, `/api/actions/check/[mint]`): Zero-signature Solana Actions `v2.2.1` endpoint with inline `post` chaining and `external-link` handoffs to Jupiter Swap or full 6-check reports.
  - **Devnet Rug Detective Quiz Blink** (`/api/actions/case/[pool]`, `public/actions.json`): Builds an on-chain SPL Memo verdict transaction on Solana Devnet (`v2.1.3`).

---

## Screenshots

### 1. Token Safety Check & Market Companion (`/companion`)
![Solavatar Token Safety Check](docs/screenshots/01-companion-safe.png)

### 2. 60-Second Rug Detective Quiz & 8-bit Status Table (`/companion?tab=quiz`)
![Solavatar 60s Rug Detective Quiz](docs/screenshots/02-companion-quiz.png)

### 3. Wallet Status Sheet — 3D Default Avatar & Live Market Buff (`/w/demo:degen`)
![Solavatar Status Sheet and Live Market Buff](docs/screenshots/03-status-sheet.png)

### 4. Playground: 3D VS Arena with Live Market Weather (`/playground/demo:degen/demo:og`)
![Solavatar 3D VS Arena](docs/screenshots/04-arena-3d.png)

---

## Data Attribution & Disclaimer

- On-chain Solana DEX & pool data powered by [GeckoTerminal](https://www.geckoterminal.com/?utm_source=solavatar&utm_medium=referral)
- Market & On-chain data [Powered by CoinGecko API](https://www.coingecko.com/en/api?utm_source=solavatar&utm_medium=referral)
- **Disclaimer**: Safety signals, composite scores, detective verdict labels, and arena market buffs displayed in Solavatar are computed by Solavatar for educational and entertainment purposes only — they are **not** official CoinGecko fields and do not constitute financial or investment advice.
