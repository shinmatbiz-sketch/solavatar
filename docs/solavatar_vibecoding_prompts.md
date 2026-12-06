# Solavatar VibeCoding プロンプト集

> [`solavatar_prd.md`](./solavatar_prd.md) の仕様を、Claude Code / Cursor でゼロから実装するためのプロンプト集。
> **P0 から順に 1 本ずつ**貼り付けて実行する。各フェーズの「完了条件」を満たしてから次に進むこと。

- 版数: 1.0
- 作成日: 2026-07-21
- 対象ツール: Claude Code / Cursor（ファイル書き込みとコマンド実行ができる環境）

---

## 使い方

### 基本の流れ

```
P0 プロジェクト初期化   →  Next.js 16 + Tailwind v4 + Vitest の土台
P1 ドメインコア         →  types, rng, address, metrics, scoring（テスト駆動）
P2 データ取得層         →  fixtures, helius, report オーケストレータ
P3 アバター生成         →  skin/*, skinGenerator, character
P4 デザインシステム     →  globals.css, layout, Navbar, BottomNav
P5 レポート画面         →  Bento Grid, StatBar, RadarChart, MonthlyChart
P6 ポートフォリオ       →  tokens, prices, fx, portfolio, TokenList
P7 OGP・シェア・エラー  →  opengraph-image, ShareActions, ErrorScreen
P8 NFT ミント/更新      →  Phantom, Umi, mpl-core, MintButton
```

### 順序の設計意図

- **P1〜P2 は純関数中心なのでテスト駆動**。ここで数値仕様を固めておくと、以降の UI 実装で仕様が揺れない
- **P3 以降は実物確認**。ブラウザで見て判断する
- **依存の重い NFT を最後に置く**。途中で中断しても、動くアプリが手元に残る
- P4 完了時点で「見た目が完成した空アプリ」、P5 完了時点で「診断機能が完結したアプリ」になる

### 各フェーズの共通ルール

すべてのプロンプトに以下が前提として含まれる。改めて指示しなくてよい。

- 言語は TypeScript（strict）。UI コピーは日本語
- ビジネスロジックは副作用のない純関数として `src/lib/` に置く
- 数値仕様（係数・閾値）は PRD の値を**そのまま**使う。丸めたり近似したりしない

---

## P0 — プロジェクト初期化

```text
Next.js 16 App Router のプロジェクト「solavatar」を初期化してください。

## 重要な前提
このプロジェクトの Next.js は 16 系です。あなたの学習データにある Next.js
とは API・規約・ファイル構成が異なる可能性があります。コードを書く前に
node_modules/next/dist/docs/ の該当ガイドを読み、非推奨の警告に従ってください。

## 技術スタック
- next 16.2.10 / react 19.2.4 / react-dom 19.2.4
- TypeScript 5（strict）
- Tailwind CSS v4（@tailwindcss/postcss 経由。tailwind.config.js は作らず
  globals.css の @theme ディレクティブで設定する v4 方式を使う）
- Vitest 4（ユニットテスト）
- ESLint 9 + eslint-config-next

## ディレクトリ構成
src/
├── app/          # App Router（ページと API ルート）
│   └── api/
├── components/   # UI コンポーネント
└── lib/          # ビジネスロジック（純関数中心）
    ├── nft/
    └── skin/

## package.json の scripts
- dev:   next dev
- build: next build
- start: next start
- lint:  eslint
- test:  vitest run

## tsconfig
- strict: true
- パスエイリアス "@/*" → "./src/*"

## .env.example
以下の 5 変数をコメント付きで記載してください（値は空）。
- HELIUS_API_KEY        必須（実アドレス診断時）。サーバー専用
- BIRDEYE_API_KEY       任意。サーバー専用
- NEXT_PUBLIC_APP_URL   任意。公開 URL
- NEXT_PUBLIC_SOLANA_RPC_URL   任意。既定 https://api.devnet.solana.com
- NEXT_PUBLIC_SOLANA_CLUSTER   任意。既定 devnet

## .gitignore
node_modules, .next, .env, .env.local, tsconfig.tsbuildinfo を含めること。

## 完了条件
- npm run dev がエラーなく起動する
- npx tsc --noEmit がエラーなしで通る
- npx vitest run が「テストなし」で正常終了する
```

**検証コマンド**

```bash
npx tsc --noEmit && npx vitest run && npm run build
```

---

## P1 — ドメインコア（テスト駆動）

> このフェーズは**テストを先に書く**。数値仕様の要なので、ここが固まっていないと後段がすべて揺れる。

