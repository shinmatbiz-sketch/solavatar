# Solavatar Ver1.0.2 — Superteam Earn × CoinGecko Long Tail Hackathon（Consumer Apps トラック）3 分デモ台本

- **応募トラック**: [Long Tail: Consumer Apps with CoinGecko Data](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data)（賞金総額 `$27.31K` / 提出締切：**2026-12-15 23:59 UTC**）
- **対象バージョン**: `Solavatar v1.0.2`（`D:\Dev\solavatar` / Git Tag `v1.0.2`）
- **推奨動画尺**: **2分48秒（`00:02:48`）** ※公式 3 分上限に対して 12 秒マージン
- **収録設定**: `1440×900` ／ 英語 UI（`ENG`）／ デフォルト `FC`（Scene 1 で `GB` 切替披露）・デフォルト `3D`（Scene 4 で `2D` 切替披露）／ 画面録画 ＋ 英語字幕（[DEMO_SUBTITLES_EN.srt](DEMO_SUBTITLES_EN.srt)）＋ AI 英語音声

---

## 公式審査基準 × 訴求ポイント対応表（Superteam Earn 一次情報準拠）

| Consumer Apps 公式審査基準 | Solavatar v1.0.2 の訴求内容・実演シーン |
| --- | --- |
| **Core Lens**<br>*"Could someone new to crypto use it without help?"*<br>*"Clear answer without jargon or ten-tab dashboards"* | 専門用語・10タブチャートを排し、信号を 🟢/🟡/🔴 と中学レベル平易表現に翻訳。さらに 3 ステップ検索（ミント／シンボル／URL 自動解決）＋現地通貨（`USD/JPY/EUR`）購入計算機を **Scene 1〜2** で提示。 |
| **Usefulness**<br>*"Would someone use it next week?"* | 単発チェックで終わらない「毎週・毎日戻る理由」として、**毎日 3 問の 60 秒 Rug Detective クイズ**（`megafilter` 出題・連続日数・8-bit ステータステーブル）と **市場天候連動 3D バトル** を **Scene 3〜4** で実演。 |
| **CoinGecko Data at Work** | 12 本の CoinGecko API エンドポイント（`megafilter`, `token_price`, `tokens/info`, `top_holders`, `trades`, `ohlcv`, `trending_pools`, `search/pools`, `simple/price` 等）が製品体験の中核を駆動していることを **Scene 2〜5** で明示。 |
| **Solana Integration** | Mainnet JSON-RPC（Mint/Freeze 権限監査）、Helius ウォレット分析、Phantom ＋ Devnet Metaplex Core NFT、**Solana Actions / Blinks**（SPL Memo v2 オンチェーン投票記録）を **Scene 2〜4** で提示。 |
| **Execution & Compliance** | 全 12 エンドポイントのサーバー側実行（API キー非露出）、159 本の Vitest 自動テスト合格、README 3 ステップ起動、全画面・Blink での `Data by CoinGecko API & GeckoTerminal` 帰属表示＆独自算出免責を **Scene 5** で訴求。 |

---

## タイムテーブル台本（画面操作ガイド ＋ 英語ナレーション）

### 0:00 – 0:22｜Scene 1 — Hackathon Commitment & Track Lens (`/`)
- **画面操作**:
  1. `http://localhost:3000/`（または本番 Live URL）を **`ENG`** ＋ **`FC`** モードで開いた状態から開始。
  2. トップの **4 体のデフォルト 3D ボクセルアバター** が滑らかに回転している画面を 3 秒映す。
  3. 右上の **`FC | GB`** トグルをクリックしてゲームボーイ風グリーン液晶（`GB`）へ 2 秒切り替え、すぐ **`FC`** へ戻す。
  4. ナビの **`TOKEN CHECK`**（`/companion`）をクリック。
