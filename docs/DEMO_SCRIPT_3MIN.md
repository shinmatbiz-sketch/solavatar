# Solavatar Ver1.1.2 — Superteam Earn × CoinGecko Long Tail Hackathon（Consumer Apps トラック）3 分デモ台本

- **応募トラック**: [Long Tail: Consumer Apps with CoinGecko Data](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data)（賞金総額 `$27.31K` / 提出締切：**2026-12-15 23:59 UTC**）
- **対象バージョン**: `Solavatar v1.1.2`（[https://solavatar.vercel.app/](https://solavatar.vercel.app/) / Git Tag `v1.1.2`）
- **収録動画尺**: **2分52秒（`00:02:52`）** ※公式 3 分上限に対して 8 秒マージン
- **収録設定**: `1440×900` ／ 英語 UI（`ENG`）／ デフォルト `FC`（Scene 1 で `GB` 切替披露）・デフォルト `3D`（Scene 4 で `2D` 切替披露）／ 本番環境 `https://solavatar.vercel.app/` 録画 ＋ 英語字幕（[DEMO_SUBTITLES_EN.srt](DEMO_SUBTITLES_EN.srt)）＋ AI 英語音声（`gemini-3.8-flash-tts` / `Puck`）

---

## 公式審査基準 × 訴求ポイント対応表（Superteam Earn 一次情報準拠）

| Consumer Apps 公式審査基準 | Solavatar v1.1.2 の訴求内容・実演シーン |
| --- | --- |
| **Core Lens**<br>*"Could someone new to crypto use it without help?"*<br>*"Clear answer without jargon or ten-tab dashboards"* | トップページ `/` に直接入力できる **1 ステップ診断バー** を配置し、専門用語や 10 タブチャートを排して 🟢/🟡/🔴 と中学レベル平易表現に翻訳。世界 **9 通貨**（`USD/JPY/EUR/GBP/CAD/AUD/MYR/NGN/PHP`）自動判定計算機・**Lookalike Guard（なりすまし候補警告）**・**Verified RWA xStocks（`NVDAx` 等）参照スプレッド** を **Scene 1〜2** で提示。 |
| **Usefulness**<br>*"Would someone use it next week?"* | 単発チェッカーで終わらない「毎週戻る理由」として、**毎日 3 問の 60 秒 Rug Detective クイズ**（`megafilter` 出題・8-bit ステータステーブル）と、**Weekly Wallet Digest**、**市場天候連動 3D バトル** を **Scene 3〜4** で実演。 |
| **CoinGecko Data at Work** | サーバー側で **14 本の CoinGecko API エンドポイント**（`megafilter`, `wallets/balances`, `wallets/pnl`, `token_price`, `tokens/info`, `top_holders`, `trades`, `ohlcv`, `trending_pools`, `search/pools`, `simple/price` 等）が安全チェック・RWA 比較・クイズ・ウォレットノートを駆動していることを **Scene 2〜5** で実演。 |
| **Solana Integration** | Mainnet JSON-RPC（Mint/Freeze 権限監査＋`Dollar Coin` / `Wrapped Asset` / `Tokenized Stock` 仕様解説）、Helius＋CoinGecko ウォレット分析、Phantom ＋ Devnet Metaplex Core NFT、そして **2 種類の Solana Actions / Blinks**（署名不要 Mainnet 安全チェック `/api/actions/check` ＆ Devnet SPL Memo クイズ `/api/actions/case/[pool]`）を **Scene 2〜4** で提示。 |
| **Execution & Compliance** | 全 14 エンドポイントのサーバー側実行（API キー非露出）、IP レート制限＋自動 GeckoTerminal フォールバック、**176 本の Vitest 自動テスト合格**、12/1 以降ベースライン（`e9d4dbe..HEAD`）検証可能、全画面＆Blink での公式帰属＆免責、さらに **Raw Evidence ドロワー** による判定根拠公開を **Scene 2 & 5** で訴求。 |

---

## タイムテーブル台本（画面操作ガイド ＋ 英語ナレーション）

### 0:00 – 0:29｜Scene 1 — Live Consumer Hub & Zero-Jargon Entry (`/`)
- **画面操作**:
  1. `https://solavatar.vercel.app/` を **`ENG`** ＋ **`FC`** モードで表示。Live Consumer Hub（SOL ライブ相場ムード、直接診断バー `#home-token-check-input`、`SOL / BTC / ETH / JUP / BONK` プリセット、トレンド銘柄）を提示。
  2. スクロールして遅延ハイドレーションされる **4 体の 3D ボクセルアバター** を見せ、トップに戻る。
  3. ヘッダー **`FC | GB`** トグルでゲームボーイ風グリーン液晶（`GB`）へ 2 秒切り替え、すぐ **`FC`** へ戻す。
  4. `#home-token-check-input` に **`NVDAx`** を入力し **`🛡️ Check Now`** をクリック。
- **画面キャプション**: `Superteam Earn × CoinGecko Long Tail Hackathon — Consumer Apps Track (v1.1.2 · solavatar.vercel.app)`
- **英語ナレーション（0:00.0 – 0:28.8）**:
  > For the Superteam Earn CoinGecko Long Tail Hackathon, we built Solavatar version 1.1.2 for Consumer Apps — live now at solavatar.vercel.app.
  > Your judging lens asks: can a crypto newcomer use this app without help, with zero jargon or ten-tab dashboards?
  > Right on the home page, CoinGecko powers our live SOL mood, quick presets, and a direct one-step token safety bar in Famicom and Game Boy themes.
  > Let's type NVDAx — a Solana tokenized stock — straight into the home bar and check it before swapping.

---

### 0:29 – 1:23｜Scene 2 — Pre-Swap Safety Check, RWA Spread, Lookalike Guard, 9 Fiats & Raw Evidence (`/companion`)
- **画面操作**:
  1. `/companion?mint=NVDAx` で `🟢 SAFE`、**`📈 Tokenized Stock (RWA) vs. Spot Reference`** カード（Solana DEX 価格 vs CoinGecko スポット参照価格スプレッド）、および Card 4 の `Tokenized Stock` 仕様注記を表示。
  2. 入力欄へ **`PENGU`** を入力・診断し、**`⚠️ Lookalike Alert: 3 Solana tokens matched "PENGU"`** 候補切替バナー（なりすましガード）を提示。
  3. クイックボタン **`BTC`** をクリックし、`cbBTC`（`🟢 SAFE` / `Wrapped Asset`）の結果を表示。通貨ドロップダウンを `USD` → `JPY` → `PHP` へ切替え、9 通貨対応計算機と Pool price push 警告を見せる。
  4. **`Show Raw Evidence & CoinGecko API Sources ▾`** を展開してオンチェーン生データと照会エンドポイント一覧を映し、上部の **`Swap Safely on Jupiter ↗`** ＆ **`⚡ Copy Token Check Blink`**（署名不要 Mainnet Blink）へフォーカス。
- **画面キャプション**: `Pre-Swap Safety Check — RWA Spread · Lookalike Guard · 9 Fiats · Raw Evidence · Zero-Signature Blink`
- **英語ナレーション（0:29.4 – 1:22.8）**:
  > Solavatar translates CoinGecko Onchain data and Solana Mainnet RPC into six plain-English cards and one clear traffic light.
  > For verified Token-2022 stocks like NVDAx, we compare the Solana DEX price directly against CoinGecko's spot reference so newcomers see off-market spreads upfront.
  > Searching a popular ticker like PENGU triggers our Lookalike Guard — ranking exact matches by deepest liquidity so users avoid low-TVL impersonators.
  > Checking canonical wrapped assets like Bitcoin cbBTC cleanly explains why regulated custody switches stay active, avoiding false danger alerts.
  > The quick calculator auto-detects nine global fiat currencies — from USD and JPY to PHP, NGN, and EUR — and warns if an order size would move pool prices.
  > Every verdict includes a Raw Evidence drawer listing exact on-chain metrics and CoinGecko endpoints, plus safe Jupiter swap links or a danger block.
  > And with one click, users can copy a zero-signature Mainnet Solana Blink to run the exact same six-check report inline on social feeds.

---

### 1:23 – 2:00｜Scene 3 — Weekly Retention Hook: 60s Rug Detective Quiz & Dual Solana Blinks (`/companion?tab=quiz`)
- **画面操作**:
  1. `/companion?tab=quiz` へ切替え、`DAILY 3 CASES`・20 セグメントタイマー・全幅 **8-bit ステータステーブル**（`Exchange` / `Coin Age` / `Pool Cash` / `24h Trading` / `Biggest 4h Drop`）を見せる。
  2. 左側の証拠タブ **Clue 1**（5 分足チャート）→ **Clue 2**（売買フロー＆直近スワップ）→ **Clue 3**（上位保有者＆Mint/Freeze スイッチ）を順に操作。
  3. 4 択から判定をクリックし、黒塗り解除ネタバレ（実コイン名・教訓・GeckoTerminal リンク・`Copy Quiz Blink`）を表示。
- **画面キャプション**: `Weekly Retention Hook — Daily CoinGecko Megafilter Quiz + Devnet SPL Memo Blink`
- **英語ナレーション（1:23.4 – 1:59.0）**:
  > Why would consumers come back next week? Meet our daily 60-Second Rug Detective quiz, curated automatically by CoinGecko's megafilter.
  > Three fresh Solana mysteries drop daily with tickers redacted — showing DEX, coin age, pool cash, volume, and four-hour drawdowns in an 8-bit status table.
  > Players inspect three live clues: normalized five-minute OHLCV candles, CoinGecko trade flows, and top-holder concentration with Solana RPC switches.
  > Pick a verdict to declassify the real coin, review the safety lesson, or challenge friends via our Devnet SPL Memo Solana Blink.
  > Learning to spot traps in sixty seconds turns safety into a fun weekly habit.

---

### 2:00 – 2:27｜Scene 4 — Wallet Companion, Weekly Digest & Market-Weather 3D/2D Arena (`/w/demo:degen` → `/playground/demo:degen/demo:og`)
- **画面操作**:
  1. `/w/demo:degen` で **3D ボクセルアバター** と相場バフバナーを見せ、スクロールして **`📓 Weekly Wallet Digest`**（保有総額・主力比率・値動き・安全サマリー・`📋 Copy Digest Note`）と `LIVE 24H` 保有トークン一覧を提示。
  2. `/playground/demo:degen/demo:og` へ移動し、CoinGecko リアルタイム市場天候連動バフ付きの **3D VS アリーナ** を実演後、**`2D MODE`** 切替を披露して `3D` へ戻す。
- **画面キャプション**: `Wallet Balances & PnL · Weekly Wallet Digest · Market-Weather 3D/2D Arena · Lazy 3D Home`
- **英語ナレーション（1:59.6 – 2:26.3）**:
  > CoinGecko Wallet Balances and PnL also power our Wallet Status Sheet around a deterministic 3D voxel avatar.
  > A new Weekly Wallet Digest summarizes total value, top movers, and holding safety in plain English with one-click note copy.
  > For fun, our 3D VS Arena reads live CoinGecko market weather to shift battle buffs, with instant 2D sprite toggling and Devnet Metaplex Core NFTs.
  > On the home page, 3D avatars lazy-load on scroll so mobile first paint stays fast.

---

### 2:27 – 2:52｜Scene 5 — Execution, Quota Safety & Closing Commitment (`/`)
- **画面操作**:
  1. `https://solavatar.vercel.app/` のトップ Consumer Hub に戻り、公式 CoinGecko / GeckoTerminal SVG 帰属ロックアップ・独自算出免責表示を中心に据え、アバター一覧へスクロールしてトップに戻して締める。
- **画面キャプション**: `14 CoinGecko Endpoints · Rate-Limited + Public Fallback · 176 Tests Passing · solavatar.vercel.app`
- **英語ナレーション（2:26.8 – 2:51.5）**:
  > Under the hood, fourteen server-side CoinGecko endpoints run behind per-IP rate limits, automatic GeckoTerminal fallback, and 176 passing Vitest tests.
  > Every screen and Blink carries official CoinGecko and GeckoTerminal attribution, clear custom-score disclaimers, and verifiable Dec 1st Git history.
  > Thank you Superteam Earn and CoinGecko — Solavatar is live at solavatar.vercel.app and built to help everyday Solana users stay safe.

---

## AI 音声合成（TTS）タイムスタンプ対照表（23 ブロック / 実測 2:52.06）

| # | タイムコード（`DEMO_SUBTITLES_EN.srt`） | 読み上げテキスト（EN） |
|---:|---|---|
| 1 | `00:00:00,000 --> 00:00:08,095` | For the Superteam Earn CoinGecko Long Tail Hackathon, we built Solavatar version 1.1.2 for Consumer Apps — live now at solavatar.vercel.app. |
| 2 | `00:00:08,095 --> 00:00:14,571` | Your judging lens asks: can a crypto newcomer use this app without help, with zero jargon or ten-tab dashboards? |
| 3 | `00:00:14,571 --> 00:00:22,955` | Right on the home page, CoinGecko powers our live SOL mood, quick presets, and a direct one-step token safety bar in Famicom and Game Boy themes. |
| 4 | `00:00:22,955 --> 00:00:28,803` | Let's type NVDAx — a Solana tokenized stock — straight into the home bar and check it before swapping. |
| 5 | `00:00:29,353 --> 00:00:35,883` | Solavatar translates CoinGecko Onchain data and Solana Mainnet RPC into six plain-English cards and one clear traffic light. |
| 6 | `00:00:35,883 --> 00:00:44,467` | For verified Token-2022 stocks like NVDAx, we compare the Solana DEX price directly against CoinGecko's spot reference so newcomers see off-market spreads upfront. |
| 7 | `00:00:44,467 --> 00:00:52,314` | Searching a popular ticker like PENGU triggers our Lookalike Guard — ranking exact matches by deepest liquidity so users avoid low-TVL impersonators. |
| 8 | `00:00:52,314 --> 00:00:59,845` | Checking canonical wrapped assets like Bitcoin cbBTC cleanly explains why regulated custody switches stay active, avoiding false danger alerts. |
| 9 | `00:00:59,845 --> 00:01:07,955` | The quick calculator auto-detects nine global fiat currencies — from USD and JPY to PHP, NGN, and EUR — and warns if an order size would move pool prices. |
| 10 | `00:01:07,955 --> 00:01:15,749` | Every verdict includes a Raw Evidence drawer listing exact on-chain metrics and CoinGecko endpoints, plus safe Jupiter swap links or a danger block. |
| 11 | `00:01:15,749 --> 00:01:22,808` | And with one click, users can copy a zero-signature Mainnet Solana Blink to run the exact same six-check report inline on social feeds. |
| 12 | `00:01:23,358 --> 00:01:30,805` | Why would consumers come back next week? Meet our daily 60-Second Rug Detective quiz, curated automatically by CoinGecko's megafilter. |
| 13 | `00:01:30,805 --> 00:01:39,418` | Three fresh Solana mysteries drop daily with tickers redacted — showing DEX, coin age, pool cash, volume, and four-hour drawdowns in an 8-bit status table. |
| 14 | `00:01:39,418 --> 00:01:47,698` | Players inspect three live clues: normalized five-minute OHLCV candles, CoinGecko trade flows, and top-holder concentration with Solana RPC switches. |
| 15 | `00:01:47,698 --> 00:01:54,811` | Pick a verdict to declassify the real coin, review the safety lesson, or challenge friends via our Devnet SPL Memo Solana Blink. |
| 16 | `00:01:54,811 --> 00:01:59,040` | Learning to spot traps in sixty seconds turns safety into a fun weekly habit. |
| 17 | `00:01:59,590 --> 00:02:05,862` | CoinGecko Wallet Balances and PnL also power our Wallet Status Sheet around a deterministic 3D voxel avatar. |
| 18 | `00:02:05,862 --> 00:02:13,063` | A new Weekly Wallet Digest summarizes total value, top movers, and holding safety in plain English with one-click note copy. |
| 19 | `00:02:13,063 --> 00:02:21,542` | For fun, our 3D VS Arena reads live CoinGecko market weather to shift battle buffs, with instant 2D sprite toggling and Devnet Metaplex Core NFTs. |
| 20 | `00:02:21,542 --> 00:02:26,254` | On the home page, 3D avatars lazy-load on scroll so mobile first paint stays fast. |
| 21 | `00:02:26,804 --> 00:02:35,457` | Under the hood, fourteen server-side CoinGecko endpoints run behind per-IP rate limits, automatic GeckoTerminal fallback, and 176 passing Vitest tests. |
| 22 | `00:02:35,457 --> 00:02:43,939` | Every screen and Blink carries official CoinGecko and GeckoTerminal attribution, clear custom-score disclaimers, and verifiable Dec 1st Git history. |
| 23 | `00:02:43,939 --> 00:02:51,511` | Thank you Superteam Earn and CoinGecko — Solavatar is live at solavatar.vercel.app and built to help everyday Solana users stay safe. |

---

## 収録・検証チェックリスト
- [x] 本番公開 URL（`https://solavatar.vercel.app/`）上で最新 `v1.1.2` を収録
- [x] 画面サイズ `1440×900`、UI 言語 **`ENG`**、テーマ初期値 **`FC`**
- [x] `.env.local` や API キー、NSFW トレンドが一切映り込まないこと
- [x] 合成後の動画再生時間が `03:00` 以内（`02:52`）で、AI 英語音声・焼き込み英語字幕が同期していること
