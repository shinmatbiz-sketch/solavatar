# tasks.md — Solavatar プレイグラウンド：3D VS アリーナ 実装タスク＆型契約

- 対象リポジトリ: `d:\Dev\solavatar`
- ブランチ: `feat/overnight-playground`
- 参照仕様: `SPEC.md` / `AGENTS.md`（Next.js 16 / React 19）

---

## 0. 厳密なファイル所有権（並列実装・競合ゼロルール）

各担当は**自身の所有ファイルのみ**作成・編集すること。所有外のファイルには一切触れない。

- **backend-builder 所有**:
  - `src/lib/battle.ts`
  - `src/lib/battle.test.ts`
  - `src/lib/battleServer.ts`
  - `src/app/api/battle/route.ts`
  - `src/app/playground/[p1]/[p2]/opengraph-image.tsx`
- **frontend-builder 所有**:
  - `package.json`
  - `package-lock.json`
  - `src/components/arena/**`
  - `src/app/playground/page.tsx`
  - `src/app/playground/[p1]/[p2]/page.tsx`
  - `src/app/playground/[p1]/[p2]/loading.tsx`
  - `src/app/playground/[p1]/[p2]/error.tsx`
  - `src/components/Navbar.tsx`
  - `src/components/BottomNav.tsx`
  - `src/app/w/[address]/page.tsx`
  - `src/app/globals.css`（必要最小限の追記のみ）
- **全員編集禁止（保護対象）**:
  - `src/app/page.tsx`（既存未コミット変更あり）
  - `docs/solavatar_prd.md`、`docs/solavatar_vibecoding_prompts.md`（未追跡ファイル）
  - 既存の `/avatar`、NFT ミント関連コンポーネント・既存 `src/lib/*` ファイル
- **スコープ外（実装禁止）**:
  - WebSocket / リアルタイム PvP、DB 保存、アカウント／ランキング、SOL ベット、バトル結果 NFT ミント、手動コマンド入力、BGM/効果音、外部 `.glb/.gltf` 3D モデル、有料外部サービス。

---

## 1. 共通 TypeScript 型契約（Single Source of Truth）

すべての共有型と純関数は **`src/lib/battle.ts`** に定義する。
`src/lib/battle.ts` は **完全クライアントセーフ（サーバー依存・Node API・`helius`・`report` への import 禁止）** とし、Client Component からも安全に型・定数を import できるようにする。
サーバー専用取得処理 `getBattlePayload` は **`src/lib/battleServer.ts`** に配置する。

