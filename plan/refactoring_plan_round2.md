# Solavatar リファクタリング計画書（Round 2）

対象リポジトリ: `D:\Dev\solavatar`（Windows / PowerShell 環境）
作成日: 2026-07-19
実行者への前提: **この計画書と対象リポジトリのコード以外の文脈は存在しない前提で書かれている。** 計画にない変更は一切行わないこと（§4「やらないこと」参照）。

> 承認後、この文書を `D:\Dev\solavatar\plan\refactoring_plan_round2.md` として保存し、それを実行者に渡す。

---

## 1. 現状理解（実行者への文脈共有）

### 1-1. アプリの概要

Solana アドレスを入力すると、オンチェーン活動（tx数・スワップ・NFT・ステーキング等）からピクセルアバターとステータスカードを生成する **読み取り専用** Next.js アプリ。署名・ウォレット接続なし。`HELIUS_API_KEY` 未設定でもデモアドレス（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）で完全動作する。

### 1-2. ルート構成

| パス | ファイル | 役割 |
|---|---|---|
| `/` | `src/app/page.tsx` | トップ。AddressForm + デモアバター4枚 |
| `/avatar` | `src/app/avatar/page.tsx` → `AvatarGenerator.tsx`(client) | スキン生成おもちゃページ |
| `/w/[address]` | `src/app/w/[address]/page.tsx` | 診断メインページ（Server Component） |
| 同上 | `loading.tsx` / `error.tsx`(client) / `opengraph-image.tsx` | スケルトン / エラー境界 / OGP画像 |
| `/api/wallet/[address]` | `route.ts` | `getWalletReport` の結果を JSON で返す |
| 全体 | `layout.tsx` / `global-error.tsx`(client) / `not-found.tsx` | ルートレイアウト / ルートエラー / 404 |

### 1-3. `src/lib` 依存グラフ（A→B = A が B を import）

```
report.ts ──▶ character, fixtures, helius, metrics, scoring, types, address
portfolio.ts ──▶ fixtures, prices, tokens
fixtures.ts ──▶ types, rng, tokens
character.ts ──▶ rng          skinGenerator.ts ──▶ rng
labels.ts ──▶ types, scoring(re-export)
scoring / metrics / helius ──▶ types
tokens / prices / format / address / rng / types ──▶（葉）
```

- **アバター生成は2系統**（意図的な設計、統合しない）:
  - `character.ts` = モンスター型ドット絵SVG。消費者: `report.ts`(characterSvg), `not-found.tsx`, `opengraph-image.tsx`
  - `skinGenerator.ts` = Minecraft 64x64 人型スキン。消費者: メイン表示（`AvatarDisplay` / `AvatarGenerator` / `avatarCanvas.ts` / `app/page.tsx` / `w/[address]/page.tsx`）
- オーケストレータは `report.ts`（メトリクス→ステータス）と `portfolio.ts`(トークン残高＋価格)の2つ。

### 1-4. テスト資産

- `npm test`（= `npx vitest run`）: **9ファイル・66テスト全pass**（2026-07-19 実測）。vitest 設定ファイルなし（デフォルト動作）。
- `src/lib/skinGenerator.test.ts` に **characterization スナップショット**があり、`generateAvatarSvg` / メタデータの出力が `src/lib/__snapshots__/` に凍結済み。**これが skinGenerator 改修の安全網**。
- テストが無いのは `portfolio.ts` / `report.ts` / `labels.ts` / `rng.ts` / `address.ts` / 全コンポーネント / 全ページ。→ RF2-00c で report/portfolio に特性テストを追加する。
- UIテスト基盤（jsdom / testing-library）は**未導入。導入しない**（依存追加禁止）。

### 1-5. 実行者が知るべき特殊事情

1. **`AGENTS.md`（リポジトリ直下）**: 「この Next.js (16.2.10) は学習データと異なる可能性がある。コードを書く前に `node_modules/next/dist/docs/` の該当ガイドを読め」。Next の機能（`fetch` の `next: { revalidate }`、app 規約）に触れる項目（特に RF2-10）では必ず従うこと。
2. **未コミット変更が6ファイル存在する**（README.md, plan/implementation_plan.md, src/app/page.tsx, src/app/w/[address]/page.tsx, src/lib/character.ts, src/lib/character.test.ts）。これは直前の仕様改修（マスク7要素化・charm/★表示追加）の完了済み作業。**この状態でテスト66件全passを確認済み**。RF2-00a で最初にコミットする。
3. ブランチ: 現在 `refactor/cleanup`。過去に別ラウンドのリファクタ（コミットメッセージ R-01〜R-17）が完了している。**本計画の ID は RF2-xx**（旧 R-xx と混同しないこと）。`plan/refactoring_plan.md` と `plan/refactor-baseline.txt` は**旧ラウンドの遺物であり参照しない**（記載のパス・数値は古い）。
4. デモ4種の実測ステータス（2026-07-19時点、参考値）: `demo:newbie`=stage1, `demo:degen`=stage2, `demo:og`=stage2, `demo:ancient`=stage6。`demo:newbie/degen/og` は `walletAgeDays` が現在時刻依存のため**日が進むと数値が微増する**。テストで固定するには `vi.setSystemTime` を使う（RF2-00c のコード参照）。
5. 検証コマンドの短縮記法（以降の「完了条件」で使う）:
   - **CHECK-A**: `npx vitest run` → 全テスト pass、スナップショット更新なしで pass すること
   - **CHECK-B**: `npx tsc --noEmit` → エラー0
   - **CHECK-C**: `npm run build` → 成功
   - **CHECK-D**: `npm run dev` を起動し `http://localhost:3000/w/demo:og` と `/avatar` と `/`を開いて目視確認（ブラウザ操作手段がない場合は `curl -s http://localhost:3000/w/demo:og` の HTML に対する文字列確認で代替）

