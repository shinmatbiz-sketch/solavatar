# SolPet (solpet-agwork) リファクタリング計画書

対象: `D:\Dev\solpet-agwork`（以下、パスはすべてこのリポジトリルートからの相対パス）

この計画書は「計画書とコードだけを渡された実行者が、迷わず安全に作業を完遂できること」を目標に書かれている。実行者はこの文書以外の文脈を持たない前提で、背景・判断理由・完了条件をすべて明記する。

---

## 1. 現状理解（実行者への文脈共有）

### 1.1 プロダクト概要

Solana アドレスを入力すると、オンチェーン活動（tx数・スワップ・NFT・ステーキング等）からピクセルキャラクターが生成され「育つ」Next.js 16 アプリ。読み取り専用で、ウォレット接続・署名は一切ない。`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient` の4つのデモアドレスは API キーなしで動く。

**重要な背景**: このリポジトリは `D:\Dev\solpet`（オリジナル）のフォークに、別の AI がアバター生成機能（Minecraft スキン生成・オーラエフェクト等）を追加したもの。その際に進化ステージが8段階→7段階に変更されたが、テストは旧8段階のまま放置されており、**ベースラインで既にテストが4件失敗している**。オリジナル側 `D:\Dev\solpet` には一切触らないこと。

### 1.2 構造マップ

```
src/
├── app/
│   ├── layout.tsx              ルートレイアウト（DotGothic16フォント読み込み）
│   ├── page.tsx                ホーム: アドレス入力 + デモカード4枚
│   ├── globals.css             全スタイル（glow-* 等の動的クラスを含む。※触るの禁止、§4参照）
│   ├── not-found.tsx           404（character.ts の卵SVG使用）
│   ├── global-error.tsx        ルートエラー境界
│   ├── avatar/page.tsx         スキン生成ツールページ（AvatarGenerator を表示）
│   ├── preview/page.tsx        オーラエフェクト20パターンのプレビューページ
│   ├── api/wallet/[address]/route.ts   getWalletReport の JSON API
│   └── w/[address]/
│       ├── page.tsx            メイン診断ページ（315行。キャラ+ステータス+活動+トークン）
│       ├── opengraph-image.tsx OGPカード（character.ts のピクセルを使用）
│       ├── loading.tsx / error.tsx   スケルトン / セグメントエラー境界
├── components/
│   ├── AddressForm.tsx         アドレス入力フォーム（client）
│   ├── AvatarDisplay.tsx       ★508行。w ページ用キャンバスアニメ（背景・パーティクル・翼・DL）
│   ├── AvatarGenerator.tsx     ★653行。/avatar ページ用。AvatarDisplay とほぼ同一の描画コードを重複保持
│   ├── CharacterDisplay.tsx    ☠ どこからも import されていない（旧UIの残骸）
│   ├── CharacterDownload.tsx   ☠ どこからも import されていない（旧UIの残骸）
│   ├── TokenList.tsx / MonthlyChart.tsx / RadarChart.tsx / ShareActions.tsx
└── lib/                        純関数中心。*.test.ts が併設（Vitest）
    ├── types.ts                TxRecord / WalletMetrics / WalletStats / Stage(0-6) 等
    ├── helius.ts               Helius API クライアント（tx履歴 + 署名数カウント）
    ├── metrics.ts              tx履歴 → 指標集計 / サンプル外挿 / 月次系列
    ├── scoring.ts              指標 → ステータス・ステージ(0-6)・レアリティ・primaryStat
    ├── character.ts            ★モンスター系ピクセルSVG（12/16px、マスク8種）。OGP と 404 で使用
    ├── skinGenerator.ts        ★835行。人型アバター系（64x64 Minecraftスキン + 16x32正面SVG）。メインUIで使用
    ├── tokens.ts / prices.ts / portfolio.ts   トークン残高・価格・4h変動
    ├── fixtures.ts             デモデータ（決定論的）
    ├── report.ts               getWalletReport（全部を束ねる入口）
    ├── labels.ts               日本語ラベル定義
    └── format.ts               金額フォーマット
```

**2系統のキャラ生成器が併存している**（これは仕様。統合しない）:
- `character.ts` = モンスター型。`report.characterSvg`（API レスポンス）、OGP 画像、404 ページで使用。
- `skinGenerator.ts` = 人型アバター。ホーム・/w・/avatar・/preview のメイン表示で使用。

### 1.3 データフロー

```
/w/[address]/page.tsx
  ├─ getWalletReport(address)           [report.ts]
  │    ├─ demo → fixtures.ts / 実アドレス → helius.ts (fetchTxHistory + fetchTxCount)
  │    ├─ aggregateMetrics + scaleMetrics [metrics.ts]
  │    ├─ computeStats → stats.stage(0-6), rarity, primaryStat [scoring.ts]
  │    └─ generateCharacterSvg [character.ts]（ページでは未使用、APIレスポンス用）
  ├─ getTokenPortfolio(address)         [portfolio.ts → tokens.ts + prices.ts]
  ├─ generateCharacterData(decoded)     [skinGenerator.ts] ※stage未指定=6
  └─ <AvatarDisplay skinPixels stage={stats.stage} ... />
```

### 1.4 確認済みベースライン（2026-07-19 計測）

