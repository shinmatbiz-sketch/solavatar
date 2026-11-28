# MORNING.md — Solavatar プレイグラウンド：3D VS アリーナ 完了レポート

作業ブランチ: `feat/overnight-playground`（対象リポジトリ: `d:\Dev\solavatar`）

---

## 1. 動くものと起動コマンド

### ローカル起動コマンド
```bash
cd d:\Dev\solavatar && npm run dev
```
起動後、ブラウザで以下にアクセスしてください：
- **アリーナ・セレクト（ロビー）**: `http://localhost:3000/playground`
- **3D VS アリーナ対戦（おすすめ好カード）**: `http://localhost:3000/playground/demo:degen/demo:og`
- **Stage 6 古代神話ボス戦（黄金翼＋ヘイロー）**: `http://localhost:3000/playground/demo:og/demo:ancient`
- **ミラーマッチ（P2 `[SHADOW]` 演出）**: `http://localhost:3000/playground/demo:degen/demo:degen`
- **400 エラー画面＆復帰導線**: `http://localhost:3000/playground/invalid-addr/demo:og`
- **既存ステータスシートからの対戦導線**: `http://localhost:3000/w/demo:degen`（「⚔️ このアバターで対戦する」ボタン）
- **バトル JSON API**: `GET http://localhost:3000/api/battle?p1=demo:degen&p2=demo:og`
- **動的 OGP 画像（1200×630 PNG / Satori 英数字準拠）**: `http://localhost:3000/playground/demo:degen/demo:og/opengraph-image`

> `HELIUS_API_KEY` 未設定の環境でも、4 種のデモキャラ（`demo:newbie` / `demo:degen` / `demo:og` / `demo:ancient`）で全機能を 100% 体験できます。

### 実装済み機能一覧
- **決定論的バトルエンジン (`src/lib/battle.ts`, `src/lib/battleServer.ts`, `src/app/api/battle/route.ts`)**
  - `fnv1a` + `mulberry32` による完全決定論的シミュレーション（`Math.random()` / `Date.now()` 不使用）。同一 URL のリロード・共有で 100% 同一結果を再現。
  - 5 属性循環（`Cyber > Glitch > Void > Solana > Inferno > Cyber`：有利 `×1.15` / 不利 `×0.90`）＋ Stage 6 `Angel (古代神話)`（不利なし・対非 Angel `×1.10`）。
  - SP 100 到達による固有必殺スキル自動発動（`×1.65`・ガード貫通）、回避・クリティカル、ミラーマッチ（P2 `[SHADOW]`）、最大 20 ターン残 HP 割合判定決着。
- **Three.js プロシージャル 3D アリーナ (`src/components/arena/**`)**
  - 既存 64×64 Minecraft スキン（`skinPixels`）を `NearestFilter` の `CanvasTexture` に焼き込んだ関節付き 3D ボクセルアバター（頭・胴・両腕・両脚＋進化段階別オーバーレイ＋Stage 6 黄金翼＆ヘイロー＋レア度オーラリング）。
  - NEO-CRT ARCADE 3D ステージ（ネオングリッド床・発光オクタゴン・属性リムライト・浮遊パーティクル）、攻撃突進・被弾フラッシュ＆ノックバック・必殺衝撃波＆カメラシェイク・勝者祝福／敗者ノックダウン。
  - カメラ 3 モード切替（`VS固定` / `ダイナミック` / `360°オービット`＋ドラッグ回転）、再生／一時停止／`1x`・`2x`／`SKIP`／`REPLAY`、WebGL 非対応または `prefers-reduced-motion` 時の 2D ピクセルステージ自動フォールバック、アンマウント時の WebGL リソース完全 `dispose()`。
- **リザルト＆既存アプリ導線統合**
  - 勝敗バナー、5 ステータス中央 VS 軸直接比較表（★リミットブレイク数・属性相性倍率）、ハイライト、折りたたみ式全ターンログ、X シェア（`#Solavatar`）／URL コピー／リマッチ導線。
  - `Navbar`・`BottomNav` の「プレイグラウンド」有効化、`/w/[address]` への「⚔️ このアバターで対戦する」ボタン追加。
- **ステータスシート (`/w/[address]`) の 2D / 3D 表示切替 (`AvatarDisplay.tsx`, `AvatarViewer3D.tsx`, `avatarCanvas.ts`, `VoxelAvatarBuilder.ts`)**
  - `AvatarDisplay` 上部に `role="group"` / `aria-pressed` 対応の `2D` / `3D` 切替トグルとモード連動バッジ（`2D 128x128` / `3D VOXEL`）を追加（既定 `2D`）。
  - `3D` 選択時は `AvatarViewer3D` により Three.js 3D ボクセルアバター（ネオン円形台座・属性リムライト・微細パーティクル・Stage 6 黄金翼＆ヘイロー・レア度オーラリング）を表示し、マウス／タッチドラッグによる 360° 水平回転＆チルトに対応（`prefers-reduced-motion` 時は自動回転停止、WebGL 非対応時は安全フォールバック）。
  - 3D 表示中でも `downloadAvatarPng` によりオフスクリーン 128×128 Canvas から `💾 Avatar (128x128)` の PNG ダウンロードが可能。

