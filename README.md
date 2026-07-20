# Solavatar 🐣 — ウォレットで育つピクセルアバター

[日本語 (Japanese)](#日本語) | [English](#english)

---

## 日本語

Solanaアドレスを入力すると、オンチェーン活動（トランザクション数、DeFi操作、NFT売買、ステーキングなど）から決定論的にピクセルアバターが生成され、育成されるWebアプリケーション。Bento GridレイアウトとCRT走査線エフェクトを備えた「NEO-CRT ARCADE」デザインシステムにより、レトロモダンなゲーム風UIを提供します。

### しくみ

| オンチェーン指標 | ステータス |
|---|---|
| トランザクション数 | Lv（√スケール） |
| スワップ・DeFi操作 | ちから |
| NFT売買・ミント | みりょく |
| ステーキング | たいりょく |
| ウォレット年齢 | ちえ |
| 触れたプログラムの多様性 | こうきしん |

- **進化ステージ（7段階）**: 総合スコアの閾値（5 / 50 / 110 / 135 / 160 / 185）に応じて、**初心者 → 専門家 → 師範 → 超越者 → 伝説 → 神話 → 古代神話** （Stage 0〜6）へと進化します。それぞれのステージはドット絵のマスク（EGG → HATCHLING → ADULT → HYPER → LEGEND → MYTHIC → ANCIENT）に対応しており、最上位の古代神話（ANCIENT）では天使の翼と金色ドットの装飾が解禁されます。
- **レア度（★）**: 5つのステータス（ちから・みりょく・たいりょく・ちえ・こうきしん）は、100ポイントごとに★（リミットブレイク）を1つ獲得します。★の合計数でアバターのレア度が決定されます（コモン: 0 / レア: 1 / エピック: 2〜3 / レジェンド: 4+）。ステータスバーの隣に獲得した★が表示されます。
- **アバターの生成**: ウォレットアドレスをシードとした決定論的な生成ロジックにより、同じアドレスからは常に同じアバターが生まれます。
- **シェア機能**: `/w/[address]` ページごとに、モンスター型のドット絵を用いたOGPシェアカードを動的に生成します。
- **もちもの（トークン残高）**: 保有トークンを評価額（JPY換算）順に、単価、4時間前比の価格変動率付きで一覧表示します。
  - 残高・価格情報: Helius DAS API（`getAssetsByOwner` + showFungible/showNativeBalance）
  - 4h変動: Birdeye API または GeckoTerminal API（フォールバック）
  - 為替レート: Frankfurter API（USD/JPY）による為替レートの取得およびキャッシュ処理（1時間）。
- **NFTミント/更新（Devnet対応）**:
  - Phantomウォレットを接続することで、自身のアバターを **Metaplex Core NFT** としてミント可能です。
  - ミント済みの場合、ウォレットのオンチェーン活動が成長した際に「🔄 NFTを最新ステータスに更新」ボタンを使って、オンチェーンの名前およびAttributes（属性値）を現在のステータスに追従して更新できます（署名は保有者のPhantomを使用し、サーバー側には秘密鍵を持ちません）。
  - NFTのメタデータ（JSON）および画像は `/api/nft/[address]` から動的生成されます。
- **プレイグラウンド（開発中）**:
  - 現在は開発中のため、ナビゲーションメニュー（PC版ヘッダー、モバイル版ボトムナビゲーション）上のリンクは無効化（マスク処理）され、クリック不可で「SOON」バッジが表示されるようになっています。

### セットアップ

```bash
npm install
cp .env.example .env.local
# .env.local に必要なAPIキーや設定を記述します
npm run dev
```

APIキーなしでも動作するデモモード用のモックアドレスが用意されています:
- `/w/demo:newbie`
- `/w/demo:degen`
- `/w/demo:og`
- `/w/demo:ancient`

### 環境変数

| 変数名 | 必須/任意 | 説明 |
|---|---|---|
| `HELIUS_API_KEY` | 必須（実アドレス診断時） | Helius APIキー (https://dev.helius.xyz/ で無料取得) |
| `BIRDEYE_API_KEY` | 任意 | Birdeye APIキー。設定すると4h変動を一括で取得可能。 |
| `NEXT_PUBLIC_APP_URL` | 任意 | アプリの公開URL（例: `https://solavatar.vercel.app`）。ミントしたNFTの画像URI等に利用。 |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | 任意 | NFTミント等でクライアント側から利用するRPC（既定: devnet公共RPC）。 |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | 任意 | Explorerリンク等で使用するSolanaクラスター名（既定: devnet）。 |

### プロジェクト構造

```
src/
├── app/                  # Next.js App Router (ページおよびAPIルート)
│   ├── api/              # APIルート (NFTメタデータ/画像生成、ウォレットレポート)
│   └── w/[address]/      # アドレス診断メインページ (Server Component)
├── components/           # UIコンポーネント (チャート、ボタン、ウォレット連携など)
└── lib/                  # ビジネスロジックと共通ライブラリ
    ├── nft/              # Metaplex Core NFT 関連ロジック (ミント・更新・探索)
    └── skin/             # 人型アバターのスキン生成用データおよび描画ロジック
```

### 主要モジュール

#### 共通ライブラリ・ロジック (`src/lib/`)
- `report.ts` — アドレス診断レポート（指標集計、ステータス計算、アバター定義）の生成を集約するオーケストレータ。
- `helius.ts` — Helius Enhanced Transactions APIクライアント。
- `heliusRpc.ts` — Helius JSON-RPCの共通POSTヘルパー。
- `metrics.ts` — トランザクション履歴からオンチェーン指標への集約処理。
- `scoring.ts` — 集計された指標からステータス・レベル・進化段階・レア度を計算。
- `skinGenerator.ts` — アドレスから決定論的な人型アバター正面SVGおよびMinecraftスキンを生成。
- `character.ts` — モンスタードット絵SVG（OGP・404用）の生成。
- `rng.ts` — 決定論的生成のための FNV-1a ハッシュおよび Mulberry32 乱数。
- `address.ts` — Base58 Solanaアドレスのバリデーション。
- `tokens.ts` — DAS APIを用いた保有トークン情報の取得・正規化。
- `prices.ts` — GeckoTerminal / Birdeye API を利用したトークン価格および4時間変動の取得。
- `portfolio.ts` — トークン残高・価格・為替情報を統合したポートフォリオデータ取得。
- `fx.ts` — Frankfurter API を利用した為替レート（USD/JPY）の取得とキャッシュ。
- `format.ts` — 数量や金額（円・ドル）のフォーマット用純粋関数。
- `labels.ts` — 表示用ラベル定義（進化ステージ名、トランザクション種別など）とアドレス短縮。

#### スキン生成モジュール (`src/lib/skin/`)
- `data.ts` — アバターのクラス、属性、性格、スキル、ストーリーなどの静的マッピングテーブル。
- `paint.ts` — アバター描画のためのカラーユーティリティと描画プリミティブ。
- `parts.ts` — 頭部や胴体、手足などのパーツ描画ロジック。

#### NFT機能モジュール (`src/lib/nft/`)
- `config.ts` — RPC URL やクラスター名、アプリのベースURL解決。
- `metadata.ts` — Metaplex Core NFT に適合するメタデータJSONの構築。
- `assets.ts` — ウォレットが保有する対象アバターNFT of address の検出および探索ヘルパー。
- `mint.ts` — Umiとmpl-coreを用いたNFTミントトランザクションの構築。
- `update.ts` — NFTを最新の成長ステータスに同期するための更新トランザクション構築。

#### UIコンポーネント (`src/components/`)
- `MintButton.tsx` — Phantomウォレットの接続状態を管理し、ミントまたは更新を行うUI。
- `AvatarDisplay.tsx` — キャンバスを用いたアバターのアニメーション描画とパーティクル管理（Client Component）。
- `avatarCanvas.ts` — アバター描画および画像ダウンロード用の共通キャンバス制御ロジック。
- `StatBar.tsx` — 診断結果とアバター生成画面で共用されるステータスバー描画部品。
- `ErrorScreen.tsx` — ピクセルフレームデザインの共通エラー/404表示画面。
- `wallet/WalletProvider.tsx` / `usePhantom.ts` — アプリ全体で一貫したPhantomウォレットの接続状態を管理するContext Providerとカスタムフック。
- `Navbar.tsx` / `BottomNav.tsx` — アプリ共通のヘッダーおよびモバイル向けボトムナビゲーションバー（プレイグラウンドへのリンク無効化マスク処理を含む）。

### 開発・検証

```bash
# 純関数のユニットテスト（Vitest）を実行
powershell -ExecutionPolicy Bypass -Command "npx vitest run"

# TypeScriptの型チェック
powershell -ExecutionPolicy Bypass -Command "npx tsc --noEmit"

# ESLintによる静的解析
powershell -ExecutionPolicy Bypass -Command "npx eslint src"

# 本番ビルドの作成
powershell -ExecutionPolicy Bypass -Command "npm run build"
```

---

## English

Solavatar is a Web application where a deterministic pixel avatar is generated and grown based on the on-chain activities (transaction counts, DeFi transactions, NFT trades, staking, etc.) of a Solana wallet address. It offers a retro-modern arcade-style UI through the "NEO-CRT ARCADE" design system, featuring Bento Grid layouts and a CRT scanline simulation.

### How it Works

| On-chain Metrics | Status / Attribute |
|---|---|
| Transaction Count | Level (Square root scale) |
| Swap & DeFi Operations | Strength (STR) |
| NFT Trade & Mint | Charm (CHA) |
| Staking | Vitality (VIT) |
| Wallet Age | Wisdom (WIS) |
| Number of Interacted Programs | Curiosity (CUR) |

- **Evolution Stages (7 stages)**: Evolves from **Novice → Expert → Master → Hyper → Legend → Mythic → Ancient** (Stage 0 to 6) based on overall score thresholds (5 / 50 / 110 / 135 / 160 / 185). Each stage corresponds to an avatar dot-art mask (EGG → HATCHLING → ADULT → HYPER → LEGEND → MYTHIC → ANCIENT), with the highest stage, Ancient (ANCIENT), unlocking angel wings and golden pixel decorations.
- **Rarity (★)**: The 5 attributes (Strength, Charm, Vitality, Wisdom, Curiosity) earn a ★ (Limit Break) for every 100 points. The total number of ★ determines the rarity of the avatar: **Common (0) / Rare (1) / Epic (2-3) / Legend (4+)**. Earned ★s are displayed next to their respective attribute scores.
- **Avatar Generation**: Generated deterministically using the wallet address as a seed; the same address will always produce the exact same avatar.
- **Share Feature**: Generates dynamic OGP cards for each `/w/[address]` page using monster-style dot-art.
- **Holdings (Token Balances)**: Lists owned tokens ordered by their fiat value (JPY) along with their unit price and 4h price change.
  - Balance & Price: Helius DAS API (`getAssetsByOwner` + showFungible/showNativeBalance).
  - 4h Change: Birdeye API or GeckoTerminal API (fallback).
  - Forex: USD/JPY exchange rates from Frankfurter API with a 1-hour cache.
- **NFT Mint & Update (Devnet)**:
  - Connect your Phantom wallet to mint your current avatar as a **Metaplex Core NFT**.
  - Once minted, if your wallet stats grow, you can click "🔄 Update NFT" to update the on-chain Name and Attributes to follow your current stats (signed via the holder's Phantom, the server holds no private keys).
  - Metadata (JSON) and image are dynamically generated at `/api/nft/[address]`.
- **Playground (Under Development)**:
  - Currently under development; the links in the navigation menus (PC header and mobile bottom navigation bar) are masked (disabled) and display a "SOON" badge.

### Setup

```bash
npm install
cp .env.example .env.local
# Set appropriate API keys in .env.local
npm run dev
```

Mock addresses for demo mode are available without API keys:
- `/w/demo:newbie`
- `/w/demo:degen`
- `/w/demo:og`
- `/w/demo:ancient`

### Environment Variables

| Variable | Required/Optional | Description |
|---|---|---|
| `HELIUS_API_KEY` | Required (for real addresses) | Helius API Key (Get a free key at https://dev.helius.xyz/) |
| `BIRDEYE_API_KEY` | Optional | Birdeye API Key. Improves performance by batch-fetching 4h price changes. |
| `NEXT_PUBLIC_APP_URL` | Optional | The public URL of the app (e.g. `https://solavatar.vercel.app`). Used for NFT metadata/image URIs. |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Optional | Client-side RPC URL for minting and updates (Default: devnet public RPC). |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | Optional | Solana cluster name for explorer links (Default: devnet). |

### Project Directory Structure

```
src/
├── app/                  # Next.js App Router (pages and API routes)
│   ├── api/              # API routes (NFT metadata/image, wallet report)
│   └── w/[address]/      # Main diagnostics page (Server Component)
├── components/           # UI Components (charts, buttons, wallet integrations)
└── lib/                  # Business logic and common helper modules
    ├── nft/              # Metaplex Core NFT logic (mint, update, fetch)
    └── skin/             # Skin generation data tables and canvas painters
```

### Major Modules

#### Common Library & Logics (`src/lib/`)
- `report.ts` — Orchestrator that aggregates metrics, computes stats, and returns the wallet report.
- `helius.ts` — Client for the Helius Enhanced Transactions API.
- `heliusRpc.ts` — Common POST helper for the Helius JSON-RPC.
- `metrics.ts` — Aggregates on-chain metrics from raw transaction history.
- `scoring.ts` — Computes evolution stages, levels, attributes, and rarity from aggregated metrics.
- `skinGenerator.ts` — Generates deterministic humanoid avatar front-view SVGs and Minecraft skins.
- `character.ts` — Generates monster-style dot-art SVGs (for OGP & 404).
- `rng.ts` — FNV-1a hashing and Mulberry32 random number generator.
- `address.ts` — Base58 Solana address regex validation.
- `tokens.ts` — Fetches and normalizes token balances using the DAS API.
- `prices.ts` — Fetches token prices and 4h price changes from GeckoTerminal and Birdeye.
- `portfolio.ts` — Aggregates balances, prices, and forex exchange rates for the token portfolio.
- `fx.ts` — Frankfurter API client to fetch and cache USD/JPY exchange rates.
- `format.ts` — Pure functions for formatting token amounts and prices (JPY/USD).
- `labels.ts` — String labels (evolution names, transaction types) and address shortening.

#### Skin Generation Submodule (`src/lib/skin/`)
- `data.ts` — Static data maps for classes, elements, personalities, skills, and stories.
- `paint.ts` — Color utilities and drawing primitives for the skin painter.
- `parts.ts` — Layout and pixel placement logic for body parts (head, body, limbs).

#### NFT Submodule (`src/lib/nft/`)
- `config.ts` — Config resolvers for RPC URL, cluster name, and app base URL.
- `metadata.ts` — Builders for the Metaplex Core NFT standard metadata JSON.
- `assets.ts` — Helper to find owned avatar assets on-chain.
- `mint.ts` — Constructs Metaplex Core NFT mint transactions using Umi.
- `update.ts` — Constructs update transactions to synchronize name and attributes.

#### UI Components (`src/components/`)
- `MintButton.tsx` — Coordinates wallet connection, minting, and updates.
- `AvatarDisplay.tsx` — Handles rendering animations, wings, and particles on the canvas.
- `avatarCanvas.ts` — Shared canvas drawing loop and PNG downloader utility.
- `StatBar.tsx` — Renders progress bars with limit-break star icons.
- `ErrorScreen.tsx` — Shared pixel-frame styled panel for errors and 404 views.
- `wallet/WalletProvider.tsx` / `usePhantom.ts` — Context Provider and custom hook to manage app-wide Phantom wallet connection state.
- `Navbar.tsx` / `BottomNav.tsx` — App-wide header and mobile bottom navigation bar (includes link masking for the playground).

### Development & Tests

```bash
# Run unit tests (Vitest)
powershell -ExecutionPolicy Bypass -Command "npx vitest run"

# TypeScript Type Checking
powershell -ExecutionPolicy Bypass -Command "npx tsc --noEmit"

# ESLint static analysis
powershell -ExecutionPolicy Bypass -Command "npx eslint src"

# Create production build
powershell -ExecutionPolicy Bypass -Command "npm run build"
```