| 項目 | コマンド | 結果 |
|---|---|---|
| テスト | `npx vitest run` | **4 failed** / 54 passed（失敗は全て `src/lib/scoring.test.ts`） |
| 型 | `npx tsc --noEmit` | エラー 0 |
| Lint | `npx eslint src` | **11 errors / 12 warnings**（内訳は R-04 参照） |
| ビルド | `npm run build` | 未計測（`.next/` の更新時刻から直近で成功していた形跡あり。R-00 で実測して記録すること） |
| Git | `git log --oneline` | コミットは `891e2a6 Initial commit from Create Next App` の1件のみ。**アプリ本体のコードはすべて未コミット**（modified + untracked） |

テスト失敗の原因: `scoring.ts` は7段階制（STAGE_NAMES: novice/expert/master/hyper/legend/mythic/ancient、STAGE_THRESHOLDS: [5,50,110,135,160,185]、最大 stage 6）だが、`scoring.test.ts` は旧8段階制（egg/hatchling/adult/…、閾値210で stage 7）を期待している。**ユーザー決定: 現行コードの7段階制を正とし、テストを更新する**（8段階に戻さない）。

### 1.5 発見した問題の全体像

| # | 問題 | 対応項目 |
|---|---|---|
| 1 | テスト4件がフォーク前の仕様のまま失敗（ベースライン赤） | R-01 |
| 2 | `CharacterDisplay.tsx` / `CharacterDownload.tsx` が完全に未使用 | R-03 |
| 3 | 未使用の import・変数が7箇所（lint warning） | R-03 |
| 4 | lint error 11件（prefer-const、as any、effect内setState等） | R-04 |
| 5 | `fnv1a` / `mulberry32` が character.ts / skinGenerator.ts / fixtures.ts に三重複 | R-05 |
| 6 | `BASE58_ADDRESS` 正規表現が report.ts と AddressForm.tsx に二重複 | R-06 |
| 7 | 64x64スキン→16x32正面ビューの座標マッピング（約90行）が **3箇所に完全重複**（skinGenerator.generateAvatarSvg / AvatarDisplay / AvatarGenerator） | R-07 |
| 8 | 背景グラデ・パーティクル・翼・ダウンロード処理（約250行）が AvatarDisplay / AvatarGenerator に重複。色直値も散在 | R-08 |
| 9 | **バグ**: `generateCharacterData()` の呼び出し元がどこも実 stage を渡さず（デフォルト6）、全ウォレットが「金色の天使 ArkAngel」になる。属性・クラス別の外見/ストーリー生成コード（CLASSES/ELEMENTS/STORIES/SKILLS、約300行）が実行時に死んでいる。さらに `generateAvatarSvg` は受け取った stage を内部の `generateCharacterData` に渡し忘れている（skinGenerator.ts:721） | R-09（ユーザー決定: 修正する） |
| 10 | /w ページのステータスバー4本がコピペ構造 | R-10 |
| 11 | README がフォーク前の仕様のまま（閾値 5/20/50・4段階と記載。実際は 5/50/110/135/160/185・7段階。メインビジュアルの説明も古い） | R-11 |

**修正しない既知の不整合**（§4「やらないこと」も参照）:
- `character.ts` の `MASKS` は8種（EGG〜ANCIENT）あり、最大 stage 6 の現行 scoring からは8番目（金色の ANCIENT マスク）に到達しない。ただし character.ts 単体では stage 0-7 を仕様としてテスト済みのため**温存する**。
- `skinGenerator.ts:312` の `element === 'Cyborg'` 比較は常に false（Cyborg は element でなく class）。R-09 のスコープ外とし、動作に影響しないためそのまま。
- `opengraph-image.tsx` の catch-all な例外握りつぶし（フォールバック表示として意図的）。

---

## 2. 項目0（R-00）: 安全網の構築 — 最初に必ず実行

### R-00-a: 作業前コミットとブランチ作成

現状、アプリ本体のコードが**一切コミットされていない**。何よりも先にスナップショットを取る。

```powershell
cd D:\Dev\solpet-agwork

# 1. .env が誤って含まれないことを確認（.gitignore の .env* で除外されているはず）
git status --short   # 出力に .env が現れないことを目視確認。現れたら中断して報告

# 2. ベースラインコミット（main 上）
git add -A
git commit -m "checkpoint: pre-refactor baseline (app code as-is, 4 known test failures)"

# 3. 作業ブランチ
git switch -c refactor/cleanup
```

**完了条件**: `git log --oneline` に checkpoint コミットが表示され、`git status` がクリーン、現在ブランチが `refactor/cleanup`。

### R-00-b: ベースライン実測の記録

以下を実行し、結果をコミットメッセージ等ではなくローカルメモ（例: `plan/refactor-baseline.txt` を新規作成してコミット）に記録する:

```powershell
npx vitest run        # 期待: Tests 4 failed | 54 passed。失敗が scoring.test.ts の4件のみであること
npx tsc --noEmit      # 期待: エラー 0
npx eslint src        # 期待: 11 errors / 12 warnings
npm run build         # 期待: 成功。失敗した場合はログを記録し、作業を中断して報告
```

`npx vitest run` の失敗が scoring.test.ts の4件以外にも出る場合、この計画の前提が崩れているので**中断して報告**。

**完了条件**: 4コマンドの結果が上記期待と一致（build は成功すること）。記録ファイルをコミット。

### R-00-c: 特性テストの方針（この時点では読むだけ）

既存の `src/lib/*.test.ts` が純関数の安全網としてほぼ機能している。不足しているのは「skinGenerator の出力の固定」で、これは R-02 で追加する。UI コンポーネント（canvas 描画）は自動テスト不可のため、R-07/R-08 では「抽出した純関数のスナップショット一致 + ブラウザ目視」で担保する。目視確認の手順は各項目に記載した。