```text
Solavatar のドメインコアを実装してください。純関数のみで、外部 I/O は一切
含みません。**テストを先に書いてから実装**してください。

## 1. src/lib/types.ts — 型定義

export interface TxRecord {
  signature: string;
  timestamp: number;   // Unix 秒
  type: string;        // "SWAP" | "NFT_SALE" | "TRANSFER" | "STAKE_DELEGATE" ...
  source: string;      // "JUPITER" | "MAGIC_EDEN" | "SYSTEM_PROGRAM" ...
  fee: number;         // lamports
  programIds: string[];
}

export interface WalletMetrics {
  txCount: number;
  swapCount: number;
  nftTradeCount: number;
  stakeCount: number;
  firstTxTimestamp: number | null;
  walletAgeDays: number;
  uniquePrograms: number;
  activeDays: number;
  byType: Record<string, number>;
  bySource: Record<string, number>;
  monthly: { month: string; count: number }[];   // "YYYY-MM" 昇順
}

export type StageName = 'novice' | 'expert' | 'master' | 'hyper' | 'legend' | 'mythic' | 'ancient';
export type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Rarity = 'common' | 'rare' | 'epic' | 'legend';

export interface WalletStats {
  level: number;
  strength: number; charm: number; vitality: number; wisdom: number; curiosity: number;
  total: number;
  stage: Stage; stageName: StageName;
  rarity: Rarity; rarityLabel: string;
  primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity';
}

## 2. src/lib/rng.ts — 決定論的乱数

- fnv1a(str: string): number
  FNV-1a 32bit。初期値 0x811c9dc5、乗数 0x01000193、Math.imul を使い、
  最後に >>> 0 で符号なしにする。
- mulberry32(seed: number): () => number
  標準の mulberry32（増分 0x6d2b79f5）。0 以上 1 未満を返す。

## 3. src/lib/address.ts

export const BASE58_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
（Base58 なので 0 O I l を含まない）

## 4. src/lib/labels.ts — 表示ラベル

- STAGE_LABELS: novice=初心者, expert=専門家, master=師範, hyper=超越者,
  legend=伝説, mythic=神話, ancient=古代神話
- STAT_AXES: strength=ちから, charm=みりょく, vitality=たいりょく,
  wisdom=ちえ, curiosity=こうきしん（この順序、レーダーチャート用）
- TYPE_LABELS: SWAP=スワップ, TRANSFER=送金, NFT_SALE=NFT売買,
  NFT_MINT=NFTミント, NFT_LISTING=NFT出品, NFT_BID=NFT入札,
  STAKE_DELEGATE=ステーキング, TOKEN_MINT=トークン発行,
  COMPRESSED_NFT_MINT=圧縮NFTミント, NFT_CANCEL_LISTING=NFT出品取消,
  BURN=バーン, CREATE=アカウント作成, UNKNOWN=その他
- shortAddress(address): 12 文字以下ならそのまま。超えるなら
  `${先頭4}…${末尾4}`（三点リーダは U+2026 の 1 文字）

## 5. src/lib/metrics.ts — 指標集計

### aggregateMetrics(txs: TxRecord[], now: Date): WalletMetrics
- swapCount:     type === 'SWAP' の件数
- nftTradeCount: type.includes('NFT') の件数
- stakeCount:    type.includes('STAKE') の件数
- firstTxTimestamp: 最小の timestamp。0 件なら null
- walletAgeDays: floor((now - firstTxTimestamp * 1000) / 86400000)。0 件なら 0
- uniquePrograms: 全 programIds のユニーク数
- activeDays: ISO 文字列の先頭 10 文字（YYYY-MM-DD, UTC）のユニーク数
- monthly: YYYY-MM（UTC）ごとの件数を月の昇順で

### scaleMetrics(sample, totalTxCount, oldestBlockTime, now): WalletMetrics
サンプル（最大 500 件）を全履歴サイズに外挿する。
- ratio = totalTxCount / sample.txCount
- 比例スケール: swapCount, nftTradeCount, stakeCount, byType, bySource
  （それぞれ Math.round(n * ratio)）
- スケールしない: uniquePrograms, activeDays, monthly
  ※ 多様性系の指標は外挿すると意味を失うため、サンプルの下限値のまま残す
- oldestBlockTime が sample.firstTxTimestamp より古ければそちらを採用し
  walletAgeDays を再計算する
- totalTxCount <= sample.txCount ならスケールせず、oldestBlockTime の
  反映のみ行う

### buildMonthlySeries(monthly, now, n): { month, count }[]
疎な月次バケットを now の月で終わる連続 n ヶ月（UTC）に展開し、
欠損月を count: 0 で埋める。

## 6. src/lib/scoring.ts — スコアリング

### logScore(x, k) = Math.round(k * Math.log1p(x))
上限なしの対数スコア。少額活動は速く伸び、クジラは伸び続ける。
100 が旧 4 段階設計の ×1 飽和点に相当する。

### computeStats(m: WalletMetrics): WalletStats
係数は以下を厳密に守ること:
  strength  = logScore(m.swapCount,      14)
  charm     = logScore(m.nftTradeCount,  16)
  vitality  = logScore(m.stakeCount,     22)
  wisdom    = logScore(m.walletAgeDays,  13)
  curiosity = logScore(m.uniquePrograms, 20)

  level = Math.min(999, Math.floor(Math.sqrt(m.txCount)))
  total = Math.round((5 ステータスの合計) / 5)

### ステージ
export const STAGE_THRESHOLDS = [5, 50, 110, 135, 160, 185] as const;
stageFromTotal(total): total >= 各閾値 の個数がステージ番号（0〜6）。
stageName は ['novice','expert','master','hyper','legend','mythic','ancient'][stage]。

### ★とレア度
各ステータスの Math.floor(値 / 100) を合計して totalStars とする。
  totalStars >= 4 → legend / レジェンド
  totalStars >= 2 → epic   / エピック
  totalStars >= 1 → rare   / レア
  それ以外        → common / コモン

### primaryStat
5 ステータスのうち最大値のキー。同値なら
strength → charm → vitality → wisdom → curiosity の順で先勝ち。

## テスト要件（先に書くこと）
- metrics.test.ts: 空配列、単一 tx、複数 tx の集計。scaleMetrics で
  多様性系がスケールされないこと。buildMonthlySeries の欠損月埋め
- scoring.test.ts: 全ステージ閾値の境界値（4/5, 49/50, 109/110, 134/135,
  159/160, 184/185）。★の境界（値 99 / 100 / 101 / 200）。
  レア度の 4 段階すべて。level の平方根と 999 上限。primaryStat の同値解決

## 完了条件
- npx vitest run が全パス
- npx tsc --noEmit がエラーなし
```

**検証コマンド**

```bash
npx vitest run && npx tsc --noEmit
```

---

## P2 — データ取得層とデモモード