---

## 2. 項目0: 安全網の構築（最初に実行）

### RF2-00a: 作業前コミットとブランチ作成

```
cd D:\Dev\solavatar
git status --short          # 6ファイルの M を確認（§1-5-2 のリストと一致すること）
npx vitest run              # 66テスト全pass を確認
git add -A
git commit -m "WIP: stage-mask 1:1 mapping + charm/star UI (pre-refactor snapshot)"
git switch -c refactor/round2
```

- 完了条件: `git status` がクリーン、`git branch --show-current` が `refactor/round2`。
- 一致しない場合（想定外のファイルが M / テスト失敗）: **作業を中断して報告**。

### RF2-00b: ベースライン記録

以下4コマンドを実行し、結果（成功/失敗、件数、エラー全文）を `plan/refactor2-baseline.txt` に記録してコミット。

```
npx vitest run
npx tsc --noEmit
npx eslint src
npm run build
```

- 完了条件: `plan/refactor2-baseline.txt` がコミット済み。vitest は全pass のはず。**tsc / eslint / build が失敗した場合は修正せず中断して報告**（ベースラインが green でないとリファクタ検証が成立しない）。
- eslint の warning は記録のみ（修正しない）。

### RF2-00c: 特性テストの追加（report.ts / portfolio.ts）

テストが無い2つのオーケストレータの**現在の挙動**を凍結する。以下をそのまま新規ファイルとして追加:

```ts
// src/lib/report.test.ts
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getWalletReport } from './report';

describe('getWalletReport (characterization)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-19T12:00:00Z')); // walletAgeDays を固定
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  test('demo:ancient is deterministic (stage 6 whale)', async () => {
    const r = await getWalletReport('demo:ancient');
    expect(r.stats.stage).toBe(6);
    expect(r.stats).toMatchSnapshot();
  });

  test.each(['demo:newbie', 'demo:degen', 'demo:og'])(
    'demo profile %s freezes stats under pinned clock',
    async (addr) => {
      const r = await getWalletReport(addr);
      expect(r.address).toBe(addr);
      expect(r.demoLabel).toBeTruthy();
      expect(r.txCountIsLowerBound).toBe(false);
      expect(r.characterSvg.startsWith('<svg')).toBe(true);
      expect(r.stats).toMatchSnapshot();
    },
  );

  test('invalid address throws ReportError(400)', async () => {
    await expect(getWalletReport('not-a-valid-address!')).rejects.toMatchObject({
      status: 400,
    });
  });

  test('real address without HELIUS_API_KEY throws 503', async () => {
    vi.stubEnv('HELIUS_API_KEY', '');
    await expect(
      getWalletReport('DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK'),
    ).rejects.toMatchObject({ status: 503 });
  });
});
```

```ts
// src/lib/portfolio.test.ts
import { afterEach, describe, expect, test, vi } from 'vitest';
import { DEMO_USD_JPY } from './fixtures';
import { getTokenPortfolio } from './portfolio';

describe('getTokenPortfolio (characterization)', () => {
  afterEach(() => vi.unstubAllEnvs());

  test.each(['demo:og', 'demo:ancient'])(
    'demo address %s returns fixture holdings without network',
    async (addr) => {
      const p = await getTokenPortfolio(addr);
      expect(p.error).toBeNull();
      expect(p.usdJpy).toBe(DEMO_USD_JPY);
      expect(p.holdings.length).toBeGreaterThan(0);
      expect(p.holdings).toMatchSnapshot();
    },
  );

  test('real address without HELIUS_API_KEY returns error string', async () => {
    vi.stubEnv('HELIUS_API_KEY', '');
    const p = await getTokenPortfolio(
      'DYw8jCTfwHNRJhhmFcbXvVDTqWMEVFBX6ZKUmG5CNSKK',
    );
    expect(p.holdings).toEqual([]);
    expect(p.error).toContain('HELIUS_API_KEY');
  });
});
```

- 完了条件: CHECK-A（初回実行でスナップショットが生成され、2回目の `npx vitest run` も pass）、CHECK-B。コミット。
- 注: `demo:og` / `demo:ancient` が `getDemoHoldings` に無い等でテストが書けない場合は中断して報告（fixtures の実態が本計画の前提と異なることを意味する）。

---

## 3. 作業項目リスト（実行順）

各項目 = 1コミット。コミットメッセージは `RF2-xx: <要約>`。**依存に記載の項目が完了していない状態で着手しない。**

---

### RF2-01: labels.ts のデッドコード削除
- **対象**: `src/lib/labels.ts:13-18, 20-26, 44`
- **問題**: `RARITY_LABELS` はどこからも import されていない（レア度ラベルは scoring.ts が inline で保持）。`STAT_AXES` の `hint` フィールドは参照ゼロ。`export { STAGE_THRESHOLDS } from './scoring'` の再エクスポートは利用箇所ゼロ。
- **変更**:
  1. `RARITY_LABELS` 定義（13-18行）を削除。1行目の import から `Rarity` を外す。
  2. `STAT_AXES` の型注釈と各要素から `hint` を削除（`{ key, label }` のみ残す）。
  3. 44行の再エクスポートを削除。
- **完了条件**: `grep -rn "RARITY_LABELS\|hint:" src/`（PowerShell: `Get-ChildItem src -Recurse | Select-String "RARITY_LABELS"`）がヒット0。`Select-String "from '@/lib/labels'" ` の各利用先がビルド可能。CHECK-A, CHECK-B。
- **リスク/戻し方**: 低。失敗したら `git restore .`（コミット後なら `git revert HEAD`。以降全項目共通なので省略）。
- **依存**: RF2-00c