```ts
// === src/lib/battle.ts ===
import type { WalletStats } from './types';
import type { CharacterData } from './skinGenerator';

export type FighterSide = 'p1' | 'p2';

export type BattleStatKey =
  | 'vitality'
  | 'strength'
  | 'wisdom'
  | 'curiosity'
  | 'charm';

export interface BattleFighterInput {
  address: string;
  demoLabel?: string | null;
  stats: WalletStats;
  charData: Pick<
    CharacterData,
    'name' | 'className' | 'element' | 'personality' | 'skill' | 'story' | 'colors'
  > & {
    skinPixels?: number[];
  };
}

export interface FighterDerivedStats {
  /** 300 + stats.vitality * 6 + stats.stage * 45 */
  maxHp: number;
  /** 30 + Math.round(stats.strength * 1.15) + stats.stage * 8 */
  atk: number;
  /** 15 + Math.round(stats.wisdom * 0.9) + stats.stage * 5 */
  def: number;
  /** 20 + stats.curiosity + stats.stage * 4 */
  spd: number;
  /** Math.min(0.45, 0.08 + stats.charm * 0.0018) */
  critRate: number;
  /** 22 + Math.min(28, Math.floor(stats.charm * 0.14)) */
  spGain: number;
}

export interface FighterSnapshot {
  side: FighterSide;
  address: string;
  demoLabel: string | null;
  name: string;
  /** 通常は name。同一アドレス同士（ミラーマッチ）の P2 のみ `${name} [SHADOW]` */
  displayName: string;
  /** ミラーマッチの P2 側フラグ（3D 演出・HUD の区別用） */
  isShadow: boolean;
  className: string;
  element: string;
  personality: string;
  skill: string;
  story: string;
  colors: CharacterData['colors'];
  /** 64x64 RGBA 配列（16384 要素。テストモック省略時は []） */
  skinPixels: number[];
  stats: WalletStats;
  derived: FighterDerivedStats;
  /** 相手属性に対する攻撃倍率（0.90 | 1.0 | 1.10 | 1.15） */
  elementMultiplier: number;
}

export interface BattleTurnEvent {
  /** 1 始まりのアクション通し番号 */
  step: number;
  /** 1..20 のターン番号 */
  turn: number;
  attacker: FighterSide;
  defender: FighterSide;
  actionType: 'attack' | 'skill';
  /** actionType === 'skill' のとき固有スキル名、通常攻撃時は null */
  skillName: string | null;
  damage: number;
  isCrit: boolean;
  isEvaded: boolean;
  elementMultiplier: number;
  /** このアクション完了後の両者 HP / SP */
  p1HpAfter: number;
  p2HpAfter: number;
  p1SpAfter: number;
  p2SpAfter: number;
  /** 実況ティッカーおよびターンログ用の日本語テキスト */
  narration: string;
}

export interface BattleHighlights {
  maxDamage: number;
  maxDamageBy: FighterSide;
  maxDamageTurn: number;
  p1SkillCount: number;
  p2SkillCount: number;
  p1CritCount: number;
  p2CritCount: number;
  p1EvadeCount: number;
  p2EvadeCount: number;
  mvpStat: BattleStatKey;
  mvpStatLabel: string;
}

export interface BattleResult {
  seed: number;
  p1: FighterSnapshot;
  p2: FighterSnapshot;
  isMirrorMatch: boolean;
  winner: FighterSide;
  loser: FighterSide;
  finishReason: 'KO' | 'DECISION';
  /** 例: 'PERFECT K.O.' | '逆転劇' | 'MIRROR MATCH' | '電光石火 K.O.' | 'JUDGE DECISION' | 'VICTORY K.O.' */
  victoryTitle: string;
  totalTurns: number;
  finalHp: { p1: number; p2: number };
  /** 0..100 の小数第1位丸め（例: 42.5） */
  finalHpPct: { p1: number; p2: number };
  events: BattleTurnEvent[];
  highlights: BattleHighlights;
}

export interface BattlePayload {
  p1Address: string;
  p2Address: string;
  result: BattleResult;
}

export const MAX_BATTLE_TURNS = 20;
export function getElementMultiplier(attackerElement: string, defenderElement: string): number;
export function computeDerivedBattleStats(stats: WalletStats): FighterDerivedStats;
export function simulateBattle(
  p1Input: BattleFighterInput,
  p2Input: BattleFighterInput,
): BattleResult;

// === src/lib/battleServer.ts ===
export async function getBattlePayload(
  p1Address: string,
  p2Address: string,
): Promise<BattlePayload>;
```

### バトルエンジン数式・ルール詳細（`SPEC.md` §4 準拠）

- **決定論シード**: `fnv1a(`${p1.address}|${p2.address}|${p1.stats.total}|${p2.stats.total}`)` → `mulberry32(seed)`。`Math.random()` / `Date.now()` 厳禁。
- **属性相性**:
  - 循環: `Cyber > Glitch > Void > Solana > Inferno > Cyber`（有利 `1.15` / 不利 `0.90` / その他 `1.0`）
  - `Angel (古代神話)`（`element.startsWith('Angel')` 判定推奨）: 攻撃時・非 Angel に対し `1.10`、Angel 同士 `1.0`、防御時は不利なし（全攻撃に対し `1.0`）。
- **先攻決定**: 各ターン `p1.derived.spd > p2.derived.spd` なら P1 先攻、逆なら P2 先攻、同値なら `rand() < 0.5 ? 'p1' : 'p2'`。先攻で相手 HP が 0 になれば即終了。
- **SP 必殺スキル**:
  - 行動開始時に `attackerSp >= 100` なら `actionType = 'skill'` 発動（威力倍率 `×1.65`、防御貫通として実効 `DEF = defender.def * 0.65`、発動後 `attackerSp = 0`）。
  - 通常攻撃時は攻撃後に `attackerSp = Math.min(100, attackerSp + attacker.derived.spGain)`。
  - 被弾側（回避されなかった場合）も `defenderSp = Math.min(100, defenderSp + Math.round(defender.derived.spGain * 0.45))` でゲージ獲得。