```text
オンチェーンデータの取得層と、API キーなしで動くデモモードを実装してください。

## 1. src/lib/heliusRpc.ts — JSON-RPC 共通ヘルパー

heliusRpc<T>(apiKey, method, params, opts: { errorPrefix, revalidate? }): Promise<T>
- POST https://mainnet.helius-rpc.com/?api-key={apiKey}
- body: { jsonrpc: '2.0', id: 'solavatar', method, params }
- AbortSignal.timeout(10_000)
- opts.revalidate が指定されていれば next: { revalidate } を付ける
- HTTP エラーと JSON-RPC の error フィールドの両方で throw する
  （メッセージは `${errorPrefix}: ...`）

## 2. src/lib/helius.ts — Enhanced Transactions API

### normalizeHeliusTx(raw): TxRecord
type/source の未指定は 'UNKNOWN'、fee の未指定は 0。
programIds は instructions[].programId から抽出し falsy を除外する。

### fetchTxHistory(address, apiKey, maxPages = 5): Promise<TxRecord[]>
- GET https://api.helius.xyz/v0/addresses/{address}/transactions
- クエリ: api-key, limit=100, before（2 ページ目以降）
- next: { revalidate: 300 }、AbortSignal.timeout(10_000)
- ページングは最終要素の signature を before に渡す
- 取得件数が 100 未満になったら打ち切る
- res.ok が false なら throw

### fetchTxCount(address, apiKey, maxPages = 25): Promise<TxCountResult>
Enhanced API のサンプルだけでは総数が分からないため、安価な
getSignaturesForAddress で別途カウントする。
- 1 ページ 1,000 件、最大 25 ページ
- 各ページの最終要素の signature を before に、blockTime を
  oldestBlockTime に記録する
- 1,000 件未満が返れば capped: false で確定
- 25 ページ使い切ったら capped: true（txCount は下限値）
- 戻り値: { txCount, oldestBlockTime, capped }

## 3. src/lib/fixtures.ts — デモデータ

API キーなしで全画面が動くようにする。実行時刻に依存せず安定した結果を
返すこと（固定アンカー Math.floor(Date.parse('2026-07-01T00:00:00Z') / 1000)）。

### DEMO_PROFILES（履歴を合成する型）
  demo:newbie  ラベル「はじめたばかりのウォレット」   txCount 18,  ageDays 21
  demo:degen   ラベル「DeFi・NFTを駆け回るデゲン」    txCount 420, ageDays 400
  demo:og      ラベル「2021年からの古参ホルダー」      txCount 160, ageDays 1700

各プロファイルは重み付きの [type, source, programId, weight] プールを持つ。
- newbie: TRANSFER/SYSTEM_PROGRAM(6), SWAP/JUPITER(2), UNKNOWN/SPL(2)
- degen:  SWAP/JUPITER(5), SWAP/RAYDIUM(3), NFT_SALE/TENSOR(2),
          NFT_MINT/MAGIC_EDEN(1), NFT_LISTING/TENSOR(1),
          TRANSFER/SYSTEM_PROGRAM(3), UNKNOWN/DRIFT(2)
- og:     TRANSFER/SYSTEM_PROGRAM(4), STAKE_DELEGATE/STAKE_PROGRAM(2),
          STAKE_DELEGATE/MARINADE(1), SWAP/JUPITER(2), NFT_SALE/MAGIC_EDEN(1)

実際の Solana プログラム ID を使うこと（System, Token, Jupiter, Tensor,
Magic Eden, Stake, Raydium, Drift, Marinade）。

### makeDemoHistory(address): TxRecord[]
- シード: [...address].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
- 重みプールをフラット化して mulberry32 で抽選する
- 各 tx の時刻: ANCHOR - floor(rand()^1.6 * ageDays * 86400)
  ※ 指数 1.6 により現在寄りに密になる
- 最古の tx はプロファイルの ageDays にピン留めしてウォレット年齢を安定させる
- timestamp の降順にソートして返す

### DEMO_METRIC_PROFILES（指標を直接与える型）
demo:ancient「いにしえより在りし超クジラ」。
2.5 億件の履歴配列は実体化できないため WalletMetrics を直接定義する。
  txCount 250_000_000, swapCount 126_500_000, nftTradeCount 51_700_000,
  stakeCount 9_300_000, walletAgeDays 2000, uniquePrograms 800,
  activeDays 1980
byType / bySource / monthly も整合する値で埋めること。
total が約 226 になり Stage 6（古代神話）に到達することを確認する。

### その他
- isDemoAddress(address): どちらかのプロファイルに存在するか
- DEMO_USD_JPY = 155.2（デモページを安定させる固定レート）
- DEMO_HOLDINGS: 各デモアドレスの固定トークン残高（SOL, JUP, WIF, BONK,
  USDC, mSOL など）。getDemoHoldings(address) で取得

## 4. src/lib/report.ts — オーケストレータ

export class ReportError extends Error { constructor(message, public status) }

export interface WalletReport {
  address: string;
  demoLabel: string | null;
  metrics: WalletMetrics;
  stats: WalletStats;
  txCountIsLowerBound: boolean;
}

getWalletReport(address): Promise<WalletReport> の分岐:
1. DEMO_METRIC_PROFILES にあれば metrics を直接使う
2. isDemoAddress なら makeDemoHistory → aggregateMetrics
3. BASE58_ADDRESS にマッチしなければ
   ReportError('Solanaアドレスの形式が正しくありません', 400)
4. HELIUS_API_KEY 未設定なら ReportError(
   'HELIUS_API_KEY が未設定です。デモモード（demo:degen など）をお試しください。', 503)
5. それ以外: fetchTxHistory と fetchTxCount を Promise.all で並行取得し、
   aggregateMetrics → scaleMetrics。失敗したら
   ReportError(`オンチェーンデータの取得に失敗しました: ${e}`, 502)

最後に computeStats を通して WalletReport を返す。

## 5. src/app/api/wallet/[address]/route.ts

GET で getWalletReport の結果を JSON で返す。ReportError なら
その status とメッセージ、それ以外は 500 と「不明なエラーが発生しました」。
※ Next.js 16 では params が Promise なので await すること。

## テスト要件
- helius.test.ts:  normalizeHeliusTx の欠損フィールド補完。fetch をモックした
                   ページング（100 件ちょうど / 未満）
- fixtures.test.ts: makeDemoHistory の決定論性（2 回呼んで一致）と件数
- report.test.ts:  デモ 4 種のスナップショット。不正アドレスとキー未設定の
                   エラー status

## 完了条件
- npx vitest run が全パス（report のスナップショットを含む）
- demo:ancient の stats.stage が 6 になる
```

**検証コマンド**

```bash
npx vitest run && npx tsc --noEmit
```

---

## P3 — アバター生成

> **決定論性がすべて**のフェーズ。乱数の消費順が変わると全ユーザーのアバターが変わるため、順序を厳守すること。