- **画面キャプション**: `Superteam Earn × CoinGecko Long Tail Hackathon — Consumer Apps Track (v1.0.2)`
- **英語ナレーション（0:00.5 – 0:22.0）**:
  > For the Superteam Earn CoinGecko Long Tail Hackathon, we built Solavatar v1.0.2 for Consumer Apps.
  > Your judging lens asks: can a crypto newcomer use this app without help, with zero jargon?
  > Solavatar puts heavy on-chain work in code, leaving clear answers in an 8-bit retro UI.
  > Built from Dec 1st with 3D voxel avatars and one-click Famicom and Game Boy themes.

---

### 0:22 – 1:00｜Scene 2 — Pre-Swap Token Check for Everyday Users (`/companion` Tab 1)
- **画面操作**:
  1. 上部 `BitDialogue` 枠の **3D 相棒アバター** と **CoinGecko SOL ライブ相場ムード**（`SUNNY MARKET SOL $xx.xx`）＋ `CoinGecko Pro/Analyst API` バッジを見せる。
  2. 入力欄にシンボル **`JUP`**（または CoinGecko URL／Mint）を打ち込み **`Check Coin`** をクリック。
  3. `Safety Score`、🟢 信号機、**6 つの日常語チェックカード**（Liquidity / Coin Age / Buy-Sell Flow / Solana Mint & Freeze Switches / Top Holders / 4h Drawdown）、**24 時間スパークライン** をスクロール表示。
  4. 右下の通貨計算機で **`USD`** → **`JPY`** に切り替え `10000` を入力し、受取目安枚数と **Pool price push** 警告を表示。
- **画面キャプション**: `Pre-Swap Safety Check — 6 Live CoinGecko & Solana RPC Checks + Multi-Currency Calculator`
- **英語ナレーション（0:22.3 – 1:00.0）**:
  > First, Token Check answers the track's core pre-swap safety use case for everyday users.
  > Our 3D companion greets you with CoinGecko's live SOL mood — no ten-tab dashboards needed.
  > Paste a mint, a CoinGecko URL, or type a symbol like JUP to query CoinGecko Onchain & Solana RPC.
  > Liquidity, pool age, trades, top holders, and Mint/Freeze switches become one clear traffic light.
  > Beginners switch USD, JPY, or EUR in one click to preview coins received before swapping.
  > They also see instantly if their order size would push pool prices before signing a trade.

---

### 1:00 – 1:56｜Scene 3 — Why Users Come Back Next Week: 60s Rug Detective & Solana Blinks (`/companion?tab=quiz`)
- **画面操作**:
  1. 上部の **`60s Scam Quiz`** タブをクリック。
  2. `DAILY 3 CASES`・`COINGECKO LIVE DATA`・20 セグメントタイマー・全幅 **8-bit ステータステーブル**（`Exchange` / `Coin Age` / `Pool Cash` / `24h Trading` / `Biggest 4h Drop`）を見せる。
  3. 左側の証拠タブを順にクリック：
     - **Clue 1**: 正規化 5 分足チャート（`Base 100.0`）
     - **Clue 2**: 売買フローゲージ ＆ 直近スワップテーブル
     - **Clue 3**: 上位保有者集中度メーター ＆ Solana Mainnet Mint/Freeze スイッチ
  4. 右側の 4 択から判定をクリック → **黒塗り解除ネタバレ**（実トークン名・理由・GeckoTerminal / Solscan リンク）を表示。
  5. **`Copy Solana Blink`**（および任意プール調査枠）をハイライト。
- **画面キャプション**: `Weekly Retention Hook — Daily CoinGecko Megafilter Quiz + Solana Actions / Blinks`
- **英語ナレーション（1:00.3 – 1:56.0）**:
  > You ask: would someone use it next week? Meet our daily 60-Second Rug Detective quiz.
  > Powered by CoinGecko's megafilter, three fresh Solana mysteries drop daily with identities hidden.
  > A 60-second 8-bit status table highlights DEX, coin age, pool cash, volume, and 4-hour drops.
  > Clue 1 shows normalized 5-minute OHLCV candles from CoinGecko without spoiling ticker or price.
  > Clue 2 audits live DEX buy-sell flow and abnormal dumps via CoinGecko's on-chain trades endpoint.
  > Clue 3 combines CoinGecko top-holder metrics with live Solana Mainnet authority checks.
  > Pick a verdict — the case declassifies to show the real coin, lesson, and GeckoTerminal links.
  > Users can test any custom Solana pool, challenge friends, or copy an interactive Solana Blink.
  > Through Solana Actions, players vote in wallets and stamp verdicts via SPL Memo on Devnet.