### RF2-02: scoring.ts のレア度 if 連鎖をテーブル化
- **対象**: `src/lib/scoring.ts:56-68`
- **問題**: rarity と rarityLabel の対応が if/else-if 連鎖に埋まっており、閾値と表示名の対応が一目で読めない。
- **変更**（スケッチ。★合計→レア度の閾値は現状と完全一致させる）:
```ts
const RARITY_STEPS: { min: number; rarity: Rarity; label: string }[] = [
  { min: 4, rarity: 'legend', label: 'レジェンド' },
  { min: 2, rarity: 'epic', label: 'エピック' },
  { min: 1, rarity: 'rare', label: 'レア' },
  { min: 0, rarity: 'common', label: 'コモン' },
];
// 使用側:
const step =
  RARITY_STEPS.find((s) => totalStars >= s.min) ?? RARITY_STEPS[RARITY_STEPS.length - 1];
const rarity = step.rarity;
const rarityLabel = step.label;
```
- **完了条件**: CHECK-A（特に `scoring.test.ts` の `rarity scales with limit break stars` と RF2-00c のスナップショットが無変更で pass）、CHECK-B。
- **リスク**: 低（既存テストが境界を固定済み）。
- **依存**: RF2-00c

### RF2-03: 【挙動変更①】WalletReport.characterSvg の削除
- **対象**: `src/lib/report.ts:1, 30, 83` / `src/lib/report.test.ts`
- **問題**: `characterSvg` はウォレットページ表示のたびに生成されるが、`w/[address]/page.tsx` は使用しない（canvas 描画は skinGenerator 系）。唯一露出するのは `/api/wallet/[address]` の JSON のみで、その利用者もリポジトリ内に存在しない。毎リクエストの無駄な計算。
- **変更**:
  1. `WalletReport` から `characterSvg: string;` を削除。
  2. `getWalletReport` の戻り値から `characterSvg: generateCharacterSvg(...)` 行を削除。
  3. 1行目の `import { generateCharacterSvg } from './character';` を削除。
  4. `report.test.ts` の `characterSvg.startsWith('<svg')` アサーション行を削除（**挙動変更を意図的にテストへ反映する操作。他のアサーションは触らない**）。
- **観測可能な変化**: `/api/wallet/[address]` の JSON から `characterSvg` フィールドが消える（承認済み）。
- **完了条件**: `Select-String "characterSvg" src` がヒット0。CHECK-A, CHECK-B, CHECK-C。
- **リスク**: 低。外部に API 利用者がいた場合のみ影響（本計画では「いない」前提を承認済み）。
- **依存**: RF2-00c

### RF2-04: Helius RPC 呼び出しの共通化
- **対象**: `src/lib/helius.ts:59-71` / `src/lib/tokens.ts:89-115`
- **問題**: `https://mainnet.helius-rpc.com/?api-key=` への JSON-RPC POST（res.ok チェック→json.error チェック→throw）が2ファイルに重複。URL 文字列も2箇所に直書き。
- **変更**: 新規 `src/lib/heliusRpc.ts` を作成し、両者を置き換える:
```ts
// src/lib/heliusRpc.ts
const HELIUS_RPC = 'https://mainnet.helius-rpc.com';

/** JSON-RPC POST to Helius mainnet. Throws on HTTP or RPC-level errors. */
export async function heliusRpc<T>(
  apiKey: string,
  method: string,
  params: unknown,
  opts: { errorPrefix: string; revalidate?: number },
): Promise<T> {
  const res = await fetch(`${HELIUS_RPC}/?api-key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'solavatar', method, params }),
    ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : {}),
  });
  if (!res.ok) throw new Error(`${opts.errorPrefix}: ${res.status}`);
  const json = await res.json();
  if (json.error)
    throw new Error(`${opts.errorPrefix}: ${json.error.message ?? 'unknown'}`);
  return json.result as T;
}
```
  - `helius.ts` `fetchTxCount`: ループ内 fetch を `heliusRpc<{signature:string;blockTime?:number|null}[]>(apiKey, 'getSignaturesForAddress', [address, {limit, ...(before?{before}:{})}], { errorPrefix: 'RPC error' })` に置換（**params は配列のまま・revalidate なしのまま**。`json.result ?? []` 相当の `?? []` を呼び出し側に残す）。
  - `tokens.ts` `fetchTokenHoldings`: `heliusRpc<{items?:RawDasAsset[];nativeBalance?:RawNativeBalance|null} | null>(apiKey, 'getAssetsByOwner', {...現在のparamsオブジェクト...}, { errorPrefix: 'DAS API error', revalidate: 120 })` に置換。
  - エラーメッセージの文字列（`RPC error:` / `DAS API error:`）は**現状と完全一致**させる。JSON-RPC の `id` は応答エコー用で挙動に影響しないため `'solavatar'` に統一してよい。
- **完了条件**: CHECK-A, CHECK-B, CHECK-C。`Select-String "mainnet.helius-rpc.com" src` のヒットが `heliusRpc.ts` の1箇所のみ。
- **リスク**: 中低。実 API を叩くテストは無いため、置換ミスは型と目視レビューで防ぐ。fetch オプション（method/headers/body 構造/revalidate）を1項目ずつ突き合わせること。
- **依存**: RF2-00b

### RF2-05: portfolio.ts の native→wSOL 変換ヘルパー
- **対象**: `src/lib/portfolio.ts:46, 51, 60-61`
- **問題**: `h.mint === 'native' ? WRAPPED_SOL_MINT : h.mint` が3箇所で反復。
- **変更**: ファイル内にローカル関数を追加し全箇所を置換:
```ts
/** DAS uses 'native' for SOL; price APIs need the wSOL mint. */
const priceMint = (h: TokenHolding): string =>
  h.mint === 'native' ? WRAPPED_SOL_MINT : h.mint;