```text
アドレスから決定論的にアバターを生成するモジュールを実装してください。

## 最重要の制約
generateCharacterData は mulberry32 の乱数を消費して各属性を決めます。
**乱数の消費順が変わると生成結果が完全に変わります。**
以下の順序を厳密に守ってください。

## 1. src/lib/skin/data.ts — 静的テーブル（乱数なし）

export const ANCIENT_STAGE = 6;
※ skin/parts.ts が skinGenerator.ts を経由せず参照できるよう、
  リーフモジュールであるここに定義して循環 import を避ける

CLASSES      = ['Warrior', 'Mage', 'Hacker', 'Ranger', 'Cyborg']
ELEMENTS     = ['Cyber', 'Void', 'Inferno', 'Solana', 'Glitch']
PERSONALITIES = ['Brave', 'Calm', 'Sneaky', 'Glitched', 'Divine']

ELEMENTS_INFO（primary / secondary / accent / bgGrad）:
  Cyber   #1e293b / #06b6d4 / #22c55e
  Void    #1e1b4b / #8b5cf6 / #ec4899
  Inferno #450a0a / #ea580c / #eab308
  Solana  #064e3b / #14f195 / #9945ff
  Glitch  #111111 / #f43f5e / #ffffff
bgGrad は各 primary から secondary 系への 135deg のグラデーション。

STORIES: className × element の 5×5 = 25 通りの背景ストーリー（日本語 1〜2 文）
SKILLS:  className × element の 5×5 = 25 通りの必殺技名（カタカナ）
どちらもクラスと属性の性格を反映した中二病的な文体で書いてください。

## 2. src/lib/skin/paint.ts — 描画プリミティブ

- type Color = { r: number; g: number; b: number; a: number }
- hexToColor(hex): Color
- colorToStyle(c): CSS の rgba 文字列
- drawSkinBox(pixels, x, y, w, h, d, faces): Minecraft スキン展開図の
  ボックス（top/bottom/front/back/left/right の 6 面）を書き込む
- 明度調整などのユーティリティ

## 3. src/lib/skin/parts.ts — パーツ描画

SkinCtx = { rand, stage, element, seed, skinColor, hairColor, eyeColor,
            colorPrimary, colorSecondary, colorAccent }

makeHeadFront / makeBodyFront / makeLegFront / makeArmFront /
makeHatFront / makeJacketFront を実装する。
ステージに応じて装飾を増やし、ANCIENT_STAGE では天使の翼と金色ドットを描く。

## 4. src/lib/skinGenerator.ts

export interface CharacterData {
  address, name, className, element, personality,
  stats: { hp, atk, def, spd },
  skill, story,
  colors: { primary, secondary, accent, hair, skin, eye },
  skinPixels: number[],   // 64 * 64 * 4 = 16384（RGBA フラット配列）
}

### generateCharacterData(address, stage = ANCIENT_STAGE): CharacterData

seed = fnv1a(address); rand = mulberry32(seed);

**乱数の消費順（厳守）**:
  1. className   ← CLASSES[floor(rand() * 5)]
  2. element     ← ELEMENTS[floor(rand() * 5)]
  3. personality ← PERSONALITIES[floor(rand() * 5)]
  4. stats.hp / atk / def / spd ← 各 floor(rand() * 40) + 60
  5. 肌色 ← ['#ffdbac','#f1c27d','#e0ac69','#c68642','#cbd5e1']
  6. 髪色 ← ['#090d16','#2d1b09','#f39c12','#7f8c8d','#d35400','#2ecc71','#9b59b6','#ffffff']
  7. 瞳色 ← [palette.secondary, palette.accent, '#3b82f6','#ef4444','#10b981','#f59e0b','#ec4899']

※ Stage 6 でも rand() の呼び出し自体は同じ順序で行い、**結果だけを上書き**
  する実装にしてください（呼び出しを飛ばすと決定論性が崩れます）。

名前:
  通常   `Sol${className}-${address.slice(0,3)}${address.slice(-3)}`
  Stage6 `ArkAngel-${address.slice(0,3)}${address.slice(-3)}`

Stage 6（古代神話）の上書き:
  element     = 'Angel (古代神話)'
  personality = 'Divine (神聖)'
  stats       = すべて 99
  skill       = 'ジャスティス・ゴールド・ヘイロー'
  story       = 'オンチェーンの究極進化。神聖なる光の加護を受け、全ネットワークを照らす超越守護者。'
  palette     = primary #ffffff / secondary #fbbf24 / accent #fef08a
  肌 #ffdbac / 髪 #ffffff / 瞳 #fbbf24

STORIES / SKILLS に該当がない場合は
'謎に包まれたブロックチェーンの住人。' / '謎の呪文' にフォールバックする。

### generateAvatarSvg(address, stage): string
正面向きの人型アバターを SVG 文字列で返す（カード一覧のサムネイル用）。

## 5. src/lib/character.ts

OGP カードと 404 画面用の、別系統のモンスター型ドット絵 SVG を生成する。
ステージに応じて EGG → HATCHLING → ADULT → HYPER → LEGEND → MYTHIC →
ANCIENT とシルエットが変化する。

## テスト要件
- skinGenerator.test.ts: 同一アドレスを 2 回生成して完全一致すること。
  skinPixels.length === 16384。Stage 6 の固定値が適用されること。
  スナップショットで決定論性を固定する
- character.test.ts: 各ステージの SVG スナップショット

## 完了条件
- npx vitest run が全パス
- スナップショットが安定して再生成される
```

**検証コマンド**

```bash
npx vitest run && npx tsc --noEmit
```

---

## P4 — デザインシステムと共通レイアウト

```text
「NEO-CRT ARCADE」デザインシステムと共通レイアウトを実装してください。
レトロなアーケード筐体を現代的に再解釈した意匠です。

## 1. src/app/globals.css

冒頭で @import "tailwindcss"; （Tailwind v4 方式。tailwind.config.js は不要）

### カラートークン
:root {
  --bg:         #0b0e1d;
  --surface:    #141830;
  --surface-2:  #1b2140;
  --line:       #2b3157;
  --ink:        #eef1ff;
  --muted:      #98a1cb;
  --accent:     #62e6a8;
  --accent-dim: #2f7a5c;
  --amber:      #ffc46b;
  --danger:     #ff7d92;
  --nav-h:        72px;
  --bottom-nav-h: 60px;
}

@theme でフォントを定義:
  --font-pixel:  "DotGothic16", "MS Gothic", monospace
  --font-arcade: "Press Start 2P", "DotGothic16", "MS Gothic", monospace

@theme inline で上記カラー変数を Tailwind の色として公開する
（bg-bg, text-ink, border-line, text-accent などが使えるように）。

### body — ピクセル星空
3 段階の密度で 1px のドットを敷き詰める:
  background-image:
    radial-gradient(rgba(238,241,255,0.14) 1px, transparent 1.5px),
    radial-gradient(rgba(98,230,168,0.10) 1px, transparent 1.5px),
    radial-gradient(rgba(238,241,255,0.06) 1px, transparent 1.5px);
  background-size:     260px 260px, 380px 380px, 150px 150px;
  background-position: 0 0, 90px 130px, 50px 70px;
font-family は var(--font-pixel)。min-height: 100vh。

### body::before — CRT オーバーレイ
position: fixed; inset: 0; pointer-events: none; z-index: 50;
走査線（0deg の repeating-linear-gradient、rgba(0,0,0,0.14) を 1px 描いて
2px 空ける 3px 周期）＋ ビネット（radial-gradient, 中心 55% から
rgba(4,6,16,0.55) へ）。
※ ナビゲーションを含む UI 全体が「CRT の内側」に見えるよう常に最前面に置く

### z-index マップをコメントで明記
  z-50 CRT オーバーレイ / z-40 Navbar・BottomNav・ドロップダウン・モーダル
  z-0+ ページコンテンツ

### コンポーネントクラス
- .pixel-frame        3px の border ＋ 多重 box-shadow のごつい枠。
                      image-rendering: pixelated
- .pixel-frame--accent アクセント色の枠＋グロー
- .pixel-glass-card   半透明ガラス調カード（Bento Grid の基本単位）
- .pixel-glass-card--link  ホバーで浮くリンク版
- .pet-screen         アバター表示領域。緑の LCD 風グロー。
                      内部 svg は image-rendering: pixelated ＋ drop-shadow
- .pixel-btn          ピクセル調ボタン（押下で沈む）
- .stat-bar-track / .stat-bar-fill  ステータスバー
- .rarity-badge / .rarity-badge--common / --rare / --epic / --legend
- .pet-idle           1.6s steps(2, end) infinite で上下 4px の待機モーション
- .blink              カーソル点滅
- .fade-in / .fade-in-delay-1 / -2 / -3  段階的フェードイン

## 2. src/app/layout.tsx
- 日本語ロケール（lang="ja"）
- globals.css を読み込む
- Navbar と BottomNav を配置し、main が伸縮する flex 縦組み
- メタデータ（title, description）を設定

## 3. src/components/Navbar.tsx
高さ 72px（--nav-h）、z-40。ロゴ（SOLAVATAR）、ナビリンク、
右端にウォレット接続ボタンの領域を確保する（実装は P8）。
プレイグラウンドへのリンクは**マスク処理**：クリック不可にして
「SOON」バッジを表示する。

## 4. src/components/BottomNav.tsx
モバイル専用（lg 未満で表示）、高さ 60px（--bottom-nav-h）、z-40。
Navbar と同様にプレイグラウンドはマスク処理。

## 5. src/components/AddressForm.tsx
アドレス入力フォーム。送信で /w/{address} に遷移する。

## 6. src/app/page.tsx（トップページ）
- ヘッダー: 「▚▚ WALLET AVATAR ▞▞」（font-arcade, accent, tracking 広め）、
  H1「SOLAVATAR_」（末尾のアンダースコアは .blink で点滅）、
  説明文「Solanaアドレスを入れると、オンチェーン活動からピクセルアバターが
  うまれる。トランザクションを重ねるほど、きみのアバターは育つ。」
- AddressForm
- **開発環境（NODE_ENV === 'development'）でのみ**デモカード一覧を表示する。
  見出し「— こんなかんじでうまれる (LOCAL ONLY) —」。
  各カードは pet-screen にアバター SVG、Lv・属性・クラス、プロファイルのラベル。
  本番では非表示にすること。

## 完了条件
- npm run dev でトップページが表示される
- CRT 走査線とドット星空が全画面に乗っている
- 開発環境でデモカード 4 件が表示され、クリックで /w/demo:* に飛ぶ
  （遷移先は P5 で実装するので 404 でよい）
- レスポンシブ：lg 未満で BottomNav が出る
```