---

### 1:56 – 2:30｜Scene 4 — Live Market Wallet Companion & 3D/2D Arena (`/w/demo:degen` → `/playground/demo:degen/demo:og`)
- **画面操作**:
  1. **`STATUS SHEET`**（`/w/demo:degen`）へ移動し、左側の **3D VOXEL アバター** をドラッグ回転＆クリックジャンプさせる。
  2. 右上の **リアルタイム相場バフバナー** と下部の **保有トークン一覧（`LIVE 24H` バッジ・`GT ↗`・1 クリック `Check`）** を映す。
  3. **`Battle with This Avatar`** を押して **`/playground/demo:degen/demo:og`** へ遷移。
  4. 上部の **リアルタイム市場天候バー** と **3D ボクセルバトル** を 5 秒見せたあと、**`2D MODE`** ボタンをクリックして手動 2D 切替を披露。
- **画面キャプション**: `Live Wallet Prices + Market-Weather 3D/2D Arena + Devnet Metaplex Core NFTs`
- **英語ナレーション（1:56.3 – 2:30.0）**:
  > CoinGecko also drives the user's Wallet Sheet around our deterministic 3D voxel avatar.
  > Holdings sync live via batch token_price calls with LIVE 24H tags, GT links, and 1-click Checks.
  > Even our 3D VS Arena reads live CoinGecko market weather to shift Attack, Defense, and Crit buffs.
  > Users can mint evolving avatars as Metaplex Core NFTs on Devnet or toggle 2D sprites anytime.
  > Daily quests, wallet stats, and safety checks keep consumers coming back every single week.

---

### 2:30 – 2:48｜Scene 5 — Execution, Compliance & Closing Commitment
- **画面操作**:
  1. バトル画面の帰属＆免責バー（`Data by GeckoTerminal & Powered by CoinGecko API — Arena buffs are computed by Solavatar (not official CoinGecko fields).`）にフォーカスして締めくくる。
- **画面キャプション**: `12 Server-Side CoinGecko Endpoints · 159 Tests · Committed to Solana Consumer Apps`
- **英語ナレーション（2:30.3 – 2:48.0）**:
  > Under the hood, all 12 CoinGecko endpoints run strictly server-side with 159 passing Vitest tests.
  > Every screen and Blink credits CoinGecko API & GeckoTerminal, marking custom scores clearly.
  > Thank you Superteam Earn & CoinGecko — we're committed to scaling Solavatar beyond Dec 15!

---

## AI 音声合成（TTS）一括生成用 英語スクリプト＆タイムスタンプ対照表（27 ブロック）