```
- **完了条件**: CHECK-A（portfolio.test.ts スナップショット無変更）、CHECK-B。
- **リスク**: 低。
- **依存**: RF2-00c

### RF2-06: fixtures.ts の import をファイル先頭へ移動
- **対象**: `src/lib/fixtures.ts:75, 132`
- **問題**: `import type { WalletMetrics }` と `import type { TokenHolding }` がファイル中程に散在（規約違反・可読性低下）。
- **変更**: 2つの import 文をファイル先頭の import 群（`./types`, `./rng` の並び）へ移動。コード本体は1文字も変えない。
- **完了条件**: CHECK-A, CHECK-B。
- **リスク**: 極低。
- **依存**: RF2-00b

### RF2-07: fetchUsdJpy を fx.ts へ分離
- **対象**: `src/lib/prices.ts:200-214` / `src/lib/portfolio.ts:2`
- **問題**: prices.ts に GeckoTerminal・Birdeye・**為替（Frankfurter）** という無関係な3つの外部APIが同居。為替は「トークン価格変動」と別関心事。
- **変更**:
  1. 新規 `src/lib/fx.ts` を作成し、`fetchUsdJpy` を**そのまま移動**（`JSON_HEADERS` 相当の `{ Accept: 'application/json' }` は fx.ts 内にローカル定義）。
  2. `portfolio.ts` の import を `import { fetchUsdJpy } from './fx';` に変更（`fetchChange4h, fetchChanges4hBirdeye` は `./prices` のまま）。
  3. prices.ts から `fetchUsdJpy` と Frankfurter URL を削除。
- **完了条件**: CHECK-A, CHECK-B, CHECK-C。`Select-String "frankfurter" src` のヒットが `fx.ts` のみ。
- **リスク**: 低（fetchUsdJpy にユニットテストは無いが、純移動でロジック不変）。
- **依存**: RF2-00b

### RF2-08: prices.ts の TTL キャッシュ重複を統合
- **対象**: `src/lib/prices.ts:98-105, 124-125, 140`
- **問題**: `poolCache` と `changeCache` が同型の `Map<string, {値, ts}>` + `Date.now() - ts < TTL` 判定を別々に実装。
- **変更**（スケッチ）:
```ts
interface TtlEntry<V> { v: V; ts: number }
function ttlGet<V>(map: Map<string, TtlEntry<V>>, key: string, ttlMs: number): V | undefined {
  const hit = map.get(key);
  return hit && Date.now() - hit.ts < ttlMs ? hit.v : undefined;
}
function ttlSet<V>(map: Map<string, TtlEntry<V>>, key: string, v: V): void {
  map.set(key, { v, ts: Date.now() });
}
```
  - `poolCache: Map<string, TtlEntry<PoolChoice>>`, `changeCache: Map<string, TtlEntry<number | null>>` に型変更し、既存の get/set 箇所を置換。
  - **セマンティクス厳守**: `fetchChange4h` は「`pct !== null` のときだけキャッシュする」（prices.ts:139-140 のコメントの通り）。この条件分岐を消さないこと。
- **完了条件**: CHECK-A, CHECK-B。
- **リスク**: 低〜中（キャッシュ経路に直接テストなし。置換は機械的に、条件を変えない）。
- **依存**: RF2-07（同ファイルの変更を直列化するため）

### RF2-09: catch 握りつぶしへのログ追加
- **対象**: `src/lib/prices.ts` の `fetchChange4h`(catch と `!res.ok` 2箇所) / `fetchChanges4hBirdeye`(同) / `src/lib/fx.ts` の `fetchUsdJpy`(同)
- **問題**: レートリミット(429)も障害も無言で null / 空Map になり、原因調査が不可能。
- **変更**: 戻り値・制御フローは一切変えず、各 catch と `!res.ok` 分岐の直前に `console.warn` を1行追加する。形式:
```ts
if (!res.ok) {
  console.warn(`[prices] GeckoTerminal OHLCV ${res.status} for ${mint}`);
  return null;
}
...
} catch (e) {
  console.warn(`[prices] fetchChange4h failed for ${mint}:`, e);
  return null;
}
```
  - プレフィクスはファイル名（`[prices]` / `[fx]`）、内容は「API名 + status または例外 + 対象 mint」。
- **完了条件**: CHECK-A, CHECK-B。各関数の return 値・分岐構造が diff 上で不変であること（追加行のみの diff になる）。
- **リスク**: 極低。
- **依存**: RF2-08

### RF2-10: 【挙動変更②】外部 fetch へのタイムアウト付与
- **対象**: `src/lib/heliusRpc.ts` / `src/lib/helius.ts:105`(Enhanced API GET) / `src/lib/tokens.ts`(RF2-04 で heliusRpc 経由化済み) / `src/lib/prices.ts` の fetch 2箇所 / `src/lib/fx.ts`
- **問題**: 全外部 fetch にタイムアウトがなく、外部 API ハング時にページ全体が無期限に待つ。
- **変更**:
  1. **着手前に必ず** `node_modules/next/dist/docs/` 配下の fetch / caching に関するドキュメントを読み、`signal` オプションと `next: { revalidate }` の併用可否を確認する（AGENTS.md の指示）。
  2. 併用可能なら: 各ファイルに `const FETCH_TIMEOUT_MS = 10_000;` を定義し、全外部 fetch に `signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)` を追加。
  3. 併用に問題がある（キャッシュが無効化される等とドキュメントに記載がある）場合: `revalidate` 付き GET には付与せず、**POST（heliusRpc・Birdeye）のみ**に付与し、その判断根拠（ドキュメントの該当記述）をコミットメッセージに記載。
- **観測可能な変化**: 外部 API が10秒以上応答しない場合、従来の「無期限ハング」ではなくエラー（→各関数の既存エラー経路: null / 空Map / ReportError 502）になる（承認済み）。
- **完了条件**: CHECK-A, CHECK-B, CHECK-C, CHECK-D（デモページは fetch を通らないため、確認は「デモが従来どおり表示される」こと）。
- **リスク**: 中。Next の fetch 拡張との干渉が未知 → 上記手順1で必ずドキュメント確認。判断がつかない場合は中断して報告。
- **依存**: RF2-04, RF2-07, RF2-09

### RF2-11: StatBar コンポーネント抽出（バー描画の重複解消）
- **対象**: `src/app/w/[address]/page.tsx:152-193 付近`（STAT_BARS の map 本体） / `src/components/AvatarGenerator.tsx:260-330`（HP/ATK/DEF/SPD の4連コピペ）
- **問題**: 「ラベル+値の行 → stat-bar-track → repeating-linear-gradient の fill」というバー描画が、ウォレットページ（5本・設定駆動）と AvatarGenerator（4本・手書きコピペ）で二重実装。gradient 文字列が計5箇所に直書きされ、`#eef1ff`（= `--ink`）のハードコードも2箇所。
- **変更**: 新規 `src/components/StatBar.tsx`（`'use client'` 不要。server/client 両ツリーから使える純表示コンポーネント）:
```tsx
interface StatBarProps {
  label: React.ReactNode;   // 行左側（例: "ATK きんりょく (strength)"）
  value: React.ReactNode;   // 行右側（数値。ウォレット側は ★ 込みの span を渡す）
  barColor: string;         // バー本体色
  baseColor: string;        // 縞の背景色（charData.colors.primary）
  widthPct: number;         // 0-100
}
export function StatBar({ label, value, barColor, baseColor, widthPct }: StatBarProps) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span>{label}</span>
        {value}
      </div>
      <div className="stat-bar-track">
        <div
          className="stat-bar-fill"
          style={{
            width: `${widthPct}%`,
            background: `repeating-linear-gradient(90deg, ${barColor} 0px, ${barColor} 6px, ${baseColor} 6px, ${baseColor} 8px)`,
          }}
        />
      </div>
    </div>
  );
}
```
  - `w/[address]/page.tsx`: STAT_BARS.map 内の JSX を `<StatBar key={bar.key} label={...} value={<span className="flex items-center gap-1.5">{★表示}{textEl}</span>} barColor={barColor} baseColor={charData.colors.primary} widthPct={Math.min(100, val)} />` に置換。**barColor / textEl の色分岐ロジック（'ink'→'#eef1ff' 等）と ★ 計算は現状のまま**（`'#eef1ff'` は `var(--ink)` に変えない — 見た目同一だが変更を最小化する）。
  - `AvatarGenerator.tsx`: 4ブロックを `<StatBar label={<span className="text-muted">HP</span>} value={<span style={{color: charData.colors.secondary}}>{charData.stats.hp}</span>} barColor={charData.colors.secondary} baseColor={charData.colors.primary} widthPct={charData.stats.hp} />` の形で4行に置換（ATK=accent色 / DEF=`#eef1ff`+`text-ink`値 / SPD=secondary色。**現在の各ブロックの色対応を1つずつ突き合わせて再現**。`(x/100)*100` は `x` に単純化してよい）。
  - 注: 両者のステータスは別物（WalletStats の5種 vs CharacterData.stats の hp/atk/def/spd）。**統合しない**。共通化するのは「バーの描画」だけ。