**検証コマンド**

```bash
npx tsc --noEmit && npx eslint src && npm run dev
# ブラウザで http://localhost:3000 を目視確認
```

---

## P5 — レポート画面

```text
診断レポート画面 /w/[address] を Bento Grid レイアウトで実装してください。

## 1. src/components/StatBar.tsx
label（ReactNode）、value（ReactNode）、barColor、baseColor、widthPct を
受け取り、ラベル行＋バーを描画する共用部品。

## 2. src/components/RadarChart.tsx
5 ステータスのレーダーチャート（SVG）。軸ラベルは labels.ts の STAT_AXES
（ちから / みりょく / たいりょく / ちえ / こうきしん）を使う。

## 3. src/components/MonthlyChart.tsx
12 ヶ月の棒グラフ（SVG）。series: { month, count }[] を受け取る。

## 4. src/components/AvatarDisplay.tsx（Client Component）
Canvas でアバターを描画し、待機アニメーションとパーティクルを回す。
props: name, element, colors, skinPixels, stage, rarity, primaryStat。
描画ロジックは src/components/avatarCanvas.ts に切り出し、
PNG ダウンロード機能もそこに置く。

## 5. src/components/ErrorScreen.tsx
ピクセルフレーム意匠の共通エラー画面。message を受け取り、
モンスタードット絵（character.ts）を添えて表示する。

## 6. src/app/w/[address]/page.tsx（Server Component）

### データ取得
getWalletReport と getTokenPortfolio を Promise.all で並行取得する。
（getTokenPortfolio は P6 で実装するので、いまは空の実装でよい）

### エラー処理（重要）
エラー時は **throw せず ErrorScreen をレンダリングして返す**こと。
本番ビルドでは Server Component の例外メッセージがクライアント到達前に
秘匿されるため、throw するとメッセージが失われます。
  catch (e) {
    return <ErrorScreen message={e instanceof ReportError ? e.message
      : '不明なエラーが発生しました'} />;
  }

### generateMetadata
title: `Solavatar — ${shortAddress(decoded)} のアバター`
description: `${shortAddress(decoded)} のオンチェーン活動から生まれたピクセルアバター`

### レイアウト
max-w-6xl の中央寄せ。lg 以上で grid-cols-[340px_1fr]。

左カラム（lg で sticky, top = calc(var(--nav-h) + 1.5rem)）:
  - AvatarDisplay
  - MintButton（P8 で実装。いまは空でよい）

右カラム:
  1. Chronicle Card（pixel-glass-card。border とグローに
     charData.colors.secondary を使い、右下に accent 色の巨大ぼかし円を敷く）
     - ヘッダー: 「CHRONICLE CARD — Lv.{level}」（font-arcade, 10px, muted）、
       キャラ名（2xl, secondary 色）、属性バッジ、レア度バッジ
     - ステータスバー ×5 ＋ レーダーチャート（lg で grid-cols-[1fr_220px]）
     - 「SPECIAL SKILL」セクション: 🔥 {skill}
     - 「BIOGRAPHY & DESTINY」セクション: {story}
     - フッター: 「CLASS: {大文字クラス名}」「SEED HASH: #{アドレス先頭8}...」
  2. md 以上で grid-cols-2:
     - かつどうきろく（12ヶ月）: MonthlyChart。下部に
       「そうトランザクション {n}」（txCountIsLowerBound なら末尾に +）と
       「かつどう日数 {n}日」
     - かつどうのなかみ: byType の上位 5 種を TYPE_LABELS で日本語化し、
       最大件数に対する比率でバー表示。下部に「ウォレットねんれい {n}日」
       「プログラム {n}種」
     - TokenList（2 カラムぶち抜き。P6 で実装）

### ステータスバーの順序とラベル
診断画面では RPG 的な英字ラベルを併記する（レーダーチャートのラベルとは
意図的に異なる）:
  1. vitality  HP  たいりょく (vitality)  → secondary 色
  2. strength  ATK きんりょく (strength)  → accent 色
  3. charm     CHA みりょく (charm)       → accent 色
  4. wisdom    DEF かしこさ (wisdom)      → #eef1ff
  5. curiosity SPD こうきしん (curiosity) → secondary 色

バー幅は Math.min(100, 値) パーセント。100 を超える分は★で表現する。
★は '★'.repeat(Math.floor(値 / 100)) を accent 色で値の左に置き、
title 属性に `${n}★ (100ポイント毎)` を設定する。

### デモバッジ
demoLabel があれば画面右上に「デモ: {label}」の amber 色バッジを出す。

### フッター
ShareActions（P7 で実装）と「◀ べつのアドレスをみる」リンク。

## 7. src/app/w/[address]/loading.tsx と error.tsx
ローディングとエラーの境界を用意する。

## 8. src/app/not-found.tsx と src/app/global-error.tsx
ErrorScreen を使った 404 とグローバルエラー。

## 完了条件
- /w/demo:newbie /w/demo:degen /w/demo:og /w/demo:ancient の 4 ページが
  API キーなしで正常表示される
- demo:ancient で Stage 6 の天使の翼と金色装飾が描画される
- 不正なアドレスでエラー画面とメッセージが表示される
- npm run build が通り、本番ビルドでもエラーメッセージが欠落しない
```