---

## 3. 作業項目リスト（実行順）

> 共通ルール: 1項目 = 1コミット。各項目の最後に必ず `npx vitest run` と `npx tsc --noEmit` を実行し、完了条件をすべて満たしてからコミットする。満たせない場合は `git restore .`（未コミットなら）または `git reset --hard HEAD~1`（コミット済みなら）で戻し、中断して報告する。

---

### R-01: scoring.test.ts を現行7段階仕様へ更新（ベースラインを緑にする）

- **対象**: `src/lib/scoring.test.ts`（23〜102行の4テスト）、`src/lib/fixtures.ts:72-73`（コメントのみ）
- **問題**: テストがフォーク前の8段階制を期待しており4件失敗。以降の全項目で「テスト全緑」を完了条件にするため、最初に直す。
- **どう変えるか**（現行コード `src/lib/scoring.ts` を正とする。コード側は1文字も変えない）:
  - `'empty wallet is a level-0 egg...'`: `expect(s.stageName).toBe('egg')` → `toBe('novice')`
  - `'stage boundaries follow the 8-stage ladder'`: テスト名を `'stage boundaries follow the 7-stage ladder'` に変更。`stageFromTotal(209)).toBe(6)` は正しいので残し、`stageFromTotal(210)).toBe(7)` の行を `stageFromTotal(210)).toBe(6)`（上限は6のまま）に変更。コメント（`// 古代神話種 ≈×100,000〜` 等）は現行 STAGE_LABELS（初心者/専門家/師範/超越者/伝説/神話/古代神話）に合わせて更新。
  - `'a ×100,000-scale wallet reaches the ancient stage'`: `expect(s.stage).toBe(7)` → `toBe(6)`。`stageName` は `'ancient'` のままで正しい（7段階制でも最上位名は ancient）。
  - `'a ×1 fully saturated wallet is an adult, not beyond'`: テスト名を `'... is a master, not beyond'` へ、`toBe('adult')` → `toBe('master')`。
  - `src/lib/fixtures.ts` 72行目付近のコメント `「Totals land ≈226 → 古代神話種 (stage 7)」` → `(stage 6)` に修正（コメントのみ、コード不変）。
- **完了条件**: `npx vitest run` → **58 tests 全緑（0 failed）**。`git diff` に `src/lib/scoring.ts` への変更が含まれないこと。
- **リスク/戻し方**: リスクほぼゼロ（テストとコメントのみ）。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-00

---

### R-02: skinGenerator の特性テスト（スナップショット）追加

- **対象**: `src/lib/skinGenerator.test.ts`（追記）
- **問題**: R-05/R-07 で skinGenerator の内部を動かすが、現状のテストは「決定論的か」「別アドレスで変わるか」しか見ておらず、**出力そのもの**を固定していない。リファクタで1ピクセルでも変わったら検知できる網が要る。
- **どう変えるか**: 既存の `src/lib/skinGenerator.test.ts` に以下の describe を追記する（そのまま使ってよい）:

```ts
describe('characterization snapshots (freeze current output)', () => {
  const ADDR = 'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK';
  const ADDR2 = 'demo:degen';

  test.each([0, 2, 4, 6, 7])('generateAvatarSvg(%i) output is frozen', (stage) => {
    expect(generateAvatarSvg(ADDR, stage)).toMatchSnapshot();
  });

  test('generateAvatarSvg for a second address is frozen', () => {
    expect(generateAvatarSvg(ADDR2, 6)).toMatchSnapshot();
  });

  test('generateCharacterData metadata is frozen (default stage)', () => {
    const d = generateCharacterData(ADDR);
    expect({
      name: d.name, className: d.className, element: d.element,
      personality: d.personality, stats: d.stats, skill: d.skill, colors: d.colors,
    }).toMatchSnapshot();
  });

  test('generateCharacterData metadata is frozen (stage 3)', () => {
    const d = generateCharacterData(ADDR, 3);
    expect({
      name: d.name, className: d.className, element: d.element,
      personality: d.personality, colors: d.colors,
    }).toMatchSnapshot();
  });
});
```

  import 行に `generateAvatarSvg` を追加すること。初回実行でスナップショットが `src/lib/__snapshots__/` に生成される。
  **このスナップショットは R-09 で意図的に更新するまで凍結**。R-03〜R-08 で変化したら、それはリグレッションである。
- **完了条件**: `npx vitest run` 全緑（新規スナップショット生成を含む）。`git status` でスナップショットファイルがコミットに含まれていること。
- **リスク/戻し方**: リスクなし（テスト追加のみ）。`git reset --hard HEAD~1`。
- **依存**: R-01

---

### R-03: デッドコード削除（未使用コンポーネント・未使用変数）

- **対象**:
  - 削除: `src/components/CharacterDisplay.tsx`、`src/components/CharacterDownload.tsx`（全体。どこからも import されていないことは確認済み）
  - `src/app/page.tsx:9`: 未使用 import `STAGE_LABELS` を削除
  - `src/app/w/[address]/page.tsx`: 11行目 import の `STAT_AXES` を削除 / 66行目の分割代入から `characterSvg` を外す（`const { metrics, stats, demoLabel } = report;`）/ 69行目 `const nextThreshold = ...` の行を削除
  - `src/components/AvatarGenerator.tsx:25`: `const [activeTab, setActiveTab] = ...` の行を削除（'avatar' | 'skin' タブは実装されていない）
  - `src/lib/skinGenerator.ts:294`: `const currentElement = ...` の行を削除（どこからも参照なし）
  - `src/components/AvatarDisplay.tsx`: Props から `address` と `className` を削除（interface とデストラクチャの両方）。呼び出し元 `src/app/w/[address]/page.tsx` の `<AvatarDisplay address={decoded} ... className={charData.className}` の2属性も削除