- **完了条件**: CHECK-A, CHECK-B, CHECK-C, CHECK-D（`/w/demo:og` で5本のバー・★・色が改修前と同一に見える。`/avatar` で4本のバーが同一に見える。curl 代替の場合: HTML に `HP`,`ATK`,`CHA`,`DEF`,`SPD`,`みりょく` が含まれ、`repeating-linear-gradient` が stat 数ぶん出力される）。
- **リスク**: 中低（見た目の等価性は目視依存。DOM 構造は同一になるよう StatBar の JSX を現行と同型にしてある）。
- **依存**: RF2-00b

### RF2-12: Canvas アニメーションループの共通化
- **対象**: `src/components/AvatarDisplay.tsx:33-85` / `src/components/AvatarGenerator.tsx:51-103` / `src/components/avatarCanvas.ts`
- **問題**: useEffect 内の render ループ（clearRect → drawBackground → spawnParticle → updateAndDrawParticles → bounceY 計算 → drawAngelWings → drawFrontView → Glitch ノイズ → requestAnimationFrame）が2コンポーネントでほぼ完全一致。相違は1点のみ: AvatarDisplay は `if (stage === 6)` で翼を条件描画、AvatarGenerator は無条件（ただし stage は常に6なので**実効挙動は同一**）。
- **変更**: `avatarCanvas.ts` に追加:
```ts
export function startAvatarAnimation(
  canvas: HTMLCanvasElement,
  opts: {
    skinPixels: number[];
    element: string;
    colors: { primary: string; secondary: string; accent: string };
    stage: number;
  },
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const view = computeFrontView(opts.skinPixels, opts.stage);
  let time = 0;
  let frame: number | null = null;
  const particles: Particle[] = [];
  const render = () => { /* 既存ループ本体を移植。翼は if (opts.stage === 6) で条件描画 */ };
  render();
  return () => { if (frame !== null) cancelAnimationFrame(frame); };
}
```
  - 両コンポーネントの useEffect は `return startAvatarAnimation(canvas, {...})` だけになる（AvatarGenerator は `stage: 6` を渡す）。依存配列は現状のまま。
  - `avatarCanvas.ts` に `computeFrontView` の import を追加（既に `@/lib/skinGenerator` を import 済みのファイル）。