**検証コマンド**

```bash
npx tsc --noEmit && npx eslint src && npm run build
# /w/demo:newbie /w/demo:degen /w/demo:og /w/demo:ancient を目視確認
```

---

## P6 — トークンポートフォリオ

> 外部 API のレート制限とデータ品質の罠が集中するフェーズ。フォールバックとキャッシュの指示を省略しないこと。

```text
保有トークンの一覧表示機能を実装してください。

## 1. src/lib/tokens.ts

export interface TokenHolding {
  mint: string;        // SOL 本体は 'native'
  symbol: string; name: string;
  amount: number;      // balance / 10^decimals
  priceUsd: number | null;
  valueUsd: number | null;
  logo: string | null;
  change4hPct: number | null;
}
export const WRAPPED_SOL_MINT = 'So11111111111111111111111111111111111111112';

### normalizeDasAssets(items, nativeBalance): TokenHolding[]（純関数）
- nativeBalance.lamports > 0 なら先頭に SOL を追加
  （mint 'native', symbol 'SOL', name 'Solana', amount = lamports / 1e9）
- items は interface が 'FungibleToken' | 'FungibleAsset' のみ採用
- balance <= 0 は除外
- amount = balance / 10 ** (decimals ?? 0)
- valueUsd の降順でソート（null は -1 扱いで最後尾）

### fetchTokenHoldings(address, apiKey)
heliusRpc で getAssetsByOwner を呼ぶ:
  { ownerAddress, page: 1, limit: 200,
    options: { showFungible: true, showNativeBalance: true, showZeroBalance: false } }
revalidate: 120。

## 2. src/lib/prices.ts

### change4hFromOhlcv(list: number[][]): number | null（純関数）
行は [timestamp, open, high, low, close, volume]。入力順は昇順・降順どちらも
ありうるので、タイムスタンプ降順にソートしてから
最新の終値と 4 本前の終値で ((latest - base) / base) * 100 を返す。
5 本未満、非有限値、base <= 0 なら null。

### selectTopPool(pools, mint, now): PoolChoice | null（純関数）
**重要**: GeckoTerminal のデフォルト順は、捏造された流動性を持つ新規詐欺
プールや、対象 mint が quote 側にあるプール（OHLCV が別トークンを追って
しまう）を上位に出すことがあります。以下で順位付けしてください。
  1. pool_created_at から 3 日以上経過したものを優先
     （該当が 0 件なら全候補を使う）
  2. 対向トークンが信頼できるもの（USDC / USDT / wSOL）を優先
     solana_EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v
     solana_Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB
     solana_So11111111111111111111111111111111111111112
  3. 24h 出来高の降順
戻り値には対象 mint が base 側か quote 側かを side として含め、
OHLCV 取得時の token パラメータに渡すこと。

### fetchChange4h(mint): Promise<number | null>
GeckoTerminal（無料・キー不要）:
  GET /networks/solana/tokens/{mint}/pools?page=1        （revalidate 3600）
  GET /networks/solana/pools/{pool}/ohlcv/hour?aggregate=1&limit=6&token={side}
                                                        （revalidate 300）
どの段階で失敗しても null を返す（例外を投げない）。

### モジュールスコープのキャッシュ
GeckoTerminal はレート制限が厳しいので積極的にキャッシュする:
  プール選定結果: TTL 24 時間
  4h 変動率:      TTL 10 分
※ **null はキャッシュしないこと**。レート制限由来の失敗は次回再試行させる。

### parseBirdeyeChanges(json): Map<string, number | null>（純関数）
success フラグと data オブジェクトを検証し、priceChangePercent が有限数の
場合のみ値を、それ以外は null を入れる。

### fetchChanges4hBirdeye(mints, apiKey): Promise<Map<string, number | null>>
POST https://public-api.birdeye.so/defi/price_volume/multi
  headers: Content-Type, X-API-KEY, x-chain: solana
  body: { list_address: mints.slice(0, 50).join(','), type: '4h' }
最大 50 mint を 1 リクエストで処理する。失敗時は空 Map。

## 3. src/lib/fx.ts
fetchUsdJpy(): GET https://api.frankfurter.app/latest?from=USD&to=JPY
（ECB ベース、無料・キー不要）。revalidate 3600。失敗時は null。

## 4. src/lib/portfolio.ts

export interface TokenPortfolio {
  holdings: TokenHolding[]; usdJpy: number | null; error: string | null;
}

getTokenPortfolio(address):
- デモアドレスなら getDemoHoldings と DEMO_USD_JPY を返す
- HELIUS_API_KEY 未設定なら { holdings: [], usdJpy: null,
  error: 'HELIUS_API_KEY が未設定です' }
- fetchTokenHoldings と fetchUsdJpy を Promise.all
- 表示上限 12 件（MAX_ROWS）
- 4h 変動の付与:
  - BIRDEYE_API_KEY があれば、価格のある全銘柄を 1 リクエストで一括取得
  - なければ GeckoTerminal にフォールバック。**逐次実行**で、かつ
    上位 4 銘柄（MAX_CHANGE_LOOKUPS）のみに限定する
    ※ 並列バーストはレート制限に引っかかるため
- DAS の 'native' は価格 API 向けに WRAPPED_SOL_MINT へ読み替える
- 例外は握りつぶし、error にメッセージを入れて返す
  （**ページ全体をエラーにしない**）

## 5. src/lib/format.ts

formatAmount(n):
  n >= 1_000_000 → compact 記法、小数 2 桁まで
  n >= 1_000     → 小数なし、桁区切り
  n >= 1         → 小数 4 桁まで
  それ未満       → 有効数字 4 桁

formatValue(valueUsd, usdJpy):
  valueUsd が null      → '—'
  usdJpy が null        → USD 表示（1 未満は有効数字 3 桁、他は小数 2 桁固定）
  それ以外              → ¥ 表示。1 未満は有効数字 3 桁、
                          1000 以上は小数なし、100 以上は小数 1 桁、他は 2 桁

## 6. src/components/TokenList.tsx
portfolio を受け取り「もちもの」として表示する。
各行: ロゴ、シンボル、名前、数量（formatAmount）、単価、評価額（formatValue）、
4h 変動率（プラスは accent、マイナスは danger、null は空欄）。
error があればその旨を表示する。

## 7. /w/[address]/page.tsx に組み込む
P5 で仮置きした TokenList を実装済みのものに差し替える。

## テスト要件
- tokens.test.ts:    normalizeDasAssets の除外条件とソート順
- prices.test.ts:    change4hFromOhlcv（昇順・降順・5 本未満・base=0）、
                     selectTopPool（新規プール除外、信頼対向優先、side 判定）、
                     parseBirdeyeChanges
- format.test.ts:    各桁の境界値
- portfolio.test.ts: デモアドレスのスナップショット

## 完了条件
- npx vitest run が全パス
- デモページでトークン一覧が評価額降順に表示される
- 価格 API を全部落としてもページがエラーにならず、変動率だけが空欄になる
```