- **回避判定**:
  - 基本回避率 `baseEvade = Math.min(0.20, Math.max(0.02, 0.04 + (defender.spd - attacker.spd) * 0.0015))`
  - 必殺スキル時は回避半減 `effectiveEvade = isSkill ? baseEvade * 0.5 : baseEvade`
  - `rand() < effectiveEvade` で回避成功（`damage = 0`, `isCrit = false`, `isEvaded = true`）。
- **クリティカル＆揺らぎ＆ダメージ**:
  - 回避されなかった場合、`isCrit = rand() < attacker.critRate`（`critMult = isCrit ? 1.45 : 1.0`）。
  - `variance = 0.90 + rand() * 0.20`。
  - `effectiveDef = isSkill ? defender.def * 0.65 : defender.def`。
  - `raw = Math.max(10, attacker.atk * 1.15 - effectiveDef * 0.55)`。
  - `damage = Math.max(8, Math.round(raw * (isSkill ? 1.65 : 1.0) * elementMultiplier * critMult * variance))`。
- **20 ターン判定決着**:
  - 20 ターン終了時点で双方生存なら `finishReason = 'DECISION'`。
  - 残 HP 割合（`hp / maxHp`）が高い方が勝者。完全同率なら `stats.total` が高い方、さらに同値なら `rand() < 0.5 ? 'p1' : 'p2'` で必決着（引き分けなし）。

---

## 2. 順序付きタスクリスト

### Track A: Backend（担当: `backend-builder`）

#### T1: 決定論的バトルエンジン実装 (`src/lib/battle.ts`)
- **内容**: 上記 §1 の型契約・数式・属性相性・ミラーマッチ（P2 `[SHADOW]`）・最大 20 ターン判定決着・ハイライト集計・日本語実況テキスト生成を副作用なし純関数として実装する。
- **完了条件**:
  - `Math.random()` / `Date.now()` / サーバー専用モジュールの import がゼロ。
  - すべての型および `simulateBattle`, `computeDerivedBattleStats`, `getElementMultiplier`, `MAX_BATTLE_TURNS` が export されている。
- **検証コマンド**: `npx tsc --noEmit`

#### T2: バトルエンジン単体テスト (`src/lib/battle.test.ts`)
- **内容**: 以下を網羅する Vitest テストを作成する。
  1. 決定論性（同一入力を複数回実行して `deepEqual` 一致、引数入替・アドレス違いで結果変化）
  2. 全属性相性（5 属性循環の有利 `1.15` / 不利 `0.90` / 同属性 `1.0`、および `Angel (古代神話)` の対非 Angel `1.10` / 対 Angel `1.0` / 防御時不利なし `1.0`）
  3. ステータス換算数式（`maxHp`, `atk`, `def`, `spd`, `critRate` 上限 `0.45`, `spGain` 上限 `50`）
  4. SP 必殺スキル発動（SP 100 到達で自動発動・スキル名記録・SP リセット）
  5. 回避（`isEvaded: true` 時 `damage === 0`, `isCrit === false`）とクリティカル（`isCrit: true`）
  6. ミラーマッチ（同一アドレスで `isMirrorMatch: true`、P2 `isShadow: true`、`displayName` に `[SHADOW]` 付与）
  7. 20 ターン判定決着（高耐久・低攻撃モックで `totalTurns === 20`, `finishReason === 'DECISION'`, 残 HP 割合勝者、完全同率時の決定論タイブレーク）
  8. 既存 4 デモプロファイル（`demo:newbie`, `demo:degen`, `demo:og`, `demo:ancient`）の組み合わせで全試合正常決着
- **完了条件**: 全テストケースがエラー 0 で PASS。
- **検証コマンド**: `npx vitest run`