- **完了条件**: CHECK-B, CHECK-C, CHECK-D（`/w/demo:og` と `/avatar` でアバターがアニメーションし、💾/🧥 ダウンロードボタンが動作する）。
- **リスク**: 中低。アニメは自動テスト対象外のため目視必須。translate 位置・scale=4・offsetX=32 等の定数を1つずつ移植確認。
- **依存**: RF2-11（AvatarGenerator を同時に触るため直列化）

### RF2-13: 【挙動変更③・見た目】エラーパネル UI の共通化
- **対象**: `src/app/w/[address]/page.tsx:31-43`（ErrorPanel） / `src/app/w/[address]/error.tsx:21-58` / 新規 `src/components/ErrorScreen.tsx`
- **問題**: 「pixel-frame + ▲ + メッセージ + もどる」の同型エラー UI が別実装で2つある（さらに not-found / global-error にも類似 UI があるが、404 は独自デザイン・global-error は globals.css が使えない制約があるため**対象外**）。
- **設計上の重要な前提（変えないこと）**: page.tsx が throw せず catch→ErrorPanel を返すのは、**本番ビルドの Next.js が Server Component の例外メッセージを秘匿化（redact）するため**。throw に統一すると「アドレス形式が正しくありません」等のメッセージがユーザーに届かなくなる。**catch→レンダーの構造は維持**し、見た目だけ共通化する。この理由を ErrorScreen 使用側のコメントに残すこと。
- **変更**: 新規 `src/components/ErrorScreen.tsx`（`'use client'` なし）:
```tsx
import Link from 'next/link';
interface Props {
  message: string;
  digest?: string;
  onRetry?: () => void; // client ツリーから使う場合のみ渡す
}
export function ErrorScreen({ message, digest, onRetry }: Props) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="pixel-frame p-8 max-w-md text-center flex flex-col items-center gap-4">
        <div className="text-5xl">
          <span className="glitch-text inline-block text-danger">▲</span>
        </div>
        <div>
          <p className="text-danger text-lg tracking-wider">ERROR</p>
          <p className="text-sm text-muted mt-2 leading-6">{message}</p>
        </div>
        {digest && <p className="text-xs text-muted/50 font-mono">ID: {digest}</p>}
        <div className="flex gap-3 mt-2">
          {onRetry && (
            <button type="button" onClick={() => onRetry()} className="pixel-btn px-5 py-2 text-xs">
              ▶ もういちど読み込む
            </button>
          )}
          <Link href="/" className="pixel-btn pixel-btn--ghost px-5 py-2 text-xs">
            ◀ もどる
          </Link>
        </div>
      </div>
    </main>
  );
}
```
  - `error.tsx`: JSX を `<ErrorScreen message={error.message || 'モンスターの読み込みに失敗しました'} digest={error.digest} onRetry={unstable_retry} />` に置換（useEffect の console.error は残す）。
  - `page.tsx`: `ErrorPanel` 関数を削除し、catch 節で `<ErrorScreen message={...} />` を返す。
- **観測可能な変化**: ReportError 時（例: 不正アドレス）の画面が error.tsx と同じ見た目（glitch ▲ + "ERROR" 見出し）になる（承認済み）。
- **完了条件**: CHECK-A, CHECK-B, CHECK-C, CHECK-D（`http://localhost:3000/w/invalid!!` を開き ErrorScreen が表示され「もどる」リンクが機能。`/w/demo:og` は正常表示のまま）。
- **リスク**: 低〜中。server ツリーで onRetry を渡さない限り関数 props のシリアライズ問題は起きない（渡すのは client の error.tsx のみ）。
- **依存**: RF2-11（page.tsx を触るため直列化）

### RF2-14: 【見た目修正】--color-accent-dim の @theme 登録
- **対象**: `src/app/globals.css:17-27` / 利用箇所 `src/components/AvatarDisplay.tsx:107`, `src/components/AvatarGenerator.tsx:174`
- **問題**: `bg-accent-dim/40` が2箇所で使われているが、Tailwind v4 の `@theme inline` に `--color-accent-dim` が未登録のため**ユーティリティが生成されず、背景が透明のまま**（意図した薄緑バッジ背景が出ていない）。
- **変更**: `@theme inline` ブロックの `--color-accent: var(--accent);` の次の行に `--color-accent-dim: var(--accent-dim);` を追加。
- **観測可能な変化**: 「128x128 RENDER」バッジに薄緑背景が付く（本来意図されていた見た目への修正）。
- **完了条件**: CHECK-C, CHECK-D（`/w/demo:og` のバッジ背景色が変わったことを確認。ブラウザ devtools があれば computed background-color が `rgba(47,122,92,0.4)` 相当）。
- **リスク**: 極低。
- **依存**: RF2-00b