**検証コマンド**

```bash
npx vitest run && npx tsc --noEmit && npx eslint src
```

---

## P7 — OGP・シェア・エラー画面

```text
シェア機能と OGP カードを実装してください。

## 1. src/app/w/[address]/opengraph-image.tsx
Next.js の動的 OG 画像生成を使い、character.ts のモンスター型ドット絵を
用いたシェアカードを生成する。
- サイズ 1200×630
- NEO-CRT ARCADE の配色（--bg #0b0e1d ベース、accent #62e6a8）
- 表示内容: モンスタードット絵、キャラ名、Lv、ステージ日本語ラベル、
  レア度ラベル、短縮アドレス
- デモアドレスでも動作すること

## 2. src/components/ShareActions.tsx
text を受け取り、X（Twitter）への投稿リンクとリンクコピーを提供する。
レポート画面から渡す文言:
  `ぼくのSolanaウォレットは Lv.${level} [${rarityLabel}] ${stageLabel} だった！ #Solavatar`

## 3. src/app/api/nft/[address]/image/route.tsx
NFT のオンチェーン画像 URI が指す先。アバター画像を動的生成して返す。
※ Next.js 16 では params が Promise なので await すること。

## 4. ErrorScreen / not-found / global-error の仕上げ
P5 で作ったものに、モンスタードット絵とピクセルフレーム意匠を適用して
体裁を整える。

## 完了条件
- /w/demo:degen/opengraph-image が画像を返す
- 各種 OGP デバッガでカードが正しく展開される
- npm run build が通る
```

**検証コマンド**

```bash
npm run build
curl -I http://localhost:3000/w/demo:degen/opengraph-image
```

---

## P8 — NFT ミントと更新

> 最後に置いてある理由：依存が重く、ここで詰まってもここまでのアプリは完全に動く状態で残る。

```text
アバターを Metaplex Core NFT としてミント・更新する機能を実装してください。

## 依存パッケージ
@metaplex-foundation/mpl-core
@metaplex-foundation/umi
@metaplex-foundation/umi-bundle-defaults
@metaplex-foundation/umi-signer-wallet-adapters
@solana/wallet-adapter-base
@solana/web3.js

## セキュリティ上の絶対条件
- **サーバーは秘密鍵・シードフレーズを一切保持しない**
- 署名はすべてクライアント側の Phantom が行う
- HELIUS_API_KEY を NEXT_PUBLIC_ 化しない

## 1. src/lib/nft/config.ts
SOLANA_RPC_URL = process.env.NEXT_PUBLIC_SOLANA_RPC_URL
                 ?? 'https://api.devnet.solana.com'
SOLANA_CLUSTER = process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? 'devnet'

appBaseUrl(): NEXT_PUBLIC_APP_URL ?? (ブラウザなら window.location.origin ?? '')
※ localhost でミントすると URI が localhost を指し、オンチェーンでは成功
  するもののウォレット／マーケットプレイスから画像を取得できません。
  デプロイ後は NEXT_PUBLIC_APP_URL を必ず設定する旨をコメントに明記すること。

explorerAddressUrl(address):
  `https://explorer.solana.com/address/${address}?cluster=${SOLANA_CLUSTER}`

## 2. src/components/wallet/usePhantom.ts と WalletProvider.tsx
Phantom の接続状態をアプリ全体で一貫して扱う Context Provider と
カスタムフック。
- getPhantomProvider(): window.phantom?.solana を返す（未インストールなら null）
- PhantomProvider 型: publicKey と signTransaction / signAllTransactions を持つ
  （wallet-adapter の署名インターフェースと構造的に互換）
- useWallet(): { connectedAddress, connect, disconnect }

## 3. src/lib/nft/metadata.ts

buildNftMetadata(report, origin): NftMetadata
{
  name: charData.name,
  symbol: 'SOLAV',
  description: `Solavatar — Solanaウォレット ${address} のオンチェーン活動から生まれたピクセルアバター。ステージ: ${STAGE_LABELS[stageName]} / レア度: ${rarityLabel}`,
  image: `${origin}/api/nft/${encodeURIComponent(address)}/image`,
  external_url: `${origin}/w/${encodeURIComponent(address)}`,
  attributes: [
    Level, Stage, Rarity, Class, Element, STR, CHA, VIT, WIS, CUR
  ]
}
Class と Element は generateCharacterData(address, stats.stage) から取る。

## 4. src/app/api/nft/[address]/route.ts
GET で buildNftMetadata の結果を返す。origin は new URL(req.url).origin。
Cache-Control: public, max-age=300。
ReportError はその status で返す。

## 5. src/lib/nft/mint.ts

mintAvatarNft(provider, address): Promise<{ signature, assetAddress }>
1. `${appBaseUrl()}/api/nft/${encodeURIComponent(address)}` を
   cache: 'no-store' で取得
   ※ NFT が指すのと同じ JSON を単一の情報源にするため
2. createUmi(SOLANA_RPC_URL).use(mplCore()) を作り、
   createSignerFromWalletAdapter(provider) を signerIdentity に設定
3. **プリフライト残高チェック**: umi.rpc.getBalance が
   5_000_000 lamports（0.005 SOL）未満なら、トランザクションを組む前に
   日本語エラーを throw する
   「ウォレットのSOL残高が不足しています（クラスタ: {cluster}）。
     ミントには約0.005 SOL必要です。入金してから再試行してください。」
4. generateSigner で新規アセットを作り、create() で name / uri /
   Attributes プラグイン（trait_type→key, value→String 化）を設定して
   sendAndConfirm
5. 署名は base58.deserialize(result.signature)[0] で文字列化して返す

## 6. src/lib/nft/update.ts

updateAvatarNft(provider, address, assetAddress)
1. メタデータを再取得（cache: 'no-store'）
2. **プリフライト残高チェック**: 1_000_000 lamports（0.001 SOL）未満なら
   throw（更新用の文言で）