- **注意**: `report.ts` の `characterSvg` フィールド自体は削除**しない**（API `/api/wallet/[address]` のレスポンス契約であり、OGP とは別に外部から使われうる）。w ページの未使用な分割代入だけ外す。
- **完了条件**: `npx vitest run` 全緑（スナップショット不変）/ `npx tsc --noEmit` 0 / `npx eslint src` の warning が 12→5 以下に減少（no-page-custom-font ×2 と exhaustive-deps 1件は残ってよい。R-04 で対応）/ `npm run build` 成功。
- **リスク/戻し方**: 「実は使われていた」リスク → tsc とビルドが検知する。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-02

---

### R-04: lint エラーの機械的解消（挙動不変）

- **対象**: `src/components/AvatarDisplay.tsx`、`src/components/AvatarGenerator.tsx`
- **問題**: eslint error 11件。内訳:
  - `prefer-const` ×6（両ファイルのパーティクル変数 `px/pVx/pAngle/pRadius`）
  - `@typescript-eslint/no-explicit-any` ×3（`particles.push({...} as any)`、`const p = particles[i] as any`）
  - AvatarGenerator の effect 内同期 setState と、宣言前の `handleGenerate` 参照 ×2
- **どう変えるか**:
  1. **prefer-const**: `let px = ...` → 再代入している分岐があるものは let のまま、無いものだけ const 化。eslint の指摘行（AvatarDisplay 106-107、AvatarGenerator 122,126-128）に従う。
  2. **as any 排除**: 両ファイルのローカル `interface Particle` を統一形に拡張し、キャストを消す:
```ts
interface Particle {
  x: number; y: number; size: number;
  vy: number; vx: number;
  color: string; life: number; maxLife: number;
  angle: number; radius: number;
}
```
     `particles.push({...})` で全フィールドを明示的に渡し、`const p = particles[i];`（キャストなし）にする。ロジックは一切変えない。
  3. **AvatarGenerator の mount 処理**（32-45行）: 現在は「マウント時に setAddress + 600ms 後に生成」。同じ見た目のまま次の形に変える:
```tsx
const DEFAULT_ADDR = 'SolPetPlayDeterminismAddr1111111111111111';

export function AvatarGenerator() {
  const [address, setAddress] = useState(DEFAULT_ADDR);   // 初期値で直接セット
  const [charData, setCharData] = useState<CharacterData | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);  // 初回は生成中で開始
  // ...
  useEffect(() => {
    const t = setTimeout(() => {
      setCharData(generateCharacterData(DEFAULT_ADDR, 6));
      setIsGenerating(false);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  const handleGenerate = (targetAddr = address) => { /* 既存のまま（ボタン用） */ };
```
     これで「effect 内同期 setState」「宣言前参照」「exhaustive-deps warning」がすべて解消する。見た目は同じ（初期表示 600ms 後にデフォルトアドレスのカードが出る）。
- **完了条件**: `npx eslint src` → **errors 0**。warnings は `no-page-custom-font` ×2（layout.tsx / global-error.tsx。フォント読み込み方式の変更は仕様変更なので触らない）のみ。`npx vitest run` 全緑 / `npm run build` 成功 / ブラウザ目視: `npm run dev` で `/avatar` を開き、約0.6秒後にデフォルトアドレスのカードが自動表示され、Generate ボタン・🎲 Random も従来どおり動くこと。
- **リスク/戻し方**: AvatarGenerator の初期化変更で初回表示が変わるリスク → 目視確認で担保。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-03

---

### R-05: 乱数・ハッシュユーティリティの一元化（rng.ts 新設）

- **対象**: 新規 `src/lib/rng.ts` / `src/lib/character.ts:146-166` / `src/lib/skinGenerator.ts:39-59` / `src/lib/fixtures.ts:258-267`
- **問題**: `fnv1a`（FNV-1a ハッシュ）と `mulberry32`（PRNG）が3ファイルに逐語コピーされている。実装がズレたら同一アドレス→同一キャラの決定論が壊れる。
- **どう変えるか**:
  1. `src/lib/rng.ts` を新規作成し、character.ts にある実装（コメント含めそのまま）を移す:
```ts
/** FNV-1a 32-bit hash of a string. */
export function fnv1a(str: string): number { /* character.ts:147-154 のまま */ }

/** mulberry32 PRNG — deterministic from seed. */
export function mulberry32(seed: number): () => number { /* character.ts:157-166 のまま */ }
```
  2. `character.ts` / `skinGenerator.ts` からローカル定義を削除し `import { fnv1a, mulberry32 } from './rng';` に置換。
  3. `fixtures.ts` はローカル `mulberry32` のみ持つ（fnv1a なし、シードは独自計算）→ ローカル定義を削除し `import { mulberry32 } from './rng';` に置換。シード計算 `[...address].reduce(...)` はそのまま。
  - **3実装はバイト単位で同一であることを確認済み**だが、実行者も置換前に diff で同一性を確認すること（万一違ったら中断して報告）。
- **完了条件**: `npx vitest run` 全緑 — 特に R-02 のスナップショットと character.test.ts の決定論テストが**無変更で**通ること（= シード互換が保たれた証明）。`npx tsc --noEmit` 0 / `npm run build` 成功。
- **リスク/戻し方**: 実装差異があれば全キャラの見た目が変わる → スナップショットが即検知。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-02（スナップショットが安全網）