### RF2-15: skinGenerator のデータ表を分離
- **対象**: `src/lib/skinGenerator.ts:68-187`（CLASSES / ELEMENTS / PERSONALITIES / ELEMENTS_INFO / STORIES / SKILLS）
- **問題**: 845行のファイルにデータ表とロジックが混在。データ表は乱数と無関係なので分離リスクゼロ。
- **変更**: 新規ディレクトリ `src/lib/skin/` を作り、`src/lib/skin/data.ts` に上記6定数を**そのまま移動**して export。`skinGenerator.ts` は `import { CLASSES, ... } from './skin/data';` で参照。既存の公開 API（`skinGenerator.ts` からの export）は一切変えない。
- **完了条件**: CHECK-A（**skinGenerator.test.ts のスナップショットが無変更で pass** — これが以降 RF2-18 まで共通の最重要チェック）、CHECK-B, CHECK-C。
- **リスク**: 極低。
- **依存**: RF2-00b

### RF2-16: skinGenerator の描画プリミティブを分離
- **対象**: `src/lib/skinGenerator.ts:43-66, 190-251`（hexToColor / colorToStyle / applyNoise / setPixel / drawSkinBox）
- **問題**: 同上（責務混在）。これらは「rand を引数で受け取る」純関数で、移動しても乱数消費順に影響しない。
- **変更**: `src/lib/skin/paint.ts` に5関数と `Color` 型を移動（`Color`/`colorToStyle` は他所から `@/lib/skinGenerator` 経由で import されているため、`skinGenerator.ts` に `export { colorToStyle } from './skin/paint'; export type { Color } from './skin/paint';` の**再エクスポートを残し、利用側のファイルは書き換えない**）。
- **完了条件**: CHECK-A（スナップショット無変更）、CHECK-B, CHECK-C。`avatarCanvas.ts` 等の import 文に diff が無いこと。
- **リスク**: 低。
- **依存**: RF2-15

### RF2-17: generateCharacterData のパーツ生成関数を分離（本計画の最難関）
- **対象**: `src/lib/skinGenerator.ts` 内 `generateCharacterData`（254-696行、約442行）にネストされた `makeHeadFront` / `makeBodyFront` / `makeLegFront` / `makeArmFront` / `makeHatFront` / `makeJacketFront`
- **問題**: 6つのパーツ生成関数がクロージャとして巨大関数に閉じ込められ、個別に読解・変更できない。
- **変更**: `src/lib/skin/parts.ts` に6関数をトップレベル関数として移動。クロージャで参照していた変数は context オブジェクトで明示的に渡す:
```ts
// src/lib/skin/parts.ts
import type { Color } from './paint';
export interface SkinCtx {
  rand: () => number;
  stage: number;
  element: string;
  skinColor: Color;
  hairColor: Color;
  eyeColor: Color;
  colorPrimary: Color;
  colorSecondary: Color;
  colorAccent: Color;
}
export function makeHeadFront(ctx: SkinCtx): Color[] { /* 本体は無改変で移植し、閉じ込め変数を ctx.xxx に置換 */ }
// 他5関数も同様
```
  - `generateCharacterData` 側は各関数定義位置で `const ctx: SkinCtx = { rand, stage, element, skinColor, ... };` を組み、**元の呼び出し位置・呼び出し回数のまま** `makeHeadFront(ctx)` 等を呼ぶ。
  - **絶対条件: `rand()` の消費順序・回数を1回も変えない。** 関数の「定義位置」の移動は乱数に影響しないが、「呼び出し位置」の移動・重複・削除は出力を変える。各 `drawSkinBox(...)` 呼び出しと `makeXxx()` 呼び出しの並び順は現状維持。
  - 各関数が上記6変数以外のローカルにも依存していることが移植中に判明した場合は、その変数を `SkinCtx` に追加する（推測で値を作らない）。
- **完了条件**: CHECK-A で **`skinGenerator.test.ts` の characterization スナップショット（generateAvatarSvg ×5ステージ + 別アドレス + metadata）が1バイトも変わらず pass**。CHECK-B, CHECK-C。**`vitest -u`（スナップショット更新）は絶対に実行しない** — スナップショットが落ちたら移植ミスなので、diff を読んで原因を直す。
- **リスク**: 高（本計画中最大）。ただしスナップショットが完全な検出網。落ちた場合の典型原因: rand() 呼び出し順の変化、閉じ込め変数の取り違え。**2回試行して解決しない場合は `git restore .` で戻して中断・報告**。
- **依存**: RF2-15, RF2-16

### RF2-18: stage 6 の直値を定数化
- **対象**: `src/lib/skinGenerator.ts` の `stage === 6` 全箇所（260, 261, 263, 269-272, 274, 277, 282, 291, 294, 297 ほか — `Select-String "=== 6" src/lib/skinGenerator.ts` で全列挙して置換） / `src/components/AvatarDisplay.tsx:60, 96` / `src/components/AvatarGenerator.tsx:33, 44, 60`
- **問題**: 最上位ステージ（古代神話）の判定・指定が生値 `6` で十数箇所に散在。`OVERLAY_UNLOCK.hat = 6` という定数がありながら未使用。ステージ数が変わった場合の変更漏れリスク。
- **変更**:
  1. `src/lib/skinGenerator.ts` に `export const ANCIENT_STAGE = 6;` を追加（`OVERLAY_UNLOCK` の近く）。
  2. `skinGenerator.ts` 内の `stage === 6` を `stage === ANCIENT_STAGE` に、`generateCharacterData(address, stage = 6)` のデフォルト値を `stage = ANCIENT_STAGE` に置換。
  3. `AvatarDisplay.tsx` の `stage === 6`(60行) と `stage >= 6`(96行) 、`AvatarGenerator.tsx` の `generateCharacterData(x, 6)`(33, 44行) と `const stage = 6`(60行) を `ANCIENT_STAGE` import で置換。
  4. **`character.ts` / `scoring.ts` は触らない**（あちらのステージ概念は `MAX_STAGE` / `Stage` 型で別管理。混ぜない）。