| # | タイムコード（`DEMO_SUBTITLES_EN.srt`） | 読み上げテキスト（EN） |
|---:|---|---|
| 1 | `00:00:00,500 --> 00:00:05,800` | For the Superteam Earn CoinGecko Long Tail Hackathon, we built Solavatar v1.0.2 for Consumer Apps. |
| 2 | `00:00:06,000 --> 00:00:11,200` | Your judging lens asks: can a crypto newcomer use this app without help, with zero jargon? |
| 3 | `00:00:11,400 --> 00:00:16,800` | Solavatar puts heavy on-chain work in code, leaving clear answers in an 8-bit retro UI. |
| 4 | `00:00:17,000 --> 00:00:22,000` | Built from Dec 1st with 3D voxel avatars and one-click Famicom and Game Boy themes. |
| 5 | `00:00:22,300 --> 00:00:28,000` | First, Token Check answers the track's core pre-swap safety use case for everyday users. |
| 6 | `00:00:28,200 --> 00:00:34,200` | Our 3D companion greets you with CoinGecko's live SOL mood — no ten-tab dashboards needed. |
| 7 | `00:00:34,400 --> 00:00:40,500` | Paste a mint, a CoinGecko URL, or type a symbol like JUP to query CoinGecko Onchain & Solana RPC. |
| 8 | `00:00:40,700 --> 00:00:47,200` | Liquidity, pool age, trades, top holders, and Mint/Freeze switches become one clear traffic light. |
| 9 | `00:00:47,400 --> 00:00:53,500` | Beginners switch USD, JPY, or EUR in one click to preview coins received before swapping. |
| 10 | `00:00:53,700 --> 00:01:00,000` | They also see instantly if their order size would push pool prices before signing a trade. |
| 11 | `00:01:00,300 --> 00:01:06,200` | You ask: would someone use it next week? Meet our daily 60-Second Rug Detective quiz. |
| 12 | `00:01:06,400 --> 00:01:12,400` | Powered by CoinGecko's megafilter, three fresh Solana mysteries drop daily with identities hidden. |
| 13 | `00:01:12,600 --> 00:01:19,000` | A 60-second 8-bit status table highlights DEX, coin age, pool cash, volume, and 4-hour drops. |
| 14 | `00:01:19,200 --> 00:01:25,200` | Clue 1 shows normalized 5-minute OHLCV candles from CoinGecko without spoiling ticker or price. |
| 15 | `00:01:25,400 --> 00:01:31,600` | Clue 2 audits live DEX buy-sell flow and abnormal dumps via CoinGecko's on-chain trades endpoint. |
| 16 | `00:01:31,800 --> 00:01:38,200` | Clue 3 combines CoinGecko top-holder metrics with live Solana Mainnet authority checks. |
| 17 | `00:01:38,400 --> 00:01:44,500` | Pick a verdict — the case declassifies to show the real coin, lesson, and GeckoTerminal links. |
| 18 | `00:01:44,700 --> 00:01:50,400` | Users can test any custom Solana pool, challenge friends, or copy an interactive Solana Blink. |
| 19 | `00:01:50,600 --> 00:01:56,000` | Through Solana Actions, players vote in wallets and stamp verdicts via SPL Memo on Devnet. |
| 20 | `00:01:56,300 --> 00:02:02,500` | CoinGecko also drives the user's Wallet Sheet around our deterministic 3D voxel avatar. |
| 21 | `00:02:02,700 --> 00:02:09,500` | Holdings sync live via batch token_price calls with LIVE 24H tags, GT links, and 1-click Checks. |
| 22 | `00:02:09,700 --> 00:02:16,200` | Even our 3D VS Arena reads live CoinGecko market weather to shift Attack, Defense, and Crit buffs. |
| 23 | `00:02:16,400 --> 00:02:23,200` | Users can mint evolving avatars as Metaplex Core NFTs on Devnet or toggle 2D sprites anytime. |
| 24 | `00:02:23,400 --> 00:02:30,000` | Daily quests, wallet stats, and safety checks keep consumers coming back every single week. |
| 25 | `00:02:30,300 --> 00:02:36,500` | Under the hood, all 12 CoinGecko endpoints run strictly server-side with 159 passing Vitest tests. |
| 26 | `00:02:36,700 --> 00:02:42,500` | Every screen and Blink credits CoinGecko API & GeckoTerminal, marking custom scores clearly. |
| 27 | `00:02:42,700 --> 00:02:48,000` | Thank you Superteam Earn & CoinGecko — we're committed to scaling Solavatar beyond Dec 15! |

---

## 収録前チェックリスト
- [ ] `npm run build && npx next start -p 3000` で本番起動（`.env.local` に `COINGECKO_API_KEY` / `COINGECKO_API_TIER=pro` 設定済み）
- [ ] 画面サイズ `1440×900`、UI 言語 **`ENG`**、テーマ初期値 **`FC`**
- [ ] `.env.local` や API キー、NSFW トレンドが一切映り込まないこと
- [ ] 合成後の動画再生時間が `03:00` 以内（`02:48` 目安）で、音声・英語字幕が同期していること