3. fetchAsset で現アセットを取得
4. update()（name と uri）に updatePlugin()（Attributes 差し替え）を
   .add() でつなぎ、**1 トランザクション＝署名 1 回**で完了させる
   ※ uri も更新することで、localhost でミントした NFT をデプロイ後に
     修復できる
5. { signature, assetAddress, newName } を返す

接続ウォレットがアセットの update authority（= ミントした本人）である
必要がある。

## 7. src/lib/nft/assets.ts

isAvatarAssetUri(uri, address): boolean（純関数）
  uri.endsWith(`/api/nft/${encodeURIComponent(address)}`)
  ※ オリジン（localhost か本番 URL か）に依存せず判定できること

findAvatarAsset(owner, address): Promise<OwnedAvatarAsset | null>
  fetchAssetsByOwner（GPA ベースのオーナースキャン、DAS 不要）で走査し、
  isAvatarAssetUri にマッチする最初の 1 件を返す。クライアント専用。

## 8. src/components/MintButton.tsx（Client Component）

props: { address, demoMode }

### 状態遷移
  demoMode                    → null を返す（何も描画しない）
  未接続                      → 「🔑 右上の「CONNECT」からウォレットを挿すと、
                                 ミント状態を確認できます」
  接続済み・所有者でない      → 「このアバターの持ち主のウォレットを接続すると
                                 ミントできます（自分のアバターのみミント可能）。」
  所有者・判定中              → 「ミント状況を確認中…」
  所有者・未ミント            → 「⚡ このアバターをNFTにミント」ボタン
  所有者・ミント済み          → Explorer リンク ＋
                                 「🔄 NFTを最新ステータスに更新」ボタン
  処理中                      → ボタンを disabled にして
                                 「⏳ ミント中…（Phantomで承認してください）」

所有者判定は connectedAddress === address。

### ミント済み判定のキャッシュ
lookup 結果は `${connectedAddress}/${address}` のキーでタグ付けし、
ウォレットを切り替えたら再判定されるようにする。
undefined = 未判定 / null = 未ミント / オブジェクト = ミント済み。
**スキャンに失敗した場合はミント可能状態として扱う**（ユーザーを
ブロックしないため）。

### mainnet-beta の警告
SOLANA_CLUSTER === 'mainnet-beta' のとき常時表示:
「⚠ メインネットです。ミントには実費（約0.004 SOL + 手数料）がかかります。」

### エラーメッセージの翻訳
生のチェーンエラーをユーザー向けに変換する:
  'no record of a prior credit' を含む
    → 「SOL残高がありません（クラスタ: {cluster}）。ウォレットに入金してください。」
  'User rejected' を含む → 「Phantomで承認がキャンセルされました。」
  'blockhash' を含む     → 「時間切れです。もう一度お試しください。」
  その他                 → 生メッセージをそのまま

### ヘッダー表示
「MINT AS NFT — Metaplex Core / {cluster}」（font-arcade, 10px, muted）

## 9. Navbar にウォレット接続ボタンを組み込む
CONNECT / 接続中は短縮アドレス表示とドロップダウン（切断）。z-40。

## 10. /w/[address]/page.tsx に MintButton を組み込む
左カラムの AvatarDisplay の下。demoMode={demoLabel !== null} を渡す。

## テスト要件
- nft/metadata.test.ts: buildNftMetadata の出力（attributes の 10 項目、
  URI のエンコード）
- nft/assets.test.ts:   isAvatarAssetUri がオリジン非依存で判定すること

## 完了条件
- npx vitest run が全パス
- devnet で Phantom 接続 → 自分のアドレスのページでのみミントボタンが出る
- 他人のページでは案内文が出る
- 残高不足時、トランザクション送信前に日本語エラーが返る
- ミント後に再読み込みすると「ミント済み」と判定され、更新ボタンが出る
- 更新後、オンチェーンの name と Attributes が現在のステータスに一致する
```

**検証コマンド**

```bash
npx vitest run && npx tsc --noEmit && npx eslint src && npm run build
# devnet で Phantom を接続し、ミント → 更新の一連を実機確認
```

---

## 最終検証

全フェーズ完了後、以下をすべて通すこと。

```bash
npx vitest run        # ユニットテスト
npx tsc --noEmit      # 型チェック
npx eslint src        # 静的解析
npm run build         # 本番ビルド
```

### 受け入れチェックリスト

| ID | 基準 | 確認 |
|---|---|---|
| AC-1 | API キーなしでデモ 4 ページが表示される | ☐ |
| AC-2 | `demo:ancient` が Stage 6 に到達し、翼と金色装飾が出る | ☐ |
| AC-3 | 同一アドレスの再読み込みでアバターが完全一致する | ☐ |
| AC-4 | 不正アドレスのエラーメッセージが本番ビルドでも残る | ☐ |
| AC-5 | 100 超のステータスに★が付き、レア度が変わる | ☐ |
| AC-6 | トークン一覧が評価額降順・最大 12 件で表示される | ☐ |
| AC-7 | 価格 API 全滅でもページが落ちない | ☐ |
| AC-8 | 自分のページでのみミントボタンが出る | ☐ |
| AC-9 | 残高不足が送信前に日本語で返る | ☐ |
| AC-10 | ミント済み判定がオリジン非依存で動く | ☐ |
| AC-11 | 更新後の name と Attributes が現ステータスと一致する | ☐ |
| AC-12 | OGP 画像が生成され、X でカードが展開される | ☐ |

---

## トラブルシューティング

| 症状 | 原因と対処 |
|---|---|
| アバターが読み込みのたびに変わる | `generateCharacterData` の乱数消費順が仕様とずれている。Stage 6 で `rand()` の呼び出しを飛ばしていないか確認する（結果の上書きは可、呼び出しの省略は不可） |
| 本番でエラーメッセージが「An error occurred」になる | Server Component で `throw` している。`ErrorScreen` を `return` する形に直す |
| 4h 変動が全部空欄 | GeckoTerminal のレート制限。`BIRDEYE_API_KEY` を設定するか、`MAX_CHANGE_LOOKUPS` をさらに絞る |
| 変動率が明らかにおかしい銘柄がある | `selectTopPool` の side 判定漏れ。mint が quote 側のプールを選ぶと別トークンの値動きを追ってしまう |
| Phantom で NFT 画像が表示されない | `NEXT_PUBLIC_APP_URL` が未設定で URI が localhost を指している。設定後、更新機能で URI を修復できる |
| ミントが `no record of a prior credit` で失敗 | 対象クラスタでの SOL 残高不足。devnet なら faucet で入手する |
| ミント済みなのに再ミントを促される | `isAvatarAssetUri` の判定か `fetchAssetsByOwner` のスキャンが失敗している。スキャン失敗時はミント可能扱いになる仕様 |
