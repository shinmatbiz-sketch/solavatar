# 実装計画：アバター生成ロジックの改修

アバター生成ロジックを改修し、指定のスプレッドシート仕様に基づいて「ステージキー」および「レア度キー」を正しくシステムに取り込みます。

## 概要と目的

1. **ステージキーの改修**:
   - 総合スコアの閾値（5 / 50 / 110 / 135 / 160 / 185）に応じた7段階のステージ（Stage 0〜6）とアバター画像用マスク（`MASKS`）を正しく 1対1 で対応させます。
   - 現在、`character.ts` には 8つのマスクがあり、Stage 6（古代神話）の際に `MYTHIC` マスクが使われ、最上位 of the `ANCIENT` マスク（金色のドット装飾）が未使用になっています。不要な `EVOLVED` マスクを削除し、Stage 6 で `ANCIENT` マスクが使われるように修正します。

2. **レア度キーのUI統合**:
   - オンチェーン指標（各ステータス）で 100ポイント毎に付与される「★（星）」の概念をUI（ステータスカード）に反映させます。
   - `STAT_BARS` に `charm` (みりょく / CHA) を追加して 5つのステータスを網羅し、各ステータス数値の隣に `Math.floor(stat / 100)` 個分の `★` マークを表示します。
   - これにより、星の合計数によるレア度判定（Common: 0, Rare: 1, Epic: 2-3, Legend: 4+）の仕様が直感的に伝わるようにします。

3. **ドキュメントの更新**:
   - `README.md` の仕様説明を最新状態にアップデートします。

---

## 提案する変更内容

### 1. アバターロジック

#### [character.ts](file:///d:/Dev/solavatar/src/lib/character.ts)
- `EVOLVED` マスクを配列から削除し、`MASKS` を 7つの要素にします。
  - `MASKS = [EGG, HATCHLING, ADULT, HYPER, LEGEND, MYTHIC, ANCIENT]`
  - これにより、ステージ 0〜6 が各マスク（EGG 〜 ANCIENT）に正しく対応します。
- `MAX_STAGE` を `6` に設定します。

#### [character.test.ts](file:///d:/Dev/solavatar/src/lib/character.test.ts)
- `all 8 stages are deterministic` テストを `all 7 stages`（長さ7）に修正。
- `legend and above use a 16x16 grid` テストで Stage 4 (legend), 5 (mythic), 6 (ancient) が 16x16 グリッドになるよう修正（旧：[5, 6, 7] を [4, 5, 6] に変更）。
- `ancient stage carries fixed gold pixels` テストでステージ番号を `7` から `6` に変更。

---

### 2. UI 表示

#### [page.tsx](file:///d:/Dev/solavatar/src/app/w/%5Baddress%5D/page.tsx)
- `STAT_BARS` 配列に `charm` を追加します。
  - `{ key: 'charm', en: 'CHA', ja: 'みりょく (charm)', color: 'accent' }`
- 各ステータスの値のレンダリング部分で、値の隣に `★` マークを表示するロジックを追加します。
  - 例：`Math.floor(val / 100)` が 1 なら `★`、2 なら `★★` を付与。

---

### 3. ドキュメント

#### [README.md](file:///d:/Dev/solavatar/README.md)
- 進化ステージ（初心者〜古代神話）およびレア度（Common、Rare、Epic、Legend）と「★」の個数の関係をわかりやすく明記するように更新します。

---

## 検証プラン

### 自動テスト
- `powershell -ExecutionPolicy Bypass -Command "npx vitest run"` を実行し、すべてのユニットテスト（`character.test.ts`, `scoring.test.ts`, `skinGenerator.test.ts` など）がパスすることを確認します。

### 手動確認
- `npm run dev` 起動後、デモウォレット（`/w/demo:newbie`, `/w/demo:degen`, `/w/demo:og`）などをブラウザで開き、以下の点を確認します。
  1. ステータス（STR, CHA, VIT, WIS, CUR）の隣に★マークが正しく表示されているか。
  2. ステージ 6 (古代神話 / 例: `demo:og` など) のアバターで、天使の翼・金色ドット（ANCIENTマスク）が正しく表示されているか。