---

### R-06: BASE58_ADDRESS 正規表現の一元化

- **対象**: 新規 `src/lib/address.ts` / `src/lib/report.ts:13` / `src/components/AddressForm.tsx:6`
- **問題**: 同一の正規表現 `/^[1-9A-HJ-NP-Za-km-z]{32,44}$/` が server 側（report.ts、export 済み）と client 側（AddressForm.tsx、ローカル定義)に二重定義。片方だけ直すと入力検証とサーバ検証がズレる。report.ts を client component から import するとサーバ用コードがバンドルに混ざるため、依存のない小さなモジュールに切り出す。
- **どう変えるか**:
  1. `src/lib/address.ts` 新規作成:
```ts
/** Solana Base58 address (32-44 chars, no 0/O/I/l). */
export const BASE58_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
```
  2. `report.ts`: 13行目のローカル定義を `export { BASE58_ADDRESS } from './address';` に置き換える（再エクスポートを残すことで `report.ts` から import している既存コードがあっても壊れない。report.ts 内部でも使っているので、ファイル内では `import { BASE58_ADDRESS } from './address';` + 使用箇所そのまま、が最も単純）。
  3. `AddressForm.tsx`: ローカル定義を削除し `import { BASE58_ADDRESS } from '@/lib/address';`。
- **完了条件**: `npx vitest run` 全緑 / `npx tsc --noEmit` 0 / `npm run build` 成功 / 目視: ホームで不正アドレス（例: `abc`)を送信 →「Solanaアドレスの形式が正しくありません」が表示され、`demo:degen` 入力 → 遷移すること。
- **リスク/戻し方**: 低。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-03

---

### R-07: 16x32 正面ビュー座標マッピングの一元化（三重複の解消）

- **対象**: `src/lib/skinGenerator.ts`（`generateAvatarSvg` 内 739-819行）/ `src/components/AvatarDisplay.tsx`（295-413行）/ `src/components/AvatarGenerator.tsx`（236-354行）
- **問題**: 「64x64 スキンのどの座標が 16x32 正面ビューのどのピクセルに対応するか + オーバーレイ（帽子/ジャケット/袖/ズボン）が stage いくつで解禁されるか」というロジック（約80行）が3箇所に逐語コピーされている。座標や解禁 stage（2/4/6 の直値）を1箇所変えると他とズレる。
- **どう変えるか**:
  1. `src/lib/skinGenerator.ts` に以下を追加（既存 `generateAvatarSvg` の内部ロジックを移設する。新規に書き起こすのではなく、既存コードの分岐構造をそのまま関数化すること）:
```ts
/** Overlay parts unlock at these stages (limbs=sleeves+pants). */
export const OVERLAY_UNLOCK = { limbs: 2, jacket: 4, hat: 6 } as const;

/**
 * Compose the 16x32 front view from a 64x64 skin.
 * Returns view[y][x] = Color (a>0) or null (transparent).
 * Single source of truth shared by SVG rendering and canvas components.
 */
export function computeFrontView(
  skinPixels: number[],
  stage: number,
): (Color | null)[][] {
  const getSkinPixel = (sx: number, sy: number): Color => { /* 既存 724-735 行を移設 */ };
  const view: (Color | null)[][] = [];
  for (let ay = 0; ay < 32; ay++) {
    const row: (Color | null)[] = [];
    for (let ax = 0; ax < 16; ax++) {
      // 既存 generateAvatarSvg の head/torso/arms/legs 分岐（743-819行）をそのまま移設。
      // `stage >= 6` → `stage >= OVERLAY_UNLOCK.hat`、`>= 4` → `.jacket`、`>= 2` → `.limbs` に置換。
      // pixelColor.a > 0 ? row.push(pixelColor) : row.push(null)
    }
    view.push(row);
  }
  return view;
}
```
  2. `generateAvatarSvg` は `computeFrontView(charData.skinPixels, stage)` を呼んで rects を組み立てる形に縮小（`x="${ax + 8}"` の8pxセンタリングオフセットは維持）。
  3. `AvatarDisplay.tsx` / `AvatarGenerator.tsx` の描画ループ: `getSkinPixel` 定義と ay/ax の分岐全体を削除し、次に置換:
```ts
const view = computeFrontView(skinPixels, stage);   // AvatarGenerator は stage 6 固定のまま
for (let ay = 0; ay < 32; ay++) {
  for (let ax = 0; ax < 16; ax++) {
    const c = view[ay][ax];
    if (!c) continue;
    ctx.fillStyle = colorToStyle(c);
    ctx.fillRect(offsetX + ax * scale, offsetY + ay * scale, scale, scale);
  }
}
```
     注意: `view` の計算は毎フレーム不要（skinPixels と stage が不変なら不変）。`render` ループの**外**（useEffect 冒頭）で1回だけ計算すること。これは挙動不変の純粋な高速化。
- **完了条件**: `npx vitest run` 全緑 — **R-02 スナップショットが1バイトも変わらないこと**（変わったら移設ミス。`-u` で更新してはならない）。`npx tsc --noEmit` 0 / `npm run build` 成功 / 目視: `/w/demo:degen`（キャラ表示・上下バウンス）、`/w/demo:ancient`（翼・羽根パーティクル）、`/avatar`（生成カード）が従来どおり描画されること。
- **リスク/戻し方**: 座標移設のミス → スナップショットが SVG 側を、目視が canvas 側を検知。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-02、R-04（対象ファイルの lint が済んでいること）

