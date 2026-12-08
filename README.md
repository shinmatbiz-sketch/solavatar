# Solavatar 🐣 — Solana Token Safety Companion, 8-bit Detective Quiz & On-Chain Pixel Avatar

[日本語 (Japanese)](#日本語) | [English](#english) | [Built from 1 Dec Onwards (Hackathon Scope)](#built-from-1-dec)

> **Track**: [Long Tail: Consumer Apps with CoinGecko Data](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data)  
> **Live Web App**: [https://solavatar.vercel.app/](https://solavatar.vercel.app/) · **Demo Video (2:50)**: [Watch on YouTube](https://youtu.be/UcMSa-dDQZ0) · **Pre-Swap Safety Blink (`dial.to`)**: [Open in dial.to](https://dial.to/?action=solana-action:https%3A%2F%2Fsolavatar.vercel.app%2Fapi%2Factions%2Fcheck)  
> **UI**: `8bitcn-ui × NES.css` Hybrid 8-bit Retro Dark UI · **3D-Default Voxel Avatars** (with 2D Pixel Toggle)

---

## 日本語

Solavatar は、暗号資産の初心者でも専門用語や複雑なチャートに迷わず安心して Solana トークンを見極められる **事前トークン安全チェック（`/companion`）**・**60 秒あやしいコイン見分けクイズ**・**ウォレットコンパニオン（週次まとめノート／リアルタイム損益＆安全表示）** と、ウォレット履歴から決定論的に生まれる **3D ボクセル／2D ドット絵アバター＆3D バトルアリーナ** を統合した 8-bit レトロゲーム風 Web アプリケーションです。

🎬 **デモ動画（2分50秒・英語音声／字幕）**: https://youtu.be/UcMSa-dDQZ0

### Web アプリとしての主な機能

- **ホーム画面：Live Consumer Hub（`/`）**:
  - CoinGecko のリアルタイム `SOL` 価格・騰落・相場ムードに加え、トップから直接コイン名（`BTC`, `ETH`, `JUP`, `NVDAx` 等）・Mint アドレス・GeckoTerminal URL を入力できる **1 ステップ安全診断バー**、主要プリセット、1 タップトレンド銘柄を配置しています。
  - デモウォレットから進化する **4 体の 3D ボクセルアバター** も用意しており、初回表示時は軽量な 2D SVG を即座に描画したあとスクロールに応じて 3D を遅延ロードします。
- **事前トークン安全チェック（`/companion` タブ 1）**:
  - **1 入力で 6 項目を信号機判定**: ミントアドレス、シンボル名（`SOL`, `BTC` (`cbBTC` / `WBTC`), `ETH` (`WETH`), `JUP`, `BONK`, `NVDAx`, `TSLAx`, `AAPLx` 等）、GeckoTerminal / Solscan URL に対応し、① 預けられた資金（TVL）・② 経過日数・③ 24 時間売買バランス・④ Mint/Freeze 権限・⑤ 安心スコア＆上位保有者集中度・⑥ 直近 4 時間の急落＆大口売りを中学生でもわかる言葉と 🟢 / 🟡 / 🔴 で診断します。
  - **なりすまし候補ガード（Lookalike Alert）**: シンボル検索で複数トークンが見つかった場合、完全一致＆流動性（TVL）順に順位付けした上で候補切替バナーを表示し、偽トークンの誤診断を防ぎます。
  - **公認アセット＆トークン化株式（RWA xStocks）対応**: `USDC` 等のドル連動コイン（`Dollar Coin`）、`cbBTC` / `WBTC` / `WETH` 等の公式ブリッジ／カストディ資産（`Wrapped Asset`）、検証済み Token-2022 株式トークン `NVDAx` / `TSLAx` / `AAPLx`（`Tokenized Stock`）では仕様上の権限保持を明確に注記し、誤検知を防ぎます。RWA 銘柄では **Solana DEX 価格と CoinGecko スポット参照価格のスプレッド（乖離幅）** も表示します。
  - **世界 9 通貨計算機 ＆ 次のアクション導線**: `USD / JPY / EUR / GBP / CAD / AUD / MYR / NGN / PHP` をブラウザ言語から自動選択し、購入予定額に対する受取目安枚数とプール価格への影響（0.5% / 2% しきい値）を警告します。判定に応じて **Jupiter スワップ導線**（🔴 危険時は自動非表示＋注意リンク共有）、**比較用チェック履歴**、**Raw Evidence（生数値＆照会 API 出典）ドロワー**、**署名不要 Mainnet 安全チェック Blink コピー** を提供します。
- **60 秒あやしいコイン見分けクイズ ＆ Solana Blinks（`/companion?tab=quiz`）**:
  - CoinGecko `megafilter` から毎日自動出題される日替わり 3 問＋任意プール調査モードを搭載。
  - 60 秒タイマー、全幅 8-bit ステータステーブル（取引所・経過時間・プール資金・24 時間取引額・4 時間最大下落）、3 つの証拠タブ（正規化 5 分足 OHLCV・売買フロー・上位保有者＆権限スイッチ）を手がかりに 4 択で推理し、解答後に実コイン名・解説・GeckoTerminal リンクを黒塗り解除します。友だち対戦リンクおよび Devnet SPL Memo 記録用 Blink に対応しています。
- **ウォレットコンパニオン：ステータスシート ＆ 週次まとめノート（`/w/[address]`）**:
  - ウォレットアドレスまたはデモプロファイルから **Lv・5 ステータス・7 進化段階・★レア度** と 3D/2D アバターを生成し、CoinGecko の最新相場バフを表示します。
  - 保有トークン一覧では CoinGecko Wallet Balances & PnL を統合し、**週次ウォレットダイジェスト（Weekly Wallet Digest）**（保有総額・主力比率・騰落銘柄・確定／含み損益・安全サマリー・1 クリックコピー）、各コインの `LIVE 24H` 変動・流動性タグ、`GT ↗` / `診断` 直結リンク、Phantom による Devnet Metaplex Core NFT ミント／更新を利用できます。
- **3D VS アリーナ（`/playground`） ＆ アバターメーカー（`/avatar`）**:
  - ターン制 3D ボクセルバトルにリアルタイム CoinGecko 相場から決まる **市場天候効果**（☀️ 強気 / ⛈️ 嵐 / 🌤️ 凪）、6 属性 3D 必殺演出、8-bit Web Audio SE、手動 2D スプライト切替、動的 OGP カード共有、Minecraft 互換スキン（PNG）ダウンロードを備えています。
- **統一された 8-bit レトロ UI ＆ 保護設計（`8bitcn-ui × NES.css`）**:
  - ヘッダーの **`JPN | ENG`** バイリンガル切替、モバイル下部タブ、IP ごとの API レート制限＆CoinGecko → GeckoTerminal 自動フォールバックにより、誰でも迷わず安定して利用できます。

### ステータス対応表

| オンチェーン指標 | ステータス |
|---|---|
| トランザクション数 | Lv（√スケール） |
| スワップ・DeFi 操作 | ちから（STR） |
| NFT 売買・ミント | みりょく（CHA） |
| ステーキング | たいりょく（VIT） |
| ウォレット年齢 | ちえ（WIS） |
| 触れたプログラムの多様性 | こうきしん（CUR） |

### 3 ステップで起動（Run it in 3 steps）

```bash
# 1. 依存関係をインストール
npm install

# 2. 環境変数ファイルを作成（デモデータおよび公開フォールバックはキーなしでも動作します）
cp .env.example .env.local

# 3. 開発サーバーを起動
npm run dev
```

起動後、ブラウザで以下にアクセスしてください：
- トップページ（Live Consumer Hub & デモアバター）: `http://localhost:3000/`
- 安全チェック ＆ 60 秒探偵クイズ: `http://localhost:3000/companion`
- ステータスシート ＆ まとめノート（デモ）: `http://localhost:3000/w/demo:degen`（`demo:newbie`, `demo:og`, `demo:ancient` も利用可）
- プレイグラウンド（3D VS アリーナ）: `http://localhost:3000/playground`
- アバターメーカー: `http://localhost:3000/avatar`

### 環境変数

| 変数名 | 必須/任意 | 説明 |
|---|---|---|
| `COINGECKO_API_KEY` | 推奨（Analyst/Pro・Demo） | サーバー側専用の CoinGecko API キー（未設定時は GeckoTerminal 公開 API へフォールバック） |
| `COINGECKO_API_TIER` | 任意 | `pro` / `demo` / `public`（既定: キー設定時は `pro`） |
| `SOLANA_MAINNET_RPC_URL` | 任意 | トークンの Mint / Freeze 権限確認に使う Mainnet RPC（既定: `https://api.mainnet-beta.solana.com`） |
| `SOLANA_ACTIONS_RPC_URL` | 任意 | Solana Actions / Blinks の SPL Memo 判定記録用 Devnet RPC（既定: `https://api.devnet.solana.com`） |
| `HELIUS_API_KEY` | 必須（実アドレスの履歴分析時） | Helius API キー（https://dev.helius.xyz/ で無料取得） |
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

Solavatar is a retro 8-bit Web application built on Solana that turns complex on-chain DEX, RPC, and wallet telemetry into plain-English answers for everyday users — combining a **6-Check Pre-Swap Token Safety Companion & RWA Spread Checker (`/companion`)**, a **60-Second Rug Detective Quiz**, **Shareable Solana Blinks**, and a **Wallet Status Sheet with Weekly Digest, 3D-Default Voxel Avatars & Market-Weather 3D Arena (`/w/[address]`, `/playground`)**.

🎬 **Demo Video (2:50 · English Voiceover & Subtitles)**: https://youtu.be/UcMSa-dDQZ0

### Web Application Features

- **Home Live Consumer Hub (`/`)**:
  - Greets visitors with CoinGecko's live SOL price and market mood, a **direct 1-step Token Check bar** (`SOL`, `BTC`, `ETH`, `JUP`, `NVDAx`, mint addresses, or URLs), quick presets, and family-safe trending Solana tokens.
  - Showcases 4 deterministic demo voxel avatars that render instant 2D SVGs on first paint and lazy-load interactive Three.js 3D canvases on scroll.
- **Pre-Swap Token Safety Check, Lookalike Guard & RWA xStocks (`/companion` — Tab 1)**:
  - **6 Plain-Language Traffic-Light Checks**: Accepts mint addresses, symbols/names (`SOL`, `BTC` / `cbBTC` / `WBTC`, `ETH` / `WETH`, `JUP`, `BONK`, `NVDAx`, `TSLAx`, `AAPLx`), or GeckoTerminal/Solscan URLs and scores Pool TVL, Pool Age, 24h Buy/Sell Balance, Solana Mainnet Mint/Freeze Authorities, Safety Score & Top Holder Concentration, and 4h Drawdown / Abnormal Sells.
  - **Lookalike & Impersonation Guard**: When symbol search finds multiple tokens sharing a ticker, Solavatar ranks exact matches by deepest pool liquidity and renders an interactive warning switcher to prevent low-TVL impersonator traps.
  - **Canonical Issuers & Tokenized Stocks (xStocks RWA)**: Identifies regulated stablecoins (`Dollar Coin`), canonical wrapped BTC/ETH (`Wrapped Asset`), and verified Token-2022 xStocks (`NVDAx`, `TSLAx`, `AAPLx` as `Tokenized Stock`) with transparent explanations, and compares **Solana DEX vs. CoinGecko spot reference spreads** (`Tight` / `Moderate` / `Wide`).
  - **9 Global Fiat Currencies, Raw Evidence Drawer & Zero-Signature Blink**: Auto-detects `USD`, `JPY`, `EUR`, `GBP`, `CAD`, `AUD`, `MYR`, `NGN`, or `PHP` from browser locale to preview coins received and pool-impact warnings. Includes recent-check comparison chips, Jupiter swap actions (disabled on 🔴 `DANGER`), a collapsible **Raw Evidence & CoinGecko API Provenance** drawer, and 1-click copying of a Mainnet Token Check Blink ([Open in dial.to](https://dial.to/?action=solana-action:https%3A%2F%2Fsolavatar.vercel.app%2Fapi%2Factions%2Fcheck)).
- **60-Second Rug Detective Quiz (`/companion?tab=quiz`)**:
  - Serves 3 daily redacted Solana mysteries curated via CoinGecko `megafilter` plus custom pool forensics.
  - Features a 60-second countdown, full-width 8-bit telemetry table, 3 forensic clue tabs (normalized 5m OHLCV candles, trade flow, top holders & RPC switches), redacted reveals with educational lessons, friend challenge links, and an interactive Devnet SPL Memo Solana Blink (`/api/actions/case/[pool]`).
- **Wallet Status Sheet & Weekly Wallet Digest (`/w/[address]`)**:
  - Profiles any Solana wallet or demo persona into deterministic Lv, 5 RPG stats, 7 evolution stages, and a 3D/2D avatar alongside live CoinGecko Market Buffs.
  - Pairs CoinGecko Wallet Balances & PnL with a **Weekly Wallet Digest** summarizing total value, top holding weight, best/worst movers, realized/unrealized PnL, and liquidity safety counts (with 1-click copy), `LIVE 24H` rows, `GT ↗` / `Check` links, and Phantom Devnet Metaplex Core NFT minting/updating.
- **3D VS Arena (`/playground`) & Avatar Maker (`/avatar`)**:
  - Turn-based 3D voxel battles driven by live CoinGecko market weather (`Sunny`, `Calm`, `Stormy`), 6 elemental 3D skill VFX, 8-bit Web Audio SE, instant 2D sprite toggling, dynamic OGP battle cards, and downloadable Minecraft-compatible PNG skins.
- **Retro 8-bit UI & Production Guardrails (`8bitcn-ui × NES.css`)**:
  - Consistent 8-bit dark retro styling, complete **ENG / JPN** localization, token-check-first desktop & mobile navigation, strict server-side API keys, per-IP rate limiting, automatic GeckoTerminal public fallback, and 175 passing Vitest unit tests.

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
| `HELIUS_API_KEY` | Required (live wallet tx history) | Free key from https://dev.helius.xyz/ |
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

<a id="built-from-1-dec"></a>

## What Was Built from 1 Dec Onwards (CoinGecko Long Tail Hackathon — Consumer Apps)

> **Verifiable Git Scope**: Pre-hackathon baseline commit is `e9d4dbe` (`2026-11-29`). Judges can audit all work built on or after **Dec 1, 2026** via `git log e9d4dbe..HEAD --oneline` and `git diff --stat e9d4dbe..HEAD`.

| Area | Before 1 Dec (Baseline `e9d4dbe`) | Built from 1 Dec Onwards (Clearly Separate New Features) |
| --- | --- | --- |
| **Core Product / Route** | Deterministic voxel/pixel avatar generator (`data/skins/v1/`) & basic wallet status sheet (`/w/[address]`) | **Home Live Consumer Hub (`/`)**, **Solavatar Token Safety Companion (`/companion`)**, **60-Second Rug Detective Quiz (`/companion?tab=quiz`)**, and **2 Solana Actions / Blinks (`/api/actions/check*`, `/api/actions/case/[pool]`)** |
| **CoinGecko API Integration** | None (Helius RPC wallet history only) | **14 CoinGecko Pro / Onchain / GeckoTerminal endpoints** server-side (Pool TVL/Age, Trade Flow, GT Score & Top Holders, OHLCV, Megafilter, Wallet Balances & PnL, RWA xStocks spot spread, 9-fiat conversion, Arena Market Weather) with rate limiting & public fallback |
| **Solana Consumer Safety & UX** | Basic avatar & static playground | **6-Check Plain-Language Safety Audit**, **Lookalike & Impersonation Guard**, **Tokenized Stock (xStocks) Spread Check**, **Collapsible Raw Evidence Drawer**, **Weekly Wallet Digest**, **Market-Weather 3D Arena**, and **ENG/JPN `8bitcn-ui × NES.css` Hybrid UI** |
| **Verifiable Git Scope** | Baseline commit `e9d4dbe` (`2026-11-29`) | `2026-12-02`–`2026-12-08`, **18 commits**, **120 files changed, +18,200+ lines** (`git log e9d4dbe..HEAD --oneline`, `git diff --stat e9d4dbe..HEAD`) |

While Solavatar's core deterministic avatar generator, skin synthesizer (`data/skins/v1/`), and base wallet reporting existed prior to Dec 1 (`e9d4dbe`), the following **clearly separate consumer-facing features and integrations** were built from **Dec 1 onwards**:

1. **Home Live Consumer Hub (`/` — `src/app/page.tsx`, `src/components/HomeTokenCheckBar.tsx`, `HomeDemoAvatars.tsx`, `Navbar.tsx`, `BottomNav.tsx`)**:
   - Surfaces CoinGecko's live SOL price, market mood banner, and a **direct Token Check input bar** right on `/` alongside **Token Check-first navigation** (`Token Check → Status Sheet → Playground`) so newcomers can check any coin in one step without navigating menus.
   - Includes one-click CTAs into **Token Safety Check** (`/companion`) and **60-Second Rug Detective** (`/companion?tab=quiz`) plus 5 quick presets (`SOL`, `BTC`, `ETH`, `JUP`, `BONK`) and 1-tap trending token pills.
   - **Lazy 3D Home Hydration (`HomeDemoAvatars.tsx`)**: Renders lightweight 2D pixel SVGs immediately on first paint and lazy-loads `AvatarViewer3D` via `next/dynamic` + `IntersectionObserver` to keep `/` fast on mobile.
2. **Solavatar Token Check, Pre-Swap Safety Blink, RWA xStocks Spread, Lookalike Guard & Raw Evidence Drawer (`/companion` — Tab 1, `/api/actions/check`, `/api/actions/check/[mint]`)**:
   - **Lookalike & Impersonation Guard (`resolveSolanaMintWithCandidates` / `rankSearchPoolCandidates`)**: Ranks pool search hits by exact symbol match + deepest TVL and shows a warning switcher whenever multiple tokens share a searched ticker.
   - Flexible input resolver (`resolveSolanaMintInput`) supporting mint addresses, token symbols/names (`BTC`/`cbBTC`/`WBTC`, `ETH`/`WETH`, `SOL`, `JUP`, `NVDAx`, `TSLAx`, `AAPLx`, etc.), and GeckoTerminal/Solscan URLs.
   - **Tokenized Stocks / RWA Reference Check (`KNOWN_TOKENIZED_STOCK_MINTS`, `computeRwaSpread`)**: Supports verified Solana Token-2022 Backed xStocks (`NVDAx`, `TSLAx`, `AAPLx`), displays Solana DEX vs. CoinGecko spot reference price spread (`Tight` / `Moderate` / `Wide`), and avoids false authority flags via transparent compliance disclosures.
   - Plain-language **6-step safety report** (`src/lib/tokenCheckService.ts`, `src/lib/tokenSafety.ts`) covering Pool TVL, Pool Age, 24h Buy/Sell flow, Solana Mainnet Mint/Freeze authority audit (with canonical `Dollar Coin`, `Wrapped Asset`, and `Tokenized Stock` disclosures), Safety Score & Top Holder concentration (`top_holders`), and recent 4h drawdown / anomalous sell checks (`trades`).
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
5. **`8bitcn-ui × NES.css` Hybrid UI & 3D-Default Avatars**:
   - Custom pixel-notched 8-bit primitives (`src/components/ui/8bit/`), consistent 8-bit dark palette, complete `ENG / JPN` localization, mobile-polished `Navbar`, and WebGL leak-free 3D-default avatars with manual 2D switching across all pages.

---

## How Coingecko API is used

All CoinGecko API requests execute **strictly server-side** inside Next.js Route Handlers (`src/app/api/companion/*`, `src/app/api/actions/*`, `src/lib/coingecko.ts`, `src/lib/detective/coingeckoForensics.ts`) with in-memory TTL caching (`90s–300s`), per-IP rate limiting, automatic GeckoTerminal public fallback, and zero client-side key exposure:

| Endpoint | Plan | Usage in Solavatar |
|---|---|---|
| `GET /simple/price` | All | Live `SOL` USD, RWA spot reference prices (`nvidia-xstock`, `tesla-xstock`, `apple-xstock`), and 9-currency FX rates (`USD/JPY/EUR/GBP/CAD/AUD/MYR/NGN/PHP`) |
| `GET /onchain/networks/solana/trending_pools` | All | Live trending Solana tokens for 1-tap safety checks & Status Sheet highlights |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | All | Single-request batch live USD price, 24h change & 24h volume for wallet Token Holdings |
| `GET /onchain/networks/solana/tokens/{mint}` | All | Token metadata, price, FDV, and 24h volume in Token Check |
| `GET /onchain/networks/solana/tokens/{mint}/info` | All | Token logo, GT Score, Mint/Freeze authority metadata & metadata signals |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | All | Top DEX pool discovery, pool age (`pool_created_at`), TVL (`reserve_in_usd`), and 24h tx counts |
| `GET /onchain/networks/solana/pools/{pool}` | All | Pool lookup & base-token mint extraction for quiz cases and URL input |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}` | All | 1h candles (24h Token Check sparkline) & 5m candles (60s Detective Quiz evidence chart & 4h drawdown) |
| `GET /onchain/search/pools` | All | Symbol / token name resolution & Lookalike Guard candidate ranking (`query=...&network=solana`) |
| `GET /onchain/pools/megafilter` | Analyst+ | Automated daily 3-tier puzzle pool curation (`ROOKIE` / `DETECTIVE` / `VETERAN`) for the 60s quiz |
| `GET /onchain/networks/solana/tokens/{mint}/top_holders` | Analyst+ | Top holder concentration (`topNonPoolHolderPct`, `top5NonPoolPct`) for Token Check & Clue 3 |
| `GET /onchain/wallets/{address}/balances?networks=solana` | Analyst+ | Live Solana wallet holdings, USD valuation & underlying pool TVL on `/w/[address]` |
| `GET /onchain/wallets/{address}/pnl?networks=solana` | Analyst+ | Realized & Unrealized USD PnL summary on `/w/[address]` Status Sheet & Weekly Digest |
| `GET /onchain/networks/solana/pools/{pool}/trades` | Paid | Recent pool trade size, buy/sell imbalance & anomalous swap detection for Token Check & Clue 2 |

---

## How Solana is used

- **Solana Mainnet JSON-RPC Authority Audit (`src/lib/coingecko.ts`, `src/lib/detective/coingeckoForensics.ts`)**: Queries `getAccountInfo` (`encoding: "jsonParsed"`) and `getTokenLargestAccounts` directly on Solana Mainnet to verify whether `mintAuthority` / `freezeAuthority` remain active (with canonical `Dollar Coin`, `Wrapped Asset`, and `Tokenized Stock` disclosures) and cross-check holder concentration.
- **Solana Wallet Profiling & Token Holdings (`src/lib/report.ts`, `src/lib/portfolio.ts`, `src/lib/helius.ts`)**: Analyzes Solana Mainnet / Devnet transaction history and token holdings via Helius DAS + CoinGecko Wallet Balances/PnL + batch pricing to deterministically evolve each user's 3D/2D avatar, battle stats, and Weekly Digest.
- **Phantom Wallet, Metaplex Core NFTs & Dual Solana Actions / Blinks (`src/components/wallet/`, `src/lib/nft/`, `src/app/api/actions/check/`, `src/app/api/actions/case/[pool]/`)**:
  - One-click Phantom wallet connection and Devnet Metaplex Core NFT minting/updating without server-held keys.
  - **Mainnet Pre-Swap Token Check Blink** (`/api/actions/check`, `/api/actions/check/[mint]`): Zero-signature Solana Actions endpoint with inline `post` chaining and `external-link` handoffs to Jupiter Swap or full 6-check reports.
  - **Devnet Rug Detective Quiz Blink** (`/api/actions/case/[pool]`, `public/actions.json`): Builds an on-chain SPL Memo verdict transaction on Solana Devnet.

---

## Screenshots

### 1. Token Safety Check & RWA Spread Companion (`/companion`)
![Solavatar Token Safety Check — NVIDIA xStock NVDAx](docs/screenshots/01-companion-safe.png)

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
- **Disclaimer**: Safety signals, composite scores, detective verdict labels, weekly digests, RWA spread tags, and arena market buffs displayed in Solavatar are computed by Solavatar for educational and entertainment purposes only — they are **not** official CoinGecko fields and do not constitute financial or investment advice.
