# Solavatar 🐣 — ウォレットで育つ＆戦うピクセルアバター

[日本語 (Japanese)](#日本語) | [English](#english)

---

## 日本語

Solanaアドレスを入力すると、オンチェーン活動（トランザクション数、DeFi操作、NFT売買、ステーキングなど）から決定論的にピクセルアバターが生成・育成され、3D空間で閲覧・対戦できるWebアプリケーション。明るい「Daylight Cyber-Pop Arcade」の3D/2D演出とBento Gridレイアウトを備えています。

### 主な機能

- **ステータスシート（2D / 3D表示切替対応） (`/w/[address]`)**:
  - トランザクション履歴からレベル・5つのステータス・進化段階（7段階）・レア度（★リミットブレイク）を診断。
  - **2D / 3D表示切替**: 2Dキャンディポップ描画（まばたき＆星パーティクル）と、Three.jsによる3Dボクセルビューア（ドラッグ360°回転・クリックジャンプ＆スパークル・Stage 6黄金翼＆ヘイロー）を1クリックで切り替え可能。128×128アバターPNGおよび64×64スキンPNGをダウンロードできます。
- **プレイグラウンド：3D VS アリーナ (`/playground`, `/playground/[p1]/[p2]`)**:
  - 2つのSolanaアドレス（またはデモキャラ）を選び、既存ステータスに基づく**完全決定論的ターン制オートバトル**をThree.js 3Dアリーナで観戦。
  - **6属性別 3D必殺演出＋カットインバナー**: Cyber / Void / Inferno / Solana / Glitch / Angel（古代神話）ごとの3Dプロシージャル演出を搭載。
  - **Web Audio 8-bit SE（デフォルトOFF）**: 外部音声ファイルなしの純TypeScript合成チップチューンSE（HUDの `SE: OFF / ON` ボタンで有効化）。
  - **リザルト・共有**: 5ステータス直接比較表、ハイライト、全ターンログ、同一結果を再現できる対戦URLコピー・動的OGP画像・Xシェアに対応。
- **オリジナル64×64カタログ＋決定論的2〜3種スキン合成 (`data/skins/v1/`, `GET /api/skin/[address]`)**:
  - 100%自社オリジナルの12種スタータースキンから、**Rendezvous Hashing（HRW）** により2〜3種のパーツ（頭／胴・腕／脚）を決定論的に選択・肌色統一・パレット調和して合成。`/api/skin/[address]?stage=<0..6>` から64×64 PNGとしても配信。
- **もちもの（トークン残高）**: Helius DAS API + Birdeye / GeckoTerminal + Frankfurter API（USD/JPY）により保有トークンを評価額順に一覧表示。
- **NFTミント / 更新（Devnet対応）**: Phantomウォレット接続によりMetaplex Core NFTとしてミント、成長後に最新ステータスへオンチェーン更新可能（サーバーは秘密鍵を保持しません）。

### ステータス対応表

| オンチェーン指標 | ステータス |
|---|---|
| トランザクション数 | Lv（√スケール） |
| スワップ・DeFi操作 | ちから（STR） |
| NFT売買・ミント | みりょく（CHA） |
| ステーキング | たいりょく（VIT） |
| ウォレット年齢 | ちえ（WIS） |
| 触れたプログラムの多様性 | こうきしん（CUR） |

- **進化ステージ（7段階）**: **初心者 → 専門家 → 師範 → 超越者 → 伝説 → 神話 → 古代神話**（Stage 0〜6 / 閾値 5, 50, 110, 135, 160, 185）。Stage 1で頭オーバーレイ、Stage 2で袖・ズボン、Stage 4でジャケット、Stage 5で頭装備、Stage 6で白金パレット＋黄金の翼とヘイローが解禁されます。
- **レア度（★）**: 5ステータスが100ポイントごとに★を1つ獲得し、合計★数で **コモン(0) / レア(1) / エピック(2〜3) / レジェンド(4+)** が決まります。

### 3ステップで起動（Run it in 3 steps）

```bash
# 1. 依存関係をインストール
npm install

# 2. 環境変数ファイルを作成（APIキー未設定でもデモモードで全画面動作します）
cp .env.example .env.local

# 3. 開発サーバーを起動
npm run dev
```

起動後、ブラウザで以下にアクセスしてください：
- 3D VS アリーナ: `http://localhost:3000/playground`（おすすめカードで即対戦）
- ステータスシート（デモ）: `http://localhost:3000/w/demo:newbie` / `/w/demo:degen` / `/w/demo:og` / `/w/demo:ancient`
- 合成スキンPNG API: `http://localhost:3000/api/skin/demo:degen?stage=4`

### 環境変数

| 変数名 | 必須/任意 | 説明 |
|---|---|---|
| `HELIUS_API_KEY` | 必須（実アドレス診断時） | Helius APIキー (https://dev.helius.xyz/ で無料取得) |
| `BIRDEYE_API_KEY` | 任意 | Birdeye APIキー。設定すると4h変動を一括で取得可能。 |
| `NEXT_PUBLIC_APP_URL` | 任意 | アプリの公開URL（例: `https://solavatar.vercel.app`）。NFT画像URI等に利用。 |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | 任意 | クライアント側から利用するRPC（既定: devnet公共RPC）。 |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | 任意 | Explorerリンク等で使用するSolanaクラスター名（既定: devnet）。 |

### プロジェクト構造

```
data/skins/v1/            # 100%オリジナル64×64スタータースキンPNG (12種) & manifest.json
scripts/                  # スキン生成・Ingestスクリプト (skins:seed / skins:ingest)
src/
├── app/
│   ├── api/
│   │   ├── battle/       # GET /api/battle?p1=...&p2=... (決定論バトルJSON API)
│   │   ├── nft/          # NFTメタデータ・画像生成
│   │   ├── skin/         # GET /api/skin/[address] (合成64×64 PNG配信API)
│   │   └── wallet/       # ウォレットレポートAPI
│   ├── playground/       # 3D VS アリーナロビー & /playground/[p1]/[p2] 対戦・OGP
│   └── w/[address]/      # ステータスシート (Server Component)
├── components/
│   ├── arena/            # Three.js 3Dバトル・属性必殺VFX・8-bit SE・比較UI
│   ├── wallet/           # Phantomウォレット接続プロバイダ
│   ├── AvatarDisplay.tsx # 2D/3D切替・レシピ表示・PNGダウンロード
│   └── AvatarViewer3D.tsx# ステータスシート用Three.js単体3Dビューア
└── lib/
    ├── battle.ts         # 決定論バトルエンジン (純関数)
    ├── battleServer.ts   # バトルペイロード取得オーケストレータ
    ├── nft/              # Metaplex Core NFT ミント・更新・探索
    └── skin/             # PNGコーデック・カタログ・HRW 2〜3種合成エンジン
```

### 開発・検証・デプロイ

```bash
# スキンカタログの再インデックス（data/skins/v1/*.png 追加・変更時）
npm run skins:ingest

# ユニットテスト（Vitest）
npx vitest run

# TypeScript 型チェック・ESLint・本番ビルド
npx tsc --noEmit
npx eslint src
npm run build

# 1コマンドデプロイ（Vercel CLIログイン済み環境）
npx vercel --prod
```

---

## English

Solavatar is a Web application that deterministically generates, evolves, renders in 2D/3D, and battles pixel avatars derived from any Solana wallet's on-chain activity (transactions, DeFi swaps, NFT trades, staking, wallet age, and program diversity).

### What it Does

- **Status Sheet with 2D / 3D Switcher (`/w/[address]`)**:
  - Analyzes on-chain metrics into Level, 5 core attributes, 7 evolution stages, and ★ rarity tiers.
  - Toggle between a candy-pop 2D canvas (blink & star particles) and an interactive Three.js 3D voxel viewer (360° drag rotation, click-to-jump sparkles, Stage 6 golden wings & halo), and export `128x128` Avatar PNG or `64x64` Voxel Skin PNG.
- **Playground: 3D VS Arena (`/playground`, `/playground/[p1]/[p2]`)**:
  - Pick any two Solana addresses or demo profiles to watch a **fully deterministic turn-based auto-battle** inside a Three.js 3D arena.
  - **6 Elemental 3D Special VFX + Cut-in Banner**: Unique procedural 3D animations for Cyber, Void, Inferno, Solana, Glitch, and Angel.
  - **Web Audio 8-bit SE (Default OFF)**: Zero-asset procedural chiptune sound effects toggled from the HUD (`SE: OFF / ON`).
  - **Results & Sharing**: Side-by-side 5-stat comparison, highlights, collapsible full turn log, deterministic shareable replay URLs, dynamic battle OGP cards, and X (Twitter) sharing.
- **Original 64×64 Skin Catalog & 2/3-Part Synthesizer (`data/skins/v1/`, `GET /api/skin/[address]`)**:
  - Uses **Rendezvous Hashing (HRW)** to deterministically pick and harmonize 2–3 parts from 12 original 64×64 skins with skin-tone matching, palette harmonization, and stage-based overlay unlocks.
- **Token Holdings & Metaplex Core NFT Mint/Update (Devnet)**: View JPY-denominated holdings and mint/update your evolving avatar via Phantom without server-held private keys.

### Run it in 3 Steps

```bash
# 1. Install dependencies
npm install

# 2. Create environment file (works out of the box in demo mode without API keys)
cp .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open `http://localhost:3000/playground` or `http://localhost:3000/w/demo:degen` (`demo:newbie`, `demo:degen`, `demo:og`, `demo:ancient` all work without API keys).

### Environment Variables

| Variable | Required/Optional | Description |
|---|---|---|
| `HELIUS_API_KEY` | Required (live addresses) | Free key from https://dev.helius.xyz/ |
| `BIRDEYE_API_KEY` | Optional | Batch-fetches 4h token price changes |
| `NEXT_PUBLIC_APP_URL` | Optional | Public origin URL for NFT metadata/image URIs |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Optional | Client-side RPC URL (default: devnet public RPC) |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | Optional | Cluster name for explorer links (default: `devnet`) |

### Development, Checks & One-Command Deploy

```bash
npm run skins:ingest
npx vitest run
npx tsc --noEmit
npx eslint src
npm run build

# Deploy to production on Vercel
npx vercel --prod
```