---

### R-08: アバターキャンバス描画の共通化（背景・パーティクル・翼・DL処理）

- **対象**: 新規 `src/components/avatarCanvas.ts` / `src/components/AvatarDisplay.tsx` / `src/components/AvatarGenerator.tsx`
- **問題**: 背景グラデーション（element 別の色直値）、グリッド線、パーティクル生成・更新、天使の翼、PNG ダウンロード2種が両コンポーネントにほぼ逐語コピー（合計約250行の重複）。AvatarGenerator 側は stage=6 固定なので分岐が少ないだけで、共通部分は同一。
- **どう変えるか**: `src/components/avatarCanvas.ts` を新規作成し、以下を移設する。**AvatarDisplay 側の実装を正**として移し、AvatarGenerator はそれを呼ぶ形にする（AvatarGenerator の描画は AvatarDisplay の stage=6 パスと同一であることを確認済み）:
```ts
import { colorToStyle, computeFrontView, type Color } from '@/lib/skinGenerator';

/** element 名 → 背景グラデの [start, end]。Angel は白金。未知の element は Glitch 扱い */
export function elementGradient(element: string): [string, string] {
  if (element.startsWith('Angel')) return ['#ffffff', '#fbbf24'];
  if (element === 'Cyber') return ['#0f172a', '#0891b2'];
  if (element === 'Void') return ['#1e1b4b', '#6d28d9'];
  if (element === 'Inferno') return ['#450a0a', '#c2410c'];
  if (element === 'Solana') return ['#022c22', '#14f195'];
  return ['#000000', '#4c0519']; // Glitch / fallback
}

export interface Particle { /* R-04 で定義した統一 Particle 型をここへ移動 */ }

export function drawBackground(ctx: CanvasRenderingContext2D, element: string): void
export function spawnParticle(particles: Particle[], time: number, stage: number, element: string, colors: {secondary: string; accent: string}): void
export function updateAndDrawParticles(ctx, particles, time, stage, element): void
export function drawAngelWings(ctx, time, bounceY): void
export function drawFrontView(ctx, view: (Color|null)[][], offsetX, offsetY, scale): void
export function downloadSkinPng(skinPixels: number[], filename: string): void   // 64x64 スキンDL
export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void  // 128x128 DL
```
  各関数の中身は AvatarDisplay.tsx の該当ブロックをそのまま移す（パーティクルの element 別分岐・形状分岐を含む全部）。両コンポーネントの render ループは「time 進行 → drawBackground → spawnParticle → updateAndDrawParticles → (stage===6 なら drawAngelWings) → drawFrontView → Glitch フラッシュ」の骨格だけ残す。
  **意図的な差分（1点だけ、明記して許容する）**: 現行 AvatarDisplay には Angel 用背景分岐がなく、`element='Angel (古代神話)'` は Glitch の黒背景に落ちていた。共通化後は `elementGradient` の Angel 分岐が効くため、**stage 6 のウォレット（/w/demo:ancient）の背景が黒→白金グラデに変わる**。これは R-09 のバグ修正と整合する正しい見た目であり、このコミットで発生してよい唯一の見た目変化。それ以外のページ・stage では1ピクセルも変わらないこと。
- **完了条件**: `npx vitest run` 全緑（スナップショットは SVG 経路なので不変）/ `npx tsc --noEmit` 0 / `npx eslint src` errors 0 / `npm run build` 成功 / 目視チェックリスト:
  - `/w/demo:newbie` `/w/demo:degen` `/w/demo:og`: 背景・パーティクル・バウンス従来どおり
  - `/w/demo:ancient`: **背景が白金に変わる（想定内）**。翼・羽根は従来どおり
  - `/avatar`: 生成・🎲・💾 Avatar DL・🧥 Skin DL がすべて動く（DL ファイルが開けること）
- **リスク/戻し方**: 移設漏れで一部エフェクト消失 → 上記チェックリストで検知。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-07（computeFrontView を使う）

---

### R-09: 【バグ修正・挙動変更】実 stage をキャラ生成に配線する

- **対象**: `src/lib/skinGenerator.ts:721` / `src/app/w/[address]/page.tsx:67` / `src/app/page.tsx:28` / `src/app/preview/page.tsx:109`
- **問題**: `generateCharacterData(address, stage = 6)` の stage に実際の進化段階を渡している呼び出しが1つもなく、全ウォレットが stage=6 の「金色の天使 ArkAngel」表示になる。属性（Cyber/Void/Inferno/Solana/Glitch）× クラス別の外見・ストーリー・スキル生成コードが実行時に一切使われていない。さらに `generateAvatarSvg(address, stage)` は受け取った stage を overlay 判定にしか使わず、内部の `generateCharacterData(address)` に渡し忘れている。**ユーザー決定: 修正して実 stage に連動させる。見た目が変わることを許容する。**
- **どう変えるか**（4行の修正）:
```ts
// src/lib/skinGenerator.ts:721
- const charData = generateCharacterData(address);
+ const charData = generateCharacterData(address, stage);

// src/app/w/[address]/page.tsx:67
- const charData = generateCharacterData(decoded);
+ const charData = generateCharacterData(decoded, stats.stage);

// src/app/page.tsx:28
- const charData = generateCharacterData(d.address);
+ const charData = generateCharacterData(d.address, d.stats.stage);

// src/app/preview/page.tsx:109  （SVG は既に stage 7 なので名前・色も揃える）
- const charData = generateCharacterData(addr);
+ const charData = generateCharacterData(addr, 7);
```
  `/avatar`（AvatarGenerator）は「常に完成形を見せる生成ツール」なので **stage 6 明示のまま変更しない**。
  修正後、R-02 のスナップショットは**意図的に**変わる。`npx vitest run -u` で更新し、更新後のスナップショット diff を確認すること: stage 0/2/4 のスナップショットで palette が白金以外（element 由来の色）になっていれば期待どおり。stage 6/7 の変化有無も diff で確認する（stage 6 は Angel のまま不変のはず。stage 7 は element 分岐に変わる）。