#### T3: サーバー統合ローダー & Battle API (`src/lib/battleServer.ts`, `src/app/api/battle/route.ts`)
- **内容**:
  - `battleServer.ts`: `getBattlePayload(p1Address, p2Address)` を実装。`Promise.all([getWalletReport(p1Address), getWalletReport(p2Address)])` で並列取得し、`generateCharacterData(report.address, report.stats.stage)` を生成して `simulateBattle` に渡す。`ReportError` は握りつぶさず再スローする。
  - `api/battle/route.ts`: `GET /api/battle?p1=<addr>&p2=<addr>` を実装。欠落または不正アドレスは 400 JSON、`HELIUS_API_KEY` 未設定の実アドレスは 503 JSON、成功時は `BattlePayload` の 200 JSON を返す。
- **完了条件**: 型・lint エラー 0、不正アドレス 400 / API キー未設定実アドレス 503 / デモ対戦 200 を返す。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src/lib/battle.ts src/lib/battle.test.ts src/lib/battleServer.ts src/app/api/battle/route.ts`

#### T4: 動的 OGP 画像生成 (`src/app/playground/[p1]/[p2]/opengraph-image.tsx`)
- **内容**:
  - `src/app/w/[address]/opengraph-image.tsx` のパターンに準拠し、Satori 互換（英数字表記・CSS flex のみ）で 1200×630 PNG を動的生成。
  - Next.js 16 準拠で `params: Promise<{ p1: string; p2: string }>` を `await` し `decodeURIComponent` で復元。
  - P1 / P2 のピクセルアバター（`generateCharacterPixels` 描画）、`VS` ロゴ、勝者側 `WINNER` バッジ、決着ターン数・`KO`/`DECISION`、総合スコアを表示。取得失敗時は安全フォールバックカードを描画。
- **完了条件**: 型・lint エラー 0、`next build` で OGP ルートがエラーなくビルドされる。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src/app/playground/[p1]/[p2]/opengraph-image.tsx`

---

### Track B: Frontend（担当: `frontend-builder`）

#### T5: Three.js 依存導入 (`package.json`, `package-lock.json`)
- **内容**: `npm install three` および `npm install -D @types/three` を実行し、`three` と `@types/three` を追加する。他の既存依存は変更しない。
- **完了条件**: `package.json` に `three`（dependencies）と `@types/three`（devDependencies）が登録され、TypeScript から `import * as THREE from 'three'` が解決する。
- **検証コマンド**: `npx tsc --noEmit`

#### T6: Three.js 3D ボクセルアバター＆アリーナ演出 (`src/components/arena/VoxelAvatarBuilder.ts`, `ArenaScene3D.tsx`, `ArenaFallback2D.tsx`)
- **内容**:
  - `VoxelAvatarBuilder.ts`:
    - `FighterSnapshot.skinPixels`（64×64 RGBA）を `THREE.CanvasTexture`（`NearestFilter`, `generateMipmaps = false`, `SRGBColorSpace`）に焼き込み、Minecraft 64×64 UV 準拠（`src/lib/skin/paint.ts` の `drawSkinBox` 座標系と一致）で頭・胴・右腕・左腕・右脚・左脚の 6 パーツ関節グループを構築。
    - `stats.stage` に応じ `OVERLAY_UNLOCK`（limbs=2, jacket=4, hat=6）準拠のオーバーレイ層を表示。
    - Stage 6（`ANCIENT_STAGE`）は黄金の翼＋頭上ヘイローの 3D メッシュを追加。
    - レア度別（`common`/`rare`/`epic`/`legend`）の足元ネオンオーラリングを表示。ミラーマッチ `isShadow` 時は区別用シャドウオーラを付与。
    - 全 geometry / material / texture を確実に解放する `dispose()` 関数を提供。
  - `ArenaScene3D.tsx`:
    - `'use client'` コンポーネント。`#0b0e1d` 空間にネオングリッド床、発光オクタゴンリング、P1/P2 属性カラーのリムライト、浮遊ピクセルパーティクルを構築。
    - アニメーション: アイドル呼吸、攻撃側ステップイン突進＋腕振り、被弾フラッシュ＋ノックバック＋ダメージパーティクル飛散、クリティカル／必殺スキル時の属性カラー衝撃波・カメラシェイク・一時ズーム、決着後の勝者ジャンプ祝福／敗者ノックダウン。
    - カメラ 3 モード切替（`VS固定` / `ダイナミック` / `360°オービット`）＋ポインタードラッグ回転。
    - アンマウント時に `cancelAnimationFrame`、イベントリスナー解除、全リソース `dispose()` + `renderer.dispose()` を実行。
    - WebGL コンテキスト取得失敗または `prefers-reduced-motion: reduce` 時は自動的に `ArenaFallback2D` へフォールバック。
  - `ArenaFallback2D.tsx`:
    - 既存 `computeFrontView` ベースの 2D ピクセルアバター描画による軽量ステージ。バトル進行・被弾／スキル演出・勝敗ポーズが破綻なく動作する。