- **完了条件**: CHECK-A（スナップショット無変更）、CHECK-B, CHECK-C。`Select-String "=== 6|= 6;" src/lib/skinGenerator.ts, src/components/AvatarDisplay.tsx, src/components/AvatarGenerator.tsx` で生値 6 の残存が無いこと（`ANCIENT_STAGE = 6` の定義行を除く）。
- **リスク**: 低（純リネーム。値は不変）。
- **依存**: RF2-17

---

### 実行順トレース（検証済み）

`00a→00b→00c` で安全網 → `01,02,03`（lib のデッドコード/整理。03 は 00c のテストを書き換えるため 00c 後） → `04`（helius/tokens） → `05,06`（小物） → `07→08→09→10`（prices 系を直列。10 は 04 と 07 でヘルパー/fx が確定した後） → `11→12→13`（UI。page.tsx / AvatarGenerator を触る項目を直列化） → `14`（CSS 単独） → `15→16→17→18`（skinGenerator を段階分解。スナップショットが全段の安全網）。

前提破壊チェック: RF2-03 が消す `characterSvg` を後続項目は参照しない ✓ / RF2-07 移動後の `fetchUsdJpy` を RF2-09,10 は fx.ts 上で扱う（項目に明記済み）✓ / RF2-16 の再エクスポートにより RF2-17,18 と全 UI の import は不変 ✓ / RF2-11 と RF2-12 は AvatarGenerator の別区画（statブロック / useEffect）を触るが直列化済み ✓

---

## 4. やらないことリスト（実行者への禁止事項）

1. **機能追加・仕様変更の一切**（ステージ・★・レア度の計算式やUI仕様の「改善」を含む。RF2-03/10/13/14 に明記した変化のみ許可）。
2. **依存ライブラリの追加・更新・削除**。`package.json` / `package-lock.json` を変更しない（@testing-library 等のテスト基盤追加も不可）。
3. **`vitest -u`（スナップショット更新）の実行**。全項目でスナップショットは「落ちたら自分のミス」。更新で握りつぶさない。
4. **`character.ts`（モンスター）系と `skinGenerator.ts`（人型）系の統合・削除**。2系統は意図した設計。
5. **公開関数の広域リネーム**（`fetch*`/`get*` の命名統一など）。churn に対して価値が低いため本ラウンドでは見送り。
6. **設定ファイルの変更**（`next.config.ts` / `tsconfig.json` / `eslint.config.mjs` / vitest 設定の新設）。
7. **ESLint warning の一括修正**（項目の完了条件に含まれない warning は放置。記録は RF2-00b で済んでいる）。
8. **`.env` の閲覧・変更・コミット**。
9. **`plan/` 配下の旧文書（refactoring_plan.md / walkthrough.md / task.md / effect_preview.html）の編集・削除**。旧ラウンドの記録として残す。
10. **`app/avatar` ページの削除・縮小**（デモ用として存続）。
11. **master へのマージ・リモートへの push**。作業は `refactor/round2` ブランチ内で完結し、完了報告のみ行う。
12. **パフォーマンス最適化目的の変更**（例: `app/page.tsx` の demos 計算のモジュール定数化）。本ラウンドの目的は構造整理であり、最適化は別途判断する。

---

## 5. 実行者への指示文（このままコピペして渡す）

```
あなたは D:\Dev\solavatar のリファクタリング実行者です。
plan/refactoring_plan_round2.md（本計画書）に従って作業してください。

ルール:
1. まず計画書の §1（現状理解）と リポジトリ直下の AGENTS.md を読むこと。
   AGENTS.md の指示（Next.js のドキュメント確認）は計画書の各項目より優先される。
2. 項目は RF2-00a から記載順に、1項目ずつ実施する。並行作業・先回り禁止。
3. 1項目 = 1コミット。コミットメッセージは「RF2-xx: <変更の要約>」。
   計画にないファイルへの変更をコミットに含めない。
4. 各項目の「完了条件」のコマンドをすべて実行し、期待結果を確認してから
   コミットする。確認せずに完了と報告することを禁止する。
5. 完了条件を満たせない場合: 2回まで原因調査・修正を試み、それでも満たせなければ
   git restore . で作業ツリーを戻し、「どの項目で・何を試し・何が起きたか」を
   報告して停止する。勝手に計画を変更して先へ進まない。
6. スナップショットテストが失敗したら、それは移植ミスの検出である。
   vitest -u で更新することを禁止する（計画書 §4-3）。
7. 計画書 §4「やらないことリスト」に該当する変更は、良い改善に見えても行わない。
8. 全項目完了後、git log --oneline で RF2-00a〜RF2-18 のコミット一覧を示し、
   最終の npx vitest run / npx tsc --noEmit / npm run build の結果を添えて報告する。
```

---

## 検証プラン（計画全体のEnd-to-End確認）

全項目完了後に以下で最終確認する（実行者指示 8 に対応）:

1. `npx vitest run` — 全テスト（既存66 + RF2-00c 追加分）pass、スナップショット無更新
2. `npx tsc --noEmit` — エラー0
3. `npm run build` — 成功
4. `npm run dev` → `/`（デモ4枚）、`/w/demo:og`（5ステータス+★+アニメ+バッジ背景）、`/w/demo:ancient`（stage6 翼）、`/avatar`（生成+4バー+ダウンロード）、`/w/invalid!!`（ErrorScreen）を目視
5. `git log --oneline` に RF2-00a〜RF2-18 が1項目1コミットで並ぶこと
