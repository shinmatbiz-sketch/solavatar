# 【豪華版】背景Blinkエフェクト（案1,2,3複合）の実装計画書

キャラクターが進化（ステージ3以上）した際の背景Blink（Glow）エフェクトについて、**「レア度」「進化段階（スピード）」「属性（最高ステータス）」の3要素をすべて組み合わせた超豪華な演出システム**を実装します。

---

## 複合エフェクトの仕様

点滅する背景領域（`.pet-screen`）に対し、以下の3つの独立したCSSクラスを組み合わせて適用します。

```tsx
// クラス付与のイメージ
className={`pet-screen ... glow-active glow-rarity-${rarity} glow-speed-${speed} glow-style-${primaryStat}`}
```

### 1. レア度カラー（案1連動）
背景のGlow光の色をレア度のテーマカラーに連動させます。

* **`common`** ➔ グレー (`rgba(138, 142, 155, 0.15)`)
* **`rare`** ➔ ブルー (`rgba(59, 130, 246, 0.4)`)
* **`epic`** ➔ パープル (`rgba(168, 85, 247, 0.5)`)
* **`legend`** ➔ ゴールド (`rgba(234, 179, 8, 0.6)`)

### 2. 進化段階スピード（案2連動）
進化が進む（ステージが上がる）ほど、オーラの点滅サイクルが速く激しくなります。

* **ステージ 0 〜 2** (たまご・幼体・成体) ➔ エフェクトなし
* **ステージ 3 〜 4** (進化体・超進化体) ➔ **`slow`** (周期: `3.0s`)
* **ステージ 5 〜 6** (伝説種・神話種) ➔ **`medium`** (周期: `1.5s`)
* **ステージ 7** (古代神話種) ➔ **`fast`** (周期: `0.7s` ＆ 激しい明滅)

### 3. ステータス属性スタイル（案3連動）
5つのステータスのうち**「最も値が高いステータス（primaryStat）」**に応じて、オーラの `@keyframes`（動きのスタイル）が変化します。

* **`strength`（ちから / DeFi）** ➔ **「炎のオーラ」**
  * 影が上方向に立ち上るように揺らめく。
* **`charm`（みりょく / NFT）** ➔ **「ネオン・グリッチ」**
  * 急激にパルス状に明滅するキレのあるフラッシュ。
* **`vitality`（たいりょく / ステーキング）** ➔ **「心臓の鼓動 (Heartbeat)」**
  * トントン、トントンと2段階で脈打つリアルなダブルパルス。
* **`wisdom`（ちえ / 年齢）** ➔ **「賢者の波動」**
  * 輪郭が広くぼやけ、静かにじわっと広がる穏やかな光の波。
* **`curiosity`（こうきしん / プログラム多種）** ➔ **「カオス・ドリフト」**
  * 影の位置が円を描くように八方にゆらゆらと漂い続ける。

---

## 変更内容の提案

### 1. ロジック・データ型の拡張 (`src/lib`)

#### [MODIFY] [types.ts](file:///D:/Dev/solpet-agwork/src/lib/types.ts)
- `WalletStats` に `primaryStat: 'strength' | 'charm' | 'vitality' | 'wisdom' | 'curiosity'` を追加。

#### [MODIFY] [scoring.ts](file:///D:/Dev/solpet-agwork/src/lib/scoring.ts)
- `computeStats` 内で、5つのステータス値の中で最も高いキーを算出し、`primaryStat` として返却するロジックを追加。

---

### 2. UIコンポーネントの修正 (`src/components` / `src/app`)

#### [MODIFY] [CharacterDisplay.tsx](file:///D:/Dev/solpet-agwork/src/components/CharacterDisplay.tsx)
- Props に `rarity: Rarity` と `primaryStat` を追加。
- `stage >= 3` の時に、上記3要素のクラス名を動的に組み立てて背景 `div` に付与する。

#### [MODIFY] [page.tsx](file:///D:/Dev/solpet-agwork/src/app/w/%5Baddress%5D/page.tsx)
- `CharacterDisplay` 呼び出し箇所に、`stats.rarity` と `stats.primaryStat` を引き渡すように修正。

---

### 3. CSSスタイルの実装 (`src/app`)

#### [MODIFY] [globals.css](file:///D:/Dev/solpet-agwork/src/app/globals.css)
- 各レア度カラー変数（RGB値）の定義。
- `glow-rarity-*`, `glow-speed-*`, `glow-style-*` のスタイルクラスを追加。
- 属性別の5種類のユニークな `@keyframes`（炎、グリッチ、鼓動、波動、カオス）を実装。

---

### 4. テストコードの修正 (`src/lib`)

#### [MODIFY] [scoring.test.ts](file:///D:/Dev/solpet-agwork/src/lib/scoring.test.ts)
- `primaryStat` が最も高いステータスを正しく指し示しているかを検証するテストケースを追加。

---

## 検証計画

### 1. 自動テスト
- `npm run test` を実行し、すべてのテストがパスすることを確認。

### 2. 手動検証
- 各種ステータスのウォレットを入力し、Blinkエフェクトの色・速度・動きのパターンが期待通りに組み合わさって表示されるかを確認。