- **完了条件**: SSR 時に `window`/`document` 参照クラッシュなし、WebGL エラー 0、アンマウント時のリソース解放完備。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src/components/arena`

#### T7: バトル HUD・リザルト比較・対戦クライアント (`src/components/arena/ArenaHud.tsx`, `BattleResultPanel.tsx`, `ArenaBattleClient.tsx`, `ArenaErrorScreen.tsx`)
- **内容**:
  - `ArenaHud.tsx`:
    - 上部: P1/P2 キャラ名（`displayName`）・Lv・レア度バッジ・属性・HP ゲージ（赤減衰アニメーション）・SP ゲージ（0-100%）・現在ターン表示（`TURN X / 20`）。
    - 下部: 再生／一時停止、速度切替（`1x` / `2x`）、`SKIP（即結果へ）`、`REPLAY`、カメラ切替（`VS固定` / `ダイナミック` / `360°オービット`）、現在ターンの実況ティッカー。
  - `BattleResultPanel.tsx`:
    - 勝敗バナー（`WINNER` / `K.O.` / `victoryTitle`、勝者名、残 HP、決着ターン数）。
    - 5 ステータス直接対決表（`vitality (HP)` / `strength (ATK)` / `wisdom (DEF)` / `curiosity (SPD)` / `charm (CHA)` を中央 VS 軸で左右比較バー表示、★リミットブレイク数、優位側ハイライト、属性相性倍率）。
    - ハイライト（最大ダメージ、必殺発動回数、MVP ステータス）＋折りたたみ／展開切替可能な全ターンログ。
    - シェア＆次アクション: **X でシェア**（勝者・決着ターン・`#Solavatar` 入り定型文＋現在 URL）、**対戦 URL をコピー**（完了フィードバック付き）、**リプレイ**、**勝者で別の相手と戦う**（`/playground?p1=<winner>`）、**各アバターのステータスシートを見る**（`/w/[p1]`, `/w/[p2]`）。
  - `ArenaBattleClient.tsx`:
    - 再生ステート管理（ステップ進行タイマー、速度、一時停止、SKIP、REPLAY、カメラモード）を統合。
  - `ArenaErrorScreen.tsx`:
    - 既存 `ErrorScreen` と同等の NEO-CRT 枠で原因を表示し、**「アリーナ選択へ戻る」**（`/playground`）と **「デモ対戦を今すぐ試す（demo:degen vs demo:og）」**（`/playground/demo:degen/demo:og`）を表示。
- **完了条件**: 決着前・決着後・SKIP・REPLAY の全状態遷移とモバイル 390px 幅でのレスポンシブ表示が崩れないこと。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src/components/arena`

#### T8: アリーナ・セレクト画面 & ルート実装 (`src/components/arena/ArenaSelectClient.tsx`, `src/app/playground/page.tsx`, `src/app/playground/[p1]/[p2]/{page,loading,error}.tsx`)
- **内容**:
  - `src/app/playground/page.tsx` + `ArenaSelectClient.tsx`:
    - Next.js 16 準拠で `searchParams: Promise<{ p1?: string; p2?: string }>` を `await` し初期値をプリセット。
    - P1/P2 左右 2 カラム（モバイル縦積み）のアドレス入力欄（`BASE58_ADDRESS` + `demo:*` バリデーション）。
    - Phantom 接続中は `useWallet()` 経由で「🎮 自分のウォレットをセット」ボタンを表示。
    - 選択済みデモキャラはドット絵・クラス・属性・Lv・総合スコアを即プレビュー表示。
    - 4 種デモキャラ（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）の P1/P2 ワンクリックチップ。
    - 1 クリック対戦のおすすめカード 3 選（`demo:degen vs demo:og`、`demo:newbie vs demo:degen`、`demo:og vs demo:ancient`）。
    - 左右入れ替え（⇄）、ランダム対戦、メイン CTA **「⚔️ INSERT COIN — FIGHT!」** で `/playground/${encodeURIComponent(p1)}/${encodeURIComponent(p2)}` へ遷移。
  - `src/app/playground/[p1]/[p2]/page.tsx`:
    - Next.js 16 準拠で `params: Promise<{ p1: string; p2: string }>` を `await`・`decodeURIComponent`。
    - `generateMetadata` 実装。
    - `getBattlePayload(decodedP1, decodedP2)` を `try/catch` で呼び、失敗時は throw せず `<ArenaErrorScreen />` をレンダリング（本番ビルドで `ReportError` メッセージを保持するため）。
  - `loading.tsx` / `error.tsx`:
    - `loading.tsx`: NEO-CRT スケルトン UI。
    - `error.tsx`: `'use client'` + Next.js 16 の `unstable_retry` を用いたエラーバウンダリ。
- **完了条件**: 全ルートが正常レンダリングされ、不正アドレス時 400 エラー画面、正常時バトル画面が表示される。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src/app/playground`