- **挙動変化の期待値**（目視確認項目そのもの）:
  - `/w/demo:newbie`（stage 低）: 名前が `Sol<Class>-xxx` 形式になり、element 由来の色・背景になる。帽子・ジャケットなし（解禁前）
  - `/w/demo:degen` `/w/demo:og`: 同様に element/クラスが多様化。ストーリー・スキルも属性別の文言になる
  - `/w/demo:ancient`（stage 6）: 従来どおり ArkAngel・白金・翼（変化なし）
  - ホームのデモカード4枚: 色・名前が多様化
  - `/preview`: 20枚のカードが element ごとに異なる色・名前になる（従来は全部 Angel）
  - `/avatar`: 変化なし（常に Angel 完成形）
- **完了条件**: `npx vitest run` 全緑（スナップショット更新後）/ `npx tsc --noEmit` 0 / `npm run build` 成功 / 上記の目視6項目すべて確認。
- **リスク/戻し方**: 見た目が広範に変わる（意図どおり）。想定外の壊れ方（キャラが描画されない等）があれば `git reset --hard HEAD~1` して報告。スナップショット更新は必ずこのコミットに含める。
- **依存**: R-07、R-08（描画ロジックが一元化されてから配線を変える）

---

### R-10: /w ページのステータスバー4連コピペを設定駆動に

- **対象**: `src/app/w/[address]/page.tsx`（148-216行の HP/ATK/DEF/SPD ブロック）
- **問題**: 同一構造の JSX が4回コピペされ、色とラベルだけ違う。項目追加・変更時に4箇所直すことになる。
- **どう変えるか**: ファイル内ローカル定数で設定化して map する（`labels.ts` の STAT_AXES は hint 文言が違うため流用しない。表示文言は現状のまま維持すること）:
```tsx
const STAT_BARS = [
  { key: 'vitality',  en: 'HP',  ja: 'たいりょく (vitality)',  color: 'secondary' },
  { key: 'strength',  en: 'ATK', ja: 'きんりょく (strength)',  color: 'accent' },
  { key: 'wisdom',    en: 'DEF', ja: 'かしこさ (wisdom)',      color: 'ink' },
  { key: 'curiosity', en: 'SPD', ja: 'こうきしん (curiosity)', color: 'secondary' },
] as const;
```
  数値の色: 現行は vitality/curiosity=secondary、strength=accent、wisdom=`text-ink` クラス。バーの縞: wisdom のみ `#eef1ff` 固定で他は charData.colors 由来 — この差異も config に落とし込むこと（`color: 'ink'` のときバー色 `#eef1ff`・数値は `className="text-ink"`）。レンダリング結果の HTML が現状と一致するのが目標。
- **完了条件**: `npx vitest run` 全緑 / `npm run build` 成功 / 目視: `/w/demo:og` で4本のバーのラベル・色・幅が変更前のスクリーンショットと一致（作業前に撮っておく）。
- **リスク/戻し方**: 色の対応付けミス → 目視で検知。失敗時 `git reset --hard HEAD~1`。
- **依存**: R-09（同ファイルを触るため、順序を固定してコンフリクトを避ける）

---

### R-11: README を現状仕様に同期

- **対象**: `README.md`
- **問題**: フォーク前の記述が残っている。①進化閾値「5 / 20 / 50 で たまご→幼体→成体→進化体」→ 実際は `[5,50,110,135,160,185]` の7段階（初心者〜古代神話）。②メインビジュアルの説明が character.ts ベース → 実際は skinGenerator.ts の人型アバターがメイン、character.ts は OGP/404 用。③ `/avatar` `/preview` ページと R-09 の stage 連動仕様が未記載。
- **どう変えるか**: 「しくみ」の表とステージ説明を現行コードに合わせて書き直し、主要モジュール一覧に `skinGenerator.ts`（人型アバター・Minecraft スキン）、`rng.ts`、`address.ts`、`components/avatarCanvas.ts` を追記。機能の宣伝文の追加はしない（事実の同期のみ）。
- **完了条件**: README 内の数値・ファイル名が全てコードと一致していること（STAGE_THRESHOLDS、ステージ名、ファイルパスを目で照合）。`npx vitest run` 全緑（触っていないので当然）。
- **リスク/戻し方**: なし。`git reset --hard HEAD~1`。
- **依存**: R-09（stage 連動後の仕様を書くため最後）

---

### 実行順トレース検証（提出前に実施済み）