### 検証・テスト通過実測値
| 検証項目 | 実測結果 |
| --- | --- |
| `npx vitest run` | **14 files / 110 tests PASS**（新規 `src/lib/battle.test.ts` 全ケース含む） |
| `npx tsc --noEmit` | **エラー 0 件** |
| `npx eslint src` | **エラー 0 件**（既存 `src/app/layout.tsx` 由来の font 警告 2 件のみ） |
| `npm run build` | **PASS**（全 12 ルート静的／動的ビルド成功） |
| ブラウザ実機 E2E（計 13 画面＋API） | **全項目 PASS**（コンソールエラー 0 / WebGL エラー 0 / 意図的 400 以外の 4xx・5xx 0） |
| リロード決定論性テスト | **100% 一致**（`demo:degen vs demo:og` は `TURN 5/20` で `SolCyborg-dem:og` が K.O. 勝利） |

---

## 2. 全画面スクリーンショット（Tester 実機撮影・全 13 枚）

1. **ロビー画面 (`/playground`)**: デモ選択・おすすめカード 3 選・SWAP・RANDOM
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-01-playground-lobby.png`
2. **3D アリーナ対戦中 (`/playground/demo:degen/demo:og`)**: Three.js 3D ボクセルアバター＆アーケード HUD
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-02-battle-in-progress.png`
3. **決着リザルト＆比較 (`/playground/demo:degen/demo:og`)**: `TURN 5/20` K.O. 勝利（`SolCyborg-dem:og`）・5 ステータス直接比較・ハイライト
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-03-battle-result.png`
4. **Stage 6 古代神話演出 (`/playground/demo:og/demo:ancient`)**: 黄金の翼＋頭上ヘイロー
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-04-stage6-ancient.png`
5. **ミラーマッチ (`/playground/demo:degen/demo:degen`)**: P2 `[SHADOW]` 識別・被弾フラッシュ＆パーティクル
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-05-mirror-match.png`
6. **400 エラー画面 (`/playground/invalid-addr/demo:og`)**: エラー表示とロビー／デモ対戦復帰導線
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-06-error-400.png`
7. **ステータスシート導線 (`/w/demo:degen`)**: 「⚔️ このアバターで対戦する」CTA ボタン
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-07-wallet-battle-cta.png`
8. **モバイル表示（390px 幅）**: レスポンシブ表示と BottomNav「プレイグラウンド」リンク
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-08-mobile-390px.png`
9. **ステータスシート 初期 2D 表示 (`/w/demo:degen`)**: 2D アニメーション＆`2D / 3D` 切替トグル
   - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-09-w-degen-2d.png`
10. **ステータスシート 3D 切替＆ドラッグ回転 (`/w/demo:degen`)**: Three.js 3D ボクセルアバター単体ビューアー
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-10-w-degen-3d.png`
11. **ステータスシート Stage 6 古代神話 3D 表示 (`/w/demo:ancient`)**: 黄金翼＋頭上ヘイロー＆外枠グロウ
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-11-w-ancient-3d.png`
12. **ステータスシート 3D モバイル表示（390px 幅）**: 2D/3D トグル・3D アバター・ダウンロードボタンのレスポンシブ確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-12-w-mobile-390px.png`
13. **3D アリーナ回帰確認 (`/playground/demo:degen/demo:og`)**: 2D/3D 切替追加後の既存 3D アリーナ非破壊確認
    - `C:\Users\crypt\.gemini\antigravity\brain\f3472ab9-3070-4b09-aa35-e1780c3ab75b\shot-13-playground-regression.png`

---

## 3. 未解決・注意事項（What is still broken / caveats）

- **致命的なブロッカーは 0 件**のため、`blockers.md` は作成していません。
- **`HELIUS_API_KEY` 未設定時の実アドレス対戦（仕様通り 503）**: `.env.local` に `HELIUS_API_KEY` が設定されていない環境では、デモアドレス以外の実 Solana アドレス対戦は仕様通り HTTP 503 およびエラー画面（デモ対戦への誘導ボタン付き）が表示されます。実アドレス対戦を行う場合は `.env.local` に `HELIUS_API_KEY` を設定してください。
- **既存保護ファイルの未コミット保持**: 作業前から存在していた `src/app/page.tsx` の未コミット変更、および未追跡の `docs/solavatar_prd.md`・`docs/solavatar_vibecoding_prompts.md` は保護ルールに従い一切変更せず未コミットのまま保持しています。
- **既存 ESLint 警告（2 件）**: `src/app/layout.tsx` 由来の既存フォント読み込み警告（`@next/next/no-page-custom-font` 等）が 2 件残っていますが、新規追加・変更ファイル由来のエラー／警告は 0 件です。

---

## 4. 次に作るべき v2 の 3 つ（The 3 things to build next）

1. **属性別 3D 必殺スキル演出＆Web Audio チップチューン SE（ミュート切替付き）**
   - 5 属性＋古代神話ごとに固有の 3D 技エフェクト（Cyber レーザー格子、Void ブラックホール、Inferno 火柱、Solana 緑閃電撃、Glitch ノイズスラッシュ、Angel 光の裁き）と、外部音声ファイル不要の Web Audio API 合成 8-bit 効果音（デフォルト OFF / ワンクリック ON）を追加し、観戦の爽快感を一段引き上げる。
2. **4 人〜8 人トーナメント・ブラケットモード（URL 共有対応）**
   - コミュニティや友達同士の Solana アドレスを 4〜8 件まとめて入力し、完全決定論的シードで準決勝〜決勝まで連続再生できるミニ大会モード（`/playground/tournament?addrs=...`）。イベントや X 企画でそのまま使えるバイラル導線になる。
3. **バトル結果のビジュアル・リプレイカード＆オンチェーン対戦バッジ（任意オプトイン）**
   - X シェア用 OGP に加えて 1:1 / 9:16 のハイライト戦績カード画像ダウンロード機能を提供し、さらにユーザーが希望する場合のみ勝敗実績をアバターの称号や cNFT バッジとして刻める任意オプトイン拡張へつなげる。