#### T9: 既存アプリ導線統合 (`src/components/Navbar.tsx`, `src/components/BottomNav.tsx`, `src/app/w/[address]/page.tsx`, `src/app/globals.css`)
- **内容**:
  - `Navbar.tsx`: 「プレイグラウンド」の `SOON` バッジと無効化を解除し `/playground` への `<Link>` に変更、`pathname.startsWith('/playground')` でアクティブ表示。
  - `BottomNav.tsx`: 「プレイグラウンド」の `href` を `/playground` に変更、`disabled: true` を解除、`pathname.startsWith('/playground')` でアクティブ表示。
  - `src/app/w/[address]/page.tsx`: 既存ステータスシート（左カラム `<MintButton />` 下など目立つ位置）に **「⚔️ このアバターで対戦する」** リンク（`/playground?p1=${encodeURIComponent(decoded)}`）を追加。既存機能は一切変更しない。
  - `src/app/globals.css`: 必要最小限のアリーナ用ユーティリティ（HP 赤減衰トランジション等、および `@media (prefers-reduced-motion: reduce)` 対応）のみ追記。
- **完了条件**: 既存ページ（`/w/[address]`、`/avatar` 等）の挙動・デザインを破壊せず全導線がつながる。
- **検証コマンド**: `npx tsc --noEmit` / `npx eslint src` / `npm run build`

---

### Track C: 統合検証 & 監査（担当: `tester` / `reviewer`）

#### T10: 自動チェック全通過 & ブラウザ実機 E2E 検証（担当: `tester`）
- **自動検証コマンド**:
  1. `npx vitest run`
  2. `npx tsc --noEmit`
  3. `npx eslint src`
  4. `npm run build`
- **ブラウザ実機＆API 検証**:
  - `/playground`（デモ選択・おすすめカード・入れ替え・ランダム）
  - `/playground/demo:degen/demo:og`（Three.js 3D 描画・アニメーション・再生/一時停止/1x/2x/SKIP/REPLAY・カメラ 3 モード・リザルト 5 ステータス比較・URL コピー）
  - `/playground/demo:og/demo:ancient`（Stage 6 翼＋ヘイロー演出）
  - `/playground/demo:degen/demo:degen`（ミラーマッチ `[SHADOW]` 演出）
  - `/playground/invalid-addr/demo:og`（400 エラー画面とデモ対戦導線）
  - `/w/demo:degen` からの「このアバターで対戦する」導線、Navbar / BottomNav リンク、モバイル幅（390px）表示
  - リロード再現性 100% 一致（ターン数・ダメージ・勝者）
  - コンソールエラー・WebGL エラー・意図しない 4xx/5xx がゼロ
  - `GET /api/battle?p1=demo:degen&p2=demo:og` が 200 JSON、不正アドレスが 400 JSON

#### T11: 最終仕様・品質・規約監査（担当: `reviewer`）
- **監査観点**: 決定論性、Three.js `dispose()`・SSR 安全・フォールバック、既存機能・保護対象ファイルの非破壊、スコープ外機能・秘密情報なし、Tester 実機検証・スクリーンショット・実コマンド出力の妥当性。