- R-01 でテストを緑化 → 以降の全項目の完了条件「全緑」が意味を持つ。
- R-02 のスナップショットは R-05（rng 統合）・R-07（マッピング移設)の等価性を機械検証し、R-09 で一度だけ意図的に更新される。R-03/R-04/R-06/R-08 はスナップショット対象経路（SVG 生成）を変えないため不変が保たれる。
- R-03 で AvatarDisplay の props を減らしても、R-08 で必要な `element/name/colors/skinPixels/stage/rarity/primaryStat` は残っており矛盾しない。
- R-04 で定義した Particle 型は R-08 で avatarCanvas.ts へ移動する（二度手間に見えるが、R-04 時点で lint を緑にしておくことで以降の全項目の lint 完了条件が単純になる）。
- R-07 は R-04 済みのファイルを編集するため、移設コードに lint エラーが混入しない。
- R-08 の「demo:ancient の背景変化」は R-09 の変更と方向が一致しており、R-09 後に再度変わることはない。
- R-10 は R-09 と同じファイルを触るため後置。R-11 は全変更確定後に文書化。矛盾なし。

---

## 4. やらないことリスト（実行者への禁止事項）

善意でも以下をやってはならない。必要だと感じたら中断して報告すること。

1. **機能追加・仕様変更全般**: 新ページ・新コンポーネント・新オプションの追加。R-09 に列挙した4行以外の挙動変更。
2. **scoring の数値・段階の変更**: 8段階制への復帰、閾値・係数の調整、レアリティ条件の変更。7段階の現行コードが正（ユーザー決定済み）。
3. **`src/app/globals.css` の変更**: `glow-rarity-${rarity}` のようにクラス名がテンプレート文字列で動的生成されるため、grep で使用箇所が見つからないクラスも生きている。1行も触らない。
4. **`character.ts` の MASKS 縮小**: 8番目の ANCIENT マスクは現行 scoring から到達しないが、モジュール単体では stage 0-7 が仕様（character.test.ts が stage 7 をテスト）。削除・変更禁止。
5. **依存ライブラリの追加・更新・削除**: `package.json` / `package-lock.json` に触らない（スナップショットテストも Vitest 標準機能のみで書ける）。
6. **Next.js の書き方の「現代化」**: fetch のキャッシュ指定、`use client` の付け替え、App Router 構成変更、フォント読み込みの `next/font` 化（lint warning が残るが仕様変更なので放置）。このリポジトリの Next.js 16 は学習データと異なる可能性がある（AGENTS.md 参照）。困ったら `node_modules/next/dist/docs/` を読む。
7. **API レスポンス形状の変更**: `/api/wallet/[address]` の JSON から `characterSvg` 等のフィールドを削らない。
8. **文言変更**: 日本語 UI テキスト・エラーメッセージの「改善」。
9. **fixtures のデモデータ変更**: 数値・アドレス・ラベルはそのまま（コメント修正は R-01 で指定した1箇所のみ）。
10. **lint 設定・tsconfig の変更**: ルールを無効化して lint を通すのは禁止。コードを直す。
11. **リポジトリ外への変更**: `D:\Dev\solpet`（オリジナル）、`.env`、`plan/` 配下の既存ファイルに触らない（R-00-b の記録ファイル新規追加のみ可）。
12. **push・PR 作成・force push**: ローカルコミットまで。リモート操作はユーザーの指示を待つ。
13. **スナップショットの安易な `-u` 更新**: `npx vitest run -u` を使ってよいのは R-02（初回生成）と R-09（意図的更新）のみ。他の項目でスナップショットが割れたら、それは実装ミスなのでコードを直す。

---

## 5. 実行者への指示文（このままコピペして渡す）

```
D:\Dev\solpet-agwork のリファクタリングを、添付の計画書どおりに実行してください。

ルール:
1. 計画書の R-00 から R-11 まで、記載の順番どおりに 1 項目ずつ実施する。順番の入れ替え禁止。
2. 1 項目 = 1 コミット。コミットメッセージは「R-XX: <計画書の項目タイトル>」とする。
3. 各項目のコミット前に、その項目の「完了条件」をすべて実行し、期待結果と一致することを確認する。
   一致しない場合はコミットせず、git restore . で作業を破棄して中断し、何がどう食い違ったかを報告する。
4. コミット済みの項目で問題が発覚した場合は git reset --hard HEAD~1 で戻してから報告する。
5. 計画書「4. やらないことリスト」に該当する変更は、どれほど良い改善に見えても行わない。
   計画外の問題を見つけたら、直さずにメモして最後にまとめて報告する。
6. スナップショットテストの更新（vitest run -u）は R-02 と R-09 でのみ許可。
   それ以外の項目でスナップショットが不一致になったら、それはあなたの変更のバグである。
7. 全項目完了後、npx vitest run / npx tsc --noEmit / npx eslint src / npm run build の
   最終結果と、目視確認した URL の一覧を報告する。リモートへの push はしない。
```

---

## 6. 完了後の最終検証（実行者が最後に行う）

1. `npx vitest run` → 全緑（テスト数は R-02 追加分を含め 60 件超）
2. `npx tsc --noEmit` → 0 エラー
3. `npx eslint src` → 0 errors（warnings は no-page-custom-font ×2 のみ）
4. `npm run build` → 成功
5. `npm run dev` で以下を開いて確認:
   - `/`（デモカード4枚が多様な色・名前で表示）
   - `/w/demo:newbie`, `/w/demo:degen`, `/w/demo:og`（element 別の外見・背景）
   - `/w/demo:ancient`（金色の天使 + 白金背景 + 翼）
   - `/avatar`（生成・ランダム・DL 2種が動作）
   - `/preview`（20 パターンが多様な色で表示）
   - `/w/demo:og/opengraph-image`（OGP 画像が描画される）
   - 存在しないパス（404 ページに卵キャラ）
   - 不正アドレス送信（バリデーションエラー表示）
6. `git log --oneline` が計 13 コミットになっていること（checkpoint 1 + R-00-b の記録 1 + R-01〜R-11 の 11）
