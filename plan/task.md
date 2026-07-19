# 実装タスク一覧（豪華版Blinkエフェクト）

- [x] `src/lib/types.ts` の修正：`WalletStats` に `primaryStat` の定義追加
- [x] `src/lib/scoring.ts` の修正：最高ステータス（`primaryStat`）算出ロジックの実装
- [x] `src/components/CharacterDisplay.tsx` の修正：エフェクトクラス（レア度・速度・スタイル）の動的付与
- [x] `src/app/w/[address]/page.tsx` の修正：`CharacterDisplay` へのプロパティ受け渡し対応
- [x] `src/app/globals.css` の修正：属性別のアニメーション定義（炎・グリッチ・鼓動・波動・カオス）の実装
- [x] `src/lib/scoring.test.ts` の修正：`primaryStat` 判定のテストケース追加
- [x] テスト実行と動作検証：`npm run test`
- [x] ビルド実行とエラーチェック：`npm run build`
